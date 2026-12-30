terraform {
  required_version = ">= 1.6.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = ">= 6.69"

      # The WAF web ACL for the flat-rate plan has to live in us-east-1. The
      # caller passes a provider for that region:
      #
      #   providers = { aws = aws, aws.us_east_1 = aws.us_east_1 }
      configuration_aliases = [aws.us_east_1]
    }
  }
}
