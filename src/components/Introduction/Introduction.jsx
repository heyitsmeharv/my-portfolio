import React, { useState } from "react";
import styled, { keyframes } from "styled-components";

import SlideInBottom from "../../animations/SlideInBottom";
import ProfileImg from "../../resources/images/Profile.jpg";
import {
  openToWorkText,
  notOpenToWorkText,
  roleTitleText,
} from "../../helpers/i18nText";

const HeroSection = styled.section`
  width: 100%;
  padding: 7rem 0;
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
  display: flex;
  align-items: center;
  gap: 5rem;

  @media only screen and (max-width: 768px) {
    flex-direction: column;
    text-align: center;
    align-items: center;
    gap: 3rem;
  }
`;

const shimmer = keyframes`
  0% {
    transform: translateX(-100%);
  }

  100% {
    transform: translateX(100%);
  }
`;

const ProfileImageFrame = styled.div`
  position: relative;
  width: 30rem;
  height: 30rem;
  border-radius: 50%;
  flex-shrink: 0;
  overflow: hidden;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
  background: ${({ theme }) => theme.surface || theme.secondary};

  @media only screen and (max-width: 768px) {
    width: 20rem;
    height: 20rem;
  }
`;

const ProfileImageLoader = styled.div`
  position: absolute;
  inset: 0;
  display: ${({ $loaded }) => ($loaded ? "none" : "block")};
  background: ${({ theme }) => theme.surface || theme.secondary};

  &::before {
    content: "";
    position: absolute;
    inset: 0;
    background: linear-gradient(
      90deg,
      transparent,
      rgba(255, 255, 255, 0.28),
      transparent
    );
    animation: ${shimmer} 1.2s ease-in-out infinite;
  }

  &::after {
    content: "";
    position: absolute;
    inset: 50%;
    width: 3.6rem;
    height: 3.6rem;
    margin: -1.8rem 0 0 -1.8rem;
    border: 3px solid rgba(255, 255, 255, 0.38);
    border-top-color: ${({ theme }) => theme.text};
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
`;

const ProfileImage = styled.img`
  width: 30rem;
  height: 30rem;
  border-radius: 50%;
  object-fit: cover;
  opacity: ${({ $loaded }) => ($loaded ? 1 : 0)};
  transition: opacity 0.25s ease;

  @media only screen and (max-width: 768px) {
    width: 20rem;
    height: 20rem;
  }
`;

const Profile = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  flex-shrink: 0;
  text-align: center;
`;

const pulseGreen = keyframes`
  0%, 100% {
    box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.5);
  }

  50% {
    box-shadow: 0 0 0 16px rgba(16, 185, 129, 0);
  }
`;

const OpenToWorkBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  background: ${(props) => (props.openToWork ? "#d1fae5" : "#fee2e2")};
  color: ${(props) => (props.openToWork ? "#065f46" : "#991b1b")};
  border-radius: 999px;
  padding: 0.5rem 1.4rem;
  font-size: 1.3rem;
  font-weight: 700;
  width: fit-content;
  letter-spacing: 0.2px;
  /* Pulls the badge up over the bottom edge of the photo. */
  position: relative;
  margin-top: -1.6rem;
  animation: ${(props) => (props.openToWork ? pulseGreen : null)} 2s ease-in-out
    infinite;

  &::before {
    content: "";
    width: 7px;
    height: 7px;
    background: ${(props) => (props.openToWork ? "#10b981" : "#dc2626")};
    border-radius: 50%;
    display: inline-block;
    flex-shrink: 0;
  }
`;

const Content = styled.div`
  flex: 1;
  min-width: 0;
`;

const Heading = styled.div`
  display: flex;
  align-items: center;
  column-gap: 1.4rem;
  row-gap: 0.4rem;
  text-transform: uppercase;
  letter-spacing: 0.2em;
  line-height: 1.4;

  /* Below ~1000px the text column beside the photo is too narrow to fit
     name and title on one line, so stack them. */
  @media only screen and (max-width: 1000px) {
    flex-direction: column;
    align-items: flex-start;
  }

  @media only screen and (max-width: 768px) {
    align-items: center;
  }
`;

const Name = styled.h1`
  font-size: clamp(1.8rem, 1.8vw, 2.2rem);
  font-weight: 700;
  white-space: nowrap;
  color: ${({ theme }) => theme.text};

  /* letter-spacing leaves a gap after the last letter; cancel it so
     centred text lines up with the divider. */
  margin-right: -0.2em;
`;

const Role = styled.p`
  display: flex;
  align-items: center;
  gap: 1.4rem;
  font-size: clamp(1.6rem, 1.5vw, 1.8rem);
  font-weight: 400;
  white-space: nowrap;
  color: ${({ theme }) => theme.mutedText || theme.secondary};
  margin-right: -0.2em;

  /* Same vertical divider as the navbar. */
  &::before {
    content: "";
    width: 1px;
    height: 2rem;
    background: ${({ theme }) => theme.secondary};
    opacity: 0.5;
    flex-shrink: 0;
  }

  @media only screen and (max-width: 1000px) {
    &::before {
      display: none;
    }
  }
`;

/* Same underline as the section headings (About Me, Experience, ...). */
const Separator = styled.div`
  width: 4rem;
  height: 3px;
  background: ${({ theme }) => theme.text};
  margin: 0.8rem 0 3rem;
  border-radius: 2px;

  @media only screen and (max-width: 768px) {
    margin-left: auto;
    margin-right: auto;
  }
`;

const Tagline = styled.p`
  font-size: clamp(3rem, 4.5vw, 5rem);
  font-weight: 200;
  line-height: 1.2;
  letter-spacing: -1px;
  color: ${({ theme }) => theme.mutedText};
  text-wrap: balance;

  strong {
    font-weight: 700;
    color: ${({ theme }) => theme.text};
  }
`;

const taglineText = (language) =>
  language === "EN" ? (
    <>
      <strong>Leading</strong> development teams, <strong>modernising</strong>{" "}
      infrastructure, and <strong>delivering</strong> scalable internal tools
      across diverse industries.
    </>
  ) : (
    <>
      <strong>Lidero</strong> equipos de desarrollo, <strong>modernizo</strong>{" "}
      infraestructuras y <strong>desarrollo</strong> herramientas internas
      escalables para diversos sectores.
    </>
  );

const Introduction = ({ language }) => {
  const openToWork = true;
  const [profileLoaded, setProfileLoaded] = useState(false);

  return (
    <HeroSection id="home">
      <Inner>
        <Profile>
          <ProfileImageFrame aria-busy={!profileLoaded}>
            <ProfileImageLoader $loaded={profileLoaded} aria-hidden="true" />
            <ProfileImage
              src={ProfileImg}
              alt="Adam Harvey"
              $loaded={profileLoaded}
              onLoad={() => setProfileLoaded(true)}
              onError={() => setProfileLoaded(true)}
              decoding="async"
              fetchpriority="high"
            />
          </ProfileImageFrame>
          <OpenToWorkBadge openToWork={openToWork}>
            {openToWork
              ? openToWorkText(language)
              : notOpenToWorkText(language)}
          </OpenToWorkBadge>
        </Profile>
        <Content>
          <Heading>
            <Name>Adam Harvey</Name>
            <Role>{roleTitleText(language)}</Role>
          </Heading>
          <Separator aria-hidden="true" />
          <Tagline>{taglineText(language)}</Tagline>
        </Content>
      </Inner>
    </HeroSection>
  );
};

export default Introduction;
