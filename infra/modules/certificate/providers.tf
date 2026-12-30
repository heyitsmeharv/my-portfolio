terraform {
  required_version = ">= 1.6.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = ">= 6.28"
    }
  }
}

# CloudFront only reads certificates from us-east-1. The caller must pass a
# provider configured for that region:
#
#   providers = { aws = aws.us_east_1 }
