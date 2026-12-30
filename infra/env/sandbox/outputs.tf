output "analytics_endpoint" {
  description = "Analytics endpoint URL - pass this to the SDK config."
  value       = module.analytics.endpoint_url
}

output "cloudfront_domain_name" {
  description = "CloudFront distribution domain name."
  value       = module.analytics.cloudfront_domain_name
}

output "table_name" {
  description = "DynamoDB table name."
  value       = module.analytics.table_name
}

output "likes_endpoint" {
  description = "Likes API endpoint URL - set as VITE_LIKES_ENDPOINT in .env"
  value       = module.likes.likes_endpoint
}

output "beta_bucket_name" {
  description = "Beta site bucket."
  value       = module.site_beta.bucket_name
}

output "beta_distribution_id" {
  description = "Beta CloudFront distribution ID, for invalidations."
  value       = module.site_beta.distribution_id
}

output "beta_url" {
  description = "Beta site address."
  value       = "https://beta.${var.domain_name}"
}

output "beta_cloudfront_domain" {
  description = "Point the beta CNAME at Namecheap here."
  value       = module.site_beta.domain_name
}

output "certificate_validation_records" {
  description = "CNAMEs to add at Namecheap so ACM can issue the certificate."
  value       = module.certificate.validation_records
}

output "pipeline_name" {
  description = "CodePipeline name."
  value       = module.pipeline.pipeline_name
}

output "pipeline_connection_status" {
  description = "PENDING until the GitHub connection is authorised in the console."
  value       = module.pipeline.connection_status
}

output "artifact_bucket_name" {
  description = "Bucket holding the pipeline artifacts."
  value       = module.pipeline.artifact_bucket_name
}

output "live_bucket_name" {
  description = "Live site bucket."
  value       = module.site_live.bucket_name
}

output "live_distribution_id" {
  description = "Live CloudFront distribution ID."
  value       = module.site_live.distribution_id
}

output "live_cloudfront_domain" {
  description = "The live distribution's cloudfront.net domain. The www CNAME and the apex ALIAS point here at cutover."
  value       = module.site_live.domain_name
}

output "pipeline_notification_topic_arn" {
  description = "SNS topic for pipeline emails."
  value       = module.pipeline.notification_topic_arn
}

output "pipeline_log_groups" {
  description = "CloudWatch log group for each pipeline step."
  value       = module.pipeline.log_groups
}

output "live_pricing_plan_status" {
  description = "The live distribution's flat-rate Free plan subscription status. ACTIVE once applied."
  value       = module.site_live.pricing_plan_status
}
