import React, { useContext, useEffect, useRef, useState } from "react";
import styled from "styled-components";
import {
  animate,
  AnimatePresence,
  motion,
  useReducedMotion,
} from "motion/react";

// context
import { LanguageContext } from "../../context/languageContext";

// helpers
import { contentsText } from "../../helpers/i18nText";

// A section becomes current once its heading is this far from the top.
const ACTIVE_LINE = 130;
// Space left above a heading after jumping to it, so it clears the navbar.
const SCROLL_OFFSET = 90;
const SCROLL_SECONDS = 1;
const OPEN_SECONDS = 0.35;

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

const SubList = styled(motion.ul)`
  margin: 0;
  padding: 0;
  list-style: none;
  overflow: hidden;
`;

const ItemLink = styled.a`
  display: block;
  padding: ${({ $nested }) =>
    $nested ? "0.5rem 1.2rem 0.5rem 2.6rem" : "0.7rem 1.2rem"};
  border-left: 3px solid ${({ theme }) => theme.secondary}50;
  font-size: ${({ $nested }) => ($nested ? "1.3rem" : "1.4rem")};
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

// Gives every heading a unique id, keeping any set in the post.
const assignIds = (headings) =>
  headings.forEach((heading) => {
    if (heading.id) return;
    const base = slugify(heading.textContent);
    let id = base;
    for (let n = 2; document.getElementById(id); n += 1) id = `${base}-${n}`;
    heading.id = id;
  });

// Nests each subsection under the section before it.
const groupSections = (headings) =>
  headings.reduce((sections, { id, textContent, dataset }) => {
    if ("sectionHeading" in dataset) {
      return [...sections, { id, textContent, children: [] }];
    }
    sections.at(-1).children.push({ id, textContent });
    return sections;
  }, []);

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
  const isJumping = useRef(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const all = [
      ...document.querySelectorAll(
        "[data-section-heading], [data-subsection-heading]",
      ),
    ];
    // Subsections in the intro have no section to sit under, so leave them out.
    const first = all.findIndex((el) => "sectionHeading" in el.dataset);
    if (first === -1) return undefined;

    const headings = all.slice(first);
    assignIds(headings);
    setSections(groupSections(headings));

    // Skipped during a jump so the sections passed on the way don't open.
    const update = () => {
      if (!isJumping.current) setActiveId(findActiveId(headings));
    };
    const events = ["scroll", "resize", "hashchange"];

    update();
    events.forEach((event) => window.addEventListener(event, update));
    return () =>
      events.forEach((event) => window.removeEventListener(event, update));
  }, []);

  // Keep the current item in view when the list is long enough to scroll.
  // Waits for subsections to finish opening, as they move the items below.
  useEffect(() => {
    const timer = setTimeout(() => {
      const list = listRef.current;
      const item = list?.querySelector("[aria-current]");
      if (!item) return;

      const top = item.offsetTop - list.scrollTop;
      if (top < 0 || top + item.offsetHeight > list.clientHeight) {
        list.scrollTo({
          top: item.offsetTop - list.clientHeight / 2,
          behavior: reduceMotion ? "auto" : "smooth",
        });
      }
    }, OPEN_SECONDS * 1000);
    return () => clearTimeout(timer);
  }, [activeId, reduceMotion]);

  // Let the reader take over mid-scroll, and stop if they leave the post.
  useEffect(() => {
    const stop = () => {
      scrollRef.current?.stop();
      isJumping.current = false;
    };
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
    // Plain links already jump straight there when motion is reduced.
    if (reduceMotion || event.metaKey || event.ctrlKey || event.shiftKey) {
      return;
    }
    event.preventDefault();

    const { top } = document.getElementById(id).getBoundingClientRect();
    const { scrollHeight, clientHeight } = document.documentElement;
    const target = Math.min(
      window.scrollY + top - SCROLL_OFFSET,
      scrollHeight - clientHeight,
    );

    scrollRef.current?.stop();
    isJumping.current = true;
    setActiveId(id);
    scrollRef.current = animate(window.scrollY, target, {
      duration: SCROLL_SECONDS,
      ease: "easeInOut",
      onUpdate: (y) => window.scrollTo({ top: y, behavior: "instant" }),
      onComplete: () => {
        isJumping.current = false;
        window.location.hash = id;
      },
    });
  };

  if (sections.length < 2) return null;

  const renderLink = ({ id, textContent }, nested) => (
    <ItemLink
      href={`#${id}`}
      $nested={nested}
      aria-current={id === activeId ? "location" : undefined}
      onClick={(event) => handleClick(event, id)}
    >
      {textContent}
    </ItemLink>
  );

  const isOpen = ({ id, children }) =>
    children.length > 0 &&
    (id === activeId || children.some((child) => child.id === activeId));

  return (
    <Nav aria-labelledby="table-of-contents-title">
      <Title id="table-of-contents-title">{contentsText(language)}</Title>
      <List ref={listRef}>
        {sections.map((section) => (
          <li key={section.id}>
            {renderLink(section, false)}
            <AnimatePresence initial={false}>
              {isOpen(section) && (
                <SubList
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{
                    duration: reduceMotion ? 0 : OPEN_SECONDS,
                    ease: "easeInOut",
                  }}
                >
                  {section.children.map((child) => (
                    <li key={child.id}>{renderLink(child, true)}</li>
                  ))}
                </SubList>
              )}
            </AnimatePresence>
          </li>
        ))}
      </List>
    </Nav>
  );
};

export default TableOfContents;
