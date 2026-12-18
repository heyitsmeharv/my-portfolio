import React, { useContext } from "react";
import styled from "styled-components";
import { motion } from "motion/react";
import { useLikes } from "../../hooks/useLikes";
import { LanguageContext } from "../../context/languageContext";
import { sectionLink } from "../Button/Button";
import {
  likeButtonText,
  likedButtonText,
  unlikeButtonLabel,
} from "../../helpers/i18nText";

// Same outlined pill as the site's other links; fills in once liked.
// The count is left out on purpose so it doesn't sway the reader.
const Button = styled(motion.button)`
  ${sectionLink}
  background: ${({ $liked, theme }) => ($liked ? theme.text : "none")};
  color: ${({ $liked, theme }) => ($liked ? theme.background : theme.text)};
  font-family: inherit;
  cursor: pointer;

  &:hover:not(:disabled) {
    ${({ $liked, theme }) =>
      $liked &&
      `background: ${theme.text}; color: ${theme.background}; opacity: 0.85;`}
  }

  &:disabled {
    opacity: 0.5;
    cursor: default;
  }
`;

const LikeButton = ({ postId, visitorId }) => {
  const language = useContext(LanguageContext);
  const { liked, loading, handleLike, handleUnlike } = useLikes(
    postId,
    visitorId,
  );

  return (
    <Button
      type="button"
      $liked={liked}
      disabled={loading}
      onClick={liked ? handleUnlike : handleLike}
      whileTap={{ scale: 0.94 }}
      aria-pressed={liked}
      aria-label={liked ? unlikeButtonLabel(language) : undefined}
    >
      {liked ? likedButtonText(language) : likeButtonText(language)}
    </Button>
  );
};

export default LikeButton;
