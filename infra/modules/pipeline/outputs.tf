output "pipeline_name" {
  description = "CodePipeline name."
  value       = aws_codepipeline.this.name
}

output "connection_arn" {
  description = "GitHub connection ARN."
  value       = aws_codeconnections_connection.github.arn
}

output "connection_status" {
  description = "PENDING until the connection is authorised in the console, then AVAILABLE."
  value       = aws_codeconnections_connection.github.connection_status
}

output "artifact_bucket_name" {
  description = "Bucket holding the pipeline artifacts."
  value       = aws_s3_bucket.artifacts.bucket
}

output "log_groups" {
  description = "CloudWatch log group for each CodeBuild project, by step."
  value       = { for key, group in aws_cloudwatch_log_group.codebuild : key => group.name }
}

output "notification_topic_arn" {
  description = "SNS topic for pipeline emails. Subscribe an address with aws sns subscribe."
  value       = aws_sns_topic.pipeline.arn
}
