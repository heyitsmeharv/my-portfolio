import { useContext, useState } from "react";
import styled from "styled-components";
import { motion, AnimatePresence } from "motion/react";

// helpers
import { projects } from "../helpers/projects";
import { tagColors } from "../helpers/tagColors";
import {
  allText,
  filterProjectsByTagText,
  projectsPageStatusText,
} from "../helpers/i18nText";

// context
import { LanguageContext } from "../context/languageContext";

// components
import PageNumbers from "../components/Pagination/PageNumbers";
import Project from "../components/Project/Project";

// animations
import SlideInTop from "../animations/SlideInTop";

const PER_PAGE = 6;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  min-height: calc(100vh - 6.5rem - 1px);
  padding-top: 1.4rem;
  background: ${({ theme }) => theme.primary};
  /* Stops sliding content from flashing scrollbars */
  overflow: clip;

  @media only screen and (max-width: 585px) {
    min-height: calc(100vh - 5.5rem - 1px);
  }
`;

const PageHeading = styled.h1`
  max-width: 1200px;
  margin: 0 auto 2.4rem;
  font-size: clamp(3rem, 4vw, 4rem);
`;

const FilterBar = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  padding: 0 1.4rem;
  animation: ${SlideInTop} 0.5s forwards;
`;

const FilterButton = styled.button`
  padding: 0.6rem 1.6rem;
  border-radius: 999px;
  border: 2px solid ${({ $color, theme }) => $color || theme.buttonColour};
  background: ${({ $active, $color, theme }) =>
    $active ? $color || theme.buttonColour : "transparent"};
  color: ${({ $active, $textColor, theme }) =>
    $active ? $textColor || theme.buttonText : theme.text};
  font-size: 1.3rem;
  font-family: inherit;
  font-weight: 600;
  margin: 6px;
  cursor: pointer;

  @media only screen and (min-width: 1800px) and (min-height: 1250px) {
    font-size: 1.6rem;
  }
  transition:
    background 0.2s,
    color 0.2s;

  &:hover {
    background: ${({ $color, theme }) => $color || theme.buttonColour};
    color: ${({ $textColor, theme }) => $textColor || theme.buttonText};
  }
`;

// Two equal rows share the height left over on desktop, and the project images
// stretch or shrink to fit, so the page numbers stay on screen
const Grid = styled(motion.div)`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  grid-template-rows: repeat(2, 1fr);
  flex: 1 0 auto;
  gap: 1.6rem;
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 1.6rem 2rem;

  @media only screen and (min-height: 1060px) {
    gap: 2.4rem;
  }

  @media only screen and (min-width: 1800px) and (min-height: 1250px) {
    max-width: 1900px;
    gap: 3.2rem;
  }

  @media only screen and (max-width: 900px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-template-rows: none;
    align-content: start;
  }

  @media only screen and (max-width: 640px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

// Direction is 0 on first load, when only the cards animate in
const pageVariants = {
  enter: (dir) =>
    dir === 0 ? { x: 0, opacity: 1 } : { x: dir > 0 ? 60 : -60, opacity: 0 },
  center: { x: 0, opacity: 1 },
  exit: (dir) => ({ x: dir > 0 ? -60 : 60, opacity: 0 }),
};

export default function Projects() {
  const language = useContext(LanguageContext);
  const [activeFilter, setActiveFilter] = useState("All");
  const [page, setPage] = useState(1);
  const [direction, setDirection] = useState(0);

  const allTags = ["All", ...new Set(projects.flatMap((p) => p.tags))];

  const filtered =
    activeFilter === "All"
      ? projects
      : projects.filter((p) => p.tags.includes(activeFilter));

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const pageItems = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const handleFilter = (tag) => {
    setDirection(1);
    setActiveFilter(tag);
    setPage(1);
  };

  const changePage = (nextPage) => {
    setDirection(nextPage > page ? 1 : -1);
    setPage(nextPage);
  };

  const pageStatus = projectsPageStatusText(
    language,
    page,
    Math.max(totalPages, 1),
  );

  return (
    <Container>
      <FilterBar role="toolbar" aria-label={filterProjectsByTagText(language)}>
        {allTags.map((tag) => (
          <FilterButton
            key={tag}
            type="button"
            $active={activeFilter === tag}
            $color={tagColors[tag]?.bg}
            $textColor={tagColors[tag]?.text}
            onClick={() => handleFilter(tag)}
            aria-pressed={activeFilter === tag}
          >
            {tag === "All" ? allText(language) : tag}
          </FilterButton>
        ))}
      </FilterBar>
      <AnimatePresence custom={direction} mode="wait">
        <Grid
          key={`${activeFilter}-${page}`}
          aria-label={pageStatus}
          custom={direction}
          variants={pageVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.25 }}
        >
          {pageItems.map((p, i) => (
            <motion.div
              key={p.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.07 }}
            >
              <Project
                fill
                name={p.name}
                description={p.description}
                image={p.image}
                github={p.github}
                link={p.link}
                tags={p.tags}
              />
            </motion.div>
          ))}
        </Grid>
      </AnimatePresence>
      <PageNumbers
        currentPage={page}
        totalPages={totalPages}
        onPageChange={changePage}
        label={pageStatus}
      />
    </Container>
  );
}
