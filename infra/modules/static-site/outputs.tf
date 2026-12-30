output "bucket_name" {
  description = "Bucket the pipeline syncs the built site into."
  value       = aws_s3_bucket.site.bucket
}

output "bucket_arn" {
  description = "Bucket ARN, for granting the pipeline write access."
  value       = aws_s3_bucket.site.arn
}

output "distribution_id" {
  description = "CloudFront distribution ID, used for invalidations."
  value       = aws_cloudfront_distribution.site.id
}

output "distribution_arn" {
  description = "CloudFront distribution ARN, for granting the pipeline invalidation access."
  value       = aws_cloudfront_distribution.site.arn
}

output "pricing_plan_status" {
  description = "Status of the flat-rate plan subscription (ACTIVE once it's applied), or null when the site is on pay-as-you-go."
  value       = var.flat_rate_plan ? aws_pricingplanmanager_subscription.site[0].status : null
}

output "domain_name" {
  description = "The distribution's cloudfront.net domain."
  value       = aws_cloudfront_distribution.site.domain_name
}
