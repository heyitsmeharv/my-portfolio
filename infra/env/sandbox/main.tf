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

module "certificate" {
  source = "../../modules/certificate"

  providers = {
    aws = aws.us_east_1
  }

  domain_name = var.domain_name
  subject_alternative_names = [
    "www.${var.domain_name}",
    "beta.${var.domain_name}",
  ]
  tags = var.tags
}

module "site_beta" {
  source = "../../modules/static-site"

  providers = {
    aws           = aws
    aws.us_east_1 = aws.us_east_1
  }

  name            = "my-portfolio-beta"
  aliases         = ["beta.${var.domain_name}"]
  certificate_arn = module.certificate.certificate_arn
  bucket_name     = "${var.domain_name}-site-beta"
  noindex         = true
  flat_rate_plan  = true
  force_destroy   = true
  tags            = var.tags
}

module "site_live" {
  source = "../../modules/static-site"

  providers = {
    aws           = aws
    aws.us_east_1 = aws.us_east_1
  }

  name            = "my-portfolio-live"
  aliases         = ["www.${var.domain_name}", var.domain_name]
  canonical_host  = "www.${var.domain_name}"
  certificate_arn = module.certificate.certificate_arn
  bucket_name     = "${var.domain_name}-site-live"
  flat_rate_plan  = true
  tags            = var.tags
}

module "pipeline" {
  source = "../../modules/pipeline"

  name                 = "my-portfolio"
  repository           = "heyitsmeharv/my-portfolio"
  branch               = "master"
  artifact_bucket_name = "${var.domain_name}-artifacts"
  build_environment    = var.site_environment
  log_retention_days   = var.log_retention_days
  force_destroy        = true

  deploy_targets = [
    {
      name                = "beta"
      bucket_name         = module.site_beta.bucket_name
      bucket_arn          = module.site_beta.bucket_arn
      distribution_id     = module.site_beta.distribution_id
      distribution_arn    = module.site_beta.distribution_arn
      cloudfront_domain   = module.site_beta.domain_name
      site_host           = "beta.${var.domain_name}"
      run_beta_only_tests = true
    },
    {
      name                = "live"
      bucket_name         = module.site_live.bucket_name
      bucket_arn          = module.site_live.bucket_arn
      distribution_id     = module.site_live.distribution_id
      distribution_arn    = module.site_live.distribution_arn
      cloudfront_domain   = module.site_live.domain_name
      site_host           = "www.${var.domain_name}"
      rollback_on_failure = true
    },
  ]

  tags = var.tags
}
