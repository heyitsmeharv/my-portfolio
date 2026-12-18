import React, { useContext, useEffect, useRef } from "react";
import styled from "styled-components";
import { motion, useAnimation } from "motion/react";
import { HeartFill } from "@styled-icons/bootstrap/HeartFill";
import { useLikes } from "../../hooks/useLikes";
import { LanguageContext } from "../../context/languageContext";
import { sectionLink } from "../Button/Button";
import {
  likeButtonText,
  likedButtonText,
  unlikeButtonLabel,
} from "../../helpers/i18nText";

const LIKE_FLASH = "#22c55e";
const UNLIKE_FLASH = "#ef4444";
const HEART = "#ef4444";

// Same outlined pill as the site's other links; fills in once liked.
// The count is left out on purpose so it doesn't sway the reader.
const Button = styled(motion.button)`
  ${sectionLink}
  position: relative;
  overflow: hidden;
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
    cursor: default;
  }
`;

const Flash = styled(motion.span)`
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  opacity: 0;
`;

const Label = styled.span`
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
`;

const Heart = styled(motion.span)`
  display: inline-flex;

  svg {
    width: 1.4rem;
    height: 1.4rem;
    color: ${HEART};
  }
`;

const LikeButton = ({ postId, visitorId }) => {
  const language = useContext(LanguageContext);
  const { liked, loading, handleLike, handleUnlike } = useLikes(
    postId,
    visitorId,
  );
  const buttonControls = useAnimation();
  const flashControls = useAnimation();
  const clicked = useRef(false);
  const prevLiked = useRef(liked);

  // Only celebrate changes the reader caused, not the initial load
  useEffect(() => {
    if (prevLiked.current === liked) return;
    prevLiked.current = liked;
    if (!clicked.current) return;
    clicked.current = false;

    flashControls.set({ backgroundColor: liked ? LIKE_FLASH : UNLIKE_FLASH });
    flashControls.start({
      opacity: [0, 0.9, 0],
      transition: { duration: 0.6, times: [0, 0.2, 1] },
    });

    if (liked) {
      buttonControls.start({
        y: [0, -6, 4, -4, 2, -1, 0],
        scale: [1, 1.08, 1.06, 1.04, 1.02, 1, 1],
        transition: { duration: 0.9, ease: "easeInOut" },
      });
    }
  }, [liked, buttonControls, flashControls]);

  const handleClick = () => {
    clicked.current = true;
    if (liked) handleUnlike();
    else handleLike();
  };

  return (
    <Button
      type="button"
      $liked={liked}
      disabled={loading}
      onClick={handleClick}
      animate={buttonControls}
      whileTap={{ scale: 0.94 }}
      aria-pressed={liked}
      aria-label={liked ? unlikeButtonLabel(language) : undefined}
    >
      <Flash animate={flashControls} aria-hidden="true" />
      <Label>
        {liked ? likedButtonText(language) : likeButtonText(language)}
        {liked && (
          <Heart
            initial={{ scale: 0 }}
            animate={{ scale: [0, 1.4, 1] }}
            transition={{ duration: 0.4, delay: 0.15 }}
            aria-hidden="true"
          >
            <HeartFill />
          </Heart>
        )}
      </Label>
    </Button>
  );
};

export default LikeButton;
