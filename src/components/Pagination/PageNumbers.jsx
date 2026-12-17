import React, { useContext } from "react";
import styled, { css } from "styled-components";
import { motion } from "motion/react";

import { LanguageContext } from "../../context/languageContext";
import { goToPageText } from "../../helpers/i18nText";

const PaginationWrapper = styled.div`
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 1rem;
  padding: 1.2rem 1.6rem;

  @media only screen and (max-height: 730px) {
    padding: 0.6rem 1.6rem;
  }
`;

const PaginationButton = styled(motion.button)`
  font-family: "Raleway", sans-serif;
  font-size: 1.5rem;
  font-weight: 800;
  line-height: 1;
  background: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.8rem 1.2rem;
  min-width: 4.4rem;
  min-height: 4rem;
  text-align: center;
  color: ${({ theme }) => theme.text};
  text-decoration: ${(props) => (props.$isActive ? "underline" : "none")};
  transition: border-color 0.5s ease;
  border: 2px solid transparent;
  border-radius: 999px;
  :hover {
    cursor: pointer;
    border-color: ${({ theme }) => theme.text};
  }
  ${(props) =>
    props.$active &&
    css`
      background: ${({ theme }) => theme.secondary};
      color: ${({ theme }) => theme.text};
      transition: background 0.5s;
    `};
`;

const PaginationNav = styled.nav`
  display: flex;
  justify-content: center;
  width: 100%;
  margin-top: auto;
`;

const PageNumbers = ({ currentPage, totalPages, onPageChange, label }) => {
  const language = useContext(LanguageContext);

  if (totalPages <= 1) {
    return null;
  }

  return (
    <PaginationNav aria-label={label}>
      <PaginationWrapper>
        {Array.from({ length: totalPages }, (_, index) => index + 1).map(
          (page) => (
            <PaginationButton
              key={page}
              type="button"
              onClick={() => onPageChange(page)}
              $active={currentPage === page}
              $isActive={currentPage === page}
              aria-current={currentPage === page ? "page" : undefined}
              aria-label={goToPageText(language, page)}
            >
              {page}
            </PaginationButton>
          ),
        )}
      </PaginationWrapper>
    </PaginationNav>
  );
};

export default PageNumbers;
