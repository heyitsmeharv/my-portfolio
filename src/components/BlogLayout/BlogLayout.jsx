import React, { useContext } from "react";
import { createPortal } from "react-dom";
import styled from "styled-components";
import { NavLink, useLocation } from "react-router-dom";
import LikeButton from "../LikeButton/LikeButton";
import TableOfContents from "../TableOfContents/TableOfContents";
import { useVisitorId } from "../../hooks/useVisitorId";
import { likesAvailable } from "../../hooks/useLikes";
import { LanguageContext } from "../../context/languageContext";
import { backToBlogText, likePromptTitleText } from "../../helpers/i18nText";

export const PageWrapper = styled.div`
  padding: 2.5rem 1.5rem;
  display: flex;
  flex-direction: column;
  align-items: center;

  @media only screen and (max-width: 1000px) {
    padding: 2rem 1.25rem;
  }
`;

const usePostId = () => {
  const { pathname } = useLocation();
  return pathname.startsWith("/blog/") ? pathname.slice(6) : null;
};

const StyledBackLink = styled(NavLink)`
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  margin-bottom: 2rem;
  font-size: 1.4rem;
  font-weight: 600;
  color: ${({ theme }) => theme.mutedText || theme.secondary};
  text-decoration: none;
  transition: color 0.2s;

  span {
    display: inline-block;
    transition: transform 0.2s;
  }

  &:hover {
    color: ${({ theme }) => theme.text};
  }

  &:hover span {
    transform: translateX(-4px);
  }
`;

// "← All posts" as the first line inside the post container. Also mounts the
// table of contents for the post.
export const PostBackLink = ({ to = "/blog" }) => {
  const language = useContext(LanguageContext);
  const postId = usePostId();

  return (
    <>
      <StyledBackLink exact to={to}>
        <span aria-hidden="true">←</span>
        {backToBlogText(language)}
      </StyledBackLink>
      {/* The contents list is position: fixed. The post container animates
          with a transform, which would pin it to the container instead of
          the viewport, so render it straight into the body. */}
      {postId && createPortal(<TableOfContents key={postId} />, document.body)}
    </>
  );
};

const StyledLikePrompt = styled.section`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.6rem;
  margin-top: 4rem;
  padding-top: 3rem;
  border-top: 1px solid ${({ theme }) => theme.secondary}50;
  text-align: center;
`;

const LikePromptTitle = styled.h2`
  margin: 0;
  font-size: 2rem;
  font-weight: 700;
  color: ${({ theme }) => theme.text};
`;

// "Did you like this post?" with the like button, as the last thing in a post
export const PostLikePrompt = () => {
  const language = useContext(LanguageContext);
  const visitorId = useVisitorId();
  const postId = usePostId();

  if (!postId || !likesAvailable) return null;

  return (
    <StyledLikePrompt aria-labelledby="post-like-prompt">
      <LikePromptTitle id="post-like-prompt">
        {likePromptTitleText(language)}
      </LikePromptTitle>
      <LikeButton postId={postId} visitorId={visitorId} />
    </StyledLikePrompt>
  );
};

export const PostContainer = styled.article`
  position: relative;
  width: 100%;
  max-width: 900px;
  padding: 2.5rem 3rem 3rem;
  background: ${({ theme }) => theme.background};
  border-radius: 1.5rem;
  box-sizing: border-box;

  @media only screen and (max-width: 1000px) {
    padding: 2rem 1.75rem 2.5rem;
  }
`;

export const HeaderRow = styled.header`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 2rem;
  margin-bottom: 2.8rem;
`;

export const IconWrapper = styled.div`
  flex-shrink: 1;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 1rem;
  padding-bottom: 0.6rem;
  margin: 0 0 2em auto;
`;

export const HeaderIcon = styled.div`
  max-width: 6.4rem;
  max-height: 6.4rem;
  min-width: 4.4rem;
  min-height: 4.4rem;
  border-radius: 999px;
  display: flex;
  align-items: center;
  justify-content: center;

  svg {
    width: 100%;
    height: 100%;
  }

  @media only screen and (max-width: 1000px) {
    width: 3.6rem;
    height: 3.6rem;
  }
`;

export const PostImage = styled.img`
  width: 100%;
  margin: 1.8rem 0 0.8rem;
  border-radius: 0.8rem;
`;

export const InlinePostImage = styled(PostImage)`
  max-width: 400px;

  @media only screen and (max-width: 700px) {
    max-width: 100%;
  }
`;

export const ContentRow = styled.div`
  display: flex;
  align-items: center;
  gap: 2rem;
  margin: 1.5rem 0;

  @media only screen and (max-width: 700px) {
    flex-direction: column;
    align-items: flex-start;
  }
`;

export const ContentRowTop = styled(ContentRow)`
  align-items: flex-start;
`;
