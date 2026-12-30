variable "name" {
  type        = string
  description = "Pipeline name, also used as a prefix for the CodeBuild projects, roles and connection."
}

variable "repository" {
  type        = string
  description = "GitHub repository in owner/name form."
}

variable "branch" {
  type        = string
  description = "Branch whose pushes start the pipeline."
  default     = "master"
}

variable "artifact_bucket_name" {
  type        = string
  description = "Name of the bucket CodePipeline stores its artifacts in."
}

variable "artifact_retention_days" {
  type        = number
  description = "Days before artifacts are deleted from the artifact bucket. Rollback can only go back this far."
  default     = 30
}

variable "build_environment" {
  type        = map(string)
  description = "VITE_ variables passed to the build. Vite writes these into the public JavaScript, so nothing secret belongs here."
  default     = {}
}

variable "deploy_targets" {
  type = list(object({
    name                = string
    bucket_name         = string
    bucket_arn          = string
    distribution_id     = string
    distribution_arn    = string
    cloudfront_domain   = string
    site_host           = string
    rollback_on_failure = optional(bool, false)
    run_beta_only_tests = optional(bool, false)
  }))
  description = <<-EOT
    Sites to deploy to, one pipeline stage each, in order. Each stage deploys,
    then runs the Playwright tests against site_host, reached through
    cloudfront_domain. rollback_on_failure redeploys the last good release if
    the stage fails. run_beta_only_tests also runs the tests tagged
    @beta-only, which press buttons that would send real messages from live.
  EOT
}

variable "log_retention_days" {
  type        = number
  description = "CloudWatch log retention for the CodeBuild projects."
  default     = 30
}

variable "force_destroy" {
  type        = bool
  description = "Allow terraform destroy to delete the artifact bucket while it still has objects in it."
  default     = false
}

variable "tags" {
  type        = map(string)
  description = "Tags to apply to all created resources."
  default     = {}
}
