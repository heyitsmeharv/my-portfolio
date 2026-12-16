import React, { useEffect } from "react";
import styled from "styled-components";

// helpers
import { Analytics } from "../../helpers/analytics";
import {
  awsBackupTaggingPlans,
  awsBackupTaggingSelection,
  awsBackupTaggingAlerts,
  awsBackupTaggingConfigRule,
  awsBackupTaggingTagPolicy,
  awsBackupTaggingBackupPolicy,
  awsBackupTaggingRestoreTest,
  awsBackupTaggingRestoreValidation,
  awsBackupTaggingLockedVault,
  awsBackupTaggingCopyAction,
  awsBackupTaggingCopyActionPolicy,
} from "../../helpers/codeblocks";

// animations
import SlideInBottom from "../../animations/SlideInBottom";

// layout
import {
  PageWrapper,
  PostTopBar,
  PostContainer as BasePostContainer,
  HeaderRow,
  IconWrapper,
  HeaderIcon,
} from "../BlogLayout/BlogLayout";

// typography
import {
  PageTitle,
  SectionHeading,
  SubSectionHeading,
  Paragraph,
  Strong,
  TextLink,
  TextList,
  TextListItem,
  InlineHighlight,
} from "../Typography/Typography";

// icons
import {
  AWSSVG,
  AWSOrganisationsSVG,
  TerraformSVG,
} from "../../resources/styles/icons";

// components
import BackButton from "../Button/BackButton";
import Banner from "../Banner/Banner";
import Table from "../Table/Table";
import { CodeBlockWithCopy } from "../Code/Code";
import Chain from "../Visuals/Chain";
import Decision from "../Visuals/Decision";

const PostContainer = styled(BasePostContainer)`
  animation: ${SlideInBottom} 0.5s forwards;
`;

const conventionColumns = ["Backup", "Runs", "Kept for"];
const conventionData = [
  {
    Backup: "daily",
    Runs: "Every day at 01:00 UTC",
    "Kept for": "35 days",
  },
  {
    Backup: "monthly",
    Runs: "1st of the month at 02:00 UTC",
    "Kept for": "12 months",
  },
];

const enforcementColumns = ["Control", "What it does", "What it leaves open"];
const enforcementData = [
  {
    Control: "Tag policy",
    "What it does": "Rejects values other than daily or monthly",
    "What it leaves open": "Resources with no tag at all",
  },
  {
    Control: "Backup policy",
    "What it does": "Gives every account the same two plans",
    "What it leaves open": "The vault and IAM role, which must already exist",
  },
  {
    Control: "AWS Config rule",
    "What it does": "Lists instances with a missing or invalid tag",
    "What it leaves open": "It reports, it doesn't prevent",
  },
];

const lockColumns = ["", "Governance", "Compliance"];
const lockData = [
  {
    "": "Who can remove the lock",
    Governance: "Anyone with the right IAM permissions",
    Compliance: "Nobody, including root and AWS, after the grace period",
  },
  {
    "": "Grace period",
    Governance: "None, it can be changed at any time",
    Compliance: "You choose, with a minimum of 3 days",
  },
  {
    "": "Good for",
    Governance: "Stopping mistakes, and trying the setup out",
    Compliance: "Stopping an attacker with admin access",
  },
];

const AWSBackupTagging = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
    Analytics.pageview("/blog/aws-backup-tagging");
    Analytics.track("blog_page_viewed", { slug: "aws-backup-tagging" });
  }, []);

  return (
    <PageWrapper>
      <PostTopBar>
        <BackButton to="/blog" />
      </PostTopBar>

      <PostContainer>
        <HeaderRow>
          <PageTitle>AWS Backups with Tags</PageTitle>
          <IconWrapper>
            <HeaderIcon>
              <AWSSVG />
            </HeaderIcon>
            <HeaderIcon>
              <AWSOrganisationsSVG />
            </HeaderIcon>
            <HeaderIcon>
              <TerraformSVG />
            </HeaderIcon>
          </IconWrapper>
        </HeaderRow>

        <Paragraph>
          This post covers how it's possible to backup AWS resources by using a
          tagging convention and how to enforce it across multiple accounts. It
          also covers how to monitor for missing backups and how to test
          restores.
        </Paragraph>

        <SectionHeading>Why Use Tags?</SectionHeading>

        <Paragraph>
          What does almost every AWS resource have in common? You can assign
          tags to them. You would normally use tags to identify the owner,
          environment, or if it's terraformed or not which is useful but not as
          useful as being able to choose if you want to keep a backup.
        </Paragraph>

        <SectionHeading>The Convention</SectionHeading>

        <Paragraph>
          A simple convention I like to use is to have one tag,{" "}
          <InlineHighlight>Backup</InlineHighlight>, and it has two allowed
          values:
        </Paragraph>

        <Table columns={conventionColumns} data={conventionData} />

        <Paragraph>
          The value basically defines the schedule, so you can look and
          instantly know how often the resource is being backed up. It also
          tells you the most you could lose: about a day of changes on{" "}
          <InlineHighlight>daily</InlineHighlight>, and about a month on{" "}
          <InlineHighlight>monthly</InlineHighlight>. All of this is personal
          preference and I would adjust the retention periods to suit any needs.
        </Paragraph>

        <Decision
          caption="Choosing a value"
          question="If this instance disappeared, what would you need back?"
          branches={[
            {
              answer: "yesterday's data",
              outcome: "Backup: daily",
              detail: "It holds data that changes and can't be recreated.",
              tone: "ok",
            },
            {
              answer: "a working copy",
              outcome: "Backup: monthly",
              detail: "It rarely changes, but would be a pain to rebuild.",
              tone: "warn",
            },
          ]}
        />

        <SectionHeading>How AWS Backup Uses the Tag</SectionHeading>

        <Paragraph>AWS Backup splits the job into a few parts:</Paragraph>

        <TextList>
          <TextListItem>
            <Strong>Backup vault</Strong> - where the backups are stored
          </TextListItem>
          <TextListItem>
            <Strong>Backup plan</Strong> - the rules for when to run and how
            long to keep the result
          </TextListItem>
          <TextListItem>
            <Strong>Resource assignment</Strong> - which resources the plan
            applies to. This is where the tag comes in. The API and Terraform
            call it a selection
          </TextListItem>
          <TextListItem>
            <Strong>Recovery point</Strong> - a single completed backup, and the
            thing you restore from
          </TextListItem>
        </TextList>

        <Chain
          caption="From tag to backup"
          links={[
            {
              name: "Tag",
              detail: "Does the instance have Backup?",
            },
            {
              name: "Service opt-in",
              detail:
                "Is the service enabled in AWS Backup -> settings section for the region?",
            },
            {
              name: "Selection",
              detail: "Does a plan select that value?",
            },
            {
              name: "IAM role",
              detail: "Is AWS Backup allowed to create the backup?",
            },
            {
              name: "Recovery point",
              detail: "Did the job complete? Is it in AWS Backup -> vault?",
            },
          ]}
          note="If a backup is missing, work down from the top. The first three can fail without producing a failed job."
        />

        <SubSectionHeading>The Plans</SubSectionHeading>

        <Paragraph>
          Here is a snippet in terraform which defines the plan with the simple
          convention containing the schedule and retention for both daily and
          monthly backups:
        </Paragraph>

        <CodeBlockWithCopy compact code={awsBackupTaggingPlans} />

        <Paragraph>
          <InlineHighlight>start_window</InlineHighlight> is how many minutes
          AWS Backup has to start the job after the scheduled time. The schedule
          is therefore the start of a window, not an exact time.{" "}
          <InlineHighlight>delete_after</InlineHighlight> is the retention in
          days, after which AWS Backup removes the recovery point for you.
        </Paragraph>

        <SubSectionHeading>The Selection</SubSectionHeading>

        <Paragraph>
          The selection connects the tag to the plan. The daily plan picks up{" "}
          <InlineHighlight>Backup: daily</InlineHighlight> and the monthly plan
          picks up <InlineHighlight>Backup: monthly</InlineHighlight>:
        </Paragraph>

        <CodeBlockWithCopy compact code={awsBackupTaggingSelection} />

        <Paragraph>
          The role is what AWS Backup requires to do the work. The two managed
          policies let it create backups and restore from them.
        </Paragraph>

        <SectionHeading>Test your Setup</SectionHeading>

        <Paragraph>
          The weakness of using tags is that mistakes are easy to make. The
          solution isn't inherently complicated nor hard to implement but there
          are a few things that could prevent the plan from working; and it's
          better to check that the plan is working than to wait to restore from
          a backup that doesn't exist.
        </Paragraph>

        <Paragraph>
          To check that the tag triggers a backup, rather than waiting for the
          next scheduled run:
        </Paragraph>

        <TextList>
          <TextListItem>
            In the AWS Backup console, open <Strong>Settings</Strong> and check
            that EC2 is enabled for the region
          </TextListItem>
          <TextListItem>
            Tag one small test instance with{" "}
            <InlineHighlight>Backup: daily</InlineHighlight> and leave a second
            one untagged
          </TextListItem>
          <TextListItem>
            Change the <InlineHighlight>daily</InlineHighlight> schedule to
            about 15 minutes from now and apply it. Cron times are in UTC, so
            14:30 is <InlineHighlight>cron(30 14 * * ? *)</InlineHighlight>
          </TextListItem>
          <TextListItem>
            Open <Strong>Jobs</Strong> and wait for a backup job for the tagged
            instance. It can start any time within{" "}
            <InlineHighlight>start_window</InlineHighlight>, so allow up to an
            hour
          </TextListItem>
          <TextListItem>
            When it completes, open the{" "}
            <InlineHighlight>tagged-backups</InlineHighlight> vault and check
            the recovery point is there, and is set to expire in 35 days
          </TextListItem>
          <TextListItem>
            Check that the untagged instance has no job, then change the
            schedule back
          </TextListItem>
        </TextList>

        <Paragraph>
          Don't use an on-demand backup for this. It backs up the instance you
          pick directly, so it works even if the tag is wrong. If the result
          isn't what you expected, these are the usual reasons:
        </Paragraph>

        <TextList>
          <TextListItem>
            <Strong>The tag is missing or misspelled</Strong> -{" "}
            <InlineHighlight>Daily</InlineHighlight> is not{" "}
            <InlineHighlight>daily</InlineHighlight>. No plan matches, so no job
            is created.
          </TextListItem>
          <TextListItem>
            <Strong>The service isn't opted in</Strong> - AWS Backup has a
            per-region setting for each resource type, and it still applies when
            you select by tag. The tag can be perfect and the resource still
            skipped.
          </TextListItem>
          <TextListItem>
            <Strong>The tag gets removed</Strong> - new backups stop, but the
            old ones carry on expiring. Remove{" "}
            <InlineHighlight>daily</InlineHighlight> and everything looks fine
            until 35 days later, when the last recovery point is gone.
          </TextListItem>
          <TextListItem>
            <Strong>The instance and its volumes are both tagged</Strong> - an
            EC2 backup already includes the attached EBS volumes. Tagging the
            volumes as well backs them up twice, so only tag the instance.
          </TextListItem>
        </TextList>

        <SubSectionHeading>Finding What Isn't Covered</SubSectionHeading>

        <Paragraph>
          AWS Config has a managed rule called{" "}
          <InlineHighlight>required-tags</InlineHighlight> that checks for
          exactly this. It flags any instance where{" "}
          <InlineHighlight>Backup</InlineHighlight> is missing or isn't one of
          the two values:
        </Paragraph>

        <CodeBlockWithCopy compact code={awsBackupTaggingConfigRule} />

        <Paragraph>
          Config needs to be recording EC2 instances in that region for this to
          work, which you can check under <Strong>Settings</Strong> in the AWS
          Config console. The results are under <Strong>Rules</Strong>, where
          opening <InlineHighlight>ec2-backup-plan-tag</InlineHighlight> lists
          the noncompliant instances. Some of what it flags will be untagged on
          purpose, so treat the results as a list to review rather than a list
          of faults.
        </Paragraph>

        <SubSectionHeading>Notifying About Failures</SubSectionHeading>

        <Paragraph>
          AWS Backup sends an event to EventBridge every time a job changes
          state, so you can match the bad ones and have SNS email you:
        </Paragraph>

        <CodeBlockWithCopy compact code={awsBackupTaggingAlerts} />

        <Paragraph>
          An alert that has never fired might not work, so test it before
          relying on it:
        </Paragraph>

        <TextList>
          <TextListItem>
            Apply the Terraform, then click the link in the confirmation email
            from AWS. Nothing is delivered until you do
          </TextListItem>
          <TextListItem>
            Temporarily add <InlineHighlight>"COMPLETED"</InlineHighlight> to
            the list of states and apply again
          </TextListItem>
          <TextListItem>
            In the AWS Backup console, choose{" "}
            <Strong>Create on-demand backup</Strong> and pick a small test
            instance
          </TextListItem>
          <TextListItem>
            Wait for the job to finish and check that the email arrives. The
            reason will be empty, as only unsuccessful jobs have one
          </TextListItem>
          <TextListItem>
            Remove <InlineHighlight>"COMPLETED"</InlineHighlight>, apply once
            more, and delete the test recovery point
          </TextListItem>
        </TextList>

        <Paragraph>
          If nothing arrives, check the subscription is confirmed first, then
          the topic policy. EventBridge can't publish without that policy, and
          the failure won't show up in AWS Backup.
        </Paragraph>

        <SectionHeading>Restore From Backup</SectionHeading>

        <Paragraph>
          A completed job tells you a recovery point exists. It doesn't tell you
          the application will start from it.
        </Paragraph>

        <Paragraph>
          A restore you tested a year ago says little about last night's backup.
          AWS Backup has restore testing plans, which restore your backups on a
          schedule, give you time to check them, and then delete what they
          created:
        </Paragraph>

        <Chain
          caption="One restore test"
          links={[
            {
              name: "Pick",
              detail:
                "Find a recent recovery point for each instance tagged Backup: daily",
            },
            {
              name: "Restore",
              detail: "Create a new instance from it in the test subnet",
            },
            {
              name: "Validate",
              detail: "Your own check: does the application respond?",
            },
            {
              name: "Clean up",
              detail: "AWS Backup deletes the restored instance",
            },
          ]}
          note="AWS Backup does every step except Validate. Without your own check, a pass only means the restore job completed."
        />

        <Paragraph>
          It's set up much like a backup, with a plan for the schedule and a
          selection for the resources. The same tag decides what gets tested:
        </Paragraph>

        <CodeBlockWithCopy compact code={awsBackupTaggingRestoreTest} />

        <TextList>
          <TextListItem>
            <InlineHighlight>algorithm</InlineHighlight> - Restores the latest
            recovery point in the window.{" "}
            <InlineHighlight>RANDOM_WITHIN_WINDOW</InlineHighlight> picks any of
            them, which is useful for checking that older backups work too
          </TextListItem>
          <TextListItem>
            <InlineHighlight>selection_window_days</InlineHighlight> - How far
            back to look. It has to be longer than the gap between backups, so 7
            days suits <InlineHighlight>daily</InlineHighlight>. Testing{" "}
            <InlineHighlight>monthly</InlineHighlight> needs its own plan with a
            window of more than a month, such as 35 days
          </TextListItem>
          <TextListItem>
            <InlineHighlight>validation_window_hours</InlineHighlight> - How
            long the restored instance is kept for you to check. Leave it out
            and the instance is deleted once the restore finishes
          </TextListItem>
          <TextListItem>
            <InlineHighlight>restore_metadata_overrides</InlineHighlight> -
            Where and how to restore. Without a subnet here, the test uses the
            default VPC, and fails if there isn't one
          </TextListItem>
        </TextList>

        <Banner title="The restored instance is a real copy" variant="warning">
          <Paragraph>
            It boots with the same software and configuration as the original.
            If it can reach your queues, databases or email provider, be warned
            it may start creating live traffic.
          </Paragraph>
        </Banner>

        <SubSectionHeading>Checking the Application</SubSectionHeading>

        <Paragraph>
          When a restore finishes, AWS Backup sends a{" "}
          <InlineHighlight>Restore Job State Change</InlineHighlight> event to
          EventBridge. A rule matching a status of{" "}
          <InlineHighlight>COMPLETED</InlineHighlight> and the ARN of your
          testing plan can trigger a Lambda function. This one calls a health
          check on the restored instance and reports the result back:
        </Paragraph>

        <CodeBlockWithCopy compact code={awsBackupTaggingRestoreValidation} />

        <Paragraph>
          It follows the structure from my{" "}
          <TextLink href="/blog/lambda-powertools">
            Lambda Powertools &amp; Middy post
          </TextLink>
          , which covers the middleware and the shared{" "}
          <InlineHighlight>powertools.js</InlineHighlight> file. Include{" "}
          <InlineHighlight>@aws-sdk/client-backup</InlineHighlight> in your
          deployment package, as the SDK built into the Lambda runtime may not
          have this call.
        </Paragraph>

        <SectionHeading>Using It Across Accounts</SectionHeading>

        <Paragraph>
          In one account, a convention can survive on people remembering it.
          With several accounts and teams, you could end up with something
          different in each account. AWS Organizations can handle this
          centrally, and I've covered the account structure itself in the{" "}
          <TextLink href="/blog/aws-multi-account-setup">
            multi-account post
          </TextLink>
          .
        </Paragraph>

        <Table columns={enforcementColumns} data={enforcementData} />

        <SubSectionHeading>Tag Policy</SubSectionHeading>

        <Paragraph>
          A tag policy defines how the tag must be written and which values are
          allowed:
        </Paragraph>

        <CodeBlockWithCopy compact code={awsBackupTaggingTagPolicy} />

        <TextList>
          <TextListItem>
            <InlineHighlight>tag_key</InlineHighlight> - sets the exact
            capitalisation of the key
          </TextListItem>
          <TextListItem>
            <InlineHighlight>tag_value</InlineHighlight> - the only values
            allowed
          </TextListItem>
          <TextListItem>
            <InlineHighlight>enforced_for</InlineHighlight> - rejects requests
            that break the policy for these resource types. Without it, the
            policy only reports
          </TextListItem>
          <TextListItem>
            <InlineHighlight>@@assign</InlineHighlight> - Organizations syntax
            for setting a value, replacing anything inherited from a parent
          </TextListItem>
        </TextList>

        <Paragraph>
          Trying to set <InlineHighlight>Backup: weekly</InlineHighlight> is
          rejected. Launching an instance with no tag is not, which is why the
          Config rule is still needed in every account.
        </Paragraph>

        <SubSectionHeading>Backup Policy</SubSectionHeading>

        <Paragraph>
          A backup policy is the same two plans, written once and applied to
          every account beneath the OU it's attached to:
        </Paragraph>

        <CodeBlockWithCopy compact code={awsBackupTaggingBackupPolicy} />

        <Paragraph>
          <InlineHighlight>$account</InlineHighlight> is replaced with each
          account's own ID, so one policy can refer to a role that exists
          everywhere under the same name. Member accounts can see the resulting
          plans but can't edit them.
        </Paragraph>

        <Banner title="The policy doesn't create everything" variant="warning">
          <Paragraph>
            The vault and the IAM role must already exist in every account and
            region the policy covers, with exactly the names it uses. Create
            those first. The policy then replaces the per-account plans and
            selections from earlier. If you keep both, the same instances are
            selected twice.
          </Paragraph>
        </Banner>

        <SubSectionHeading>Turning the Policies On</SubSectionHeading>

        <Paragraph>
          Both policy types are off by default, and have to be enabled from the
          management account. The organisation also needs all features enabled,
          rather than only consolidated billing. Signed in to the management
          account:
        </Paragraph>

        <TextList>
          <TextListItem>
            In AWS Organizations, open <Strong>Policies</Strong>, choose{" "}
            <Strong>Tag policies</Strong> and enable them
          </TextListItem>
          <TextListItem>
            In AWS Backup, open <Strong>Settings</Strong> and enable{" "}
            <Strong>Backup policies</Strong>
          </TextListItem>
          <TextListItem>
            Back in AWS Organizations, create one policy of each type using the
            JSON above
          </TextListItem>
          <TextListItem>
            Attach both to a test OU with one account in it, before going any
            wider
          </TextListItem>
        </TextList>

        <Paragraph>
          Then sign in to the account in that OU to check they work. Tagging an
          instance with <InlineHighlight>Backup: weekly</InlineHighlight> should
          be rejected, and the <InlineHighlight>daily</InlineHighlight> and{" "}
          <InlineHighlight>monthly</InlineHighlight> plans should be listed
          under <Strong>Backup plans</Strong> in AWS Backup. Policies can take a
          little while to reach the account.
        </Paragraph>

        <SectionHeading>Cross Account Recovery With Vault Lock</SectionHeading>

        <Paragraph>
          AWS Vault Lock is a feature that prevents recovery points being
          deleted or their retention being changed.
        </Paragraph>

        <TextList>
          <TextListItem>
            <Strong>Cross-account copy</Strong> - keeps a second copy in an
            account that your workloads and most people have no access to
          </TextListItem>
          <TextListItem>
            <Strong>Vault Lock</Strong> - stops recovery points in a vault being
            deleted, or their retention being changed, before it's up
          </TextListItem>
        </TextList>

        <SubSectionHeading>Choosing a Lock Mode</SubSectionHeading>

        <Table columns={lockColumns} data={lockData} />

        <Paragraph>
          In both modes, deleting a recovery point is refused while the lock is
          in place. The difference is whether someone can remove the lock first.
        </Paragraph>

        <SubSectionHeading>Creating the Locked Vault</SubSectionHeading>

        <Paragraph>
          Use a separate account in the same organisation. First, open{" "}
          <Strong>Settings</Strong> in AWS Backup and enable{" "}
          <Strong>Cross-account backup</Strong>. Then create the vault in the
          backup account:
        </Paragraph>

        <CodeBlockWithCopy compact code={awsBackupTaggingLockedVault} />

        <SubSectionHeading>Copying Backups Into It</SubSectionHeading>

        <Paragraph>
          The tag doesn't change. The plan it points to gets an extra step,
          which copies each backup to the locked vault once it completes:
        </Paragraph>

        <CodeBlockWithCopy compact code={awsBackupTaggingCopyAction} />

        <Paragraph>
          If you're using the backup policy instead, add this inside the{" "}
          <InlineHighlight>daily</InlineHighlight> rule, next to{" "}
          <InlineHighlight>lifecycle</InlineHighlight>. Do the same for{" "}
          <InlineHighlight>monthly</InlineHighlight> with 365 days. The account
          ID has to be written out, because{" "}
          <InlineHighlight>$account</InlineHighlight> would point back to the
          account being backed up:
        </Paragraph>

        <CodeBlockWithCopy compact code={awsBackupTaggingCopyActionPolicy} />

        <Banner title="Check how your volumes are encrypted" variant="warning">
          <Paragraph>
            Volumes encrypted with the default{" "}
            <InlineHighlight>aws/ebs</InlineHighlight> key can't be copied to
            another account, because that key can't be shared. They need to use
            a customer managed key, with a key policy that lets the backup
            account use it. The AWS Backup{" "}
            <TextLink href="https://docs.aws.amazon.com/aws-backup/latest/devguide/encryption.html">
              encryption guide
            </TextLink>{" "}
            has an example policy.
          </Paragraph>
        </Banner>

        <SubSectionHeading>Checking the Lock Works</SubSectionHeading>

        <Paragraph>
          Run the tag test from earlier again. When the backup finishes, open{" "}
          <Strong>Jobs</Strong> and then <Strong>Copy jobs</Strong> to see the
          copy. In the backup account, open the{" "}
          <InlineHighlight>locked-backups</InlineHighlight> vault and check the
          recovery point has arrived. Run{" "}
          <InlineHighlight>
            aws backup describe-backup-vault --backup-vault-name locked-backups
          </InlineHighlight>{" "}
          and check that <InlineHighlight>Locked</InlineHighlight> is{" "}
          <InlineHighlight>true</InlineHighlight>. In compliance mode,{" "}
          <InlineHighlight>LockDate</InlineHighlight> shows when the lock
          becomes permanent.
        </Paragraph>

        <Paragraph>
          Use a small instance for this, as the copy can't be deleted for 35
          days unless you remove the lock. The failure alert from earlier also
          only matches backup jobs. Add{" "}
          <InlineHighlight>"Copy Job State Change"</InlineHighlight> to its{" "}
          <InlineHighlight>detail-type</InlineHighlight> list, or a failed copy
          will go unnoticed.
        </Paragraph>

        <SubSectionHeading>Recovering From the Copy</SubSectionHeading>

        <Paragraph>
          AWS Backup can't restore directly from one account into another, so
          there are two options:
        </Paragraph>

        <TextList>
          <TextListItem>
            <Strong>Restore in the backup account</Strong> - the one to use if
            the original account is compromised. It needs a VPC and subnet to
            restore into. The instance's original IAM role won't exist there, so
            restore without one or create a replacement
          </TextListItem>
          <TextListItem>
            <Strong>Copy it back, then restore</Strong> - better if the original
            account is safe and only the backups were lost. The vault you copy
            into needs the same setup in reverse: its own customer managed key,
            and a policy allowing the copy
          </TextListItem>
        </TextList>

        <SectionHeading>Wrapping Up</SectionHeading>

        <Paragraph>
          Most of the value comes from keeping the convention small enough that
          people use it, and from having something that tells you when they
          haven't. Two values won't suit every environment, but it's easier to
          build on something that works than to try and implement something that
          is impossible to maintain across a multi-environment setup.
        </Paragraph>
      </PostContainer>
    </PageWrapper>
  );
};

export default AWSBackupTagging;
