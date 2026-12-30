# ── Artifact bucket ───────────────────────────────────────────────────────────

resource "aws_s3_bucket" "artifacts" {
  bucket        = var.artifact_bucket_name
  force_destroy = var.force_destroy
  tags          = var.tags
}

resource "aws_s3_bucket_public_access_block" "artifacts" {
  bucket = aws_s3_bucket.artifacts.id

  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_ownership_controls" "artifacts" {
  bucket = aws_s3_bucket.artifacts.id

  rule {
    object_ownership = "BucketOwnerEnforced"
  }
}

resource "aws_s3_bucket_lifecycle_configuration" "artifacts" {
  bucket = aws_s3_bucket.artifacts.id

  rule {
    id     = "expire-artifacts"
    status = "Enabled"

    filter {}

    expiration {
      days = var.artifact_retention_days
    }

    abort_incomplete_multipart_upload {
      days_after_initiation = 1
    }
  }
}

# ── GitHub connection ─────────────────────────────────────────────────────────

# Created as PENDING. The GitHub side has to be authorised once in the console
# (Developer Tools > Settings > Connections > Update pending connection).
resource "aws_codeconnections_connection" "github" {
  name          = var.name
  provider_type = "GitHub"
  tags          = var.tags
}

# ── CodeBuild projects ────────────────────────────────────────────────────────

resource "aws_cloudwatch_log_group" "codebuild" {
  for_each = local.projects

  name              = "/aws/codebuild/${var.name}-${each.key}"
  retention_in_days = var.log_retention_days
  tags              = var.tags
}

resource "aws_codebuild_project" "this" {
  for_each = local.projects

  name          = "${var.name}-${each.key}"
  description   = each.value.description
  service_role  = aws_iam_role.codebuild[each.key].arn
  build_timeout = 10

  artifacts {
    type = "CODEPIPELINE"
  }

  source {
    type      = "CODEPIPELINE"
    buildspec = each.value.buildspec
  }

  environment {
    compute_type                = "BUILD_GENERAL1_SMALL"
    image                       = each.value.image
    type                        = "LINUX_CONTAINER"
    image_pull_credentials_type = "CODEBUILD"

    dynamic "environment_variable" {
      for_each = each.key == "build" ? var.build_environment : {}

      content {
        name  = environment_variable.key
        value = environment_variable.value
      }
    }
  }

  logs_config {
    cloudwatch_logs {
      group_name = aws_cloudwatch_log_group.codebuild[each.key].name
    }
  }

  tags = var.tags
}

# ── Pipeline ──────────────────────────────────────────────────────────────────

resource "aws_codepipeline" "this" {
  name          = var.name
  pipeline_type = "V2"
  role_arn      = aws_iam_role.codepipeline.arn

  artifact_store {
    location = aws_s3_bucket.artifacts.bucket
    type     = "S3"
  }

  trigger {
    provider_type = "CodeStarSourceConnection"

    git_configuration {
      source_action_name = "Source"

      push {
        branches {
          includes = [var.branch]
        }

        # Infrastructure changes are applied with Terraform, not deployed.
        file_paths {
          excludes = ["infra/**"]
        }
      }
    }
  }

  stage {
    name = "Source"

    action {
      name             = "Source"
      category         = "Source"
      owner            = "AWS"
      provider         = "CodeStarSourceConnection"
      version          = "1"
      namespace        = "SourceVariables"
      output_artifacts = ["SourceArtifact"]

      configuration = {
        ConnectionArn        = aws_codeconnections_connection.github.arn
        FullRepositoryId     = var.repository
        BranchName           = var.branch
        OutputArtifactFormat = "CODE_ZIP"
      }
    }
  }

  stage {
    name = "Test"

    action {
      name            = "Test"
      category        = "Test"
      owner           = "AWS"
      provider        = "CodeBuild"
      version         = "1"
      input_artifacts = ["SourceArtifact"]

      configuration = {
        ProjectName = aws_codebuild_project.this["test"].name
      }
    }

    # Same stage and run order as Test, so the two run side by side.
    action {
      name            = "Scan"
      category        = "Test"
      owner           = "AWS"
      provider        = "CodeBuild"
      version         = "1"
      input_artifacts = ["SourceArtifact"]

      configuration = {
        ProjectName = aws_codebuild_project.this["scan"].name
      }
    }
  }

  stage {
    name = "Build"

    action {
      name             = "Build"
      category         = "Build"
      owner            = "AWS"
      provider         = "CodeBuild"
      version          = "1"
      input_artifacts  = ["SourceArtifact"]
      output_artifacts = ["BuildArtifact"]

      configuration = {
        ProjectName = aws_codebuild_project.this["build"].name
        EnvironmentVariables = jsonencode([
          { name = "COMMIT_ID", value = "#{SourceVariables.CommitId}", type = "PLAINTEXT" },
        ])
      }
    }
  }

  dynamic "stage" {
    for_each = var.deploy_targets

    content {
      name = title(stage.value.name)

      dynamic "on_failure" {
        for_each = stage.value.rollback_on_failure ? [1] : []

        content {
          result = "ROLLBACK"
        }
      }

      action {
        name     = "Deploy"
        category = "Build"
        owner    = "AWS"
        provider = "CodeBuild"
        version  = "1"

        # SourceArtifact carries the buildspec, BuildArtifact the site.
        input_artifacts = ["SourceArtifact", "BuildArtifact"]

        configuration = {
          ProjectName   = aws_codebuild_project.this["deploy-${stage.value.name}"].name
          PrimarySource = "SourceArtifact"
          EnvironmentVariables = jsonencode([
            { name = "BUCKET", value = stage.value.bucket_name, type = "PLAINTEXT" },
            { name = "DISTRIBUTION_ID", value = stage.value.distribution_id, type = "PLAINTEXT" },
          ])
        }
      }

      # The Playwright tests, after the deploy (run_order 2), on targets with
      # run_tests. A failure fails the stage, so nothing later runs.
      dynamic "action" {
        for_each = stage.value.run_tests ? [1] : []

        content {
          name            = "Test"
          category        = "Test"
          owner           = "AWS"
          provider        = "CodeBuild"
          version         = "1"
          run_order       = 2
          input_artifacts = ["SourceArtifact"]

          configuration = {
            ProjectName = aws_codebuild_project.this["e2e"].name
            EnvironmentVariables = jsonencode([
              { name = "SITE_HOST", value = stage.value.site_host, type = "PLAINTEXT" },
              { name = "CLOUDFRONT_DOMAIN", value = stage.value.cloudfront_domain, type = "PLAINTEXT" },
              { name = "COMMIT_ID", value = "#{SourceVariables.CommitId}", type = "PLAINTEXT" },
            ])
          }
        }
      }
    }
  }

  tags = var.tags
}
