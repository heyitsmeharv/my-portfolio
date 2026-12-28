import React, { useContext, useEffect, useId, useRef, useState } from "react";
import styled from "styled-components";
import {
  AnimatePresence,
  motion,
  useIsPresent,
  useReducedMotion,
} from "motion/react";

import { LanguageContext } from "../../context/languageContext";
import {
  comingSoonCountText,
  comingSoonText,
  soonText,
} from "../../helpers/i18nText";
import TypeBadge from "../TypeBadge/TypeBadge";

// How much of each card shows above the one in front: its badge and title
const FAN_STEP_REM = 7.6;
const PILE_STEP_REM = 0.6;
const TILT_DEG = 1.5;
const FAN_SECONDS = 0.5;
const FAN_BOUNCE = 0.2;
const RAISE_FADE_SECONDS = 0.3;
const MAX_MINI_CARDS = 3;
// How long the mouse rests on a card before it comes to the front
const HOVER_DELAY_MS = 120;

// On small screens the popover lines up with the nearest positioned parent
// instead of the pill, so it can't run off the right edge
const Wrapper = styled.div`
  position: relative;

  @media only screen and (max-width: 900px) {
    position: static;
  }
`;

const Pill = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 0.9rem;
  padding: 0.5rem 1.2rem;
  border: 1px solid ${({ theme }) => theme.secondary}50;
  border-radius: 999px;
  background: ${({ theme }) => theme.secondary}20;
  color: ${({ theme }) => theme.text};
  font-family: inherit;
  font-size: 1.3rem;
  font-weight: 700;
  line-height: 1.4;
  white-space: nowrap;
  cursor: pointer;
  transition: border-color 0.2s;

  &:hover,
  &[aria-expanded="true"] {
    border-color: ${({ theme }) => theme.secondary};
  }
`;

const MiniDeck = styled.span`
  position: relative;
  flex-shrink: 0;
  width: 1.1rem;
  height: 1.5rem;
  margin: 0 0.3rem;
`;

// $offset is the card's distance from the middle of the deck
const MiniCard = styled.span`
  position: absolute;
  inset: 0;
  border: 1.5px solid currentColor;
  border-radius: 3px;
  background: ${({ theme }) => theme.primary};
  transform-origin: 50% 100%;
  transform: rotate(${({ $offset, $open }) => $offset * ($open ? 24 : 10)}deg);
  transition: transform 0.35s cubic-bezier(0.34, 1.4, 0.64, 1);

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

// The top padding bridges the gap to the pill, so the popover stays open
// while the mouse moves down into it
const Popover = styled(motion.div)`
  position: absolute;
  top: 100%;
  left: 0;
  z-index: 10;
  width: min(36rem, calc(100vw - 3rem));
  padding-top: 0.8rem;
`;

// Every card shares one grid cell, so they pile up and match in height
const Deck = styled.ul`
  display: grid;
  margin: 0;
  padding: 0;
  list-style: none;
`;

const Item = styled(motion.li)`
  grid-area: 1 / 1;
  will-change: transform;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1.6rem 2rem;
  background: ${({ theme }) => theme.primary};
  border: 1px solid ${({ theme }) => theme.secondary};
  border-radius: 12px;
  box-shadow: 0 8px 28px rgba(0, 0, 0, 0.2);
`;

const ItemTop = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
`;

const Status = styled.span`
  font-size: 1.3rem;
  color: ${({ theme }) => theme.mutedText || theme.secondary};
`;

const PostTitle = styled.h3`
  margin: 0;
  font-size: 1.8rem;
  font-weight: 700;
  line-height: 1.35;
  color: ${({ theme }) => theme.text};
`;

const Tags = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
`;

const TagIcon = styled.span`
  display: inline-flex;

  svg {
    display: block;
    width: 2.2rem !important;
    height: 2.2rem !important;
    margin: 0 !important;
  }
`;

const Intro = styled.p`
  margin: 0;
  font-size: 1.4rem;
  line-height: 1.6;
  color: ${({ theme }) => theme.mutedText || theme.text};
  display: -webkit-box;
  -webkit-line-clamp: 4;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const CardContent = ({ post, language }) => (
  <>
    <ItemTop>
      <TypeBadge type={post.type} />
      <Status>{comingSoonText(language)}</Status>
    </ItemTop>
    <PostTitle>{post.title}</PostTitle>
    <Tags>
      {post.tags
        ?.filter((tag) => tag.icon)
        .map((tag) => (
          <TagIcon
            key={tag.name}
            role="img"
            aria-label={tag.name}
            title={tag.name}
          >
            {tag.icon}
          </TagIcon>
        ))}
    </Tags>
    <Intro>{post.intro}</Intro>
  </>
);

// Stacking order can't be animated, so a copy of the chosen card fades in over
// the deck instead. It ignores the mouse while fading out, so it can't get in
// the way of the cards underneath
const RaisedCard = ({
  post,
  language,
  y,
  tilt,
  zIndex,
  transition,
  ...rest
}) => {
  const isPresent = useIsPresent();

  return (
    <Item
      aria-hidden="true"
      style={{ zIndex, pointerEvents: isPresent ? "auto" : "none" }}
      initial={{ y, rotate: tilt, opacity: 0 }}
      animate={{ y, rotate: 0, opacity: 1 }}
      exit={{ y, rotate: tilt, opacity: 0 }}
      transition={{
        ...transition,
        opacity: { duration: RAISE_FADE_SECONDS, ease: "easeInOut" },
      }}
      {...rest}
    >
      <CardContent post={post} language={language} />
    </Item>
  );
};

// Mounted each time the popover opens, so it always starts as a pile and
// fans out with the newest post in front
const PostDeck = ({ posts, language }) => {
  const [active, setActive] = useState(0);
  const reduceMotion = useReducedMotion();
  const last = posts.length - 1;
  const hoverTimer = useRef(null);
  const fanEndsAt = useRef(0);

  useEffect(() => {
    fanEndsAt.current = performance.now() + FAN_SECONDS * 1000;
    return () => clearTimeout(hoverTimer.current);
  }, []);

  const bringToFront = (index) => {
    clearTimeout(hoverTimer.current);
    setActive(index);
  };

  // Cards slide under the mouse while fanning, so wait until they settle.
  // The delay also stops cards flicking forward as the mouse passes over them
  const handlePointerEnter = (event, index) => {
    if (event.pointerType !== "mouse") return;

    const fanRemaining = fanEndsAt.current - performance.now();
    clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(
      () => setActive(index),
      Math.max(HOVER_DELAY_MS, fanRemaining),
    );
  };

  const transition = reduceMotion
    ? { duration: 0 }
    : { type: "spring", visualDuration: FAN_SECONDS, bounce: FAN_BOUNCE };
  const getY = (index) => `${(last - index) * FAN_STEP_REM}rem`;
  const getTilt = (index) => ((last - index) % 2 === 0 ? -TILT_DEG : TILT_DEG);

  return (
    <Deck>
      {posts.map((post, index) => {
        const position = last - index;

        return (
          <Item
            key={post.navigate}
            tabIndex={last > 0 ? 0 : undefined}
            onPointerEnter={(event) => handlePointerEnter(event, index)}
            onPointerLeave={() => clearTimeout(hoverTimer.current)}
            onFocus={() => bringToFront(index)}
            onClick={() => bringToFront(index)}
            style={{ zIndex: position }}
            initial={{ y: `${position * PILE_STEP_REM}rem`, rotate: 0 }}
            animate={{
              y: getY(index),
              rotate: index === active ? 0 : getTilt(index),
            }}
            transition={transition}
          >
            <CardContent post={post} language={language} />
          </Item>
        );
      })}
      <AnimatePresence>
        {/* The first card is already in front, so it never needs raising */}
        {active > 0 && (
          <RaisedCard
            key={posts[active].navigate}
            post={posts[active]}
            language={language}
            y={getY(active)}
            tilt={getTilt(active)}
            zIndex={posts.length}
            transition={transition}
            onPointerEnter={() => clearTimeout(hoverTimer.current)}
          />
        )}
      </AnimatePresence>
    </Deck>
  );
};

const ComingSoonPosts = ({ posts }) => {
  const language = useContext(LanguageContext);
  const popoverId = useId();
  const wrapperRef = useRef(null);
  // Hover opens it for a mouse; a click, tap or key press keeps it open
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const open = hovered || pinned;

  useEffect(() => {
    if (!open) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setHovered(false);
        setPinned(false);
      }
    };
    const handlePointerDown = (event) => {
      if (!wrapperRef.current?.contains(event.target)) {
        setPinned(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [open]);

  if (posts.length === 0) return null;

  const miniCards = Math.min(posts.length, MAX_MINI_CARDS);

  return (
    <Wrapper
      ref={wrapperRef}
      onPointerEnter={(event) =>
        event.pointerType === "mouse" && setHovered(true)
      }
      onPointerLeave={() => setHovered(false)}
    >
      <Pill
        type="button"
        aria-label={comingSoonCountText(language, posts.length)}
        aria-expanded={open}
        aria-controls={open ? popoverId : undefined}
        onClick={() => setPinned((current) => !current)}
      >
        <MiniDeck aria-hidden="true">
          {Array.from({ length: miniCards }, (_, index) => (
            <MiniCard
              key={index}
              $offset={index - (miniCards - 1) / 2}
              $open={open}
            />
          ))}
        </MiniDeck>
        {soonText(language)}
      </Pill>
      <AnimatePresence>
        {open && (
          <Popover
            id={popoverId}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
          >
            <PostDeck posts={posts} language={language} />
          </Popover>
        )}
      </AnimatePresence>
    </Wrapper>
  );
};

export default ComingSoonPosts;
