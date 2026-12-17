import React, { useContext, useEffect, useRef, useState } from "react";
import styled from "styled-components";
import { animate, useReducedMotion } from "motion/react";

// context
import { LanguageContext } from "../../context/languageContext";

// helpers
import { contentsText } from "../../helpers/i18nText";

// A section becomes current once its heading is this far from the top.
const ACTIVE_LINE = 130;
// Space left above a heading after jumping to it, so it clears the navbar.
const SCROLL_OFFSET = 90;
const SCROLL_SECONDS = 1;

// The post column is 900px wide and centred, so the list lives in the gutter
// to its left and is hidden when that gutter is too narrow.
const Nav = styled.nav`
  display: none;

  @media only screen and (min-width: 1340px) {
    display: flex;
    flex-direction: column;
    position: fixed;
    top: 15rem;
    right: calc(50% + 450px + 3rem);
    width: min(28rem, calc(50% - 450px - 5rem));
    max-height: calc(100vh - 18rem);
  }
`;

const Title = styled.p`
  margin: 0 0 1rem;
  font-size: 1.3rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.text};
`;

const List = styled.ul`
  position: relative;
  margin: 0;
  padding: 0;
  list-style: none;
  overflow-y: auto;
  scrollbar-width: thin;
`;

const ItemLink = styled.a`
  display: block;
  padding: 0.7rem 1.2rem;
  border-left: 3px solid ${({ theme }) => theme.secondary}50;
  font-size: 1.4rem;
  font-weight: 500;
  line-height: 1.5;
  text-decoration: none;
  overflow-wrap: anywhere;
  color: ${({ theme }) => theme.mutedText};
  transition:
    background 0.15s,
    border-color 0.15s,
    color 0.15s;

  &:hover {
    color: ${({ theme }) => theme.text};
    text-decoration: underline;
    text-underline-offset: 4px;
  }

  &:focus-visible {
    outline-offset: -3px;
  }

  &[aria-current] {
    color: ${({ theme }) => theme.text};
    border-left-color: ${({ theme }) => theme.text};
    background: ${({ theme }) => theme.secondary}40;
  }
`;

const slugify = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const findActiveId = (headings) => {
  const { scrollHeight, clientHeight } = document.documentElement;
  const isBelowLine = (heading) =>
    heading.getBoundingClientRect().top > ACTIVE_LINE;

  // Short sections at the end can't reach the line, so at the bottom of the
  // page use the one that was linked to, or else the last.
  if (window.scrollY > 0 && window.scrollY + clientHeight >= scrollHeight - 2) {
    const linked = headings.find(({ id }) => `#${id}` === window.location.hash);
    return linked && isBelowLine(linked) ? linked.id : headings.at(-1).id;
  }

  return headings.filter((heading) => !isBelowLine(heading)).at(-1)?.id;
};

const TableOfContents = () => {
  const language = useContext(LanguageContext);
  const [sections, setSections] = useState([]);
  const [activeId, setActiveId] = useState();
  const listRef = useRef(null);
  const scrollRef = useRef(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const headings = [...document.querySelectorAll("[data-section-heading]")];
    if (!headings.length) return undefined;

    headings.forEach((heading) => {
      heading.id = heading.id || slugify(heading.textContent);
    });
    setSections(headings.map(({ id, textContent }) => ({ id, textContent })));

    const update = () => setActiveId(findActiveId(headings));
    const events = ["scroll", "resize", "hashchange"];

    update();
    events.forEach((event) => window.addEventListener(event, update));
    return () =>
      events.forEach((event) => window.removeEventListener(event, update));
  }, []);

  // Keep the current item in view when the list is long enough to scroll.
  useEffect(() => {
    const list = listRef.current;
    const item = list?.querySelector("[aria-current]");
    if (item) list.scrollTop = item.offsetTop - list.clientHeight / 2;
  }, [activeId]);

  // Let the reader take over mid-scroll, and stop if they leave the post.
  useEffect(() => {
    const stop = () => scrollRef.current?.stop();
    const events = ["wheel", "touchstart"];

    events.forEach((event) => window.addEventListener(event, stop));
    return () => {
      stop();
      events.forEach((event) => window.removeEventListener(event, stop));
    };
  }, []);

  // The browser's own smooth scroll starts fast and ends slowly, with no way
  // to change it, so animate the scroll instead.
  const handleClick = (event, id) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();

    const { top } = document.getElementById(id).getBoundingClientRect();
    const { scrollHeight, clientHeight } = document.documentElement;
    const target = Math.min(
      window.scrollY + top - SCROLL_OFFSET,
      scrollHeight - clientHeight,
    );

    scrollRef.current?.stop();
    scrollRef.current = animate(window.scrollY, target, {
      duration: reduceMotion ? 0 : SCROLL_SECONDS,
      ease: "easeInOut",
      onUpdate: (y) => window.scrollTo({ top: y, behavior: "instant" }),
      onComplete: () => {
        window.location.hash = id;
      },
    });
  };

  if (sections.length < 2) return null;

  return (
    <Nav aria-labelledby="table-of-contents-title">
      <Title id="table-of-contents-title">{contentsText(language)}</Title>
      <List ref={listRef}>
        {sections.map(({ id, textContent }) => (
          <li key={id}>
            <ItemLink
              href={`#${id}`}
              aria-current={id === activeId ? "location" : undefined}
              onClick={(event) => handleClick(event, id)}
            >
              {textContent}
            </ItemLink>
          </li>
        ))}
      </List>
    </Nav>
  );
};

export default TableOfContents;
