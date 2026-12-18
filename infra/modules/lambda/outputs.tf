output "likes_endpoint" {
  description = "Likes API endpoint URL - set as VITE_LIKES_ENDPOINT in .env"
  value       = aws_lambda_function_url.likes.function_url
}