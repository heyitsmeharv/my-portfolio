# CloudFront's flat-rate Free plan: $0 a month, no overage charges, and the WAF
# web ACL's fees are covered. Each plan covers one distribution and needs one
# web ACL of its own.
#
# The web ACL only costs nothing while the plan is active. Off the plan, WAF
# bills per web ACL, per rule and per million requests, so remove both together.

resource "aws_wafv2_web_acl" "site" {
  count    = var.flat_rate_plan ? 1 : 0
  provider = aws.us_east_1

  name  = "${var.name}-web-acl"
  scope = "CLOUDFRONT"

  default_action {
    allow {}
  }

  # Blocks any single IP address that sends more than var.rate_limit requests
  # in 5 minutes. Files under /assets/ (the hashed JS, CSS and images) don't
  # count, so only pages and other files do. A normal visit is a handful.
  rule {
    name     = "rate-limit"
    priority = 0

    action {
      block {}
    }

    statement {
      rate_based_statement {
        limit                 = var.rate_limit
        evaluation_window_sec = 300
        aggregate_key_type    = "IP"

        scope_down_statement {
          not_statement {
            statement {
              byte_match_statement {
                search_string         = "/assets/"
                positional_constraint = "STARTS_WITH"

                field_to_match {
                  uri_path {}
                }

                text_transformation {
                  priority = 0
                  type     = "NONE"
                }
              }
            }
          }
        }
      }
    }

    visibility_config {
      cloudwatch_metrics_enabled = true
      metric_name                = "${var.name}-rate-limit"
      sampled_requests_enabled   = true
    }
  }

  # AWS's list of IP addresses known for bots, scanners and other abuse.
  rule {
    name     = "aws-ip-reputation"
    priority = 1

    override_action {
      none {}
    }

    statement {
      managed_rule_group_statement {
        vendor_name = "AWS"
        name        = "AWSManagedRulesAmazonIpReputationList"
      }
    }

    visibility_config {
      cloudwatch_metrics_enabled = true
      metric_name                = "${var.name}-ip-reputation"
      sampled_requests_enabled   = true
    }
  }

  visibility_config {
    cloudwatch_metrics_enabled = true
    metric_name                = "${var.name}-web-acl"
    sampled_requests_enabled   = true
  }

  tags = merge(var.tags, { Name = "${var.name}-web-acl" })
}

resource "aws_pricingplanmanager_subscription" "site" {
  count    = var.flat_rate_plan ? 1 : 0
  provider = aws.us_east_1

  plan_family = "CloudFront"
  plan_tier   = "FREE"

  resource_arns = [
    aws_cloudfront_distribution.site.arn,
    aws_wafv2_web_acl.site[0].arn,
  ]
}
