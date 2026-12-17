import React, { useContext } from "react";
import styled, { css } from "styled-components";
import { motion } from "motion/react";

// icons
import { Github } from "@styled-icons/boxicons-logos/Github";
import { ExternalLink } from "@styled-icons/evaicons-solid/ExternalLink";

// data
import { tagColors } from "../../helpers/tagColors";
import { LanguageContext } from "../../context/languageContext";
import {
  liveDemoText,
  openLiveDemoText,
  viewSourceCodeText,
} from "../../helpers/i18nText";
import { Analytics } from "../../helpers/analytics";

// Applied only when the card is given `fill`, as on the projects page
const largeScreen = (styles) => css`
  ${({ $fill }) =>
    $fill &&
    css`
      @media only screen and (min-width: 1800px) and (min-height: 1250px) {
        ${styles}
      }
    `}
`;

const Card = styled(motion.div)`
  background: ${({ theme }) => theme.surface || theme.secondary};
  border-radius: 12px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  height: 100%;
`;

const ImageWrapper = styled.div`
  width: 100%;
  height: 200px;
  overflow: hidden;

  ${({ $fill }) =>
    $fill &&
    css`
      @media only screen and (min-width: 901px) {
        position: relative;
        flex: 1 1 0;
        height: auto;
        min-height: 6rem;

        img {
          position: absolute;
          inset: 0;
        }
      }
    `}
`;

const Image = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
`;

const Body = styled.div`
  padding: 1.6rem;
  display: flex;
  flex-direction: column;
  flex: 1;

  ${({ $fill }) =>
    $fill &&
    css`
      @media only screen and (min-width: 901px) {
        flex: 0 0 auto;
      }

      @media only screen and (min-width: 901px) and (max-height: 800px) {
        padding: 1rem 1.6rem;
      }
    `}

  ${largeScreen(css`
    padding: 2.4rem;
  `)}
`;

const Name = styled.h3`
  font-size: 1.8rem;
  font-weight: 700;
  color: ${({ theme }) => theme.text};
  margin: 0 0 0.8rem;

  ${({ $fill }) =>
    $fill &&
    css`
      @media only screen and (min-width: 901px) and (max-height: 800px) {
        margin-bottom: 0.2rem;
      }
    `}

  ${largeScreen(css`
    font-size: 2.6rem;
  `)}
`;

const Description = styled.p`
  font-size: 1.3rem;
  color: ${({ theme }) => theme.mutedText || theme.text};
  margin: 0 0 1.4rem;
  line-height: 1.6;
  flex: 1;

  ${({ $fill }) =>
    $fill &&
    css`
      @media only screen and (min-width: 901px) and (max-height: 949px) {
        display: -webkit-box;
        -webkit-line-clamp: 3;
        -webkit-box-orient: vertical;
        overflow: hidden;
        flex: none;
      }

      @media only screen and (min-width: 901px) and (max-height: 800px) {
        -webkit-line-clamp: 2;
        margin-bottom: 0.8rem;
      }

      @media only screen and (min-width: 901px) and (max-height: 730px) {
        -webkit-line-clamp: 1;
      }
    `}

  ${largeScreen(css`
    font-size: 1.8rem;
  `)}
`;

const TagRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
  margin-bottom: 1.6rem;

  ${({ $fill }) =>
    $fill &&
    css`
      @media only screen and (min-width: 901px) and (max-height: 800px) {
        margin-bottom: 0.8rem;
      }
    `}
`;

const Tag = styled.span`
  font-size: 1.1rem;
  padding: 0.3rem 0.9rem;
  border-radius: 999px;
  background: ${({ $bg, theme }) => $bg || theme.buttonColour};
  color: ${({ $text, theme }) => $text || theme.buttonText};
  font-weight: 600;

  ${largeScreen(css`
    font-size: 1.5rem;
  `)}
`;

const LinkRow = styled.div`
  display: flex;
  gap: 1.2rem;
  align-items: center;
`;

const StyledAnchor = styled.a`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: ${({ theme }) => theme.text};
  text-decoration: none;
  font-size: 1.3rem;
  font-weight: 600;
  opacity: 0.85;
  transition: opacity 0.2s;

  &:hover {
    opacity: 1;
  }

  ${largeScreen(css`
    font-size: 1.7rem;
  `)}
`;

const StyledGithub = styled(Github)`
  width: 20px;
  height: 20px;
`;

const StyledExternalLink = styled(ExternalLink)`
  width: 20px;
  height: 20px;
`;

const Project = ({
  name,
  description,
  image,
  github,
  link,
  tags,
  fill = false,
}) => {
  const language = useContext(LanguageContext);
  const projectName =
    typeof name === "string" ? name : name?.[language] || name?.EN || "";
  const projectDescription =
    typeof description === "string"
      ? description
      : description?.[language] || description?.EN || "";

  return (
    <Card
      whileHover={{ y: -6, boxShadow: "0 10px 28px rgba(0,0,0,0.22)" }}
      transition={{ duration: 0.2 }}
    >
      <ImageWrapper $fill={fill}>
        <Image src={image} alt={projectName} />
      </ImageWrapper>
      <Body $fill={fill}>
        <Name $fill={fill}>{projectName}</Name>
        <Description $fill={fill} title={fill ? projectDescription : undefined}>
          {projectDescription}
        </Description>
        <TagRow $fill={fill}>
          {tags.map((tag) => (
            <Tag
              $fill={fill}
              key={tag}
              $bg={tagColors[tag]?.bg}
              $text={tagColors[tag]?.text}
            >
              {tag}
            </Tag>
          ))}
        </TagRow>
        <LinkRow>
          <StyledAnchor
            $fill={fill}
            href={github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={viewSourceCodeText(language, projectName)}
            onClick={() =>
              Analytics.track("project_github_clicked", {
                project: projectName,
              })
            }
          >
            <StyledGithub />
            GitHub
          </StyledAnchor>
          {link && (
            <StyledAnchor
              $fill={fill}
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={openLiveDemoText(language, projectName)}
              onClick={() =>
                Analytics.track("project_demo_clicked", {
                  project: projectName,
                })
              }
            >
              <StyledExternalLink />
              {liveDemoText(language)}
            </StyledAnchor>
          )}
        </LinkRow>
      </Body>
    </Card>
  );
};

export default Project;
