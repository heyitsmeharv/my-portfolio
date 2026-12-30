output "certificate_arn" {
  description = "ARN of the issued certificate."
  value       = aws_acm_certificate_validation.this.certificate_arn
}

output "validation_records" {
  description = "CNAME records to add at Namecheap. Namecheap's Host field wants the name without the trailing .heyitsmeharv.com."
  value = {
    for o in aws_acm_certificate.this.domain_validation_options : o.domain_name => {
      name  = o.resource_record_name
      type  = o.resource_record_type
      value = o.resource_record_value
    }
  }
}
