import { useEffect, useMemo, useRef, useState } from "react";
import {
  BrowserRouter as Router,
  Route,
  Switch,
  useLocation,
} from "react-router-dom";
import styled from "styled-components";
import { Analytics } from "./helpers/analytics";

// context
import { LanguageContext } from "./context/languageContext";
import { ContactContext } from "./context/contactContext";

// hooks
import { useThemeMode } from "./hooks/useThemeMode";
import { useLanguageMode } from "./hooks/useLanguageMode";

// styles
import { ThemeProvider } from "styled-components";
import {
  lightTheme,
  darkTheme,
  blueTheme,
  redTheme,
  greenTheme,
} from "./resources/styles/theme";
import { GlobalStyles } from "./resources/styles/global";

// pages
import Home from "./pages/Home";
import Projects from "./pages/Projects";
import Blog from "./pages/Blog";
import AnalyticsPage from "./pages/Analytics";
import NotFound from "./pages/NotFound";

// components
import Navbar from "./components/Navbar/LocalizedNavbar";
import Footer from "./components/Footer/Footer";
import ContactMe from "./components/ContactMe/ContactMe";
import Flashcards from "./components/Flashcards/Flashcards.jsx";
import SummarySheet from "./components/Flashcards/SummarySheet.jsx";

// blog posts
import TheStart from "./components/Posts/TheStart.jsx";
import JavaScriptArray from "./components/Posts/JavaScriptArray";
import JavaScriptObjects from "./components/Posts/JavaScriptObjects.jsx";
import ReactAdventureGame from "./components/Posts/ReactAdventureGame.jsx";
import AWSIdentityAccessManagement from "./components/Posts/AWSIdentityAccessManagement";
import AWSElasticComputeCloud from "./components/Posts/AWSElasticComputeCloud";
import AWSDatabases from "./components/Posts/AWSDatabases";
import AWSRoute53 from "./components/Posts/AWSRoute53";
import AWSS3 from "./components/Posts/AWSS3.jsx";
import AWSCloudFront from "./components/Posts/AWSCloudFront";
import AWSSQS from "./components/Posts/AWSSQS.jsx";
import AWSSNS from "./components/Posts/AWSSNS.jsx";
import AWSContainers from "./components/Posts/AWSContainers";
import AWSVPC from "./components/Posts/AWSVPC.jsx";
import AWSKinesis from "./components/Posts/AWSKinesis";
import AWSDataAnalytics from "./components/Posts/AWSDataAnalytics";
import AWSServerless from "./components/Posts/AWSServerless.jsx";
import AWSMachineLearning from "./components/Posts/AWSMachineLearning.jsx";
import AWSMonitoringAudit from "./components/Posts/AWSMonitoringAudit";
import AWSSecurityEncryption from "./components/Posts/AWSSecurityEncryption.jsx";
import BashScripting from "./components/Posts/BashScripting";
import GitHubCICD from "./components/Posts/GitHubCICD";
import DockerKubernetes from "./components/Posts/DockerKubernetes";
import DockerKubernetesAdvanced from "./components/Posts/DockerKubernetesAdvanced";
import IaCTerraform from "./components/Posts/IaCTerraform";
import ConventionalCommits from "./components/Posts/ConventionalCommits.jsx";
import QuietlyAnalytics from "./components/Posts/QuietlyAnalytics.jsx";
import AWSObservabilityDashboard from "./components/Posts/AWSObservabilityDashboard.jsx";
import AWSSecAudit from "./components/Posts/AWSSecAudit.jsx";
import OutputUnderstanding from "./components/Posts/OutputUnderstanding.jsx";
import NpmPublishing from "./components/Posts/NpmPublishing.jsx";
import LambdaPowertools from "./components/Posts/LambdaPowertools.jsx";
import AWSMultiAccountSetup from "./components/Posts/AWSMultiAccountSetup.jsx";
import AWSPatchManagement from "./components/Posts/AWSPatchManagement.jsx";
import AWSDeployEC2 from "./components/Posts/AWSDeployEC2.jsx";
import AWSVPCNetworkingDeepDive from "./components/Posts/AWSVPCNetworkingDeepDive.jsx";
import AgileSprintSetups from "./components/Posts/AgileSprintSetups.jsx";
import AWSBackupTagging from "./components/Posts/AWSBackupTagging.jsx";
import MigratingToAWS from "./components/Posts/MigratingToAWS.jsx";
import { posts } from "./helpers/posts";
import {
  blogText,
  portfolioText,
  projectsText,
  skipToMainContentText,
} from "./helpers/i18nText";

const slugFromPath = (p) => {
  const m = (p || "").match(/^\/blog\/([^/?#]+)/);
  return m ? m[1] : null;
};

const getDocumentTitle = (pathname, language) => {
  if (pathname === "/") {
    return `Adam Harvey | ${portfolioText(language)}`;
  }

  if (pathname === "/blog") {
    return `${blogText(language)} | Adam Harvey`;
  }

  if (pathname === "/projects") {
    return `${projectsText(language)} | Adam Harvey`;
  }

  if (pathname.startsWith("/flashcards")) {
    return pathname.endsWith("/summary")
      ? "Summary sheet | Adam Harvey"
      : "Flashcards | Adam Harvey";
  }

  const slug = slugFromPath(pathname);
  const post = posts.find((item) => item.navigate === slug);

  if (post) {
    return `${post.title} | Adam Harvey`;
  }

  return "Adam Harvey";
};

const SkipLink = styled.a`
  position: absolute;
  top: -5rem;
  left: 1.6rem;
  z-index: 1000;
  padding: 1rem 1.4rem;
  background: ${({ theme }) => theme.text};
  color: ${({ theme }) => theme.primary};
  text-decoration: none;
  font-size: 1.4rem;
  font-weight: 700;
  border-radius: 0.6rem;

  &:focus {
    top: 1.2rem;
  }
`;

const AppMain = styled.main`
  min-height: calc(100vh - 6.5rem - 1px);

  &:focus {
    outline: none;
  }
`;

/** Syncs document title and focus on route change */
const RouteEffects = ({ location, mainRef, language, children }) => {
  useEffect(() => {
    document.title = getDocumentTitle(location.pathname, language);

    const id = setTimeout(() => {
      mainRef?.current?.focus({ preventScroll: true });
    }, 0);

    return () => clearTimeout(id);
  }, [language, location, mainRef]);

  return children;
};

/** Fires pageview on every SPA route change via the shared Analytics singleton */
const PageTracker = () => {
  const location = useLocation();
  const lastPath = useRef("");

  useEffect(() => {
    if (location.pathname !== lastPath.current) {
      lastPath.current = location.pathname;
      // Individual blog posts track themselves with slug enrichment
      if (!/^\/blog\/.+/.test(location.pathname)) {
        Analytics.pageview(location.pathname);
      }
    }
  }, [location.pathname]);

  return null;
};

const App = () => {
  /* ---------------------------- language toggle ----------------------------  */
  const [language, toggleLanguage] = useLanguageMode();

  /* ---------------------------- theme toggle ----------------------------  */
  const [theme, toggleTheme, componentMounted] = useThemeMode();
  let themeMode;
  const mainRef = useRef(null);

  /* ---------------------------- contact dialog ----------------------------  */
  const [contactSource, setContactSource] = useState(null);
  const contact = useMemo(
    () => ({ contactSource, setContactSource }),
    [contactSource],
  );

  const getTheme = (theme) => {
    switch (theme) {
      case "light":
        return lightTheme;
      case "dark":
        return darkTheme;
      case "blue":
        return blueTheme;
      case "red":
        return redTheme;
      case "green":
        return greenTheme;
      default:
        return lightTheme;
    }
  };

  themeMode = getTheme(theme);

  useEffect(() => {
    document.documentElement.lang = language === "ES" ? "es" : "en";
  }, [language]);

  if (!componentMounted) {
    return <div />;
  }

  return (
    <LanguageContext.Provider value={language}>
      <ContactContext.Provider value={contact}>
        <ThemeProvider theme={themeMode}>
          <GlobalStyles />
          <ContactMe
            language={language}
            source={contactSource}
            onClose={() => setContactSource(null)}
          />
          <Router>
            <PageTracker />
            <SkipLink href="#main-content">
              {skipToMainContentText(language)}
            </SkipLink>
            <Route
              render={({ location }) => {
                return (
                  <RouteEffects
                    location={location}
                    mainRef={mainRef}
                    language={language}
                  >
                    <Navbar
                      currentLanguage={language}
                      currentTheme={theme}
                      toggleTheme={toggleTheme}
                      toggleLanguage={toggleLanguage}
                    />
                    <AppMain id="main-content" ref={mainRef} tabIndex="-1">
                      <Switch location={location}>
                        <Route exact path="/" component={Home} />
                        <Route exact path="/projects" component={Projects} />
                        <Route exact path="/blog" component={Blog} />
                        <Route
                          exact
                          path="/analytics"
                          component={AnalyticsPage}
                        />
                        <Route
                          exact
                          path="/flashcards"
                          component={Flashcards}
                        />
                        <Route
                          exact
                          path="/flashcards/:examId/:deckId/summary"
                          component={SummarySheet}
                        />
                        <Route
                          exact
                          path="/flashcards/:examId"
                          component={Flashcards}
                        />
                        {/* Add blog posts here */}
                        <Route
                          exact
                          path="/blog/the-start"
                          component={TheStart}
                        />
                        <Route
                          exact
                          path="/blog/javascript-arrays"
                          component={JavaScriptArray}
                        />
                        <Route
                          exact
                          path="/blog/javascript-objects"
                          component={JavaScriptObjects}
                        />
                        <Route
                          exact
                          path="/blog/react-text-based-adventure"
                          component={ReactAdventureGame}
                        />
                        <Route
                          exact
                          path="/blog/aws-identity-access-management"
                          component={AWSIdentityAccessManagement}
                        />
                        <Route
                          exact
                          path="/blog/aws-elastic-compute-cloud"
                          component={AWSElasticComputeCloud}
                        />
                        <Route
                          exact
                          path="/blog/aws-databases"
                          component={AWSDatabases}
                        />
                        <Route
                          exact
                          path="/blog/aws-route53"
                          component={AWSRoute53}
                        />
                        <Route exact path="/blog/aws-s3" component={AWSS3} />
                        <Route
                          exact
                          path="/blog/aws-cloudfront"
                          component={AWSCloudFront}
                        />
                        <Route exact path="/blog/aws-sqs" component={AWSSQS} />
                        <Route exact path="/blog/aws-sns" component={AWSSNS} />
                        <Route
                          exact
                          path="/blog/aws-kinesis"
                          component={AWSKinesis}
                        />
                        <Route
                          exact
                          path="/blog/aws-containers"
                          component={AWSContainers}
                        />
                        <Route exact path="/blog/aws-vpc" component={AWSVPC} />
                        <Route
                          exact
                          path="/blog/aws-data-analytics"
                          component={AWSDataAnalytics}
                        />
                        <Route
                          exact
                          path="/blog/aws-serverless"
                          component={AWSServerless}
                        />
                        <Route
                          exact
                          path="/blog/aws-machine-learning"
                          component={AWSMachineLearning}
                        />
                        <Route
                          exact
                          path="/blog/aws-monitoring-audit"
                          component={AWSMonitoringAudit}
                        />
                        <Route
                          exact
                          path="/blog/aws-security-encryption"
                          component={AWSSecurityEncryption}
                        />
                        <Route
                          exact
                          path="/blog/getting-started-with-bash-scripting"
                          component={BashScripting}
                        />
                        <Route
                          exact
                          path="/blog/github-ci-cd"
                          component={GitHubCICD}
                        />
                        <Route
                          exact
                          path="/blog/intro-to-docker-kubernetes"
                          component={DockerKubernetes}
                        />
                        <Route
                          exact
                          path="/blog/docker-kubernetes-advanced"
                          component={DockerKubernetesAdvanced}
                        />
                        <Route
                          exact
                          path="/blog/infrastructure-as-code-with-terraform"
                          component={IaCTerraform}
                        />
                        <Route
                          exact
                          path="/blog/semantic-versioning-with-conventional-commits"
                          component={ConventionalCommits}
                        />
                        <Route
                          exact
                          path="/blog/building-your-own-analytics"
                          component={QuietlyAnalytics}
                        />
                        <Route
                          exact
                          path="/blog/aws-observability-dashboard"
                          component={AWSObservabilityDashboard}
                        />
                        <Route
                          exact
                          path="/blog/aws-sec-audit"
                          component={AWSSecAudit}
                        />
                        <Route
                          exact
                          path="/blog/when-output-outruns-understanding"
                          component={OutputUnderstanding}
                        />
                        <Route
                          exact
                          path="/blog/publishing-an-npm-package"
                          component={NpmPublishing}
                        />
                        <Route
                          exact
                          path="/blog/lambda-powertools"
                          component={LambdaPowertools}
                        />
                        <Route
                          exact
                          path="/blog/aws-multi-account-setup"
                          component={AWSMultiAccountSetup}
                        />
                        <Route
                          exact
                          path="/blog/aws-patch-management"
                          component={AWSPatchManagement}
                        />
                        <Route
                          exact
                          path="/blog/deploy-to-ec2"
                          component={AWSDeployEC2}
                        />
                        <Route
                          exact
                          path="/blog/aws-vpc-networking-deep-dive"
                          component={AWSVPCNetworkingDeepDive}
                        />
                        <Route
                          exact
                          path="/blog/agile-sprint-setups"
                          component={AgileSprintSetups}
                        />
                        <Route
                          exact
                          path="/blog/aws-backup-tagging"
                          component={AWSBackupTagging}
                        />
                        <Route
                          exact
                          path="/blog/migrating-to-aws"
                          component={MigratingToAWS}
                        />
                        <Route component={NotFound} />
                      </Switch>
                    </AppMain>
                    <Footer language={language} />
                  </RouteEffects>
                );
              }}
            />
          </Router>
        </ThemeProvider>
      </ContactContext.Provider>
    </LanguageContext.Provider>
  );
};

export default App;
