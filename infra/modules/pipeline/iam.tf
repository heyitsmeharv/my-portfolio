# ── CodePipeline ──────────────────────────────────────────────────────────────

resource "aws_iam_role" "codepipeline" {
  name               = "${var.name}-codepipeline-role"
  assume_role_policy = data.aws_iam_policy_document.assume["codepipeline"].json
  tags               = var.tags
}

resource "aws_iam_role_policy" "codepipeline" {
  name   = "${var.name}-codepipeline-policy"
  role   = aws_iam_role.codepipeline.id
  policy = data.aws_iam_policy_document.codepipeline.json
}

# ── CodeBuild ─────────────────────────────────────────────────────────────────

resource "aws_iam_role" "codebuild" {
  for_each = local.projects

  name               = "${var.name}-${each.key}-codebuild-role"
  assume_role_policy = data.aws_iam_policy_document.assume["codebuild"].json
  tags               = var.tags
}

resource "aws_iam_role_policy" "codebuild" {
  for_each = local.projects

  name   = "${var.name}-${each.key}-codebuild-policy"
  role   = aws_iam_role.codebuild[each.key].id
  policy = data.aws_iam_policy_document.codebuild[each.key].json
}
