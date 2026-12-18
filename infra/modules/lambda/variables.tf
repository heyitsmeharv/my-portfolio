variable "allowed_origin" {
  type        = string
  description = "CORS allowed origin (e.g. https://yourportfolio.com)."
}

variable "log_retention_days" {
  type        = number
  description = "CloudWatch log retention in days."
  default     = 30
}

variable "tags" {
  type        = map(string)
  description = "Tags to apply to all created AWS resources."
  default     = {}
}
