variable "name" {
  type        = string
  description = "Short name for this site, used in resource names (e.g. my-portfolio-beta)."
}

variable "bucket_name" {
  type        = string
  description = "Name of the private S3 bucket that holds the built site. Must be globally unique."
}

variable "aliases" {
  type        = list(string)
  description = "Custom domain names for the distribution. Leave empty to use only the cloudfront.net domain."
  default     = []
}

variable "certificate_arn" {
  type        = string
  description = "ARN of an issued ACM certificate in us-east-1 covering every alias. Required when aliases is set."
  default     = null

  validation {
    condition     = var.certificate_arn == null || can(regex("^arn:aws:acm:us-east-1:", var.certificate_arn))
    error_message = "CloudFront only accepts ACM certificates from us-east-1."
  }
}

variable "canonical_host" {
  type        = string
  description = "When set, requests for any other host (e.g. the bare domain) get a 301 to this host. Must be one of the aliases."
  default     = null
}

variable "noindex" {
  type        = bool
  description = "Add X-Robots-Tag: noindex to every response with a viewer-response CloudFront Function, so search engines don't index this site (use for beta)."
  default     = false
}

variable "flat_rate_plan" {
  type        = bool
  description = "Put the distribution on CloudFront's flat-rate Free plan (no overage charges, WAF included). The Free plan doesn't allow custom response headers policies, so this uses AWS's managed security headers policy instead."
  default     = false
}

variable "rate_limit" {
  type        = number
  description = "With flat_rate_plan, the most requests one IP address can make in 5 minutes before WAF blocks it. Every request counts, including assets."
  default     = 1000
}

variable "price_class" {
  type        = string
  description = "CloudFront price class. PriceClass_100 serves from Europe and North America edge locations only. Ignored when flat_rate_plan is true, because the Free plan only allows PriceClass_All."
  default     = "PriceClass_100"
}

variable "force_destroy" {
  type        = bool
  description = "Allow terraform destroy to delete the bucket even when it still has files in it."
  default     = false
}

variable "tags" {
  type        = map(string)
  description = "Tags to apply to all created AWS resources."
  default     = {}
}
