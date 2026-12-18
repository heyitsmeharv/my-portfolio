module "analytics" {
  source = "heyitsmeharv/quiet-ly/aws"

  version = "0.1.11"

  table_name            = var.table_name
  allowed_origin        = var.allowed_origin
  log_retention_days    = var.log_retention_days
  enable_cloudfront     = var.enable_cloudfront
  enable_query_endpoint = var.enable_query_endpoint
  tags                  = var.tags
}

module "likes" {
  source = "../../modules/lambda"

  allowed_origin     = var.allowed_origin
  log_retention_days = var.log_retention_days
  tags               = var.tags
}
