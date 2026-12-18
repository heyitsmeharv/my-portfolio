# ── Likes ─────────────────────────────────────────────────────────────────────

resource "aws_dynamodb_table" "likes" {
  name         = "my-portfolio-likes"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "PK"
  range_key    = "SK"

  attribute {
    name = "PK"
    type = "S"
  }

  attribute {
    name = "SK"
    type = "S"
  }

  tags = var.tags
}

resource "aws_cloudwatch_log_group" "likes" {
  name              = "/aws/lambda/my-portfolio-likes-handler"
  retention_in_days = var.log_retention_days
  tags              = var.tags
}

resource "aws_iam_role" "likes_lambda" {
  name               = "my-portfolio-likes-lambda-role"
  assume_role_policy = data.aws_iam_policy_document.likes_assume_role.json
  tags               = var.tags
}

resource "aws_iam_role_policy" "likes_lambda" {
  name   = "my-portfolio-likes-lambda-policy"
  role   = aws_iam_role.likes_lambda.id
  policy = data.aws_iam_policy_document.likes_lambda_permissions.json
}

resource "aws_lambda_function" "likes" {
  function_name    = "my-portfolio-likes-handler"
  role             = aws_iam_role.likes_lambda.arn
  filename         = data.archive_file.likes_lambda.output_path
  source_code_hash = data.archive_file.likes_lambda.output_base64sha256
  handler          = "index.handler"
  runtime          = "nodejs22.x"

  environment {
    variables = {
      TABLE_NAME = aws_dynamodb_table.likes.name
    }
  }

  tags       = var.tags
  depends_on = [aws_cloudwatch_log_group.likes]
}

resource "aws_lambda_function_url" "likes" {
  function_name      = aws_lambda_function.likes.function_name
  authorization_type = "NONE"

  cors {
    allow_credentials = false
    allow_origins     = [var.allowed_origin]
    allow_methods     = ["GET", "POST", "DELETE"]
    allow_headers     = ["Content-Type"]
    max_age           = 300
  }
}