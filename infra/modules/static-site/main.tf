# ── Bucket ────────────────────────────────────────────────────────────────────

resource "aws_s3_bucket" "site" {
  bucket        = var.bucket_name
  force_destroy = var.force_destroy
  tags          = var.tags
}

resource "aws_s3_bucket_public_access_block" "site" {
  bucket = aws_s3_bucket.site.id

  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_ownership_controls" "site" {
  bucket = aws_s3_bucket.site.id

  rule {
    object_ownership = "BucketOwnerEnforced"
  }
}

resource "aws_s3_bucket_policy" "site" {
  bucket = aws_s3_bucket.site.id
  policy = data.aws_iam_policy_document.bucket.json

  depends_on = [aws_s3_bucket_public_access_block.site]
}

# ── CloudFront ────────────────────────────────────────────────────────────────

resource "aws_cloudfront_origin_access_control" "site" {
  name                              = "${var.name}-oac"
  description                       = "Lets ${var.name} CloudFront read the private bucket."
  origin_access_control_origin_type = "s3"
  signing_behavior                  = "always"
  signing_protocol                  = "sigv4"
}

resource "aws_cloudfront_function" "spa_rewrite" {
  name    = "${var.name}-spa-rewrite"
  runtime = "cloudfront-js-2.0"
  comment = "Redirects to the canonical host and rewrites page routes to /index.html."
  publish = true
  code = join("\n", [
    "var CANONICAL_HOST = ${jsonencode(var.canonical_host)};",
    file("${path.module}/spa-rewrite.js"),
  ])

  lifecycle {
    precondition {
      condition     = var.canonical_host == null || contains(var.aliases, coalesce(var.canonical_host, "-"))
      error_message = "canonical_host must be one of the aliases."
    }
  }
}

# The flat-rate Free plan doesn't allow custom response headers policies, so a
# distribution on the plan uses AWS's managed SecurityHeadersPolicy instead
# (see data.tf).
resource "aws_cloudfront_response_headers_policy" "site" {
  count = var.flat_rate_plan ? 0 : 1

  name = "${var.name}-headers"

  security_headers_config {
    strict_transport_security {
      access_control_max_age_sec = 31536000
      include_subdomains         = false
      preload                    = false
      override                   = true
    }

    content_type_options {
      override = true
    }

    frame_options {
      frame_option = "DENY"
      override     = true
    }

    referrer_policy {
      referrer_policy = "strict-origin-when-cross-origin"
      override        = true
    }
  }
}

# X-Robots-Tag for beta, added by a function so it works on the Free plan too.
resource "aws_cloudfront_function" "noindex" {
  count = var.noindex ? 1 : 0

  name    = "${var.name}-noindex"
  runtime = "cloudfront-js-2.0"
  comment = "Adds X-Robots-Tag: noindex, nofollow to every response."
  publish = true
  code    = file("${path.module}/noindex.js")
}

moved {
  from = aws_cloudfront_response_headers_policy.site
  to   = aws_cloudfront_response_headers_policy.site[0]
}

resource "aws_cloudfront_distribution" "site" {
  enabled             = true
  comment             = var.name
  aliases             = var.aliases
  web_acl_id          = var.flat_rate_plan ? aws_wafv2_web_acl.site[0].arn : null
  default_root_object = "index.html"
  is_ipv6_enabled     = true
  http_version        = "http2and3"
  # The Free plan always serves from every edge location, and rejects any
  # other price class.
  price_class = var.flat_rate_plan ? "PriceClass_All" : var.price_class

  origin {
    origin_id                = "s3-${var.bucket_name}"
    domain_name              = aws_s3_bucket.site.bucket_regional_domain_name
    origin_access_control_id = aws_cloudfront_origin_access_control.site.id
  }

  default_cache_behavior {
    target_origin_id           = "s3-${var.bucket_name}"
    viewer_protocol_policy     = "redirect-to-https"
    allowed_methods            = ["GET", "HEAD"]
    cached_methods             = ["GET", "HEAD"]
    compress                   = true
    cache_policy_id            = data.aws_cloudfront_cache_policy.caching_optimized.id
    response_headers_policy_id = var.flat_rate_plan ? data.aws_cloudfront_response_headers_policy.security_headers.id : aws_cloudfront_response_headers_policy.site[0].id

    function_association {
      event_type   = "viewer-request"
      function_arn = aws_cloudfront_function.spa_rewrite.arn
    }

    dynamic "function_association" {
      for_each = aws_cloudfront_function.noindex

      content {
        event_type   = "viewer-response"
        function_arn = function_association.value.arn
      }
    }
  }

  # Page routes never 404 here (the SPA rewrite sends them to index.html and
  # React shows its own 404). These cover missing files and origin errors.
  dynamic "custom_error_response" {
    for_each = local.error_pages

    content {
      error_code            = custom_error_response.key
      response_code         = custom_error_response.key
      response_page_path    = custom_error_response.value.page
      error_caching_min_ttl = custom_error_response.value.cache_seconds
    }
  }

  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }

  viewer_certificate {
    cloudfront_default_certificate = var.certificate_arn == null
    acm_certificate_arn            = var.certificate_arn
    ssl_support_method             = var.certificate_arn == null ? null : "sni-only"
    minimum_protocol_version       = var.certificate_arn == null ? "TLSv1" : "TLSv1.2_2021"
  }

  # CloudFront has no name field. The comment shows as the Description in the
  # console, and the Name tag is what tag-aware views and Cost Explorer show.
  tags = merge(var.tags, { Name = var.name })
}
