data "aws_iam_policy_document" "assume" {
  for_each = toset(["codepipeline", "codebuild"])

  statement {
    actions = ["sts:AssumeRole"]

    principals {
      type        = "Service"
      identifiers = ["${each.key}.amazonaws.com"]
    }
  }
}

data "aws_iam_policy_document" "codepipeline" {
  statement {
    sid = "Artifacts"
    actions = [
      "s3:GetObject",
      "s3:GetObjectVersion",
      "s3:PutObject",
      "s3:GetBucketVersioning",
      "s3:GetBucketLocation",
      "s3:ListBucket",
    ]
    resources = [
      aws_s3_bucket.artifacts.arn,
      "${aws_s3_bucket.artifacts.arn}/*",
    ]
  }

  # Connections moved from codestar-connections to codeconnections; the
  # source action can still check either name.
  statement {
    sid = "UseGitHubConnection"
    actions = [
      "codeconnections:UseConnection",
      "codestar-connections:UseConnection",
    ]
    resources = [aws_codeconnections_connection.github.arn]
  }

  statement {
    sid       = "RunCodeBuild"
    actions   = ["codebuild:StartBuild", "codebuild:BatchGetBuilds"]
    resources = [for project in aws_codebuild_project.this : project.arn]
  }
}

data "aws_iam_policy_document" "codebuild" {
  for_each = local.projects

  statement {
    sid       = "Logs"
    actions   = ["logs:CreateLogStream", "logs:PutLogEvents"]
    resources = ["${aws_cloudwatch_log_group.codebuild[each.key].arn}:*"]
  }

  statement {
    sid       = "ReadArtifacts"
    actions   = ["s3:GetObject", "s3:GetObjectVersion"]
    resources = ["${aws_s3_bucket.artifacts.arn}/*"]
  }

  # Only the build writes an artifact back.
  dynamic "statement" {
    for_each = each.key == "build" ? [1] : []

    content {
      sid       = "WriteArtifacts"
      actions   = ["s3:PutObject"]
      resources = ["${aws_s3_bucket.artifacts.arn}/*"]
    }
  }

  # The deploy statements below only appear on a deploy project, and only for
  # that project's own target.
  dynamic "statement" {
    for_each = { for key, target in local.deploy_targets : key => target if key == each.key }

    content {
      sid       = "ListSiteBucket"
      actions   = ["s3:ListBucket"]
      resources = [statement.value.bucket_arn]
    }
  }

  dynamic "statement" {
    for_each = { for key, target in local.deploy_targets : key => target if key == each.key }

    content {
      sid       = "WriteSiteBucket"
      actions   = ["s3:PutObject", "s3:DeleteObject"]
      resources = ["${statement.value.bucket_arn}/*"]
    }
  }

  dynamic "statement" {
    for_each = { for key, target in local.deploy_targets : key => target if key == each.key }

    content {
      sid       = "InvalidateDistribution"
      actions   = ["cloudfront:CreateInvalidation", "cloudfront:GetInvalidation"]
      resources = [statement.value.distribution_arn]
    }
  }
}

# Only these two EventBridge rules can publish to the topic.
data "aws_iam_policy_document" "topic" {
  statement {
    sid       = "AllowPipelineEvents"
    actions   = ["sns:Publish"]
    resources = [aws_sns_topic.pipeline.arn]

    principals {
      type        = "Service"
      identifiers = ["events.amazonaws.com"]
    }

    condition {
      test     = "ArnEquals"
      variable = "aws:SourceArn"
      values   = [for rule in aws_cloudwatch_event_rule.pipeline : rule.arn]
    }
  }
}
