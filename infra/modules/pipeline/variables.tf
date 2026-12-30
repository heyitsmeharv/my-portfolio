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
    rollback_on_failure = optional(bool, false)
    run_tests           = optional(bool, false)
    site_host           = optional(string)
    cloudfront_domain   = optional(string)
  }))
  description = <<-EOT
    Sites to deploy to, one pipeline stage each, in order. rollback_on_failure
    redeploys the last good release if the stage fails. run_tests runs the
    Playwright tests after the deploy, against site_host reached through
    cloudfront_domain, so those two are needed with it.
  EOT

  validation {
    condition = alltrue([
      for target in var.deploy_targets :
      !target.run_tests || (target.site_host != null && target.cloudfront_domain != null)
    ])
    error_message = "A target with run_tests needs site_host and cloudfront_domain."
  }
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
