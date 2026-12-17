import { useContext } from "react";
import styled from "styled-components";

import SlideInBottom from "../../animations/SlideInBottom";
import FadeUp from "../../animations/FadeUp";
import {
  aboutMe,
  aboutMeText,
  contactMe,
  introductionText,
  introductionTextExtended,
} from "../../helpers/i18nText";
import { ContactMeButton } from "../Button/Button";
import { ContactContext } from "../../context/contactContext";

const Container = styled.section`
  width: 100%;
  padding: 6rem 0;
  background: ${({ theme }) => theme.secondary}18;
  animation: ${SlideInBottom} 0.5s forwards;

  @media only screen and (max-width: 900px) {
    padding: 5rem 0;
  }

  @media only screen and (max-width: 600px) {
    padding: 4rem 0;
  }
`;

const Inner = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 clamp(1.5rem, 5vw, 5rem);
`;

const Title = styled.h2`
  font-size: 3rem;
  font-weight: 700;
  margin-bottom: 0.8rem;
`;

const Separator = styled.div`
  width: 4rem;
  height: 3px;
  background: ${({ theme }) => theme.text};
  margin-bottom: 3rem;
  border-radius: 2px;
`;

const Text = styled.p`
  font-size: 1.6rem;
  line-height: 1.9;
  max-width: 80ch;
  letter-spacing: 0.2px;
`;

const Body = styled.div`
  animation: ${FadeUp} 0.5s ease 0.5s both;
`;

/* min-height holds the space while the button is morphed into the contact card. */
const ActionRow = styled.div`
  min-height: 5rem;
  margin-top: 3rem;

  @media only screen and (max-width: 768px) {
    display: flex;
    justify-content: center;
  }
`;

const AboutContactButton = styled(ContactMeButton)`
  margin-top: 0;
  margin-right: 0;
  height: 5rem;
  border-radius: 4px;
  padding: 0 2.4rem;
`;

const AboutMe = ({ language }) => {
  const { contactSource, setContactSource } = useContext(ContactContext);

  return (
    <Container id="about">
      <Inner>
        <Title>{aboutMe(language)}</Title>
        <Separator />
        <Body>
          <Text>{aboutMeText(language)}</Text>
          <br />
          <Text>{introductionText(language)}</Text>
          <br />
          <Text>{introductionTextExtended(language)}</Text>
          <ActionRow>
            {contactSource !== "about" && (
              <AboutContactButton
                layoutId="contact-morph"
                whileTap={{ scale: 0.97 }}
                onClick={() => setContactSource("about")}
              >
                {contactMe(language)}
              </AboutContactButton>
            )}
          </ActionRow>
        </Body>
      </Inner>
    </Container>
  );
};

export default AboutMe;
