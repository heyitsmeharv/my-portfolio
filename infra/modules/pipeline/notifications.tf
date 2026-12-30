# ── Notifications ─────────────────────────────────────────────────────────────

# Email arrives through this topic. The subscription is added by hand with
# aws sns subscribe, so the address never appears in this repo.
resource "aws_sns_topic" "pipeline" {
  name = "${var.name}-pipeline"
  tags = var.tags
}

resource "aws_sns_topic_policy" "pipeline" {
  arn    = aws_sns_topic.pipeline.arn
  policy = data.aws_iam_policy_document.topic.json
}

# CodePipeline's own notification rules send raw JSON. EventBridge can rewrite
# the event into plain text first. A failure is caught per stage, so the email
# says which stage failed; a success is caught for the whole run.
resource "aws_cloudwatch_event_rule" "pipeline" {
  for_each = local.notifications

  name          = "${var.name}-${each.key}"
  description   = each.value.description
  event_pattern = jsonencode(each.value.pattern)
  tags          = var.tags
}

resource "aws_cloudwatch_event_target" "pipeline" {
  for_each = local.notifications

  rule = aws_cloudwatch_event_rule.pipeline[each.key].name
  arn  = aws_sns_topic.pipeline.arn

  input_transformer {
    input_paths = each.value.input_paths
    # Plain text has to be quoted, and a multi-line message needs each line
    # quoted on its own line. One quoted string arrives with its quotes and
    # its \n characters showing.
    input_template = join("\n", [for line in each.value.lines : "\"${line}\""])
  }
}
