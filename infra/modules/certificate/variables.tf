variable "domain_name" {
  type        = string
  description = "Main domain on the certificate (e.g. heyitsmeharv.com)."
}

variable "subject_alternative_names" {
  type        = list(string)
  description = "Other domains the certificate covers (e.g. www.heyitsmeharv.com)."
  default     = []
}

variable "tags" {
  type        = map(string)
  description = "Tags to apply to all created AWS resources."
  default     = {}
}
