locals {
  # Buildspec paths are from the repo root, because CodeBuild reads them from
  # the source zip.
  buildspecs = "infra/modules/pipeline/buildspecs"

  # One deploy project per target, so each stage gets its own log group and
  # its own role, and a beta run can't touch live.
  deploy_targets = { for target in var.deploy_targets : "deploy-${target.name}" => target }

  amazon_linux = "aws/codebuild/amazonlinux-x86_64-standard:5.0"
  # Playwright can only install Chromium's system libraries on Ubuntu.
  ubuntu = "aws/codebuild/standard:7.0"

  projects = merge(
    {
      test = {
        description = "Runs the Vitest tests."
        buildspec   = "${local.buildspecs}/test.yml"
        image       = local.amazon_linux
      }
      scan = {
        description = "Runs gitleaks, npm audit, ESLint and Prettier."
        buildspec   = "${local.buildspecs}/scan.yml"
        image       = local.amazon_linux
      }
      build = {
        description = "Builds the site with Vite and writes version.json."
        buildspec   = "${local.buildspecs}/build.yml"
        image       = local.amazon_linux
      }
    },
    {
      for key, target in local.deploy_targets : key => {
        description = "Syncs the built site to the ${target.name} bucket and invalidates its distribution."
        buildspec   = "${local.buildspecs}/deploy.yml"
        image       = local.amazon_linux
      }
    },
    # One test project, shared by every target with run_tests. It only reads
    # the site, so it doesn't need a role per target like the deploys do.
    {
      e2e = {
        description = "Runs the Playwright tests against a site straight after it's deployed."
        buildspec   = "${local.buildspecs}/e2e.yml"
        image       = local.ubuntu
      }
    },
  )

  # The console page where a stage can be rolled back with Start rollback.
  pipeline_url = "https://<region>.console.aws.amazon.com/codesuite/codepipeline/pipelines/<pipeline>/executions/<execution>/visualization?region=<region>"

  # Values pulled out of the event, used as <name> in the messages.
  event_paths = {
    pipeline  = "$.detail.pipeline"
    execution = "$.detail.execution-id"
    region    = "$.region"
  }

  # Each message is a list of lines. "" is a blank line.
  notifications = {
    succeeded = {
      description = "Email when a pipeline run succeeds."
      pattern = {
        source        = ["aws.codepipeline"]
        "detail-type" = ["CodePipeline Pipeline Execution State Change"]
        detail = {
          pipeline = [var.name]
          state    = ["SUCCEEDED"]
        }
      }
      input_paths = tomap(local.event_paths)
      lines = [
        "<pipeline> succeeded. The live site is serving this run.",
        "",
        "Run: ${local.pipeline_url}",
        "",
        "If this release is bad, open the run, go to the Live stage and choose Start rollback.",
      ]
    }
    failed = {
      description = "Email when a pipeline stage fails."
      pattern = {
        source        = ["aws.codepipeline"]
        "detail-type" = ["CodePipeline Stage Execution State Change"]
        detail = {
          pipeline = [var.name]
          state    = ["FAILED"]
        }
      }
      input_paths = tomap(merge(local.event_paths, { stage = "$.detail.stage" }))
      lines = [
        "<pipeline> failed at the <stage> stage, so nothing after it ran.",
        "",
        "Run: ${local.pipeline_url}",
        "",
        "If it failed on Live, it rolls back to the last good release on its own.",
      ]
    }
  }
}
