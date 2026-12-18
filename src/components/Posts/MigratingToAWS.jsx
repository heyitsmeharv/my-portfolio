import React, { useEffect } from "react";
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
  AWSS3SVG,
  AWSCloudfrontSVG,
  AWSCodePipelineSVG,
  AWSCodeBuildSVG,
  AWSCodeDeploySVG,
} from "../../resources/styles/icons";

// components
import { CodeBlockWithCopy } from "../Code/Code";

const PostContainer = styled(BasePostContainer)`
  animation: ${SlideInBottom} 0.5s forwards;
`;

const pipelineFlow = ``;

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
            <HeaderIcon>
              <AWSCodeDeploySVG />
            </HeaderIcon>
          </IconWrapper>
        </HeaderRow>

        <Paragraph>
          This idea has been on my mind for a while and I'm finally getting
          around to it. I want to migrate my portfolio off of Netlify and onto
          AWS. Hopefully, this will provide a practical methodical approach that
          can be referenced when looking to repeat the process for other
          projects.
        </Paragraph>

        <SectionHeading>Why Move Off Netlify</SectionHeading>

        <Paragraph>
          The main reason for delaying this was because it doesn't really solve
          any problems as Netlify as a platform has been perfectly fine for
          hosting my portfolio. However, I want to take advantage of this
          opportunity to talk about what's needed for a migration and how we can
          build our own deployment pipeline within AWS. If anything, at the very
          least, I'll end up having more control over my deployment pipeline and
          be able to fully customise it to my needs.
        </Paragraph>

        {/* <SectionHeading>The Pipeline</SectionHeading>
        <CodeBlockWithCopy
          compact
          code={renderArchitexter(pipelineFlow, "tree")}
        /> */}

        <PostLikePrompt />
      </PostContainer>
    </PageWrapper>
  );
};

export default MigratingToAWS;
