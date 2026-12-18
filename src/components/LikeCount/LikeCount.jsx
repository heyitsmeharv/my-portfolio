import React, { useContext } from "react";
import styled from "styled-components";
import { motion } from "motion/react";
import { useLikeCount } from "../../hooks/useLikes";
import { LanguageContext } from "../../context/languageContext";
import { likeCountText } from "../../helpers/i18nText";

const Wrapper = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.3rem 1rem;
  border: 1px solid ${({ theme }) => theme.secondary}50;
  border-radius: 999px;
  background: ${({ theme }) => theme.secondary}20;
  color: ${({ theme }) => theme.mutedText || theme.secondary};
  font-size: 1.2rem;
  font-weight: 700;
  line-height: 1.4;

  svg {
    width: 13px;
    height: 13px;
    flex-shrink: 0;
  }
`;

const Spinner = styled(motion.span)`
  display: inline-block;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  border: 2px solid currentColor;
  border-top-color: transparent;
  opacity: 0.5;
  flex-shrink: 0;
`;

const LikeCount = ({ postId }) => {
  const language = useContext(LanguageContext);
  const count = useLikeCount(postId);
  if (count === 0) return null;

  return (
    <Wrapper>
      {count === null ? (
        <Spinner
          animate={{ rotate: 360 }}
          transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
          aria-hidden="true"
        />
      ) : (
        likeCountText(language, count)
      )}
    </Wrapper>
  );
};

export default LikeCount;
