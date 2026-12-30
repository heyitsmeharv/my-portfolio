import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import styled from "styled-components";
import { AnimatePresence, motion } from "motion/react";

import { showMoreTagsText } from "../../helpers/i18nText";

const normalizeHex = (value) => {
  if (!value || typeof value !== "string" || !value.startsWith("#")) {
    return null;
  }

  const hex = value.slice(1);

  if (hex.length === 3) {
    return hex
      .split("")
      .map((char) => `${char}${char}`)
      .join("");
  }

  if (hex.length === 6) {
    return hex;
  }

  return null;
};

const getTagTextColor = (background) => {
  const hex = normalizeHex(background);

  if (!hex) {
    return "#1a1a1a";
  }

  const r = Number.parseInt(hex.slice(0, 2), 16);
  const g = Number.parseInt(hex.slice(2, 4), 16);
  const b = Number.parseInt(hex.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

  return luminance > 0.62 ? "#111827" : "#ffffff";
};

const getTagFallback = (name = "") =>
  name
    .split(/[\s/&-]+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

const TagPill = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  white-space: nowrap;
  align-items: center;
  gap: 0.6rem;
  padding: 0.45rem 1rem 0.45rem 0.55rem;
  border-radius: 999px;
  font-size: 1.2rem;
  font-weight: 700;
  background: ${({ $bg }) => $bg || "#e5e7eb"};
  color: ${({ $color }) => $color || "#1a1a1a"};
  box-shadow: inset 0 0 0 1px rgba(17, 24, 39, 0.08);
  visibility: ${({ $hidden }) => ($hidden ? "hidden" : "visible")};
`;

const TagIconWrap = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  border-radius: 50%;
  flex-shrink: 0;
  background: ${({ $dark }) =>
    $dark ? "rgba(255, 255, 255, 0.92)" : "rgba(255, 255, 255, 0.45)"};
  border: 1px solid
    ${({ $dark }) =>
      $dark ? "rgba(255, 255, 255, 0.22)" : "rgba(17, 24, 39, 0.08)"};

  svg {
    width: 14px !important;
    height: 14px !important;
    flex-shrink: 0;
    margin: 0 !important;
    display: block;
  }

  svg svg {
    width: 100% !important;
    height: 100% !important;
    margin: 0 !important;
  }
`;

const TagFallback = styled.span`
  font-size: 0.95rem;
  font-weight: 800;
  line-height: 1;
  letter-spacing: 0.04em;
`;

const Wrapper = styled.div`
  position: relative;
`;

// Fills the card without its unwrapped tags stretching the card wider
const Row = styled.div`
  width: 0;
  min-width: 100%;
  display: flex;
  gap: 0.8rem;
  overflow: hidden;
`;

// Sits over the space left by the first hidden tag
const MoreButton = styled.button`
  position: absolute;
  top: 0;
  bottom: 0;
  left: ${({ $left }) => $left}px;
  min-width: 4.2rem;
  padding: 0 0.8rem;
  border: 1px solid ${({ theme }) => theme.secondary}50;
  border-radius: 999px;
  background: ${({ theme }) => theme.secondary}20;
  color: ${({ theme }) => theme.text};
  font-family: inherit;
  font-size: 1.2rem;
  font-weight: 700;
  cursor: pointer;
  visibility: ${({ $hidden }) => ($hidden ? "hidden" : "visible")};
  transition: border-color 0.2s;

  &:hover,
  &[aria-expanded="true"] {
    border-color: ${({ theme }) => theme.secondary};
  }
`;

// The top padding bridges the gap to the button, so the popover stays open
// while the mouse moves down into it
const Popover = styled(motion.div)`
  position: absolute;
  top: 100%;
  z-index: 10;
  padding-top: 0.8rem;
`;

const HiddenTags = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.8rem;
  padding: 1.2rem;
  background: ${({ theme }) => theme.primary};
  border: 1px solid ${({ theme }) => theme.secondary};
  border-radius: 12px;
  box-shadow: 0 8px 28px rgba(0, 0, 0, 0.2);
`;

const Tag = ({ tag, hidden = false }) => {
  const textColor = getTagTextColor(tag.background);

  return (
    <TagPill $bg={tag.background} $color={textColor} $hidden={hidden}>
      <TagIconWrap $dark={textColor === "#ffffff"} aria-hidden="true">
        {tag.icon || <TagFallback>{getTagFallback(tag.name)}</TagFallback>}
      </TagIconWrap>
      {tag.name}
    </TagPill>
  );
};

// CSS leaves a wrapped box at full width, so the tags are laid out across the
// card first, then the box is shrunk to its longest line. It starts under the
// button, moving left when it would run past the edge of the card
const HiddenTagsPopover = ({ id, tags, buttonLeft }) => {
  const popoverRef = useRef(null);
  const tagsRef = useRef(null);
  const tagNames = tags.map((tag) => tag.name).join();

  useLayoutEffect(() => {
    const popover = popoverRef.current;
    const box = tagsRef.current;

    popover.style.left = "0px";
    popover.style.width = "100%";

    const available = popover.offsetWidth;
    const boxLeft = box.getBoundingClientRect().left;
    const longestLine = Math.max(
      ...Array.from(box.children).map(
        (pill) => pill.getBoundingClientRect().right - boxLeft,
      ),
    );
    const { paddingRight, borderRightWidth } = getComputedStyle(box);
    const width = Math.min(
      Math.ceil(
        longestLine +
          Number.parseFloat(paddingRight) +
          Number.parseFloat(borderRightWidth),
      ),
      available,
    );

    popover.style.width = `${width}px`;
    popover.style.left = `${Math.min(buttonLeft, available - width)}px`;
  }, [tagNames, buttonLeft]);

  return (
    <Popover
      ref={popoverRef}
      id={id}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
    >
      <HiddenTags ref={tagsRef}>
        {tags.map((tag) => (
          <Tag key={tag.name} tag={tag} />
        ))}
      </HiddenTags>
    </Popover>
  );
};

// Keeps tags to a single row. Any that don't fit are counted in a "+N" button,
// which shows them on hover, tap or key press
const TagRow = ({ tags, language }) => {
  const popoverId = useId();
  const rowRef = useRef(null);
  const moreRef = useRef(null);
  const buttonRef = useRef(null);
  const [fit, setFit] = useState({ count: tags.length, left: 0 });
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const hiddenCount = tags.length - fit.count;
  const open = hiddenCount > 0 && (hovered || pinned);

  // Hidden tags keep their place in the row, so they can always be measured
  useLayoutEffect(() => {
    const row = rowRef.current;
    const pills = Array.from(row.children);

    const measure = () => {
      const width = row.clientWidth;
      const gap = Number.parseFloat(getComputedStyle(row).columnGap) || 0;
      const ends = pills.map((pill) => pill.offsetLeft + pill.offsetWidth);
      let count = pills.length;
      let left = 0;

      if (ends[count - 1] > width) {
        const available = width - buttonRef.current.offsetWidth - gap;
        count = ends.filter((end) => end <= available).length;
        left = count > 0 ? ends[count - 1] + gap : 0;
      }

      setFit((current) =>
        current.count === count && current.left === left
          ? current
          : { count, left },
      );
    };

    measure();
    if (typeof ResizeObserver === "undefined") return undefined;

    // Tags are watched too, as their width changes when the web font loads
    const observer = new ResizeObserver(measure);
    [row, ...pills].forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [tags]);

  useEffect(() => {
    if (!open) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setHovered(false);
        setPinned(false);
      }
    };
    const handlePointerDown = (event) => {
      if (!moreRef.current?.contains(event.target)) {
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

  return (
    <Wrapper>
      <Row ref={rowRef}>
        {tags.map((tag, index) => (
          <Tag key={tag.name} tag={tag} hidden={index >= fit.count} />
        ))}
      </Row>
      <div
        ref={moreRef}
        onPointerEnter={(event) =>
          event.pointerType === "mouse" && setHovered(true)
        }
        onPointerLeave={() => setHovered(false)}
      >
        <MoreButton
          ref={buttonRef}
          type="button"
          $left={fit.left}
          $hidden={hiddenCount === 0}
          aria-label={showMoreTagsText(language, hiddenCount)}
          aria-expanded={open}
          aria-controls={open ? popoverId : undefined}
          onClick={() => setPinned((current) => !current)}
        >
          +{hiddenCount}
        </MoreButton>
        <AnimatePresence>
          {open && (
            <HiddenTagsPopover
              id={popoverId}
              tags={tags.slice(fit.count)}
              buttonLeft={fit.left}
            />
          )}
        </AnimatePresence>
      </div>
    </Wrapper>
  );
};

export default TagRow;
