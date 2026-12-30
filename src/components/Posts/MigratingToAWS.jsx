import { useEffect } from "react";
import styled from "styled-components";

import { renderArchitexter } from "architexter";

// helpers
import { Analytics } from "../../helpers/analytics";

// animations
import SlideInBottom from "../../animations/SlideInBottom";

// layout
import {
  PageWrapper,
  PostBackLink,
  PostLikePrompt,
  PostContainer as BasePostContainer,
  HeaderRow,
  IconWrapper,
  HeaderIcon,
  PostImage,
} from "../BlogLayout/BlogLayout";

// typography
import {
  PageTitle,
  SectionHeading,
  SubSectionHeading,
  Paragraph,
  Strong,
  TextList,
  TextListItem,
  InlineHighlight,
} from "../Typography/Typography";

// icons
import {
  AWSSVG,
  AWSS3SVG,
  AWSCloudfrontSVG,
  AWSCodePipelineSVG,
  AWSCodeBuildSVG,
} from "../../resources/styles/icons";

// components
import { CodeBlockWithCopy } from "../Code/Code";
import Banner from "../Banner/Banner";

// images
import dnsValidationRecords from "../../resources/images/blog/MigratingToAWS/migrating_to_aws_dns_update.png";
import githubConnection from "../../resources/images/blog/MigratingToAWS/migrating_to_aws_github_connection_2.png";
import snsSubscribe from "../../resources/images/blog/MigratingToAWS/migrating_to_aws_sns_subscription.png";

const PostContainer = styled(BasePostContainer)`
  animation: ${SlideInBottom} 0.5s forwards;
`;

const pipelineFlow = `[gh] 1. GitHub: push to master
  > CodeConnections starts the pipeline
  [source] 2. Source
    > SourceArtifact: the commit, zipped into the artifact bucket
    [test] 3. Test (Vitest) and 4. Scan (secrets, npm audit, ESLint, Prettier), side by side
      [build] 5. Build (CodeBuild)
        > BuildArtifact: dist/ plus version.json
        [beta] 6. Beta
          [beta-deploy] Deploy: sync to the beta bucket, invalidate, then Playwright tests
          [live] 7. Live
            [live-deploy] Deploy: the same BuildArtifact to the live bucket, then Playwright tests
            [live-rollback] Roll back on failure
            [notification] Notify: email when the run succeeds or fails`;

const certificateModule = `provider "aws" {
  alias  = "us_east_1"
  region = "us-east-1"
}

resource "aws_acm_certificate" "this" {
  provider                  = aws.us_east_1
  domain_name               = "heyitsmeharv.com"
  subject_alternative_names = ["www.heyitsmeharv.com", "beta.heyitsmeharv.com"]
  validation_method         = "DNS"

  lifecycle {
    create_before_destroy = true
  }
}`;

const betaDomain = `aliases = ["beta.heyitsmeharv.com"]

viewer_certificate {
  acm_certificate_arn      = aws_acm_certificate_validation.this.certificate_arn
  ssl_support_method       = "sni-only"
  minimum_protocol_version = "TLSv1.2_2021"
}`;

const privateBucket = `resource "aws_s3_bucket" "site" {
  bucket = "heyitsmeharv.com-site-beta"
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
}`;

const originAccessControl = `resource "aws_cloudfront_origin_access_control" "site" {
  name                              = "my-portfolio-beta-oac"
  origin_access_control_origin_type = "s3"
  signing_behavior                  = "always"
  signing_protocol                  = "sigv4"
}`;

const bucketPolicy = `data "aws_iam_policy_document" "bucket" {
  statement {
    sid       = "AllowCloudFrontRead"
    actions   = ["s3:GetObject"]
    resources = ["\${aws_s3_bucket.site.arn}/*"]

    principals {
      type        = "Service"
      identifiers = ["cloudfront.amazonaws.com"]
    }

    condition {
      test     = "StringEquals"
      variable = "AWS:SourceArn"
      values   = [aws_cloudfront_distribution.site.arn]
    }
  }

  statement {
    sid       = "AllowCloudFrontList"
    actions   = ["s3:ListBucket"]
    resources = [aws_s3_bucket.site.arn]
    # same principal and condition as above
  }
}`;

const distribution = `resource "aws_cloudfront_distribution" "site" {
  enabled             = true
  default_root_object = "index.html"
  is_ipv6_enabled     = true
  http_version        = "http2and3"
  price_class         = "PriceClass_100"
  web_acl_id          = aws_wafv2_web_acl.site.arn

  origin {
    origin_id                = "s3-site"
    domain_name              = aws_s3_bucket.site.bucket_regional_domain_name
    origin_access_control_id = aws_cloudfront_origin_access_control.site.id
  }

  default_cache_behavior {
    target_origin_id           = "s3-site"
    viewer_protocol_policy     = "redirect-to-https"
    allowed_methods            = ["GET", "HEAD"]
    cached_methods             = ["GET", "HEAD"]
    compress                   = true
    cache_policy_id            = data.aws_cloudfront_cache_policy.caching_optimized.id
    response_headers_policy_id = data.aws_cloudfront_response_headers_policy.security_headers.id

    function_association {
      event_type   = "viewer-request"
      function_arn = aws_cloudfront_function.spa_rewrite.arn
    }
  }
}`;

const spaRewriteFunction = `resource "aws_cloudfront_function" "spa_rewrite" {
  name    = "my-portfolio-beta-spa-rewrite"
  runtime = "cloudfront-js-2.0"
  publish = true
  code    = file("\${path.module}/spa-rewrite.js")
}`;

const spaRewrite = `function handler(event) {
  var request = event.request;
  var lastSegment = request.uri.split("/").pop();

  if (lastSegment.indexOf(".") === -1) {
    request.uri = "/index.html";
  }

  return request;
}`;

const spaRewriteTest = `/blog/migrating-to-aws       -> "uri":"/index.html"
/assets/index-abc123.js      -> "uri":"/assets/index-abc123.js"
/                            -> "uri":"/index.html"`;

const errorPages = `locals {
  error_pages = {
    404 = { page = "/404.html", cache_seconds = 60 }
    500 = { page = "/500.html", cache_seconds = 10 }
    502 = { page = "/502.html", cache_seconds = 10 }
    503 = { page = "/503.html", cache_seconds = 10 }
    504 = { page = "/504.html", cache_seconds = 10 }
  }
}

# inside aws_cloudfront_distribution
dynamic "custom_error_response" {
  for_each = local.error_pages

  content {
    error_code            = custom_error_response.key
    response_code         = custom_error_response.key
    response_page_path    = custom_error_response.value.page
    error_caching_min_ttl = custom_error_response.value.cache_seconds
  }
}`;

const securityHeaders = `data "aws_cloudfront_response_headers_policy" "security_headers" {
  name = "Managed-SecurityHeadersPolicy"
}`;

const noindexFunction = `function handler(event) {
  var response = event.response;
  response.headers["x-robots-tag"] = { value: "noindex, nofollow" };
  return response;
}`;

const noindexAssociation = `resource "aws_cloudfront_function" "noindex" {
  count = var.noindex ? 1 : 0

  name    = "my-portfolio-beta-noindex"
  runtime = "cloudfront-js-2.0"
  publish = true
  code    = file("\${path.module}/noindex.js")
}

# inside default_cache_behavior
dynamic "function_association" {
  for_each = aws_cloudfront_function.noindex

  content {
    event_type   = "viewer-response"
    function_arn = function_association.value.arn
  }
}`;

const webAcl = `resource "aws_wafv2_web_acl" "site" {
  provider = aws.us_east_1

  name  = "my-portfolio-live-web-acl"
  scope = "CLOUDFRONT"

  default_action {
    allow {}
  }

  rule {
    name     = "rate-limit"
    priority = 0

    action {
      block {}
    }

    statement {
      rate_based_statement {
        limit                 = 1000
        evaluation_window_sec = 300
        aggregate_key_type    = "IP"

        # Only count requests outside /assets/.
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

    visibility_config { ... }
  }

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

    visibility_config { ... }
  }

  visibility_config { ... }
}`;

const pricingPlan = `resource "aws_pricingplanmanager_subscription" "site" {
  provider = aws.us_east_1

  plan_family = "CloudFront"
  plan_tier   = "FREE"

  resource_arns = [
    aws_cloudfront_distribution.site.arn,
    aws_wafv2_web_acl.site.arn,
  ]
}`;

const siteLive = `module "site_live" {
  source = "../../modules/static-site"

  name            = "my-portfolio-live"
  aliases         = ["www.heyitsmeharv.com", "heyitsmeharv.com"]
  canonical_host  = "www.heyitsmeharv.com"
  certificate_arn = module.certificate.certificate_arn
  bucket_name     = "heyitsmeharv.com-site-live"
  flat_rate_plan  = true
}`;

const canonicalHostCode = `code = join("\\n", [
  "var CANONICAL_HOST = \${jsonencode(var.canonical_host)};",
  file("\${path.module}/spa-rewrite.js"),
])`;

const canonicalRedirect = `var host = request.headers.host ? request.headers.host.value : "";

if (CANONICAL_HOST && host !== CANONICAL_HOST) {
  return {
    statusCode: 301,
    statusDescription: "Moved Permanently",
    headers: {
      location: {
        value: "https://" + CANONICAL_HOST + request.uri + queryString(request.querystring),
      },
    },
  };
}`;

const canonicalRedirectTest = `www.heyitsmeharv.com/blog/aws-s3     -> /index.html
heyitsmeharv.com/blog/aws-s3?a=1     -> 301 https://www.heyitsmeharv.com/blog/aws-s3?a=1
d123.cloudfront.net/                 -> 301 https://www.heyitsmeharv.com/
beta.heyitsmeharv.com/blog           -> /index.html (beta has no canonical host)`;

const liveSiteCheck = `const LIVE_HOSTS = ["www.heyitsmeharv.com"];

export const isLiveSite =
  typeof window !== "undefined" &&
  LIVE_HOSTS.includes(window.location.hostname);`;

const githubConnectionCode = `resource "aws_codeconnections_connection" "github" {
  name          = "my-portfolio"
  provider_type = "GitHub"
}`;

const artifactBucket = `resource "aws_s3_bucket_lifecycle_configuration" "artifacts" {
  bucket = aws_s3_bucket.artifacts.id

  rule {
    id     = "expire-artifacts"
    status = "Enabled"

    filter {}

    expiration {
      days = 30
    }

    abort_incomplete_multipart_upload {
      days_after_initiation = 1
    }
  }
}`;

const pipelineSource = `resource "aws_codepipeline" "this" {
  name          = "my-portfolio"
  pipeline_type = "V2"

  trigger {
    provider_type = "CodeStarSourceConnection"

    git_configuration {
      source_action_name = "Source"

      push {
        branches {
          includes = ["master"]
        }

        file_paths {
          excludes = ["infra/**"]
        }
      }
    }
  }

  stage {
    name = "Source"

    action {
      name             = "Source"
      category         = "Source"
      owner            = "AWS"
      provider         = "CodeStarSourceConnection"
      version          = "1"
      namespace        = "SourceVariables"
      output_artifacts = ["SourceArtifact"]

      configuration = {
        ConnectionArn        = aws_codeconnections_connection.github.arn
        FullRepositoryId     = "heyitsmeharv/my-portfolio"
        BranchName           = "master"
        OutputArtifactFormat = "CODE_ZIP"
      }
    }
  }
}`;

const testStage = `stage {
  name = "Test"

  action {
    name            = "Test"
    category        = "Test"
    provider        = "CodeBuild"
    input_artifacts = ["SourceArtifact"]

    configuration = {
      ProjectName = aws_codebuild_project.this["test"].name
    }
  }

  action {
    name            = "Scan"
    category        = "Test"
    provider        = "CodeBuild"
    input_artifacts = ["SourceArtifact"]

    configuration = {
      ProjectName = aws_codebuild_project.this["scan"].name
    }
  }
}`;

const testBuildspec = `version: 0.2

env:
  variables:
    HUSKY: "0"

phases:
  install:
    runtime-versions:
      nodejs: 24
    commands:
      - npm ci

  build:
    commands:
      - npm test`;

const scanBuildspec = `install:
  commands:
    - curl -sSfLO "$BASE/gitleaks_\${GITLEAKS_VERSION}_linux_x64.tar.gz"
    - curl -sSfLO "$BASE/gitleaks_\${GITLEAKS_VERSION}_checksums.txt"
    - grep " $TARBALL\\$" "gitleaks_\${GITLEAKS_VERSION}_checksums.txt" | sha256sum -c -

build:
  commands:
    - gitleaks dir . --redact --no-banner
    - npm audit --audit-level=high
    - npm ci
    - npm run lint
    - npm run format:check`;

const codebuildProject = `resource "aws_codebuild_project" "this" {
  for_each = local.projects

  name          = "my-portfolio-\${each.key}"
  service_role  = aws_iam_role.codebuild[each.key].arn
  build_timeout = 10

  source {
    type      = "CODEPIPELINE"
    buildspec = each.value.buildspec
  }

  environment {
    compute_type = "BUILD_GENERAL1_SMALL"
    image        = "aws/codebuild/amazonlinux-x86_64-standard:5.0"
    type         = "LINUX_CONTAINER"

    dynamic "environment_variable" {
      for_each = each.key == "build" ? var.build_environment : {}

      content {
        name  = environment_variable.key
        value = environment_variable.value
      }
    }
  }
}`;

const buildBuildspec = `build:
  commands:
    - npm run build
    - printf '{"commit":"%s"}\\n' "$COMMIT_ID" > dist/version.json

artifacts:
  base-directory: dist
  files:
    - "**/*"`;

const commitIdVariable = `EnvironmentVariables = jsonencode([
  { name = "COMMIT_ID", value = "#{SourceVariables.CommitId}", type = "PLAINTEXT" },
])`;

const deployBuildspec = `- cd "$CODEBUILD_SRC_DIR_BuildArtifact"

# 1. Hashed JS and CSS
- aws s3 sync assets "s3://$BUCKET/assets"
    --cache-control "public,max-age=31536000,immutable"

# 2. Everything else except index.html, removing files no longer in the build
- aws s3 sync . "s3://$BUCKET" --delete
    --exclude "assets/*" --exclude "index.html"
    --cache-control "public,max-age=300"

# 3. index.html last
- aws s3 cp index.html "s3://$BUCKET/index.html" --cache-control "no-cache"

# 4. Invalidate, and wait for it to finish
- INVALIDATION_ID=$(aws cloudfront create-invalidation
    --distribution-id "$DISTRIBUTION_ID"
    --paths "/index.html" "/version.json"
    --query Invalidation.Id --output text)
- aws cloudfront wait invalidation-completed
    --distribution-id "$DISTRIBUTION_ID" --id "$INVALIDATION_ID"`;

const testAction = `action {
  name      = "Test"
  category  = "Test"
  provider  = "CodeBuild"
  run_order = 2

  configuration = {
    ProjectName = aws_codebuild_project.this["e2e"].name
    EnvironmentVariables = jsonencode([
      { name = "SITE_HOST", value = stage.value.site_host, type = "PLAINTEXT" },
      { name = "CLOUDFRONT_DOMAIN", value = stage.value.cloudfront_domain, type = "PLAINTEXT" },
      { name = "COMMIT_ID", value = "#{SourceVariables.CommitId}", type = "PLAINTEXT" },
      { name = "SKIP_BETA_ONLY", value = tostring(!stage.value.run_beta_only_tests), type = "PLAINTEXT" },
    ])
  }
}`;

const playwrightConfig = `const { SITE_HOST, CLOUDFRONT_DOMAIN, SKIP_BETA_ONLY } = process.env;

export default defineConfig({
  testDir: "tests",
  grepInvert: SKIP_BETA_ONLY === "true" ? /@beta-only/ : undefined,
  retries: 2,
  use: {
    baseURL: \`https://\${SITE_HOST}\`,
    launchOptions: {
      args: [\`--host-resolver-rules=MAP \${SITE_HOST} \${CLOUDFRONT_DOMAIN}\`],
    },
  },
});`;

const versionTest = `test("version.json is this build, not an older cached one", async ({
  page,
}) => {
  const response = await page.goto("/version.json");

  expect(response.status()).toBe(200);
  expect((await response.json()).commit).toBe(COMMIT_ID);
});`;

const contactTest = `test.describe("contact form", { tag: "@beta-only" }, () => {
  test("opens, says it only sends from live, and closes", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Get in Touch", exact: true }).first().click();

    const dialog = page.getByRole("dialog");
    const send = dialog.getByRole("button", { name: "SEND MESSAGE" });
    await expect(send).toBeDisabled();

    // ...fill in the name, email and message

    await expect(send).toBeEnabled();
    await send.click();
    await expect(
      dialog.getByText("The contact form only sends messages from www.heyitsmeharv.com."),
    ).toBeVisible();
  });
});`;

const liveTarget = `{
  name                = "live"
  bucket_name         = module.site_live.bucket_name
  distribution_id     = module.site_live.distribution_id
  cloudfront_domain   = module.site_live.domain_name
  site_host           = "www.heyitsmeharv.com"
  rollback_on_failure = true
}`;

const rollbackBlock = `dynamic "on_failure" {
  for_each = stage.value.rollback_on_failure ? [1] : []

  content {
    result = "ROLLBACK"
  }
}`;

const MigratingToAWS = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
    Analytics.pageview("/blog/migrating-to-aws");
    Analytics.track("blog_page_viewed", { slug: "migrating-to-aws" });
  }, []);

  return (
    <PageWrapper>
      <PostContainer>
        <PostBackLink />

        <HeaderRow>
          <PageTitle>Migrating to AWS</PageTitle>
          <IconWrapper>
            <HeaderIcon>
              <AWSSVG />
            </HeaderIcon>
            <HeaderIcon>
              <AWSS3SVG />
            </HeaderIcon>
            <HeaderIcon>
              <AWSCloudfrontSVG />
            </HeaderIcon>
            <HeaderIcon>
              <AWSCodePipelineSVG />
            </HeaderIcon>
            <HeaderIcon>
              <AWSCodeBuildSVG />
            </HeaderIcon>
          </IconWrapper>
        </HeaderRow>

        <Paragraph>
          This idea has been on my mind for a while and I'm finally getting
          around to it. I want to migrate my portfolio off of Netlify and onto
          AWS, and a good excuse to build my own deployment pipeline. This is by
          no means perfect or the only way to do it, it's just the way I've gone
          about it, from my own professional experience and research. Hopefully
          it's something I can come back to reference when doing other migration
          work for other projects.
        </Paragraph>

        <SectionHeading>Why Move Away From Netlify</SectionHeading>

        <Paragraph>
          I put this off for a long time, mainly because it doesn't really solve
          any problems. Netlify has been perfectly fine for hosting my
          portfolio, and it's free. But it felt like a good excuse to work
          through what a migration actually involves, and how to build a
          deployment pipeline in AWS. At the very least, I'll end up with full
          control over how my site is built and deployed.
        </Paragraph>

        <Paragraph>
          The decisions made were primarily based on cost as Netlify doesn't
          cost me anything, so I didn't want to be paying more than a few pounds
          a month for the same thing in AWS, ideally nothing at all.
        </Paragraph>

        <SectionHeading>Scope Overview</SectionHeading>

        <Paragraph>
          I thought the easiest way to scope the migration was to list
          everything Netlify does for me, then work out how I'd do each of them
          in AWS. Netlify does quite a lot: build on push, a CDN, an HTTPS
          certificate, the SPA rewrite in{" "}
          <InlineHighlight>netlify.toml</InlineHighlight>, the HSTS header,
          environment variables, deploy previews and one-click rollback.
        </Paragraph>

        <SubSectionHeading>Breakdown:</SubSectionHeading>

        <TextList>
          <TextListItem>
            <Strong>Domain</Strong> - The domain will need to point to the new
            AWS infrastructure. I bought my domain through Namecheap, and I'm
            keeping Namecheap as my DNS provider, mainly because my email
            forwarding depends on it. I could move the DNS to Route 53, or
            transfer the domain itself, but neither is really needed for this.
          </TextListItem>
          <TextListItem>
            <Strong>Hosting</Strong> - S3 will store the built files in a
            private bucket. Only CloudFront will have access to this.
          </TextListItem>
          <TextListItem>
            <Strong>Content Delivery</Strong> - CloudFront will serve the
            website over HTTPS. It also needs to handle a couple of things
            Netlify was doing behind the scenes: sending every page route to{" "}
            <InlineHighlight>index.html</InlineHighlight> so refreshing a blog
            post doesn't return a 404, and adding security headers like HSTS.
            After each deployment, the cache needs invalidating so the latest
            version is actually served.
          </TextListItem>
          <TextListItem>
            <Strong>Deployment Pipeline</Strong> - Netlify builds and deploys
            whenever I push to GitHub. In AWS, CodePipeline will watch the
            repository through a GitHub connection and start on every push, and
            CodeBuild will test the site, build it and sync the files to S3.
          </TextListItem>
          <TextListItem>
            <Strong>Environments</Strong> - Netlify deploys straight to
            production. I want each build to go to a beta site first, and only
            reach the live site once it has passed its checks there. I also
            don't want beta touching the APIs behind the site (likes, analytics
            and the contact form), so testing on beta never messes with the
            production data.
          </TextListItem>
        </TextList>

        <SectionHeading>End to End Flow</SectionHeading>

        <Paragraph>
          Here's the whole flow, from pushing a change to it being deployed:
        </Paragraph>

        <CodeBlockWithCopy
          compact
          code={renderArchitexter(pipelineFlow, "tree")}
        />

        <Paragraph>
          Each step only runs if the one before it succeeded. If any step fails,
          the pipeline stops there and nothing is deployed.
        </Paragraph>

        <SubSectionHeading>Step 1: Pushing a Change</SubSectionHeading>
        <Paragraph>
          Everything starts with a push to the{" "}
          <InlineHighlight>master</InlineHighlight> branch on GitHub. A
          CodeConnections connection links my GitHub account to AWS, and the
          pipeline has a trigger that watches for pushes to that branch.
        </Paragraph>

        <SubSectionHeading>Step 2: Source</SubSectionHeading>
        <Paragraph>
          CodePipeline fetches the commit, zips it, and stores the zip in its
          own S3 bucket, called the artifact bucket. That zip is the{" "}
          <InlineHighlight>SourceArtifact</InlineHighlight>.
        </Paragraph>
        <Paragraph>
          Everything in the artifact bucket is kept for 30 days, then a
          lifecycle rule deletes it. I went with 30 days because it's long
          enough to roll back to any recent release, and if I ever need to go
          back further than a month, I can check out the commit from GitHub and
          build it again.
        </Paragraph>

        <SubSectionHeading>Step 3: Test</SubSectionHeading>
        <Paragraph>
          CodeBuild starts a fresh container, downloads the{" "}
          <InlineHighlight>SourceArtifact</InlineHighlight> and unzips it. It
          installs the packages with <InlineHighlight>npm ci</InlineHighlight>{" "}
          and runs the tests with Vitest. The site is already built with Vite,
          so Vitest made the most sense as the test runner. The tests run before
          anything is built, so a failing test stops the pipeline straight away.
        </Paragraph>

        <SubSectionHeading>Step 4: Scan</SubSectionHeading>
        <Paragraph>
          At the same time as the tests, a second CodeBuild action checks the
          code for three kinds of problems:
        </Paragraph>
        <TextList>
          <TextListItem>
            <Strong>Secrets</Strong> - a secret scanner looks through the code
            for things like access keys that were committed by mistake.
          </TextListItem>
          <TextListItem>
            <Strong>Vulnerable packages</Strong> -{" "}
            <InlineHighlight>npm audit</InlineHighlight> checks every installed
            package against a database of known security issues.
          </TextListItem>
          <TextListItem>
            <Strong>Code quality</Strong> - ESLint looks for mistakes such as
            unused variables and broken React hook rules, and Prettier checks
            that every file is formatted consistently.
          </TextListItem>
        </TextList>

        <SubSectionHeading>Step 5: Build</SubSectionHeading>
        <Paragraph>
          Once the tests and the scan have both passed, CodeBuild installs the
          packages again in a fresh container and builds the site with Vite. The{" "}
          <InlineHighlight>VITE_</InlineHighlight> environment variables are set
          here, because Vite writes their values into the built files. The build
          also writes a small <InlineHighlight>version.json</InlineHighlight>{" "}
          containing the commit ID, so I can check exactly which build a site is
          serving. The <InlineHighlight>dist/</InlineHighlight> folder is zipped
          back into the artifact bucket as the{" "}
          <InlineHighlight>BuildArtifact</InlineHighlight>.
        </Paragraph>

        <SubSectionHeading>Step 6: Beta</SubSectionHeading>
        <Paragraph>
          The <InlineHighlight>BuildArtifact</InlineHighlight> is copied to the
          beta S3 bucket, which sits behind its own CloudFront distribution. The
          order matters here: the JavaScript and CSS files go first, and{" "}
          <InlineHighlight>index.html</InlineHighlight> goes last. Until the new{" "}
          <InlineHighlight>index.html</InlineHighlight> lands, visitors still
          load the old one, which points at the old files, and those are still
          there. CloudFront is then told to drop its cached copy of{" "}
          <InlineHighlight>index.html</InlineHighlight>.
        </Paragraph>
        <Paragraph>
          Then Playwright opens beta in a real browser and clicks around it. It
          checks that <InlineHighlight>version.json</InlineHighlight> matches
          the commit being deployed, that the pages load with all their
          JavaScript and CSS, and that the navigation, blog search, language,
          theme and contact form all still work. The{" "}
          <InlineHighlight>version.json</InlineHighlight> check proves beta is
          serving this build, not an older cached one.
        </Paragraph>

        <SubSectionHeading>Step 7: Live</SubSectionHeading>
        <Paragraph>
          The same <InlineHighlight>BuildArtifact</InlineHighlight> is deployed
          to the live bucket the same way, and the same tests run against the
          live site, apart from the contact form, which would send me a real
          email. If they fail, CodePipeline rolls the stage back by redeploying
          the files from the last run that succeeded, which is my replacement
          for Netlify's rollback.
        </Paragraph>
        <Paragraph>
          Finally, I get an email. A successful run sends one when it finishes,
          and a failure sends one saying which stage failed. Both come through
          an SNS topic that my email address is subscribed to.
        </Paragraph>

        <SectionHeading>Certificates</SectionHeading>

        <Paragraph>
          AWS CloudFront comes with a Distribution domain name which looks
          something like{" "}
          <InlineHighlight>d1234abcd.cloudfront.net</InlineHighlight> . I would
          like to carry over my custom DNS so that requires some
          reconfiguration. There are two kinds of records that I'll need to add
          in my domain provider, Namecheap.
        </Paragraph>

        <TextList>
          <TextListItem>
            <Strong>A record</Strong> - points a name straight at an IP address.
            For example, <InlineHighlight>heyitsmeharv.com</InlineHighlight> →{" "}
            <InlineHighlight>13.32.145.10</InlineHighlight>.
          </TextListItem>
          <TextListItem>
            <Strong>CNAME record</Strong> - points a name at another name, like
            a forwarding address. For example,{" "}
            <InlineHighlight>beta.heyitsmeharv.com</InlineHighlight> →{" "}
            <InlineHighlight>d1234abcd.cloudfront.net</InlineHighlight>. The
            browser then looks up that second name to get the actual address.
            This is really useful with CloudFront, because its IP addresses
            change all the time, but AWS keeps the{" "}
            <InlineHighlight>cloudfront.net</InlineHighlight> name up to date
            for me.
          </TextListItem>
        </TextList>

        <Paragraph>
          DNS gets the browser to the right place, but it doesn't prove the
          place is genuine, so I will need a certificate. When a browser
          connects to a site over HTTPS, the site shows a certificate that says
          "I'm heyitsmeharv.com", signed by an organisation the browser already
          trusts, called a certificate authority. The certificate is also what's
          used to set up the encrypted connection, which is the padlock and the
          "S" in HTTPS. Without a valid certificate for the exact domain, the
          browser shows a full-page "Your connection is not private".
        </Paragraph>

        <SubSectionHeading>Requesting the Certificate</SubSectionHeading>

        <Paragraph>
          I would need to use AWS Certificate Manager (ACM) which issues
          certificates for free when they're used with CloudFront.
        </Paragraph>

        <Banner title="Region Bound" type="info">
          <Paragraph>
            CloudFront is a global service, so it doesn't run in a region. AWS
            set it up to only read certificates from{" "}
            <InlineHighlight>us-east-1</InlineHighlight>, so the certificate has
            to be requested there, even though everything else I run is in{" "}
            <InlineHighlight>eu-west-2</InlineHighlight>. That's why the code
            below has a second AWS provider pointed at{" "}
            <InlineHighlight>us-east-1</InlineHighlight>, used just for the
            certificate.
          </Paragraph>
        </Banner>

        <CodeBlockWithCopy compact code={certificateModule} />

        <TextList>
          <TextListItem>
            <InlineHighlight>domain_name</InlineHighlight> and{" "}
            <InlineHighlight>subject_alternative_names</InlineHighlight> - one
            certificate covers the bare domain,{" "}
            <InlineHighlight>www</InlineHighlight> and{" "}
            <InlineHighlight>beta</InlineHighlight>, so live and beta can share
            it.
          </TextListItem>
          <TextListItem>
            <InlineHighlight>validation_method = "DNS"</InlineHighlight> - I
            prove I own the domain by adding DNS records, rather than by
            answering an email.
          </TextListItem>
          <TextListItem>
            <InlineHighlight>create_before_destroy</InlineHighlight> - if the
            certificate ever has to be replaced, the new one is created before
            the old one is removed, so CloudFront always has one to use.
          </TextListItem>
        </TextList>

        <SubSectionHeading>Proving I Own the Domain</SubSectionHeading>

        <Paragraph>
          Applying this requests the certificate, and ACM replies with one CNAME
          record per domain. If my DNS was in Route 53, Terraform could create
          those records itself, but mine is at Namecheap, so I added them by
          hand.
        </Paragraph>

        <PostImage
          src={dnsValidationRecords}
          alt="The three ACM validation CNAME records being added in Namecheap's Advanced DNS"
        />

        <SubSectionHeading>Attaching It to Beta</SubSectionHeading>

        <Paragraph>
          Terraform counts the certificate as created as soon as it's requested,
          but it stays <InlineHighlight>Pending</InlineHighlight> until ACM has
          found those records, and CloudFront won't accept a certificate that
          hasn't been issued yet. So there's one more resource,{" "}
          <InlineHighlight>aws_acm_certificate_validation</InlineHighlight>,
          which doesn't create anything in AWS. All it does is make Terraform
          wait until the certificate is issued. The distribution takes the
          certificate from that resource rather than from the certificate
          itself, so it can't be attached too early. Once it's issued, the beta
          distribution can answer on{" "}
          <InlineHighlight>beta.heyitsmeharv.com</InlineHighlight>:
        </Paragraph>

        <CodeBlockWithCopy compact code={betaDomain} />

        <Paragraph>
          <InlineHighlight>sni-only</InlineHighlight> means CloudFront picks the
          certificate based on the domain the browser asks for, which every
          modern browser supports, and it costs nothing.{" "}
          <InlineHighlight>TLSv1.2_2021</InlineHighlight> turns off old versions
          of TLS.
        </Paragraph>

        <SectionHeading>
          Hosting: A Private Bucket Behind CloudFront
        </SectionHeading>

        <Paragraph>
          S3 can host a website by itself, but the website endpoint only speaks
          HTTP and the bucket has to be public, which I didn't want. Instead,
          the bucket stays private:
        </Paragraph>

        <CodeBlockWithCopy compact code={privateBucket} />

        <Paragraph>
          The public access block turns on all four of S3's settings for
          refusing public access, so nothing in the bucket can accidentally be
          made public. <InlineHighlight>BucketOwnerEnforced</InlineHighlight>{" "}
          turns off per-file permissions (ACLs), so the bucket policy is the
          only thing that decides who can read it.
        </Paragraph>

        <Paragraph>
          CloudFront gets in with Origin Access Control. With{" "}
          <InlineHighlight>signing_behavior = "always"</InlineHighlight>,
          CloudFront signs every request it sends to S3, so S3 can tell the
          request came from CloudFront:
        </Paragraph>

        <CodeBlockWithCopy compact code={originAccessControl} />

        <Paragraph>
          The bucket policy then only allows requests from the CloudFront
          service, and the <InlineHighlight>AWS:SourceArn</InlineHighlight>{" "}
          condition narrows that down to this one distribution. Any other
          CloudFront distribution, even one in my own account, can't read it:
        </Paragraph>

        <CodeBlockWithCopy compact code={bucketPolicy} />

        <Paragraph>
          The second statement gives CloudFront{" "}
          <InlineHighlight>s3:ListBucket</InlineHighlight>. Without it, S3
          answers a request for a missing file with 403 Forbidden rather than
          404 Not Found, because it won't tell anyone without list permission
          whether a file exists. A 403 for a missing file would make problems a
          lot harder to spot, because it looks like a permissions issue rather
          than a file that isn't there.
        </Paragraph>

        <Paragraph>The distribution ties it all together:</Paragraph>

        <CodeBlockWithCopy compact code={distribution} />

        <TextList>
          <TextListItem>
            <InlineHighlight>default_root_object</InlineHighlight> - a request
            for <InlineHighlight>/</InlineHighlight> is served{" "}
            <InlineHighlight>index.html</InlineHighlight>.
          </TextListItem>
          <TextListItem>
            <InlineHighlight>price_class = "PriceClass_All"</InlineHighlight> -
            which edge locations serve the site. Edge locations are the data
            centres CloudFront caches copies of the site in, so visitors get it
            from somewhere close to them.
          </TextListItem>
          <TextListItem>
            <InlineHighlight>origin</InlineHighlight> - the private bucket,
            reached through the Origin Access Control above.
          </TextListItem>
          <TextListItem>
            <InlineHighlight>
              viewer_protocol_policy = "redirect-to-https"
            </InlineHighlight>{" "}
            - anyone arriving over HTTP is sent to HTTPS.
          </TextListItem>
          <TextListItem>
            <InlineHighlight>allowed_methods</InlineHighlight> - only{" "}
            <InlineHighlight>GET</InlineHighlight> and{" "}
            <InlineHighlight>HEAD</InlineHighlight>, which are the methods for
            fetching something. The site does have interactive parts, like likes
            and the contact form, but those requests never go through this
            distribution. The browser sends them straight to my APIs, which have
            their own addresses. So nothing should ever be sending data to the
            site itself, and CloudFront turns away anything that tries.
          </TextListItem>
          <TextListItem>
            <InlineHighlight>compress</InlineHighlight> - CloudFront compresses
            files before sending them, so they download faster.
          </TextListItem>
          <TextListItem>
            <InlineHighlight>cache_policy_id</InlineHighlight> - AWS's managed{" "}
            <InlineHighlight>CachingOptimized</InlineHighlight> policy, which
            caches files at the edge for up to a day by default.
          </TextListItem>
          <TextListItem>
            <InlineHighlight>response_headers_policy_id</InlineHighlight> and{" "}
            <InlineHighlight>function_association</InlineHighlight> - the
            security headers and the routing function, covered below.
          </TextListItem>
          <TextListItem>
            <InlineHighlight>web_acl_id</InlineHighlight> - a firewall in front
            of the distribution, which is what lets it go on CloudFront's free
            plan. That's covered at the end of this section.
          </TextListItem>
        </TextList>

        <SubSectionHeading>Routing a Single-Page App</SubSectionHeading>

        <Paragraph>
          The site is a single-page app. There is one{" "}
          <InlineHighlight>index.html</InlineHighlight>, and React works out
          which page to show from the URL. A path like{" "}
          <InlineHighlight>/blog/migrating-to-aws</InlineHighlight> has no file
          in the bucket, so without help, refreshing a blog post would return a
          404. On Netlify, this was the only rule in{" "}
          <InlineHighlight>netlify.toml</InlineHighlight>: send everything to{" "}
          <InlineHighlight>/</InlineHighlight>.
        </Paragraph>

        <Paragraph>
          A common way to do this on CloudFront is to turn every 403 and 404
          error into <InlineHighlight>index.html</InlineHighlight> with a 200
          status. The problem with that approach (which Netlify's rule also had)
          is that a missing JavaScript file comes back as{" "}
          <InlineHighlight>index.html</InlineHighlight> with a 200 too, and the
          browser fails trying to run HTML as code. So instead, I went with a
          small CloudFront Function that runs on every request:
        </Paragraph>

        <CodeBlockWithCopy compact code={spaRewrite} />

        <Paragraph>
          It looks at the last part of the path. If there's no dot in it, it's a
          page, so the request is rewritten to{" "}
          <InlineHighlight>/index.html</InlineHighlight>. Anything that looks
          like a file is left alone, so a file that's really missing still gets
          a 404. The function is its own resource, and{" "}
          <InlineHighlight>publish = true</InlineHighlight> makes each change
          live straight away:
        </Paragraph>

        <CodeBlockWithCopy compact code={spaRewriteFunction} />

        <Paragraph>
          The distribution runs it at{" "}
          <InlineHighlight>viewer-request</InlineHighlight>, which is as soon as
          a request arrives and before CloudFront checks its cache. A nice
          feature is that CloudFront can run a function against a test request
          without deploying anything, which is a quick way to check it works:
        </Paragraph>

        <CodeBlockWithCopy compact code={spaRewriteTest} />

        <SubSectionHeading>Error Pages</SubSectionHeading>

        <Paragraph>
          A mistyped page like <InlineHighlight>/blog/nope</InlineHighlight> is
          rewritten to <InlineHighlight>index.html</InlineHighlight>, and React
          shows the site's own 404 page. A missing file or an error reaching S3
          never gets that far, and CloudFront would show S3's raw XML error. So
          instead I'll use plain HTML pages for{" "}
          <InlineHighlight>404</InlineHighlight>,{" "}
          <InlineHighlight>500</InlineHighlight>,{" "}
          <InlineHighlight>502</InlineHighlight>,{" "}
          <InlineHighlight>503</InlineHighlight> and{" "}
          <InlineHighlight>504</InlineHighlight> in the{" "}
          <InlineHighlight>public</InlineHighlight> folder, each saying what
          went wrong, and Vite copies them into the build as they are.
        </Paragraph>

        <Paragraph>
          The map lists each error code with the page to show and how long to
          cache it, and a <InlineHighlight>dynamic</InlineHighlight> block turns
          each entry into an error response on the distribution:
        </Paragraph>

        <CodeBlockWithCopy compact code={errorPages} />

        <Paragraph>
          <InlineHighlight>response_code</InlineHighlight> is the same as{" "}
          <InlineHighlight>error_code</InlineHighlight>, so the visitor still
          gets the real status code, and browsers, search engines and my own
          checks can tell an error from a normal page. 5xx errors are only
          cached for 10 seconds, so a brief problem reaching S3 doesn't keep
          showing the error page after it has cleared.
        </Paragraph>

        <SubSectionHeading>Security Headers</SubSectionHeading>

        <Paragraph>
          Netlify added a{" "}
          <InlineHighlight>Strict-Transport-Security</InlineHighlight> header to
          every response without me having to do anything. CloudFront doesn't
          add any headers unless you ask it to, which is done with a response
          headers policy.
        </Paragraph>

        <Paragraph>
          Security headers are extra lines the server adds to each response.
          Each one tells the browser a rule to follow. HSTS (HTTP Strict
          Transport Security) is the main one. Without it, someone typing{" "}
          <InlineHighlight>heyitsmeharv.com</InlineHighlight> sends their first
          request over plain, unencrypted HTTP before being redirected to HTTPS,
          and that first request could be intercepted. With it, the browser
          remembers to only use HTTPS for my domain, so after the first visit
          there's no unencrypted request left to intercept.
        </Paragraph>

        <CodeBlockWithCopy compact code={securityHeaders} />

        <TextList>
          <TextListItem>
            <InlineHighlight>Strict-Transport-Security</InlineHighlight> - tells
            browsers to only use HTTPS for my domain for the next year, the same
            as Netlify sent.
          </TextListItem>
          <TextListItem>
            <InlineHighlight>X-Content-Type-Options</InlineHighlight> - stops
            browsers guessing a file's type from its contents, which can be used
            to run a file as something it isn't.
          </TextListItem>
          <TextListItem>
            <InlineHighlight>X-Frame-Options</InlineHighlight> - stops other
            sites putting mine inside a frame.
          </TextListItem>
          <TextListItem>
            <InlineHighlight>Referrer-Policy</InlineHighlight> - when someone
            follows a link off my site, the other site only sees my domain, not
            the full page address.
          </TextListItem>
        </TextList>

        <Paragraph>
          Beta needs one more header,{" "}
          <InlineHighlight>X-Robots-Tag: noindex</InlineHighlight>, which tells
          search engines not to list a copy of my site. CloudFront Functions can
          run on the way out as well as on the way in, so beta gets a second,
          tiny function that adds the header to every response:
        </Paragraph>

        <CodeBlockWithCopy compact code={noindexFunction} />

        <Paragraph>
          It only exists when <InlineHighlight>noindex</InlineHighlight> is set,
          and runs at <InlineHighlight>viewer-response</InlineHighlight>, just
          before the response goes back to the browser:
        </Paragraph>

        <CodeBlockWithCopy compact code={noindexAssociation} />

        <SubSectionHeading>CloudFront Configuration</SubSectionHeading>

        <Paragraph>
          CloudFront is pay-as-you-go by default. I put both distributions on
          CloudFront's flat-rate Free plan instead, which never charges for
          going over its allowance, so a sudden flood of traffic can't turn into
          a surprise bill. Each distribution on the plan needs a web ACL, which
          is AWS WAF's name for a firewall, and the firewall is free on the plan
          too, so I gave it two rules:
        </Paragraph>

        <CodeBlockWithCopy compact code={webAcl} />

        <TextList>
          <TextListItem>
            <InlineHighlight>rate-limit</InlineHighlight> - blocks any single IP
            address that makes more than 1,000 requests in 5 minutes. Opening
            one page fires off dozens of requests for the JavaScript, CSS and
            images, so at first a few busy visits could have added up quickly.
            Vite puts all of those files under{" "}
            <InlineHighlight>/assets/</InlineHighlight>, so the{" "}
            <InlineHighlight>scope_down_statement</InlineHighlight> leaves them
            out, and only requests for the pages themselves count. That makes
            the limit roughly 1,000 page loads, which only something automated
            should ever hit.
          </TextListItem>
          <TextListItem>
            <InlineHighlight>aws-ip-reputation</InlineHighlight> - AWS's own
            list of IP addresses known for bots, scanners and other abuse.
          </TextListItem>
          <TextListItem>
            <InlineHighlight>scope = "CLOUDFRONT"</InlineHighlight> - like the
            certificate, a web ACL for CloudFront has to be created in{" "}
            <InlineHighlight>us-east-1</InlineHighlight>, so it uses the same
            second provider.
          </TextListItem>
        </TextList>

        <Paragraph>
          The subscription then puts the distribution and its web ACL on the
          Free plan:
        </Paragraph>

        <CodeBlockWithCopy compact code={pricingPlan} />

        <Paragraph>
          The firewall is only free while the plan is active, so both are
          switched on and off together by one setting in the module,{" "}
          <InlineHighlight>flat_rate_plan</InlineHighlight>.
        </Paragraph>

        <SectionHeading>Beta and Live</SectionHeading>

        <Paragraph>
          This is where having the site as its own Terraform module helps. Live
          is just a second call to the same module as beta, with a few
          differences:
        </Paragraph>

        <CodeBlockWithCopy compact code={siteLive} />

        <TextList>
          <TextListItem>
            <InlineHighlight>aliases</InlineHighlight> - live answers on both{" "}
            <InlineHighlight>www.heyitsmeharv.com</InlineHighlight> and the bare
            domain. The certificate already covers both.
          </TextListItem>
          <TextListItem>
            <InlineHighlight>canonical_host</InlineHighlight> - only one of them
            serves the site. The other redirects to it.
          </TextListItem>
          <TextListItem>
            No <InlineHighlight>noindex</InlineHighlight>, so search engines can
            list it, and no <InlineHighlight>force_destroy</InlineHighlight>, so
            Terraform refuses to delete the live bucket while it still has files
            in it.
          </TextListItem>
        </TextList>

        <SubSectionHeading>Redirecting the Bare Domain</SubSectionHeading>

        <Paragraph>
          On Netlify, <InlineHighlight>heyitsmeharv.com</InlineHighlight>{" "}
          redirected to <InlineHighlight>www</InlineHighlight>, and I wanted to
          keep that. Serving the same site on two addresses would split search
          rankings and analytics between them. The routing function already runs
          on every request, so it might as well do the redirect too. Terraform
          puts the host name in as the first line of the function:
        </Paragraph>

        <CodeBlockWithCopy compact code={canonicalHostCode} />

        <Paragraph>
          Beta passes nothing, so its line is{" "}
          <InlineHighlight>var CANONICAL_HOST = null;</InlineHighlight> and the
          function behaves exactly as before. On live, any request for a
          different host gets a 301 to the same path on{" "}
          <InlineHighlight>www</InlineHighlight>, before anything else happens:
        </Paragraph>

        <CodeBlockWithCopy compact code={canonicalRedirect} />

        <Paragraph>
          CloudFront Functions get the query string as an object, so a small
          helper puts it back together. Without it, a link with tracking
          parameters on the bare domain would lose them on the way to{" "}
          <InlineHighlight>www</InlineHighlight>. The distribution's own{" "}
          <InlineHighlight>cloudfront.net</InlineHighlight> address is a
          different host too, so it also redirects, and there's only ever one
          address serving the site:
        </Paragraph>

        <CodeBlockWithCopy compact code={canonicalRedirectTest} />

        <SubSectionHeading>Keeping Beta Away From the APIs</SubSectionHeading>

        <Paragraph>
          The site calls three of my APIs from the browser: likes, analytics and
          the contact form, all of which I want to avoid testing showing up in
          the analytics. Without that change, the APIs only accept requests from{" "}
          <InlineHighlight>www.heyitsmeharv.com</InlineHighlight>, so on beta
          every call would fail with a CORS error.
        </Paragraph>

        <Paragraph>
          I didn't want beta showing those errors so the site checks where it's
          running before it calls anything:
        </Paragraph>

        <CodeBlockWithCopy compact code={liveSiteCheck} />

        <Paragraph>
          Beta and live run exactly the same build, so this can't be a build
          setting. It has to be decided in the browser, from the host the page
          was loaded from. Anywhere other than live, including{" "}
          <InlineHighlight>localhost</InlineHighlight>:
        </Paragraph>

        <TextList>
          <TextListItem>
            <Strong>Likes</Strong> - the like button and the like counts aren't
            shown at all.
          </TextListItem>
          <TextListItem>
            <Strong>Analytics</Strong> - nothing is sent.
          </TextListItem>
          <TextListItem>
            <Strong>Contact form</Strong> - the form still checks what's been
            typed, then says it only sends from the live site, instead of
            sending.
          </TextListItem>
        </TextList>

        <Paragraph>
          The APIs themselves didn't need changing, and they still only accept
          the live site.
        </Paragraph>

        <SectionHeading>Building the Pipeline</SectionHeading>

        <Paragraph>
          Each step above is a stage in one CodePipeline. I didn't want one big
          CodeBuild job doing everything, so every stage that does any work has
          its own CodeBuild project with its own IAM role, and each role can
          only touch what its stage needs. Only the build can write the{" "}
          <InlineHighlight>BuildArtifact</InlineHighlight>, and beta and live
          each have their own deploy project that can only write to its own
          bucket, so a beta deploy can't touch live. It also means every step
          gets its own CloudWatch log group, kept for 30 days, so when something
          fails I know exactly where to look.
        </Paragraph>

        <SubSectionHeading>Source</SubSectionHeading>

        <Paragraph>
          CodePipeline reaches GitHub through a CodeConnections connection:
        </Paragraph>

        <CodeBlockWithCopy compact code={githubConnectionCode} />

        <Paragraph>
          Terraform can create the connection, but it can't finish it. It starts
          as <InlineHighlight>Pending</InlineHighlight>, and someone has to sign
          in to GitHub once to approve it. I only gave it access to this one
          repository. After that, the connection shows as{" "}
          <InlineHighlight>Available</InlineHighlight>:
        </Paragraph>

        <PostImage
          src={githubConnection}
          alt="The my-portfolio GitHub connection showing as Available in the Developer Tools Connections page"
        />

        <Paragraph>
          CodePipeline needs somewhere to keep each run's artifacts, so it has
          its own private bucket. A lifecycle rule deletes everything after 30
          days, including the release copies covered further down:
        </Paragraph>

        <CodeBlockWithCopy compact code={artifactBucket} />

        <Paragraph>
          I went with a V2 pipeline, which only charges for the minutes its
          actions run, with the first 100 minutes each month free. The trigger
          starts it on every push to <InlineHighlight>master</InlineHighlight>,
          except pushes that only change{" "}
          <InlineHighlight>infra/</InlineHighlight>, because I'd rather
          infrastructure changes go through Terraform than the pipeline:
        </Paragraph>

        <CodeBlockWithCopy compact code={pipelineSource} />

        <TextList>
          <TextListItem>
            <InlineHighlight>OutputArtifactFormat = "CODE_ZIP"</InlineHighlight>{" "}
            - the commit's files, zipped, without the Git history. Nothing later
            needs the history.
          </TextListItem>
          <TextListItem>
            <InlineHighlight>namespace = "SourceVariables"</InlineHighlight> -
            gives the commit ID a name, so later stages can use it as{" "}
            <InlineHighlight>#{"{SourceVariables.CommitId}"}</InlineHighlight>.
          </TextListItem>
        </TextList>

        <SubSectionHeading>Test and Scan</SubSectionHeading>

        <Paragraph>
          Two actions in the same stage run side by side, and the stage only
          passes if both do. Neither needs the build, so a failing test or a
          leaked key stops the pipeline before anything is built:
        </Paragraph>

        <CodeBlockWithCopy compact code={testStage} />

        <Paragraph>
          The test project installs the packages and runs{" "}
          <InlineHighlight>npm test</InlineHighlight>. The source zip has no{" "}
          <InlineHighlight>.git</InlineHighlight> folder, so{" "}
          <InlineHighlight>HUSKY=0</InlineHighlight> stops the Git hooks trying
          to install themselves:
        </Paragraph>

        <CodeBlockWithCopy compact code={testBuildspec} />

        <Paragraph>
          The scan runs the cheapest checks first. gitleaks, the secret scanner,
          is downloaded at a fixed version and checked against the checksums
          published with that release, so a changed download fails the step. It
          runs before <InlineHighlight>npm ci</InlineHighlight>, so it scans my
          code and not everything in{" "}
          <InlineHighlight>node_modules</InlineHighlight>.{" "}
          <InlineHighlight>npm audit</InlineHighlight> only needs the lockfile,
          so it runs before the install too:
        </Paragraph>

        <CodeBlockWithCopy compact code={scanBuildspec} />

        <Paragraph>
          I set <InlineHighlight>--audit-level=high</InlineHighlight>, so the
          step fails on high and critical findings, while low and moderate ones
          still show in the log. It checks every package, including the ones
          only used to build and test, because those still run inside the build.
        </Paragraph>

        <SubSectionHeading>Build</SubSectionHeading>

        <Paragraph>
          Every stage uses the same kind of CodeBuild project, so I created them
          all from one map with <InlineHighlight>for_each</InlineHighlight>:
        </Paragraph>

        <CodeBlockWithCopy compact code={codebuildProject} />

        <TextList>
          <TextListItem>
            <InlineHighlight>BUILD_GENERAL1_SMALL</InlineHighlight> - the
            smallest build server. CodeBuild's free tier covers 100 minutes a
            month on it, and a static site doesn't need more.
          </TextListItem>
          <TextListItem>
            <InlineHighlight>amazonlinux-x86_64-standard:5.0</InlineHighlight> -
            AWS's standard image, which has Node 24, the same version Netlify
            built with.
          </TextListItem>
          <TextListItem>
            <InlineHighlight>build_timeout = 10</InlineHighlight> - a stuck
            build is stopped after 10 minutes, rather than CodeBuild's default
            of an hour, which would be billed.
          </TextListItem>
          <TextListItem>
            <InlineHighlight>environment_variable</InlineHighlight> - only the
            build project gets the <InlineHighlight>VITE_</InlineHighlight>{" "}
            variables.
          </TextListItem>
        </TextList>

        <Paragraph>
          The build itself is two commands. The commit ID comes from the Source
          stage:
        </Paragraph>

        <CodeBlockWithCopy compact code={commitIdVariable} />

        <CodeBlockWithCopy compact code={buildBuildspec} />

        <SubSectionHeading>Deploy to Beta</SubSectionHeading>

        <Paragraph>
          The deploy action takes two inputs. The{" "}
          <InlineHighlight>SourceArtifact</InlineHighlight> holds the deploy
          instructions, and the <InlineHighlight>BuildArtifact</InlineHighlight>{" "}
          holds the site, which CodeBuild unzips into its own folder:
        </Paragraph>

        <CodeBlockWithCopy compact code={deployBuildspec} />

        <Paragraph>
          The order is what keeps the site working during a deploy. The new
          JavaScript and CSS go up first. Vite puts a hash of each file's
          contents in its name, so they don't replace anything that's in use.{" "}
          <InlineHighlight>index.html</InlineHighlight> goes up last, so the
          moment it changes, every file it points at is already there. The
          second sync also deletes files that are no longer in the build, but it
          skips <InlineHighlight>assets/</InlineHighlight>. Someone who opened
          the site before the deploy may still load a lazy-loaded page from the
          old build, and that file has to still exist. Old assets are a few
          megabytes per deploy, which costs next to nothing to store.
        </Paragraph>

        <Paragraph>
          Each kind of file gets a different cache lifetime:
        </Paragraph>

        <TextList>
          <TextListItem>
            <Strong>Hashed assets</Strong> - one year, and{" "}
            <InlineHighlight>immutable</InlineHighlight>. A changed file gets a
            new name, so a cached copy can never be out of date.
          </TextListItem>
          <TextListItem>
            <Strong>index.html</Strong> -{" "}
            <InlineHighlight>no-cache</InlineHighlight>, so browsers check for a
            new one every time. It's the one file whose name never changes.
          </TextListItem>
          <TextListItem>
            <Strong>Everything else</Strong> - five minutes. Images, the error
            pages and <InlineHighlight>version.json</InlineHighlight> don't
            change often.
          </TextListItem>
        </TextList>

        <Paragraph>
          That's why the invalidation only lists two paths. The routing function
          rewrites every page to <InlineHighlight>/index.html</InlineHighlight>{" "}
          before CloudFront checks its cache, so every page on the site is
          cached as that one file. Invalidating it clears them all.{" "}
          <InlineHighlight>version.json</InlineHighlight> is invalidated so the
          tests that follow see the new one. The first 1,000 invalidation paths
          each month are free, and this uses two per deploy. The step waits for
          the invalidation to finish, because otherwise the tests could run
          against the old copy.
        </Paragraph>

        <SubSectionHeading>Proving It Works</SubSectionHeading>

        <Paragraph>
          On a single-page app, a 200 from the home page doesn't prove much.
          Every route returns <InlineHighlight>index.html</InlineHighlight> with
          a 200, even if the JavaScript it needs is missing, or if CloudFront is
          still serving last week's build. My first go at this was a shell
          script that used <InlineHighlight>curl</InlineHighlight> to check a
          few URLs. It worked, but it could only tell me the files were there,
          not whether anything actually worked when you clicked on it. So I
          swapped it for end-to-end tests with Playwright, which opens the site
          in a real browser and uses it the way a visitor would.
        </Paragraph>

        <Paragraph>
          The tests run as a second action in each deploy stage, straight after
          the deploy. If they fail, the stage fails:
        </Paragraph>

        <CodeBlockWithCopy compact code={testAction} />

        <Paragraph>
          The tests run in their own CodeBuild project with its own log group,
          and it's the only one on the Ubuntu image rather than Amazon Linux,
          because Playwright can only install the libraries Chromium needs on
          Ubuntu or Debian. Between them, the tests check:
        </Paragraph>

        <TextList>
          <TextListItem>
            <Strong>The deployed build</Strong> -{" "}
            <InlineHighlight>version.json</InlineHighlight> matches the commit,
            and the home page loads without any of its JavaScript or CSS
            failing.
          </TextListItem>
          <TextListItem>
            <Strong>Navigation</Strong> - the home page links through to the
            blog, a post and the projects, the header takes you back home, and
            an unknown page shows the 404 page.
          </TextListItem>
          <TextListItem>
            <Strong>The blog</Strong> - search narrows the posts down, the
            category filters switch on, and the next page shows different posts.
          </TextListItem>
          <TextListItem>
            <Strong>Settings</Strong> - the language and theme buttons work, and
            they're remembered after a reload.
          </TextListItem>
          <TextListItem>
            <Strong>The contact form</Strong> - send stays disabled until the
            form is filled in, and pressing it on beta shows the message that it
            only sends from live.
          </TextListItem>
        </TextList>

        <Paragraph>
          The <InlineHighlight>version.json</InlineHighlight> test is the one
          that proves CloudFront isn't still serving an older cached build:
        </Paragraph>

        <CodeBlockWithCopy compact code={versionTest} />

        <Paragraph>
          There was one problem to solve before any of it could work. The first
          live deploy happens before my domain points at CloudFront, so{" "}
          <InlineHighlight>www.heyitsmeharv.com</InlineHighlight> would still
          open the Netlify site. Chromium has a{" "}
          <InlineHighlight>--host-resolver-rules</InlineHighlight> flag that
          sends a host name to a different address, so the browser connects to
          the stage's own <InlineHighlight>cloudfront.net</InlineHighlight>{" "}
          address but still asks for the real host name. The certificate and the
          host name are still checked, as they would be for a visitor:
        </Paragraph>

        <CodeBlockWithCopy compact code={playwrightConfig} />

        <Paragraph>
          The tests also block every request that isn't to the site itself. That
          keeps the test visits out of my analytics on live, and means a slow
          third-party script can't fail a deploy and roll live back.{" "}
          <InlineHighlight>retries: 2</InlineHighlight> is there for the same
          reason, so a blip on the network gets another go.
        </Paragraph>

        <Paragraph>
          Live runs the same tests with one exception. Pressing send on the
          contact form is fine on beta, because beta never calls the APIs, but
          on live it would send me a real email after every deploy. So that test
          is tagged <InlineHighlight>@beta-only</InlineHighlight>, and live sets{" "}
          <InlineHighlight>SKIP_BETA_ONLY</InlineHighlight> to leave it out:
        </Paragraph>

        <CodeBlockWithCopy compact code={contactTest} />

        <SubSectionHeading>
          Promoting to Live and Rolling Back
        </SubSectionHeading>

        <Paragraph>
          Beta and live are both entries in one list, and the pipeline creates a
          stage for each, in order. Live gets its own deploy project but runs
          the same buildspec and the same tests. Beta sets{" "}
          <InlineHighlight>run_beta_only_tests</InlineHighlight> and live
          doesn't, and live has one extra setting:
        </Paragraph>

        <CodeBlockWithCopy compact code={liveTarget} />

        <Paragraph>
          <InlineHighlight>rollback_on_failure</InlineHighlight> adds an{" "}
          <InlineHighlight>on_failure</InlineHighlight> rule to the stage:
        </Paragraph>

        <CodeBlockWithCopy compact code={rollbackBlock} />

        <Paragraph>
          If the deploy or any of the tests fail on live, CodePipeline runs the
          stage again with the artifacts from the last run that got through it.
          That's the last build that passed its checks on live, so live goes
          back to it on its own. Beta doesn't roll back. A failure there just
          stops the pipeline before live is touched. The very first run has
          nothing to roll back to, so I'll need to keep an eye on that one.
        </Paragraph>

        <Paragraph>
          Some bad releases will pass every check, like a typo in a post or a
          broken layout. For those, the console has a{" "}
          <Strong>Start rollback</Strong> button on the Live stage, which does
          the same thing on demand. It's the closest thing to Netlify's
          one-click rollback. It can only go back as far as the artifact
          bucket's 30-day lifecycle rule, because that's where the old builds
          live.
        </Paragraph>

        <SubSectionHeading>Notifications</SubSectionHeading>

        <Paragraph>
          Netlify emailed me when a deploy failed. CodePipeline can send
          notifications to an SNS topic, but its built-in notification rules
          send the raw event as JSON, which isn't something I want to read in my
          inbox. EventBridge sees the same events and can rewrite them before
          they reach SNS, so the email arrives as plain text instead.
        </Paragraph>

        <Paragraph>
          There are two rules. The failure rule listens to each stage, because
          the stage's event says which stage failed and the whole pipeline's
          event doesn't. The success rule listens to the whole pipeline, so
          there's one email per run rather than one per stage. Each rule pulls a
          few values out of the event, like the pipeline name, the stage and the
          run's ID, and drops them into a short message. A failed scan, for
          example, tells me the pipeline failed at the Test stage, that nothing
          after it ran, and gives me a link straight to the run in the console.
        </Paragraph>

        <Paragraph>
          I need to add the email address I wish to get notified when successful
          or failed deployments happen. That's easily done by subscribing an
          address to the SNS topic.
        </Paragraph>

        <PostImage
          src={snsSubscribe}
          alt="Confirmation of subscription being added to the SNS topic"
        />

        <SectionHeading>Summary</SectionHeading>

        <Paragraph>
          So that's it. My portfolio is now built and deployed by my own
          pipeline in AWS rather than Netlify. Every push to master gets tested
          and scanned, built once, deployed to beta and checked, and only then
          goes to live. If live fails its checks, it rolls back on its own, and
          I get an email either way.
        </Paragraph>

        <Paragraph>
          Cost was the thing I cared about most, and the whole setup is built
          around free tiers, so it should cost me nothing or close to it, the
          same as Netlify. For the next steps, it might be worth covering
          porting to ECS with a load balancer and setting up x-ray tracing and
          canaries. Pending costs of course!
        </Paragraph>

        <PostLikePrompt />
      </PostContainer>
    </PageWrapper>
  );
};

export default MigratingToAWS;
