import React from "react";
import styled from "styled-components";
import { Github } from "@styled-icons/boxicons-logos/Github";
import { LinkedinSquare } from "@styled-icons/boxicons-logos/LinkedinSquare";
import { Envelope } from "@styled-icons/boxicons-solid/Envelope";

import {
  contactMe,
  githubProfileLabel,
  linkedinProfileLabel,
} from "../../helpers/i18nText";

const Row = styled.div`
  display: flex;
  align-items: center;
`;

const SocialIconLink = styled.a`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 4.4rem;
  height: 4.4rem;
  border-radius: 50%;
  color: ${({ theme }) => theme.text};
  transition: background 0.15s;

  &:hover {
    background: ${({ theme }) => theme.secondary}25;
  }

  svg {
    width: 2.2rem;
    height: 2.2rem;
  }
`;

const ContactButton = styled(SocialIconLink).attrs({
  as: "button",
  type: "button",
})`
  padding: 0;
  border: none;
  background: none;
  cursor: pointer;
`;

const contactButtonProps = (language, onClick) => ({
  onClick,
  "aria-label": contactMe(language),
  "aria-haspopup": "dialog",
  title: contactMe(language),
});

/* Email (opens the contact dialog), GitHub and LinkedIn. Leave out onContact
   to show only the profile links. */
const SocialLinks = ({ language, onContact }) => (
  <Row>
    {onContact && (
      <ContactButton {...contactButtonProps(language, onContact)}>
        <Envelope />
      </ContactButton>
    )}
    <SocialIconLink
      href="https://github.com/heyitsmeharv"
      target="_blank"
      rel="noopener noreferrer"
      aria-label={githubProfileLabel(language)}
      title="GitHub"
    >
      <Github />
    </SocialIconLink>
    <SocialIconLink
      href="https://www.linkedin.com/in/heyitsmeharv/"
      target="_blank"
      rel="noopener noreferrer"
      aria-label={linkedinProfileLabel(language)}
      title="LinkedIn"
    >
      <LinkedinSquare />
    </SocialIconLink>
  </Row>
);

export default SocialLinks;
