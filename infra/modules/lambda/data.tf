data "aws_iam_policy_document" "likes_lambda_permissions" {
  statement {
    sid     = "DynamoDB"
    actions = ["dynamodb:PutItem", "dynamodb:Query", "dynamodb:DeleteItem"]
    resources = [
      aws_dynamodb_table.likes.arn,
    ]
  }

  statement {
    sid       = "Logs"
    actions   = ["logs:CreateLogStream", "logs:PutLogEvents"]
    resources = ["${aws_cloudwatch_log_group.likes.arn}:*"]
  }
}

data "archive_file" "likes_lambda" {
  type        = "zip"
  source_file = "${path.module}/likes-lambda/dist/index.js"
  output_path = "${path.module}/likes-lambda/handler.zip"
}

data "aws_iam_policy_document" "likes_assume_role" {
  statement {
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["lambda.amazonaws.com"]
    }
  }
}