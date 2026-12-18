import React, { useContext, useEffect, useState } from "react";
import styled, { css } from "styled-components";
import { Link, useLocation } from "react-router-dom";

import {
  aboutText,
  blogText,
  closeNavigationMenuText,
  experienceText,
  githubText,
  homeText,
  openNavigationMenuText,
  primaryNavigationText,
  projectsText,
  roleTitleText,
  skillsText,
  switchLanguageToEnglishText,
  switchLanguageToSpanishText,
  switchToThemeText,
  themeLabelText,
} from "../../helpers/i18nText";
import { StyledNavLink } from "../Button/Button";
import SocialLinks from "../SocialLinks/SocialLinks";
import { ContactContext } from "../../context/contactContext";

/* Below this width the links and controls collapse into the hamburger menu,
   and the footer's icon buttons move up into the navbar. */
export const COLLAPSE_AT = "1280px";
const EXPAND_FROM = "1281px";

const Nav = styled.nav`
  position: sticky;
  top: 0;
  z-index: 100;
  background: ${({ theme }) => theme.primary};
  border-bottom: 1px solid ${({ theme }) => theme.secondary}50;
`;

const NavInner = styled.div`
  padding: 0 clamp(1.5rem, 4vw, 4rem);
  height: 6.5rem;
  /* Name pinned left. The middle column is the same 1100px as the page
     content (1200px less its padding), so links line up with the content's
     left edge and controls with its right. The side columns share what's
     left, and the first never gets narrower than the name. */
  display: grid;
  grid-template-columns: minmax(max-content, 1fr) minmax(auto, 110rem) 1fr;
  align-items: center;
  column-gap: 2rem;

  /* Just name and actions: two columns, so no empty middle gap. */
  @media only screen and (max-width: ${COLLAPSE_AT}) {
    grid-template-columns: 1fr auto;
    column-gap: 1rem;
  }

  @media only screen and (max-width: 585px) {
    height: 5.5rem;
  }
`;

/* Same label style as the old hero heading: spaced capitals, bold name,
   muted title, navbar divider between them. */
const brandStyles = css`
  display: flex;
  align-items: center;
  gap: 1.2rem;
  grid-column: 1;
  justify-self: start;
  text-decoration: none;
  white-space: nowrap;
  text-transform: uppercase;
  letter-spacing: 0.2em;
  line-height: 1.3;

  @media only screen and (max-width: 585px) {
    flex-direction: column;
    align-items: flex-start;
    gap: 0;
    /* Tighter spacing so name, icons and menu fit on a 360px phone. */
    letter-spacing: 0.12em;
  }
`;

const BrandAnchor = styled.a`
  ${brandStyles}
`;

const BrandRouterLink = styled(Link)`
  ${brandStyles}
`;

const BrandName = styled.span`
  font-size: 1.6rem;
  font-weight: 700;
  color: ${({ theme }) => theme.text};
`;

const BrandRole = styled.span`
  font-size: 1.3rem;
  font-weight: 400;
  color: ${({ theme }) => theme.mutedText || theme.secondary};

  @media only screen and (max-width: 585px) {
    font-size: 1.1rem;
  }
`;

const BrandDivider = styled.span`
  width: 1px;
  height: 2rem;
  background: ${({ theme }) => theme.secondary};
  opacity: 0.5;

  @media only screen and (max-width: 585px) {
    display: none;
  }
`;

const HideWhenCollapsed = css`
  @media only screen and (max-width: ${COLLAPSE_AT}) {
    display: none;
  }
`;

const navLinkStyles = css`
  font-family: "Raleway", sans-serif;
  font-size: 1.4rem;
  font-weight: 600;
  color: ${({ theme }) => theme.text};
  text-decoration: none;
  border-radius: 6px;
  transition: background 0.15s;

  &:hover {
    background: ${({ theme }) => theme.secondary}25;
  }
`;

const DesktopRow = styled.div`
  grid-column: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 2rem;
  ${HideWhenCollapsed}
`;

const NavLinks = styled.div`
  display: flex;
  align-items: center;
  gap: 0.2rem;
`;

const NavControls = styled.div`
  display: flex;
  align-items: center;
  gap: 0.6rem;
`;

const AnchorLink = styled.a`
  ${navLinkStyles}
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 4.4rem;
  padding: 0.6rem 1.2rem;
`;

const RouterLink = styled(StyledNavLink)`
  ${navLinkStyles}

  &.active {
    text-decoration: underline;
    text-underline-offset: 4px;
  }
`;

const Divider = styled.span`
  width: 1px;
  height: 2rem;
  background: ${({ theme }) => theme.secondary};
  opacity: 0.5;
  margin-right: 10px;
`;

const ThemeDot = styled.button.attrs({ type: "button" })`
  border: 2px solid ${({ $border }) => $border};
  border-radius: 50%;
  width: 2.2rem;
  height: 2.2rem;
  background: ${({ $colour }) => $colour};
  cursor: pointer;
  transition: transform 0.15s;
  flex-shrink: 0;

  &:hover {
    transform: scale(1.15);
  }

  &[aria-pressed="true"] {
    box-shadow: 0 0 0 2px ${({ theme }) => theme.text};
  }
`;

const LangButton = styled.button.attrs({ type: "button" })`
  min-width: 4.4rem;
  min-height: 4.4rem;
  border: 1px solid transparent;
  border-radius: 999px;
  font-size: 1.2rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  background: none;
  color: ${({ theme }) => theme.text};
  cursor: pointer;
  padding: 0 1rem;
  opacity: 0.8;
  transition:
    opacity 0.15s,
    border-color 0.15s,
    background 0.15s;
  line-height: 1;

  &:hover {
    opacity: 1;
    border-color: ${({ theme }) => theme.secondary};
  }

  &[aria-pressed="true"] {
    opacity: 1;
    background: ${({ theme }) => theme.secondary}30;
    border-color: ${({ theme }) => theme.secondary};
  }
`;

/* Icon buttons and hamburger, shown in place of the desktop row. */
const MobileActions = styled.div`
  display: none;
  grid-column: 2;
  justify-self: end;
  align-items: center;
  gap: 0.4rem;

  /* Space the icon buttons away from the hamburger. */
  > :first-child {
    margin-right: 1.2rem;
  }

  @media only screen and (max-width: ${COLLAPSE_AT}) {
    display: flex;
  }
`;

const HamburgerBtn = styled.button.attrs({ type: "button" })`
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 5px;
  background: none;
  border: none;
  cursor: pointer;
  padding: 0.6rem;
`;

const HamLine = styled.span`
  display: block;
  width: 22px;
  height: 2px;
  background: ${({ theme }) => theme.text};
  border-radius: 2px;
  transition:
    transform 0.2s,
    opacity 0.2s;

  &:nth-child(1) {
    transform: ${({ $open }) =>
      $open ? "translateY(7px) rotate(45deg)" : "none"};
  }

  &:nth-child(2) {
    opacity: ${({ $open }) => ($open ? 0 : 1)};
  }

  &:nth-child(3) {
    transform: ${({ $open }) =>
      $open ? "translateY(-7px) rotate(-45deg)" : "none"};
  }
`;

const MobileMenu = styled.div`
  display: flex;
  flex-direction: column;
  /* Wipes down from the navbar. visibility keeps the closed menu out of the
     tab order, and is delayed on close so the animation can finish first. */
  clip-path: ${({ $open }) => ($open ? "inset(0)" : "inset(0 0 100% 0)")};
  visibility: ${({ $open }) => ($open ? "visible" : "hidden")};
  transition:
    clip-path 0.25s ease-out,
    visibility 0s ${({ $open }) => ($open ? "0s" : "0.25s")};
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: ${({ theme }) => theme.primary};
  border-bottom: 1px solid ${({ theme }) => theme.secondary}50;
  padding: 0.8rem clamp(1.5rem, 4vw, 4rem) 1.4rem;
  gap: 0.2rem;
  z-index: 99;

  @media only screen and (min-width: ${EXPAND_FROM}) {
    display: none;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const MobileLink = styled(AnchorLink)`
  width: fit-content;
`;

const MobileRouterLink = styled(RouterLink)`
  width: fit-content;
`;

const MobileLangRow = styled.div`
  display: flex;
  gap: 0.4rem;
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid ${({ theme }) => theme.secondary}30;
`;

const MobileThemeRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.8rem;
  margin-top: 0.8rem;
  padding-top: 0.8rem;
  border-top: 1px solid ${({ theme }) => theme.secondary}30;
`;

const THEMES = [
  { name: "light", colour: "#ffffff", border: "#999999" },
  { name: "dark", colour: "#1b1c22", border: "#555555" },
  { name: "blue", colour: "#0c6e8c", border: "#053546" },
  { name: "red", colour: "#6a040f", border: "#240104" },
  { name: "green", colour: "#486221", border: "#273506" },
];

const LocalizedNavbar = ({
  currentLanguage,
  currentTheme,
  toggleTheme,
  toggleLanguage,
}) => {
  const { pathname } = useLocation();
  const isHome = pathname === "/";
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname]);

  const closeMenu = () => setIsMenuOpen(false);

  const { setContactSource } = useContext(ContactContext);

  const brandContent = (
    <>
      <BrandName>Adam Harvey</BrandName>
      <BrandDivider aria-hidden="true" />
      <BrandRole>{roleTitleText(currentLanguage)}</BrandRole>
    </>
  );

  const brand = isHome ? (
    <BrandAnchor href="#home">{brandContent}</BrandAnchor>
  ) : (
    <BrandRouterLink to="/">{brandContent}</BrandRouterLink>
  );

  const desktopLinks = isHome ? (
    <>
      <AnchorLink href="#home">{homeText(currentLanguage)}</AnchorLink>
      <AnchorLink href="#about">{aboutText(currentLanguage)}</AnchorLink>
      <AnchorLink href="#experience">
        {experienceText(currentLanguage)}
      </AnchorLink>
      <AnchorLink href="#blog">{blogText(currentLanguage)}</AnchorLink>
      <AnchorLink href="#projects">{projectsText(currentLanguage)}</AnchorLink>
      <AnchorLink href="#skills">{skillsText(currentLanguage)}</AnchorLink>
    </>
  ) : (
    <>
      <RouterLink exact to="/">
        {homeText(currentLanguage)}
      </RouterLink>
      <RouterLink exact to="/blog">
        {blogText(currentLanguage)}
      </RouterLink>
      <RouterLink exact to="/projects">
        {projectsText(currentLanguage)}
      </RouterLink>
    </>
  );

  const mobileLinks = isHome ? (
    <>
      <MobileLink href="#home" onClick={closeMenu}>
        {homeText(currentLanguage)}
      </MobileLink>
      <MobileLink href="#about" onClick={closeMenu}>
        {aboutText(currentLanguage)}
      </MobileLink>
      <MobileLink href="#experience" onClick={closeMenu}>
        {experienceText(currentLanguage)}
      </MobileLink>
      <MobileLink href="#blog" onClick={closeMenu}>
        {blogText(currentLanguage)}
      </MobileLink>
      <MobileLink href="#projects" onClick={closeMenu}>
        {projectsText(currentLanguage)}
      </MobileLink>
      <MobileLink href="#skills" onClick={closeMenu}>
        {skillsText(currentLanguage)}
      </MobileLink>
      <MobileLink href="#github" onClick={closeMenu}>
        {githubText(currentLanguage)}
      </MobileLink>
    </>
  ) : (
    <>
      <MobileRouterLink exact to="/" onClick={closeMenu}>
        {homeText(currentLanguage)}
      </MobileRouterLink>
      <MobileRouterLink exact to="/blog" onClick={closeMenu}>
        {blogText(currentLanguage)}
      </MobileRouterLink>
      <MobileRouterLink exact to="/projects" onClick={closeMenu}>
        {projectsText(currentLanguage)}
      </MobileRouterLink>
    </>
  );

  return (
    <Nav aria-label={primaryNavigationText(currentLanguage)}>
      <NavInner>
        {brand}
        <DesktopRow>
          <NavLinks>{desktopLinks}</NavLinks>
          <NavControls>
            <LangButton
              onClick={() => toggleLanguage("EN")}
              aria-label={switchLanguageToEnglishText(currentLanguage)}
              aria-pressed={currentLanguage === "EN"}
              title="English"
            >
              EN
            </LangButton>
            <LangButton
              onClick={() => toggleLanguage("ES")}
              aria-label={switchLanguageToSpanishText(currentLanguage)}
              aria-pressed={currentLanguage === "ES"}
              title="Espanol"
            >
              ES
            </LangButton>
            <Divider aria-hidden="true" />
            {THEMES.map((themeOption) => (
              <ThemeDot
                key={themeOption.name}
                $colour={themeOption.colour}
                $border={themeOption.border}
                onClick={() => toggleTheme(themeOption.name)}
                aria-label={switchToThemeText(
                  currentLanguage,
                  themeOption.name,
                )}
                aria-pressed={currentTheme === themeOption.name}
                title={themeLabelText(currentLanguage, themeOption.name)}
              />
            ))}
          </NavControls>
        </DesktopRow>
        <MobileActions>
          <SocialLinks
            language={currentLanguage}
            onContact={() => {
              closeMenu();
              setContactSource("navbar");
            }}
          />
          <HamburgerBtn
            onClick={() => setIsMenuOpen((open) => !open)}
            aria-label={
              isMenuOpen
                ? closeNavigationMenuText(currentLanguage)
                : openNavigationMenuText(currentLanguage)
            }
            aria-expanded={isMenuOpen}
            aria-controls="mobile-navigation"
          >
            <HamLine $open={isMenuOpen} />
            <HamLine $open={isMenuOpen} />
            <HamLine $open={isMenuOpen} />
          </HamburgerBtn>
        </MobileActions>
      </NavInner>
      <MobileMenu id="mobile-navigation" $open={isMenuOpen}>
        {mobileLinks}
        <MobileLangRow>
          <LangButton
            onClick={() => {
              toggleLanguage("EN");
              closeMenu();
            }}
            aria-label={switchLanguageToEnglishText(currentLanguage)}
            aria-pressed={currentLanguage === "EN"}
            title="English"
          >
            EN
          </LangButton>
          <LangButton
            onClick={() => {
              toggleLanguage("ES");
              closeMenu();
            }}
            aria-label={switchLanguageToSpanishText(currentLanguage)}
            aria-pressed={currentLanguage === "ES"}
            title="Espanol"
          >
            ES
          </LangButton>
        </MobileLangRow>
        <MobileThemeRow>
          {THEMES.map((themeOption) => (
            <ThemeDot
              key={themeOption.name}
              $colour={themeOption.colour}
              $border={themeOption.border}
              onClick={() => {
                toggleTheme(themeOption.name);
                closeMenu();
              }}
              aria-label={switchToThemeText(currentLanguage, themeOption.name)}
              aria-pressed={currentTheme === themeOption.name}
              title={themeLabelText(currentLanguage, themeOption.name)}
            />
          ))}
        </MobileThemeRow>
      </MobileMenu>
    </Nav>
  );
};

export default LocalizedNavbar;
