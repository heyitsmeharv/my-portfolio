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
