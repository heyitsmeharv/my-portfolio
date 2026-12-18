import React, { useContext } from "react";
import styled from "styled-components";

import SocialLinks from "../SocialLinks/SocialLinks";
import { ContactContext } from "../../context/contactContext";
import { COLLAPSE_AT } from "../Navbar/LocalizedNavbar";

/* A small tab pinned to the bottom-right corner, only as wide as the icons. */
const StyledFooter = styled.footer`
  position: fixed;
  bottom: 0;
  right: clamp(1.5rem, 4vw, 4rem);
  z-index: 100;
  padding: 0.4rem 0.8rem;
  background: ${({ theme }) => theme.primary};
  border: 1px solid ${({ theme }) => theme.secondary}50;
  border-bottom: none;
  border-radius: 1.2rem 1.2rem 0 0;

  /* On smaller screens these icons sit in the navbar instead. */
  @media only screen and (max-width: ${COLLAPSE_AT}) {
    display: none;
  }
`;

const Footer = ({ language }) => {
  const { setContactSource } = useContext(ContactContext);

  return (
    <StyledFooter>
      <SocialLinks
        language={language}
        onContact={() => setContactSource("footer")}
      />
    </StyledFooter>
  );
};

export default Footer;
