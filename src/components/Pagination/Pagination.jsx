import React, { useContext, useState } from "react";
import styled from "styled-components";
import { motion, AnimatePresence } from "motion/react";

// components
import BlogPost from "../BlogPost/BlogPost";
import PageNumbers from "./PageNumbers";

import { LanguageContext } from "../../context/languageContext";
import { blogPageStatusText } from "../../helpers/i18nText";

const Container = styled(motion.div)`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1.6rem;
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 1.6rem 2rem 0;

  @media only screen and (min-height: 1060px) {
    gap: 2.4rem;
    padding-top: 3.2rem;
  }

  @media only screen and (min-width: 1800px) and (min-height: 1250px) {
    max-width: 1900px;
    gap: 3.2rem;
  }

  @media only screen and (max-width: 900px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media only screen and (max-width: 640px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

const pageVariants = {
  enter: (dir) => ({ x: dir > 0 ? 60 : -60, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir) => ({ x: dir > 0 ? -60 : 60, opacity: 0 }),
};

const Pagination = ({ currentPage, setCurrentPage, itemsPerPage, items }) => {
  const language = useContext(LanguageContext);
  const [direction, setDirection] = useState(1);

  const totalPages = Math.ceil(items.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const displayItems = items.slice(startIndex, endIndex);
  const pageKey = `${currentPage}-${items.map((item) => item.navigate).join("-")}`;

  const changePage = (pageNumber) => {
    setDirection(pageNumber > currentPage ? 1 : -1);
    setCurrentPage(pageNumber);
  };

  return (
    <>
      <AnimatePresence custom={direction} mode="wait">
        <Container
          key={pageKey}
          aria-label={blogPageStatusText(
            language,
            currentPage,
            Math.max(totalPages, 1),
          )}
          custom={direction}
          variants={pageVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.25 }}
        >
          {displayItems.map((p, i) => {
            return (
              <BlogPost
                key={p.navigate}
                index={i}
                title={p.title}
                readingTime={p.readingTime}
                type={p.type}
                date={p.date}
                tags={p.tags}
                intro={p.intro}
                navigate={p.navigate}
                published={p.published}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.07 }}
              />
            );
          })}
        </Container>
      </AnimatePresence>
      <PageNumbers
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={changePage}
        label={blogPageStatusText(language, currentPage, totalPages)}
      />
    </>
  );
};

export default Pagination;
