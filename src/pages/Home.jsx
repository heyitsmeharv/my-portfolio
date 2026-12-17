import React, { useState, useContext } from "react";
import styled from "styled-components";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// context
import { LanguageContext } from "../context/languageContext";

// components
import Introduction from "../components/Introduction/Introduction";
import AboutMe from "../components/AboutMe/AboutMe";
import ProfessionalExperience from "../components/ProfessionalExperience/ProfessionalExperience";
import FeaturedProjects from "../components/FeaturedProjects/FeaturedProjects";
import FeaturedBlogPosts from "../components/FeaturedBlogPosts/FeaturedBlogPosts";
import ContactMe from "../components/ContactMe/ContactMe";
import Skills from "../components/Skills/Skills";
import GitHubActivity from "../components/GitHubActivity/GitHubActivity";

const Container = styled.div``;

const Home = () => {
  const [open, setOpen] = useState(false);
  const language = useContext(LanguageContext);

  return (
    <Container>
      <ToastContainer />
      <Introduction language={language} />
      <ContactMe language={language} open={open} setOpen={setOpen} />
      <AboutMe language={language} open={open} setOpen={setOpen} />
      <ProfessionalExperience language={language} />
      <FeaturedBlogPosts language={language} />
      <FeaturedProjects language={language} />
      <Skills language={language} />
      <GitHubActivity language={language} />
    </Container>
  );
};

export default Home;
