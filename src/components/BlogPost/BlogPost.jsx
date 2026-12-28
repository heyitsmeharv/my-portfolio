import React, { useContext } from "react";
import styled, { css } from "styled-components";
import { NavLink } from "react-router-dom";
import { motion } from "motion/react";

import { Journal } from "@styled-icons/bootstrap/Journal";
import { Pencil } from "@styled-icons/bootstrap/Pencil";
import { LanguageContext } from "../../context/languageContext";
import { Analytics } from "../../helpers/analytics";
import {
  comingSoonText,
  notPublishedText,
  readMoreText,
  readingTimeText,
  tagsForItemText,
} from "../../helpers/i18nText";
import { LinkArrow } from "../Button/Button";
import LikeCount from "../LikeCount/LikeCount";
import TypeBadge from "../TypeBadge/TypeBadge";

const Container = styled(motion.article)`
  background: ${({ theme }) => theme.surface || theme.secondary};
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
  min-width: 0;
  padding: 1.4rem 2rem;
  border: 1px solid ${({ theme }) => theme.secondary}50;
  border-radius: 12px;
  text-align: left;
  transition:
    border-color 0.2s,
    box-shadow 0.2s;

  ${({ $disabled }) =>
    $disabled &&
    css`
      border-style: dashed;

      > * {
        opacity: 0.6;
      }
    `}

  ${({ $disabled }) =>
    !$disabled &&
    css`
      &:hover {
        border-color: ${({ theme }) => theme.secondary};
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
      }
    `}

  @media only screen and (min-height: 1060px) {
    gap: 1.4rem;
    padding: 2.4rem;
  }

  @media only screen and (min-width: 1800px) and (min-height: 1250px) {
    gap: 2rem;
    padding: 3.2rem;
  }

  @media only screen and (min-width: 901px) and (max-height: 730px) {
    padding: 1rem 2rem;
  }
`;

const Row = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
`;

const Badge = styled(TypeBadge)`
  @media only screen and (min-width: 1800px) and (min-height: 1250px) {
    font-size: 1.6rem;
  }
`;

const MetaText = styled.span`
  font-size: 1.3rem;
  color: ${({ theme }) => theme.mutedText || theme.secondary};

  @media only screen and (min-width: 1800px) and (min-height: 1250px) {
    font-size: 1.7rem;
  }
`;

const StyledTitle = styled.h2`
  margin: 0;
  font-size: 1.8rem;
  font-weight: 700;
  line-height: 1.35;

  @media only screen and (min-width: 1800px) and (min-height: 1250px) {
    font-size: 2.6rem;
  }
`;

// Title on the left, likes pill pinned to the right edge of the same row
const TitleLine = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
`;

const TitleLikes = styled.span`
  flex-shrink: 0;
  white-space: nowrap;
`;

const TagIcons = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
  min-height: 2.4rem;
`;

const TagIcon = styled.span`
  display: inline-flex;

  svg {
    display: block;
    width: 2.4rem !important;
    height: 2.4rem !important;
    margin: 0 !important;
  }

  @media only screen and (min-width: 1800px) and (min-height: 1250px) {
    svg {
      width: 3.6rem !important;
      height: 3.6rem !important;
    }
  }
`;

const StyledJournal = styled(Journal)`
  fill: ${({ theme }) => theme.text};
`;

// Takes the reading time's place on posts that aren't published yet
const DraftIcon = styled.span`
  display: inline-flex;
  color: ${({ theme }) => theme.mutedText || theme.secondary};

  svg {
    width: 1.6rem;
    height: 1.6rem;
  }

  @media only screen and (min-width: 1800px) and (min-height: 1250px) {
    svg {
      width: 2.2rem;
      height: 2.2rem;
    }
  }
`;

// Takes the read more link's place on posts that aren't published yet
const ComingSoonPill = styled.span`
  display: inline-block;
  padding: 0.3rem 1rem;
  border: 1px solid ${({ theme }) => theme.secondary}50;
  border-radius: 999px;
  background: ${({ theme }) => theme.secondary}20;
  color: ${({ theme }) => theme.text};
  font-size: 1.2rem;
  font-weight: 700;
  white-space: nowrap;
`;

// Shows less of the intro on shorter screens so both rows of cards fit
const StyledIntro = styled.p`
  margin: 0;
  font-size: 1.4rem;
  line-height: 1.6;
  color: ${({ theme }) => theme.mutedText || theme.text};
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;

  @media only screen and (min-height: 1060px) {
    font-size: 1.6rem;
    -webkit-line-clamp: 6;
  }

  @media only screen and (min-width: 1800px) and (min-height: 1250px) {
    font-size: 2rem;
    -webkit-line-clamp: 5;
  }

  @media only screen and (min-width: 901px) and (max-height: 800px) {
    -webkit-line-clamp: 2;
  }

  @media only screen and (min-width: 901px) and (max-height: 730px) {
    -webkit-line-clamp: 1;
  }
`;

const Footer = styled(Row)`
  margin-top: auto;

  @media only screen and (min-width: 1800px) and (min-height: 1250px) {
    > span {
      font-size: 1.7rem;
    }
  }
`;

const ReadMore = styled(NavLink)`
  font-size: 1.4rem;
  font-weight: 600;
  color: ${({ theme }) => theme.text};
  text-decoration: none;

  &:hover {
    text-decoration: underline;
    text-underline-offset: 3px;
  }

  @media only screen and (min-width: 1800px) and (min-height: 1250px) {
    font-size: 1.8rem;
  }
`;

const BlogPost = ({
  title,
  readingTime,
  type,
  date,
  tags,
  intro,
  navigate,
  published,
  ...motionProps
}) => {
  const language = useContext(LanguageContext);

  return (
    <Container
      $disabled={!published}
      aria-labelledby={`blog-post-${navigate}`}
      {...motionProps}
    >
      <Row>
        <Badge type={type} />
        {published ? (
          <MetaText>{readingTimeText(language, readingTime)}</MetaText>
        ) : (
          <DraftIcon
            role="img"
            aria-label={notPublishedText(language)}
            title={notPublishedText(language)}
          >
            <Pencil />
          </DraftIcon>
        )}
      </Row>
      <TitleLine>
        <StyledTitle id={`blog-post-${navigate}`}>{title}</StyledTitle>
        {published && (
          <TitleLikes>
            <LikeCount postId={navigate} />
          </TitleLikes>
        )}
      </TitleLine>
      <TagIcons aria-label={tagsForItemText(language, title)}>
        {tags
          ?.filter((tag) => tag.icon || tag.name === "Misc")
          .map((tag) => (
            <TagIcon
              key={tag.name}
              role="img"
              aria-label={tag.name}
              title={tag.name}
            >
              {tag.name === "Misc" ? <StyledJournal /> : tag.icon}
            </TagIcon>
          ))}
      </TagIcons>
      <StyledIntro>{intro}</StyledIntro>
      <Footer>
        {published ? (
          <ReadMore
            exact
            to={`/blog/${navigate}`}
            aria-label={`${readMoreText(language)}: ${title}`}
            onClick={() =>
              Analytics.track("blog_post_clicked", { slug: navigate })
            }
          >
            {readMoreText(language)} <LinkArrow />
          </ReadMore>
        ) : (
          <ComingSoonPill>{comingSoonText(language)}</ComingSoonPill>
        )}
        <MetaText>{date}</MetaText>
      </Footer>
    </Container>
  );
};

export default BlogPost;
