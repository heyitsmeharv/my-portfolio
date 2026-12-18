import React, { useContext, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import styled from "styled-components";

// helpers
import { Analytics } from "../helpers/analytics";
import {
  allText,
  blogNoResultsDescriptionText,
  blogNoResultsTitleText,
  clearSearchText,
  clearText,
  filterBlogPostsText,
  searchBlogPostsText,
  searchPlaceholderText,
} from "../helpers/i18nText";

// context
import { LanguageContext } from "../context/languageContext";

// components
import Pagination from "../components/Pagination/Pagination";

// icons
import { DockerSVG, StyledClose } from "../resources/styles/icons";
import { Journal } from "@styled-icons/bootstrap/Journal";
import { Search } from "@styled-icons/ionicons-solid/Search";
import {
  JavascriptSVG,
  TypeScriptSVG,
  NpmSVG,
  ReactjsSVG,
  AWSWhiteBackgroundSVG,
  AWSIAMSVG,
  AWSOrganisationsSVG,
  AWSControlTowerSVG,
  AWSEC2SVG,
  AWSRDSSVG,
  AWSRoute53SVG,
  AWSS3SVG,
  AWSSnowSVG,
  AWSFSXSVG,
  AWSStorageGatewaySVG,
  AWSTransferFamilySVG,
  AWSDataSyncSVG,
  AWSCloudfrontSVG,
  AWSSQSSVG,
  AWSSNSSVG,
  AWSECSSVG,
  AWSEKSSVG,
  AWSFargateSVG,
  AWSVPCSVG,
  AWSKinesisSVG,
  AWSAthenaSVG,
  AWSRedshiftSVG,
  AWSOpenSearchSVG,
  AWSEMRSVG,
  AWSQuickSightSVG,
  AWSGlueSVG,
  AWSLakeFormationSVG,
  AWSMSKSVG,
  AWSLambdaSVG,
  AWSAPIGatewaySVG,
  AWSStepFunctionsSVG,
  AWSRegoknitionSVG,
  AWSPollySVG,
  AWSLexSVG,
  AWSComprehendSVG,
  AWSSageMakerSVG,
  AWSCloudWatchSVG,
  AWSCloudTrailSVG,
  AWSConfigSVG,
  AWSKMSSVG,
  AWSSSMSVG,
  AWSSecretsManagerSVG,
  AWSCertificateManagerSVG,
  AWSShieldSVG,
  AWSFirewallSVG,
  AWSWAFSVG,
  AWSInspectorSVG,
  AWSMacieSVG,
  BashSVG,
  DevOpsSVG,
  GitHubSVG,
  KubernetesSVG,
  TerraformSVG,
  ConventionalCommitsSVG,
  JIRASVG,
  ConfluenceSVG,
  NetlifySVG,
  AWSCodePipelineSVG,
  AWSCodeBuildSVG,
  AWSCodeDeploySVG,
} from "../resources/styles/icons";

// animations
import SlideInTop from "../animations/SlideInTop";

// Fills the viewport below the navbar so the pagination sits at the bottom
const PageWrapper = styled.div`
  display: flex;
  flex-direction: column;
  min-height: calc(100vh - 6.5rem - 1px);

  @media only screen and (max-width: 585px) {
    min-height: calc(100vh - 5.5rem - 1px);
  }
`;

const SearchBarWrapper = styled.div.attrs({ role: "search" })`
  display: flex;
  align-items: center;
  position: relative;
  width: calc(100% - 4rem);
  max-width: 56rem;
  margin: 2rem auto 1rem;

  @media only screen and (min-width: 1800px) and (min-height: 1250px) {
    max-width: 72rem;
  }
`;

const PageHeading = styled.h1`
  margin: 0;
  padding: 3rem 4rem 0;
  font-size: clamp(3rem, 4vw, 4rem);
`;

const StyledSearchBar = styled.input`
  width: 100%;
  height: 4.4rem;
  padding: 0 4.8rem;
  font-size: 1.6rem;
  font-weight: 500;
  color: ${({ theme }) => theme.text};
  background: ${({ theme }) => theme.surface};
  border: 2px solid ${({ theme }) => theme.secondary};
  border-radius: 999px;
  transition: border-color 0.2s;

  &::placeholder {
    color: ${({ theme }) => theme.mutedText};
    opacity: 1;
  }

  &:hover,
  &:focus {
    border-color: ${({ theme }) => theme.text};
  }
`;

const StyledSearchIcon = styled(Search)`
  position: absolute;
  left: 1.8rem;
  width: 1.8rem;
  color: ${({ theme }) => theme.mutedText};
  pointer-events: none;
`;

const StyledCloseIcon = styled(StyledClose)`
  margin: 0;
  color: inherit;
`;

const StyledCloseButton = styled.button.attrs({ type: "button" })`
  position: absolute;
  right: 0.8rem;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 3.2rem;
  height: 3.2rem;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: none;
  color: ${({ theme }) => theme.mutedText};
  cursor: pointer;
  transition: color 0.2s;

  &:hover {
    color: ${({ theme }) => theme.text};
  }
`;

const FilterRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
`;

const StyledPillButtonWrapper = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  animation: ${SlideInTop} 0.5s forwards;
`;

const StyledPillButton = styled.button`
  display: inline-block;
  padding: 0.6rem 1.6rem;
  border-radius: 999px;
  border: 2px solid ${({ $color, theme }) => $color || theme.buttonColour};
  background: ${({ $active, $color, theme }) =>
    $active ? $color || theme.buttonColour : "transparent"};
  color: ${({ $active, $textColor, theme }) =>
    $active ? $textColor || theme.buttonText : theme.text};
  text-align: center;
  font-size: 1.3rem;
  font-family: inherit;
  font-weight: 600;
  margin: 6px;
  cursor: pointer;

  @media only screen and (min-width: 1800px) and (min-height: 1250px) {
    font-size: 1.6rem;
  }
  transition:
    background 0.2s,
    color 0.2s;

  &:hover {
    background: ${({ $color, theme }) => $color || theme.buttonColour};
    color: ${({ $textColor, theme }) => $textColor || theme.buttonText};
  }
`;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: calc(100vh - 200px);
  background-color: #f8f9fa;
  color: #343a40;
`;

// AWS "squid ink" navy + Smile orange, to match the certification badge
const AWS_NAVY = "#232F3E";
const AWS_ORANGE = "#FF9900";

const StudyNudge = styled(Link)`
  margin: 6px;
  padding: 0.6rem 1.6rem;
  font-size: 1.3rem;

  @media only screen and (min-width: 1800px) and (min-height: 1250px) {
    font-size: 1.6rem;
  }
  font-weight: 600;
  color: #fff;
  background: ${AWS_NAVY};
  border: 2px solid ${AWS_ORANGE};
  border-radius: 999px;
  text-decoration: none;
  transition: opacity 0.15s;

  &:hover {
    opacity: 0.85;
  }

  &:focus-visible {
    outline: 3px solid ${({ theme }) => theme.focus};
    outline-offset: 3px;
  }
`;

const Message = styled.h1`
  font-size: 5rem;
  margin-bottom: 1rem;
`;

const Description = styled.p`
  font-size: 2rem;
  margin-bottom: 2rem;
  text-align: center;
  max-width: 600px;
`;

const Button = styled.button.attrs({ type: "button" })`
  padding: 0.8rem 1.5rem;
  font-size: 1.5rem;
  background-color: ${({ theme }) => theme.primary};
  color: ${({ theme }) => theme.text};
  border: none;
  border-radius: 0.3rem;
  cursor: pointer;
  transition: background-color 0.3s ease;

  &:hover {
    background-color: ${({ theme }) => theme.secondary};
  }
`;

/* COOL TAG COLOURS */
// #64CBF6
// #8B191D
// #23262E
// #84994F

export default function Blog() {
  const language = useContext(LanguageContext);
  const [isEmpty, setIsEmpty] = useState(false);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [activeFilter, setActiveFilter] = useState("All");
  const filterButtons = [
    {
      name: "All",
    },
    {
      name: "AWS",
      colour: "#FF9900",
      textColor: "#fff",
      active: false,
    },
    {
      name: "JavaScript",
      colour: "#F4BF36",
      textColor: "#323330",
      active: false,
    },
    {
      name: "DevOps",
      colour: "#EE4266",
      textColor: "#fff",
      active: false,
    },
  ];
  const [blogPosts, setBlogPosts] = useState(
    [
      {
        title: "The Start",
        readingTime: "less than 1 minute",
        type: "Reflection",
        date: "05/04/2023",
        tags: [{ name: "Misc", background: "#23262E" }],
        intro: `For a long time I've wanted to have a personal space where I can write
          and challenge myself around technologies I'm interested in. The purpose
          of this blog is to be able to document my ideas and experiences, and to
          be able to reflect as I build up a library of knowledge that I can refer
          back to in the future.`,
        navigate: "the-start",
        published: true,
      },
      {
        title: "JavaScript Arrays",
        readingTime: "approx 10 minutes",
        type: "Theory",
        date: "12/04/2023",
        tags: [
          {
            name: "JavaScript",
            background: "#F4BF36",
            icon: <JavascriptSVG />,
          },
        ],
        intro: `Do you ever find yourself forgetting what helper methods would be best to manipulate your data? 
        In this post, I would like to go through the different helper functions and the use cases for manipulating your data.
        But before we get into that... 
      `,
        navigate: "javascript-arrays",
        published: true,
      },
      {
        title: "JavaScript Objects",
        readingTime: "approx 5 minutes",
        type: "Journal",
        date: "04/05/2023",
        tags: [
          {
            name: "JavaScript",
            background: "#F4BF36",
            icon: <JavascriptSVG />,
          },
        ],
        intro: `After writing a blog post about arrays, which you can find here. Naturally it feels like the next post needs to be about JavaScript Objects. 
      Similar to my last post, I'll be keeping a similar format; that being explaining what objects are and how we can use them. Simple enough? Let's get it...`,
        navigate: "javascript-objects",
        published: true,
      },
      {
        title: "AWS IAM",
        readingTime: "approx 8 minutes",
        type: "Technical Notes",
        date: "26/10/2023",
        tags: [
          {
            name: "AWS",
            background: "#FF9900",
            icon: <AWSWhiteBackgroundSVG />,
          },
          { name: "IAM", background: "#FF9900", icon: <AWSIAMSVG /> },
          {
            name: "Organisations",
            background: "#FF9900",
            icon: <AWSOrganisationsSVG />,
          },
          {
            name: "Control Tower",
            background: "#FF9900",
            icon: <AWSControlTowerSVG />,
          },
        ],
        intro: `This is the first of my AWS series blog posts where I'll be going through the Identity and Access Management Service, also known as IAM. I'm hoping 
      this will serve at least somewhat of a refresher or a quick reference guide for those familiar with the IAM service; if not getting to grips with the basics...`,
        navigate: "aws-identity-access-management",
        published: true,
      },
      {
        title: "AWS EC2",
        readingTime: "approx 25 minutes",
        type: "Technical Notes",
        date: "02/11/2023",
        tags: [
          {
            name: "AWS",
            background: "#FF9900",
            icon: <AWSWhiteBackgroundSVG />,
          },
          { name: "IAM", background: "#FF9900", icon: <AWSEC2SVG /> },
        ],
        intro: `In this blog post we'll be going through the Elastic Compute Cloud service, also known as EC2 which can be defined as an infrastructure as a Service (IaaS). 
      In short EC2 is a virtual service in the AWS cloud. Why would you need this? Well, any time you need to compute a task this service will be handy...`,
        navigate: "aws-elastic-compute-cloud",
        published: true,
      },
      {
        title: "AWS Databases",
        readingTime: "approx 20 minutes",
        type: "Technical Notes",
        date: "20/12/2023",
        tags: [
          {
            name: "AWS",
            background: "#FF9900",
            icon: <AWSWhiteBackgroundSVG />,
          },
          { name: "RDS", background: "#FF9900", icon: <AWSRDSSVG /> },
        ],
        intro: `This service allows you to create a database in the cloud. You can choose from the following: Microsoft SQL Server, MySQL, Postgres, MariaDB, Oracle,
      This service is managed by AWS which means you won't be able to SSH into the instance but you do benefit from a list of services such as...`,
        navigate: "aws-databases",
        published: true,
      },
      {
        title: "AWS Route53",
        readingTime: "approx 16 minutes",
        type: "Technical Notes",
        date: "24/05/2024",
        tags: [
          {
            name: "AWS",
            background: "#FF9900",
            icon: <AWSWhiteBackgroundSVG />,
          },
          { name: "Route53", background: "#FF9900", icon: <AWSRoute53SVG /> },
        ],
        intro: `Amazon Route 53 is a scalable and highly available Domain Name System (DNS). It is designed to route end-user requests to internet applications hosted on AWS infrastructure,
      as well as external resources. Overall, Amazon Route 53 is a robust solution for DNS management...`,
        navigate: "aws-route53",
        published: true,
      },
      {
        title: "AWS S3",
        readingTime: "approx 25 mins",
        type: "Journal",
        date: "28/05/2024",
        tags: [
          {
            name: "AWS",
            background: "#FF9900",
            icon: <AWSWhiteBackgroundSVG />,
          },
          { name: "S3", background: "#FF9900", icon: <AWSS3SVG /> },
          { name: "Snow", background: "#FF9900", icon: <AWSSnowSVG /> },
          { name: "FSX", background: "#FF9900", icon: <AWSFSXSVG /> },
          {
            name: "Storage Gateway",
            background: "#FF9900",
            icon: <AWSStorageGatewaySVG />,
          },
          {
            name: "Transfer Family",
            background: "#FF9900",
            icon: <AWSTransferFamilySVG />,
          },
          {
            name: "Data Sync",
            background: "#FF9900",
            icon: <AWSDataSyncSVG />,
          },
        ],
        intro: `Amazon Simple Storage Service (Amazon S3) is a highly scalable, durable, and secure object storage service. Amazon S3 is widely used across industries for its reliability,
      scalability, and security, making it a foundational service for storing and managing data in the cloud...`,
        navigate: "aws-s3",
        published: true,
      },
      {
        title: "AWS CloudFront",
        readingTime: "approx 7 mins",
        type: "Journal",
        date: "24/07/2024",
        tags: [
          {
            name: "AWS",
            background: "#FF9900",
            icon: <AWSWhiteBackgroundSVG />,
          },
          {
            name: "CloudFront",
            background: "#FF9900",
            icon: <AWSCloudfrontSVG />,
          },
        ],
        intro: `Amazon CloudFront is a content delivery network (CDN) service that securely delivers data, videos, applications, and APIs to customers globally with low latency and high transfer speeds. 
      CloudFront integrates with other AWS services to give developers and businesses...`,
        navigate: "aws-cloudfront",
        published: true,
      },
      {
        title: "AWS SQS",
        readingTime: "approx 5 mins",
        type: "Journal",
        date: "05/08/2024",
        tags: [
          {
            name: "AWS",
            background: "#FF9900",
            icon: <AWSWhiteBackgroundSVG />,
          },
          {
            name: "Simple Queue Service",
            background: "#FF9900",
            icon: <AWSSQSSVG />,
          },
        ],
        intro: `Amazon Simple Queue Service (Amazon SQS) is a fully managed message queuing service provided by Amazon Web Services (AWS). It enables the decoupling and scaling of microservices, 
      distributed systems, and serverless applications. When we start deploying multiple applications, they will...`,
        navigate: "aws-sqs",
        published: true,
      },
      {
        title: "AWS SNS",
        readingTime: "approx 4 mins",
        type: "Journal",
        date: "06/08/2024",
        tags: [
          {
            name: "AWS",
            background: "#FF9900",
            icon: <AWSWhiteBackgroundSVG />,
          },
          {
            name: "Simple Notification Service",
            background: "#FF9900",
            icon: <AWSSNSSVG />,
          },
        ],
        intro: `Amazon Simple Notification Service (Amazon SNS) is a fully managed messaging service provided by Amazon Web Services (AWS) designed to send messages to a large number of subscribers or other services. 
      What if you wanted to send one message to many endpoints? Instead of having a direct integration with each endpoint/service...`,
        navigate: "aws-sns",
        published: true,
      },
      {
        title: "AWS Kinesis",
        readingTime: "approx 6 mins",
        type: "Journal",
        date: "28/08/2024",
        tags: [
          {
            name: "AWS",
            background: "#FF9900",
            icon: <AWSWhiteBackgroundSVG />,
          },
          { name: "Kinesis", background: "#FF9900", icon: <AWSKinesisSVG /> },
        ],
        intro: `Amazon Kinesis is designed to handle real-time data streaming and processing. It allows you to collect, process, and analyze large streams of data in real-time, making it ideal for use cases that require 
      immediate insights or actions based on incoming data. Here's an overview of the main components and features of Amazon Kinesis...`,
        navigate: "aws-kinesis",
        published: true,
      },
      {
        title: "AWS Containers",
        readingTime: "approx 10 mins",
        type: "Journal",
        date: "06/08/2024",
        tags: [
          {
            name: "AWS",
            background: "#FF9900",
            icon: <AWSWhiteBackgroundSVG />,
          },
          {
            name: "Elastic Container Service",
            background: "#FF9900",
            icon: <AWSECSSVG />,
          },
          {
            name: "Elastic Kubernetes Service",
            background: "#FF9900",
            icon: <AWSEKSSVG />,
          },
          { name: "Fargate", background: "#FF9900", icon: <AWSFargateSVG /> },
        ],
        intro: `Docker is an open-source platform designed to automate the deployment, scaling, and management of applications within lightweight, portable containers. Containers package an application with all its dependencies 
      (libraries, binaries, etc.), ensuring that it runs consistently across different environments. Apps are packed in containers that can be run on any OS...`,
        navigate: "aws-containers",
        published: true,
      },
      {
        title: "AWS VPC",
        readingTime: "approx 30 mins",
        type: "Journal",
        date: "11/08/2024",
        tags: [
          {
            name: "AWS",
            background: "#FF9900",
            icon: <AWSWhiteBackgroundSVG />,
          },
          {
            name: "Virtual Private Cloud",
            background: "#FF9900",
            icon: <AWSVPCSVG />,
          },
        ],
        intro: `A Virtual Private Cloud (VPC) is a logically isolated section of the AWS cloud where you can launch AWS resources, such as EC2 instances, within a virtual network that you define. A VPC allows you to 
      customize your network environment, including selecting your own IP address range, creating subnets, configuring route tables, and setting up gateways...`,
        navigate: "aws-vpc",
        published: true,
      },
      {
        title: "AWS Data and Analytics",
        readingTime: "approx 8 mins",
        type: "Journal",
        date: "04/09/2024",
        tags: [
          {
            name: "AWS",
            background: "#FF9900",
            icon: <AWSWhiteBackgroundSVG />,
          },
          { name: "Athena", background: "#FF9900", icon: <AWSAthenaSVG /> },
          { name: "Redshift", background: "#FF9900", icon: <AWSRedshiftSVG /> },
          {
            name: "Open Search",
            background: "#FF9900",
            icon: <AWSOpenSearchSVG />,
          },
          { name: "EMR", background: "#FF9900", icon: <AWSEMRSVG /> },
          {
            name: "QuickSight",
            background: "#FF9900",
            icon: <AWSQuickSightSVG />,
          },
          { name: "Glue", background: "#FF9900", icon: <AWSGlueSVG /> },
          {
            name: "LakeFormation",
            background: "#FF9900",
            icon: <AWSLakeFormationSVG />,
          },
          { name: "MSK", background: "#FF9900", icon: <AWSMSKSVG /> },
        ],
        intro: `AWS Athena is a serverless interactive query service provided by Amazon Web Services that allows you to analyze data directly in Amazon S3 using standard SQL. It is designed for simplicity and cost-efficiency, 
      making it a popular choice for data analytics. Athena supports formats including CSV, JSON, ORC, Avro and Parquet...`,
        navigate: "aws-data-analytics",
        published: true,
      },
      {
        title: "AWS Serverless",
        readingTime: "approx 6 mins",
        type: "Journal",
        date: "12/01/2025",
        tags: [
          {
            name: "AWS",
            background: "#FF9900",
            icon: <AWSWhiteBackgroundSVG />,
          },
          { name: "Lambda", background: "#FF9900", icon: <AWSLambdaSVG /> },
          {
            name: "API Gateway",
            background: "#FF9900",
            icon: <AWSAPIGatewaySVG />,
          },
          {
            name: "Step Functions",
            background: "#FF9900",
            icon: <AWSStepFunctionsSVG />,
          },
        ],
        intro: `Before we explore any AWS services that are classed as serverless, let's first outline what constitutes as 'Serverless'. Serverless was a term that was pioneered by AWS Lambda but now includes anything that's managed: databases, messaging, storage, etc. Serverless
      doesn't mean there are no servers, it means you don't have to manage, provision, or see them...`,
        navigate: "aws-serverless",
        published: true,
      },
      {
        title: "AWS Machine Learning",
        readingTime: "approx 5 mins",
        type: "Journal",
        date: "15/01/2025",
        tags: [
          {
            name: "AWS",
            background: "#FF9900",
            icon: <AWSWhiteBackgroundSVG />,
          },
          {
            name: "Rekognition",
            background: "#FF9900",
            icon: <AWSRegoknitionSVG />,
          },
          { name: "Polly", background: "#FF9900", icon: <AWSPollySVG /> },
          { name: "Lex", background: "#FF9900", icon: <AWSLexSVG /> },
          {
            name: "Comprehend",
            background: "#FF9900",
            icon: <AWSComprehendSVG />,
          },
          {
            name: "SageMaker",
            background: "#FF9900",
            icon: <AWSSageMakerSVG />,
          },
        ],
        intro: `
      Amazon Rekognition is a cloud-based image and video analysis service that makes it easy to add advanced computer vision capabilities to your applications. Amazon Rekognition includes a simple, easy-to-use API that can quickly analyze 
      any image or video file that’s stored in Amazon S3...`,
        navigate: "aws-machine-learning",
        published: true,
      },
      {
        title: "AWS Monitoring & Audit",
        readingTime: "approx 8 mins",
        type: "Journal",
        date: "17/01/2025",
        tags: [
          {
            name: "AWS",
            background: "#FF9900",
            icon: <AWSWhiteBackgroundSVG />,
          },
          {
            name: "CloudWatch",
            background: "#FF9900",
            icon: <AWSCloudWatchSVG />,
          },
          {
            name: "CloudTrail",
            background: "#FF9900",
            icon: <AWSCloudTrailSVG />,
          },
          { name: "Config", background: "#FF9900", icon: <AWSConfigSVG /> },
        ],
        intro: `Amazon CloudWatch is a monitoring and observability service provided by AWS that collects and tracks metrics, monitors logs, and generates alerts for your applications and infrastructure. 
      It enables you to gain actionable insights into system performance, optimize resource utilization, and troubleshoot operational issues in real time...`,
        navigate: "aws-monitoring-audit",
        published: true,
      },
      {
        title: "AWS Security & Encryption",
        readingTime: "approx 10 mins",
        type: "Journal",
        date: "03/02/2025",
        tags: [
          {
            name: "AWS",
            background: "#FF9900",
            icon: <AWSWhiteBackgroundSVG />,
          },
          { name: "KMS", background: "#FF9900", icon: <AWSKMSSVG /> },
          { name: "SSM", background: "#FF9900", icon: <AWSSSMSVG /> },
          {
            name: "Secrets Manager",
            background: "#FF9900",
            icon: <AWSSecretsManagerSVG />,
          },
          {
            name: "ACM",
            background: "#FF9900",
            icon: <AWSCertificateManagerSVG />,
          },
          { name: "Sheild", background: "#FF9900", icon: <AWSShieldSVG /> },
          { name: "Firewall", background: "#FF9900", icon: <AWSFirewallSVG /> },
          { name: "WAF", background: "#FF9900", icon: <AWSWAFSVG /> },
          {
            name: "Inspector",
            background: "#FF9900",
            icon: <AWSInspectorSVG />,
          },
          { name: "Macie", background: "#FF9900", icon: <AWSMacieSVG /> },
        ],
        intro: `Encryption protects sensitive information in transit and at rest by transforming plaintext into ciphertext that can only be read with the appropriate key. AWS provides multiple mechanisms to handle
      encryption in flight, server-side encryption and client-side encryption...`,
        navigate: "aws-security-encryption",
        published: true,
      },
      // {
      //   title: "React.js Text Based Adventure Game",
      //   readingTime: "N/A",
      //   type: "Practical",
      //   date: "07/05/2023",
      //   tags: [
      //     { name: "React", background: "#20232a", icon: <ReactjsSVG /> },
      //     {
      //       name: "JavaScript",
      //       background: "#F4BF36",
      //       icon: <JavascriptSVG />,
      //     },
      //   ],
      //   intro: `I've been contemplating on whether or not to do a separate blog post to explain what the React.js framework is but I want to move away from my last posts and get stuck in with building something!
      // If you're completely new to React I would recommend having a gander at their documentation...`,
      //   navigate: "react-text-based-adventure",
      //   published: false,
      // },
      // {
      //   title: "Getting Started with Bash Scripting",
      //   readingTime: "approx 45 mins",
      //   type: "Practical",
      //   date: "09/10/2025",
      //   tags: [
      //     { name: "DevOps" },
      //     { name: "Bash", background: "#2d3436", icon: <BashSVG /> },
      //   ],
      //   intro: `When you first start working in the command line, it can feel like stepping into a different world - one where you're talking directly to your computer instead of clicking buttons.
      // It's intimidating at first, but once you realise how much power sits behind a few keystrokes it's addictive. In this post...`,
      //   navigate: "getting-started-with-bash-scripting",
      //   published: true,
      // },
      {
        title: "GitHub CI/CD",
        readingTime: "approx 5 mins",
        type: "Journal",
        date: "10/12/2025",
        tags: [
          { name: "DevOps" },
          { name: "GitHub", background: "#f6f8fa", icon: <GitHubSVG /> },
        ],
        intro: `GitHub Actions has quietly become one of the most powerful tools in a modern developer's toolkit. It's where your tests run, your Docker images build, your infrastructure deploys, and 
      your app quietly rolls out to production while you're making coffee...`,
        navigate: "github-ci-cd",
        published: true,
      },
      // {
      //   title: "Introduction to Docker and Kubernetes",
      //   readingTime: "approx 60 mins",
      //   type: "Practical",
      //   date: "10/12/2025",
      //   tags: [
      //     { name: "DevOps" },
      //     { name: "Docker", background: "#fff", icon: <DockerSVG /> },
      //     {
      //       name: "Kubernetes",
      //       background: "#326DE6",
      //       icon: <KubernetesSVG />,
      //     },
      //   ],
      //   intro: `This is a practical learning path built around one tiny project: a "virtual shell" playground: a small service that feels like a terminal you can poke at safely, plus a helper service
      // so it becomes a real system instead of a single container...`,
      //   navigate: "intro-to-docker-kubernetes",
      //   published: true,
      // },
      {
        title: "Infrastructure as Code (IaC) with Terraform",
        readingTime: "approx 25 mins",
        type: "Practical",
        date: "03/01/2026",
        tags: [
          { name: "Terraform", background: "#7B42BC", icon: <TerraformSVG /> },
          { name: "DevOps" },
        ],
        intro: `In this post, we're going to build a Terraform template repo and work through the core workflow (init, plan, apply). We'll cover how to structure a project sensibly, and how to take the
      same setup from local development into CI and multiple environments...`,
        navigate: "infrastructure-as-code-with-terraform",
        published: true,
      },
      {
        title: "Semantic Versioning with Conventional Commits",
        readingTime: "approx 5 mins",
        type: "Journal",
        date: "05/01/2026",
        tags: [
          {
            name: "Commits",
            background: "#fff",
            icon: <ConventionalCommitsSVG />,
          },
          { name: "DevOps" },
          { name: "GitHub", background: "#f6f8fa", icon: <GitHubSVG /> },
        ],
        intro: `I'm guilty of writing some pretty horrific commit messages in my own personal projects and that has now caught up to me! If your git history is the same as mine which is full of commits 
      like fix test wip, or just fix look no further. This post will look to set up a simple system that forces clean...`,
        navigate: "semantic-versioning-with-conventional-commits",
        published: true,
      },
      // {
      //   title:
      //     "Docker & Kubernetes: Security, StatefulSets, and Cluster Management",
      //   readingTime: "approx 20 mins",
      //   type: "Practical",
      //   date: "06/04/2026",
      //   tags: [
      //     { name: "DevOps" },
      //     { name: "Docker", background: "#fff", icon: <DockerSVG /> },
      //     {
      //       name: "Kubernetes",
      //       background: "#326DE6",
      //       icon: <KubernetesSVG />,
      //     },
      //   ],
      //   intro: `Part two of the Docker and Kubernetes series. Covers Pod Security Standards, container security contexts, StatefulSets with persistent storage, and cluster management with namespaces and resource quotas...`,
      //   navigate: "docker-kubernetes-advanced",
      //   published: true,
      // },
      // {
      //   title: "Building Your Own Analytics Stack",
      //   readingTime: "approx 18 mins",
      //   type: "Practical",
      //   date: "16/04/2026",
      //   tags: [
      //     { name: "Terraform", background: "#7B42BC", icon: <TerraformSVG /> },
      //     {
      //       name: "AWS",
      //       background: "#FF9900",
      //       icon: <AWSWhiteBackgroundSVG />,
      //     },
      //     {
      //       name: "JavaScript",
      //       background: "#F4BF36",
      //       icon: <JavascriptSVG />,
      //     },
      //   ],
      //   intro: `I was using Google Analytics on this portfolio and it bothered me more than it should have. Not for any deep privacy reason - more that I was sending every visitor's data to Google just to see which blog
      //   posts people actually read. It felt lazy. So I built quiet-ly instead...`,
      //   navigate: "building-your-own-analytics",
      //   published: true,
      // },
      // {
      //   title: "AWS Security Scorecard CLI",
      //   readingTime: "approx 12 mins",
      //   type: "Practical",
      //   date: "19/04/2026",
      //   tags: [
      //     {
      //       name: "AWS",
      //       background: "#FF9900",
      //       icon: <AWSWhiteBackgroundSVG />,
      //     },
      //     { name: "IAM", background: "#FF9900", icon: <AWSIAMSVG /> },
      //     { name: "Bash", background: "#2d3436", icon: <BashSVG /> },
      //   ],
      //   intro: `I've written a lot of theory posts about AWS security services - IAM, KMS, CloudTrail, VPC, Secrets Manager. I covered how they work, what the controls are, why they matter. I used this project as an excuse to
      //   see if I could build something useful which encapsulates the above...`,
      //   navigate: "aws-sec-audit",
      //   published: true,
      // },
      {
        title: "When Output Outruns Understanding",
        readingTime: "approx 8 mins",
        type: "Reflection",
        date: "25/04/2026",
        tags: [{ name: "Misc", background: "#23262E", icon: <Journal /> }],
        intro: `I think it's fair to say that 'AI' has been the latest significant breakthrough in human history, arguably more significant than the internet and even the industrial revolution. We are currently living in truely unprecedented times...`,
        navigate: "when-output-outruns-understanding",
        published: true,
      },
      {
        title: "Publishing an npm Package",
        readingTime: "approx 8 mins",
        type: "Practical",
        date: "28/04/2026",
        tags: [
          { name: "npm", background: "#CB3837", icon: <NpmSVG /> },
          {
            name: "JavaScript",
            background: "#F4BF36",
            icon: <JavascriptSVG />,
          },
        ],
        intro: `I want to give a quick overview of publishing packages to npm, and I have most recently done so for architexter, a small package I use across this portfolio to render text outlines as ASCII diagrams. I thought that it would make for a decent topic...`,
        navigate: "publishing-an-npm-package",
        published: true,
      },
      {
        title: "Lambda Powertools & Middy",
        readingTime: "approx 20 mins",
        type: "Journal",
        date: "01/05/2026",
        tags: [
          {
            name: "AWS",
            background: "#FF9900",
            icon: <AWSWhiteBackgroundSVG />,
          },
          { name: "Lambda", background: "#FF9900", icon: <AWSLambdaSVG /> },
          {
            name: "TypeScript",
            background: "#3178C6",
            icon: <TypeScriptSVG />,
          },
        ],
        intro: `I've always been a stickler for consistency and convention and I've experienced throughout my professional career that when it comes to lambda functions, there's often a lack of coherency with handling the basics such as logging, tracing, and metrics...`,
        navigate: "lambda-powertools",
        published: true,
      },
      {
        title: "AWS Multi-Account Setup",
        readingTime: "approx 20 minutes",
        type: "Journal",
        date: "19/05/2026",
        tags: [
          {
            name: "AWS",
            background: "#FF9900",
            icon: <AWSWhiteBackgroundSVG />,
          },
          {
            name: "Organisations",
            background: "#FF9900",
            icon: <AWSOrganisationsSVG />,
          },
          { name: "IAM", background: "#FF9900", icon: <AWSIAMSVG /> },
          {
            name: "Control Tower",
            background: "#FF9900",
            icon: <AWSControlTowerSVG />,
          },
        ],
        intro: `This post is a blueprint for the conventional AWS multi-account architecture: a Management account acting as both the organisation root and the platform hub, alongside separate Dev, Stage, and Prod workload accounts. It covers why you would structure things this way, how each piece fits together, and the supporting services that make the setup complete...`,
        navigate: "aws-multi-account-setup",
        published: true,
      },
      {
        title: "AWS Patch Management",
        readingTime: "approx 20 minutes",
        type: "Journal",
        date: "15/06/2026",
        tags: [
          {
            name: "AWS",
            background: "#FF9900",
            icon: <AWSWhiteBackgroundSVG />,
          },
          {
            name: "SSM",
            background: "#FF9900",
            icon: <AWSSSMSVG />,
          },
          {
            name: "EC2",
            background: "#FF9900",
            icon: <AWSEC2SVG />,
          },
          {
            name: "Terraform",
            background: "#7B42BC",
            icon: <TerraformSVG />,
          },
        ],
        intro: `By the end of this post you will understand how software vulnerabilities are discovered, scored, and tracked; how AWS SSM Patch Manager automates in-place patching across a fleet of EC2 instances; how EC2 Image Builder bakes patches into pre-hardened AMIs before any...`,
        navigate: "aws-patch-management",
        published: true,
      },
      {
        title: "Deploying to EC2",
        readingTime: "approx 25 minutes",
        type: "Practical",
        date: "20/07/2026",
        tags: [
          {
            name: "AWS",
            background: "#FF9900",
            icon: <AWSWhiteBackgroundSVG />,
          },
          { name: "EC2", background: "#FF9900", icon: <AWSEC2SVG /> },
          { name: "Terraform", background: "#7B42BC", icon: <TerraformSVG /> },
        ],
        intro: `I want to walkthrough how we can deploy to an EC2 instance, how it can be configured to be secure, to scale, and to be resilient. The goal is to walk through different configurations and show the differences between them. Everything below happens in the AWS Console and can be easily replicated in any AWS account...`,
        navigate: "deploy-to-ec2",
        published: true,
      },
      {
        title: "AWS VPC Networking Deep Dive",
        readingTime: "approx 18 mins",
        type: "Journal",
        date: "10/08/2026",
        tags: [
          {
            name: "AWS",
            background: "#FF9900",
            icon: <AWSWhiteBackgroundSVG />,
          },
          { name: "VPC", background: "#FF9900", icon: <AWSVPCSVG /> },
          { name: "EC2", background: "#FF9900", icon: <AWSEC2SVG /> },
        ],
        intro: `This post breaks down the networking concepts behind AWS VPCs and explains how the technical components fit together. I've found having a fundamental understanding of how the network is mapped out along with the traffic and security aspects makes for a strong architect and developer...`,
        navigate: "aws-vpc-networking-deep-dive",
        published: true,
      },
      {
        title: "Agile & Sprint Setups",
        readingTime: "approx 15 mins",
        type: "Journal",
        date: "11/09/2026",
        tags: [
          { name: "DevOps", background: "#2d3436" },
          { name: "Jira", background: "#0052CC", icon: <JIRASVG /> },
          {
            name: "Confluence",
            background: "#172B4D",
            icon: <ConfluenceSVG />,
          },
        ],
        intro: `In this post, I'd like to share my personal experience with Agile and Scrum, and how I've seen them implemented in practice. I have found throughout working with various teams that, although Agile and Scrum are well documented and defined, people can have different opinions on what "correct" Agile looks like...`,
        navigate: "agile-sprint-setups",
        published: true,
      },
      {
        title: "AWS Backups with Tags",
        readingTime: "approx 20 minutes",
        type: "Journal",
        date: "16/12/2026",
        tags: [
          {
            name: "AWS",
            background: "#FF9900",
            icon: <AWSWhiteBackgroundSVG />,
          },
          {
            name: "Organisations",
            background: "#FF9900",
            icon: <AWSOrganisationsSVG />,
          },
          { name: "Terraform", background: "#7B42BC", icon: <TerraformSVG /> },
        ],
        intro: `This post covers how it's possible to backup AWS resources by using a tagging convention and how to enforce it across multiple accounts. It also covers how to monitor for missing backups and how to test restores What does almost every AWS resource have in common? You can assign tags...`,
        navigate: "aws-backup-tagging",
        published: true,
      },
      {
        title: "Migrating to AWS",
        readingTime: "N/A",
        type: "Practical",
        date: "18/12/2026",
        tags: [
          { name: "Netlify", background: "#00C7B7", icon: <NetlifySVG /> },
          {
            name: "AWS",
            background: "#FF9900",
            icon: <AWSWhiteBackgroundSVG />,
          },
          { name: "S3", background: "#FF9900", icon: <AWSS3SVG /> },
          { name: "EC2", background: "#FF9900", icon: <AWSEC2SVG /> },
          {
            name: "CloudFront",
            background: "#FF9900",
            icon: <AWSCloudfrontSVG />,
          },
          { name: "Route53", background: "#FF9900", icon: <AWSRoute53SVG /> },
          {
            name: "CodePipeline",
            background: "#FF9900",
            icon: <AWSCodePipelineSVG />,
          },
          {
            name: "CodeBuild",
            background: "#FF9900",
            icon: <AWSCodeBuildSVG />,
          },
          {
            name: "CodeDeploy",
            background: "#FF9900",
            icon: <AWSCodeDeploySVG />,
          },
        ],
        intro: `This idea has been on my mind for a while and I'm finally getting around to it. I want to migrate my portfolio off of Netlify and onto AWS. Hopefully, this will provide a practical methodical approach that can be referenced when looking to repeat the process for other projects.`,
        navigate: "migrating-to-aws",
        published: false,
      },
    ].reverse(),
  );

  const defaultArr = [
    {
      title: "The Start",
      readingTime: "less than 1 minute",
      type: "Reflection",
      date: "05/04/2023",
      tags: [{ name: "Misc", background: "#23262E" }],
      intro: `For a long time I've wanted to have a personal space where I can write
          and challenge myself around technologies I'm interested in. The purpose
          of this blog is to be able to document my ideas and experiences, and to
          be able to reflect as I build up a library of knowledge that I can refer
          back to in the future.`,
      navigate: "the-start",
      published: true,
    },
    {
      title: "JavaScript Arrays",
      readingTime: "approx 10 minutes",
      type: "Journal",
      date: "12/04/2023",
      tags: [
        { name: "JavaScript", background: "#F4BF36", icon: <JavascriptSVG /> },
      ],
      intro: `Do you ever find yourself forgetting what helper methods would be best to manipulate your data? 
      In this post, I would like to go through the different helper functions and the use cases for manipulating your data.
      But before we get into that...
    `,
      navigate: "javascript-arrays",
      published: true,
    },
    {
      title: "JavaScript Objects",
      readingTime: "approx 5 minutes",
      type: "Journal",
      date: "04/05/2023",
      tags: [
        { name: "JavaScript", background: "#F4BF36", icon: <JavascriptSVG /> },
      ],
      intro: `After writing a blog post about arrays, which you can find here. Naturally it feels like the next post needs to be about JavaScript Objects. 
      Similar to my last post, I'll be keeping a similar format; that being explaining what objects are and how we can use them. Simple enough? Let's get it...`,
      navigate: "javascript-objects",
      published: true,
    },
    {
      title: "AWS IAM",
      readingTime: "approx 8 minutes",
      type: "Technical Notes",
      date: "26/10/2023",
      tags: [
        { name: "AWS", background: "#FF9900", icon: <AWSWhiteBackgroundSVG /> },
        { name: "IAM", background: "#FF9900", icon: <AWSIAMSVG /> },
        {
          name: "Organisations",
          background: "#FF9900",
          icon: <AWSOrganisationsSVG />,
        },
        {
          name: "Control Tower",
          background: "#FF9900",
          icon: <AWSControlTowerSVG />,
        },
      ],
      intro: `This is the first of my AWS series blog posts where I'll be going through the Identity and Access Management Service, also known as IAM. I'm hoping 
      this will serve at least somewhat of a refresher or a quick reference guide for those familiar with the IAM service; if not getting to grips with the basics...`,
      navigate: "aws-identity-access-management",
      published: true,
    },
    {
      title: "AWS EC2",
      readingTime: "approx 25 minutes",
      type: "Technical Notes",
      date: "02/11/2023",
      tags: [
        { name: "AWS", background: "#FF9900", icon: <AWSWhiteBackgroundSVG /> },
        { name: "IAM", background: "#FF9900", icon: <AWSEC2SVG /> },
      ],
      intro: `In this blog post we'll be going through the Elastic Compute Cloud service, also known as EC2 which can be defined as an infrastructure as a Service (IaaS). 
      In short EC2 is a virtual service in the AWS cloud. Why would you need this? Well, any time you need to compute a task this service will be handy...`,
      navigate: "aws-elastic-compute-cloud",
      published: true,
    },
    {
      title: "AWS Databases",
      readingTime: "approx 20 minutes",
      type: "Technical Notes",
      date: "20/12/2023",
      tags: [
        { name: "AWS", background: "#FF9900", icon: <AWSWhiteBackgroundSVG /> },
        { name: "RDS", background: "#FF9900", icon: <AWSRDSSVG /> },
      ],
      intro: `This service allows you to create a database in the cloud. You can choose from the following: Microsoft SQL Server, MySQL, Postgres, MariaDB, Oracle,
      This service is managed by AWS which means you won't be able to SSH into the instance but you do benefit from a list of services such as...`,
      navigate: "aws-databases",
      published: true,
    },
    {
      title: "AWS Route53",
      readingTime: "approx 16 minutes",
      type: "Technical Notes",
      date: "24/05/2024",
      tags: [
        { name: "AWS", background: "#FF9900", icon: <AWSWhiteBackgroundSVG /> },
        { name: "Route53", background: "#FF9900", icon: <AWSRoute53SVG /> },
      ],
      intro: `Amazon Route 53 is a scalable and highly available Domain Name System (DNS). It is designed to route end-user requests to internet applications hosted on AWS infrastructure,
      as well as external resources. Overall, Amazon Route 53 is a robust solution for DNS management...`,
      navigate: "aws-route53",
      published: true,
    },
    {
      title: "AWS S3",
      readingTime: "approx 25 mins",
      type: "Technical Notes",
      date: "28/05/2024",
      tags: [
        { name: "AWS", background: "#FF9900", icon: <AWSWhiteBackgroundSVG /> },
        { name: "S3", background: "#FF9900", icon: <AWSS3SVG /> },
        { name: "Snow", background: "#FF9900", icon: <AWSSnowSVG /> },
        { name: "FSX", background: "#FF9900", icon: <AWSFSXSVG /> },
        {
          name: "Storage Gateway",
          background: "#FF9900",
          icon: <AWSStorageGatewaySVG />,
        },
        {
          name: "Transfer Family",
          background: "#FF9900",
          icon: <AWSTransferFamilySVG />,
        },
        { name: "Data Sync", background: "#FF9900", icon: <AWSDataSyncSVG /> },
      ],
      intro: `Amazon Simple Storage Service (Amazon S3) is a highly scalable, durable, and secure object storage service. Amazon S3 is widely used across industries for its reliability,
      scalability, and security, making it a foundational service for storing and managing data in the cloud...`,
      navigate: "aws-s3",
      published: true,
    },
    {
      title: "AWS CloudFront",
      readingTime: "approx 7 mins",
      type: "Technical Notes",
      date: "24/07/2024",
      tags: [
        { name: "AWS", background: "#FF9900", icon: <AWSWhiteBackgroundSVG /> },
        {
          name: "CloudFront",
          background: "#FF9900",
          icon: <AWSCloudfrontSVG />,
        },
      ],
      intro: `Amazon CloudFront is a content delivery network (CDN) service that securely delivers data, videos, applications, and APIs to customers globally with low latency and high transfer speeds. 
      CloudFront integrates with other AWS services to give developers and businesses...`,
      navigate: "aws-cloudfront",
      published: true,
    },
    {
      title: "AWS SQS",
      readingTime: "approx 5 mins",
      type: "Technical Notes",
      date: "05/08/2024",
      tags: [
        { name: "AWS", background: "#FF9900", icon: <AWSWhiteBackgroundSVG /> },
        {
          name: "Simple Queue Service",
          background: "#FF9900",
          icon: <AWSSQSSVG />,
        },
      ],
      intro: `Amazon Simple Queue Service (Amazon SQS) is a fully managed message queuing service provided by Amazon Web Services (AWS). It enables the decoupling and scaling of microservices, 
      distributed systems, and serverless applications. When we start deploying multiple applications, they will...`,
      navigate: "aws-sqs",
      published: true,
    },
    {
      title: "AWS SNS",
      readingTime: "approx 4 mins",
      type: "Technical Notes",
      date: "06/08/2024",
      tags: [
        { name: "AWS", background: "#FF9900", icon: <AWSWhiteBackgroundSVG /> },
        {
          name: "Simple Notification Service",
          background: "#FF9900",
          icon: <AWSSNSSVG />,
        },
      ],
      intro: `Amazon Simple Notification Service (Amazon SNS) is a fully managed messaging service provided by Amazon Web Services (AWS) designed to send messages to a large number of subscribers or other services. 
      What if you wanted to send one message to many endpoints? Instead of having a direct integration with each endpoint/service...`,
      navigate: "aws-sns",
      published: true,
    },
    {
      title: "AWS Kinesis",
      readingTime: "approx 6 mins",
      type: "Technical Notes",
      date: "28/08/2024",
      tags: [
        { name: "AWS", background: "#FF9900", icon: <AWSWhiteBackgroundSVG /> },
        { name: "Kinesis", background: "#FF9900", icon: <AWSKinesisSVG /> },
      ],
      intro: `Amazon Kinesis is designed to handle real-time data streaming and processing. It allows you to collect, process, and analyze large streams of data in real-time, making it ideal for use cases that require 
      immediate insights or actions based on incoming data. Here's an overview of the main components and features of Amazon Kinesis...`,
      navigate: "aws-kinesis",
      published: true,
    },
    {
      title: "AWS Containers",
      readingTime: "approx 10 mins",
      type: "Technical Notes",
      date: "06/08/2024",
      tags: [
        { name: "AWS", background: "#FF9900", icon: <AWSWhiteBackgroundSVG /> },
        {
          name: "Elastic Container Service",
          background: "#FF9900",
          icon: <AWSECSSVG />,
        },
        {
          name: "Elastic Kubernetes Service",
          background: "#FF9900",
          icon: <AWSEKSSVG />,
        },
        { name: "Fargate", background: "#FF9900", icon: <AWSFargateSVG /> },
      ],
      intro: `Docker is an open-source platform designed to automate the deployment, scaling, and management of applications within lightweight, portable containers. Containers package an application with all its dependencies 
      (libraries, binaries, etc.), ensuring that it runs consistently across different environments. Apps are packed in containers that can be run on any OS...`,
      navigate: "aws-containers",
      published: true,
    },
    {
      title: "AWS VPC",
      readingTime: "approx 30 mins",
      type: "Technical Notes",
      date: "11/08/2024",
      tags: [
        { name: "AWS", background: "#FF9900", icon: <AWSWhiteBackgroundSVG /> },
        {
          name: "Virtual Private Cloud",
          background: "#FF9900",
          icon: <AWSVPCSVG />,
        },
      ],
      intro: `A Virtual Private Cloud (VPC) is a logically isolated section of the AWS cloud where you can launch AWS resources, such as EC2 instances, within a virtual network that you define. A VPC allows you to 
      customize your network environment, including selecting your own IP address range, creating subnets, configuring route tables, and setting up gateways...`,
      navigate: "aws-vpc",
      published: true,
    },
    {
      title: "AWS Data and Analytics",
      readingTime: "approx 8 mins",
      type: "Technical Notes",
      date: "04/09/2024",
      tags: [
        { name: "AWS", background: "#FF9900", icon: <AWSWhiteBackgroundSVG /> },
        { name: "Athena", background: "#FF9900", icon: <AWSAthenaSVG /> },
        { name: "Redshift", background: "#FF9900", icon: <AWSRedshiftSVG /> },
        {
          name: "Open Search",
          background: "#FF9900",
          icon: <AWSOpenSearchSVG />,
        },
        { name: "EMR", background: "#FF9900", icon: <AWSEMRSVG /> },
        {
          name: "QuickSight",
          background: "#FF9900",
          icon: <AWSQuickSightSVG />,
        },
        { name: "Glue", background: "#FF9900", icon: <AWSGlueSVG /> },
        {
          name: "LakeFormation",
          background: "#FF9900",
          icon: <AWSLakeFormationSVG />,
        },
        { name: "MSK", background: "#FF9900", icon: <AWSMSKSVG /> },
      ],
      intro: `AWS Athena is a serverless interactive query service provided by Amazon Web Services that allows you to analyze data directly in Amazon S3 using standard SQL. It is designed for simplicity and cost-efficiency, 
      making it a popular choice for data analytics. Athena supports formats including CSV, JSON, ORC, Avro and Parquet...`,
      navigate: "aws-data-analytics",
      published: true,
    },
    {
      title: "AWS Serverless",
      readingTime: "approx 6 mins",
      type: "Technical Notes",
      date: "12/01/2025",
      tags: [
        { name: "AWS", background: "#FF9900", icon: <AWSWhiteBackgroundSVG /> },
        { name: "Lambda", background: "#FF9900", icon: <AWSLambdaSVG /> },
        {
          name: "API Gateway",
          background: "#FF9900",
          icon: <AWSAPIGatewaySVG />,
        },
        {
          name: "Step Functions",
          background: "#FF9900",
          icon: <AWSStepFunctionsSVG />,
        },
      ],
      intro: `Before we explore any AWS services that are classed as serverless, let's first outline what constitutes as 'Serverless'. Serverless was a term that was pioneered by AWS Lambda but now includes anything that's managed: databases, messaging, storage, etc. Serverless
      doesn't mean there are no servers, it means you don't have to manage, provision, or see them...`,
      navigate: "aws-serverless",
      published: true,
    },
    {
      title: "AWS Machine Learning",
      readingTime: "approx 5 mins",
      type: "Technical Notes",
      date: "15/01/2025",
      tags: [
        { name: "AWS", background: "#FF9900", icon: <AWSWhiteBackgroundSVG /> },
        {
          name: "Rekognition",
          background: "#FF9900",
          icon: <AWSRegoknitionSVG />,
        },
        { name: "Polly", background: "#FF9900", icon: <AWSPollySVG /> },
        { name: "Lex", background: "#FF9900", icon: <AWSLexSVG /> },
        {
          name: "Comprehend",
          background: "#FF9900",
          icon: <AWSComprehendSVG />,
        },
        { name: "SageMaker", background: "#FF9900", icon: <AWSSageMakerSVG /> },
      ],
      intro: `
      Amazon Rekognition is a cloud-based image and video analysis service that makes it easy to add advanced computer vision capabilities to your applications. Amazon Rekognition includes a simple, easy-to-use API that can quickly analyze 
      any image or video file that’s stored in Amazon S3...`,
      navigate: "aws-machine-learning",
      published: true,
    },
    {
      title: "AWS Monitoring & Audit",
      readingTime: "approx 8 mins",
      type: "Technical Notes",
      date: "17/01/2025",
      tags: [
        { name: "AWS", background: "#FF9900", icon: <AWSWhiteBackgroundSVG /> },
        {
          name: "CloudWatch",
          background: "#FF9900",
          icon: <AWSCloudWatchSVG />,
        },
        {
          name: "CloudTrail",
          background: "#FF9900",
          icon: <AWSCloudTrailSVG />,
        },
        { name: "Config", background: "#FF9900", icon: <AWSConfigSVG /> },
      ],
      intro: `Amazon CloudWatch is a monitoring and observability service provided by AWS that collects and tracks metrics, monitors logs, and generates alerts for your applications and infrastructure. 
      It enables you to gain actionable insights into system performance, optimize resource utilization, and troubleshoot operational issues in real time...`,
      navigate: "aws-monitoring-audit",
      published: true,
    },
    {
      title: "AWS Security & Encryption",
      readingTime: "approx 10 mins",
      type: "Technical Notes",
      date: "03/02/2025",
      tags: [
        { name: "AWS", background: "#FF9900", icon: <AWSWhiteBackgroundSVG /> },
        { name: "KMS", background: "#FF9900", icon: <AWSKMSSVG /> },
        { name: "SSM", background: "#FF9900", icon: <AWSSSMSVG /> },
        {
          name: "Secrets Manager",
          background: "#FF9900",
          icon: <AWSSecretsManagerSVG />,
        },
        {
          name: "ACM",
          background: "#FF9900",
          icon: <AWSCertificateManagerSVG />,
        },
        { name: "Sheild", background: "#FF9900", icon: <AWSShieldSVG /> },
        { name: "Firewall", background: "#FF9900", icon: <AWSFirewallSVG /> },
        { name: "WAF", background: "#FF9900", icon: <AWSWAFSVG /> },
        { name: "Inspector", background: "#FF9900", icon: <AWSInspectorSVG /> },
        { name: "Macie", background: "#FF9900", icon: <AWSMacieSVG /> },
      ],
      intro: `Encryption protects sensitive information in transit and at rest by transforming plaintext into ciphertext that can only be read with the appropriate key. AWS provides multiple mechanisms to handle
      encryption in flight, server-side encryption and client-side encryption...`,
      navigate: "aws-security-encryption",
      published: true,
    },
    // {
    //   title: "React.js Text Based Adventure Game",
    //   readingTime: "N/A",
    //   type: "Practical",
    //   date: "07/05/2023",
    //   tags: [
    //     { name: "React", background: "#20232a", icon: <ReactjsSVG /> },
    //     { name: "JavaScript", background: "#F4BF36", icon: <JavascriptSVG /> },
    //   ],
    //   intro: `I've been contemplating on whether or not to do a separate blog post to explain what the React.js framework is but I want to move away from my last posts and get stuck in with building something!
    //   If you're completely new to React I would recommend having a gander at their documentation...`,
    //   navigate: "react-text-based-adventure",
    //   published: false,
    // },
    // {
    //   title: "Getting Started with Bash Scripting",
    //   readingTime: "approx 45 mins",
    //   type: "Practical",
    //   date: "09/10/2025",
    //   tags: [
    //     { name: "DevOps" },
    //     { name: "Bash", background: "#2d3436", icon: <BashSVG /> },
    //   ],
    //   intro: `When you first start working in the command line, it can feel like stepping into a different world - one where you're talking directly to your computer instead of clicking buttons.
    //   It's intimidating at first, but once you realise how much power sits behind a few keystrokes it's addictive. In this post...`,
    //   navigate: "getting-started-with-bash-scripting",
    //   published: true,
    // },
    {
      title: "GitHub CI/CD",
      readingTime: "approx 5 mins",
      type: "Journal",
      date: "10/12/2025",
      tags: [
        { name: "DevOps" },
        { name: "GitHub", background: "#f6f8fa", icon: <GitHubSVG /> },
      ],
      intro: `GitHub Actions has quietly become one of the most powerful tools in a modern developer's toolkit. It's where your tests run, your Docker images build, your infrastructure deploys, and 
      your app quietly rolls out to production while you're making coffee...`,
      navigate: "github-ci-cd",
      published: true,
    },
    // {
    //   title: "Introduction to Docker and Kubernetes",
    //   readingTime: "approx 60 mins",
    //   type: "Practical",
    //   date: "10/12/2025",
    //   tags: [
    //     { name: "DevOps" },
    //     { name: "Docker", background: "#fff", icon: <DockerSVG /> },
    //     { name: "Kubernetes", background: "#326DE6", icon: <KubernetesSVG /> },
    //   ],
    //   intro: `This is a practical learning path built around one tiny project: a "virtual shell" playground: a small service that feels like a terminal you can poke at safely, plus a helper service
    //   so it becomes a real system instead of a single container...`,
    //   navigate: "intro-to-docker-kubernetes",
    //   published: true,
    // },
    {
      title: "Infrastructure as Code (IaC) with Terraform",
      readingTime: "approx 25 mins",
      type: "Practical",
      date: "03/01/2026",
      tags: [
        { name: "Terraform", background: "#7B42BC", icon: <TerraformSVG /> },
        { name: "DevOps" },
      ],
      intro: `In this post, we're going to build a Terraform template repo and work through the core workflow (init, plan, apply). We'll cover how to structure a project sensibly, and how to take the
      same setup from local development into CI and multiple environments...`,
      navigate: "infrastructure-as-code-with-terraform",
      published: true,
    },
    {
      title: "Semantic Versioning with Conventional Commits",
      readingTime: "approx 5 mins",
      type: "Journal",
      date: "05/01/2026",
      tags: [
        {
          name: "Commits",
          background: "#fff",
          icon: <ConventionalCommitsSVG />,
        },
        { name: "DevOps" },
        { name: "GitHub", background: "#f6f8fa", icon: <GitHubSVG /> },
      ],
      intro: `I'm guilty of writing some pretty horrific commit messages in my own personal projects and that has now caught up to me! If your git history is the same as mine which is full of commits 
      like fix test wip, or just fix look no further. This post will look to set up a simple system that forces clean...`,
      navigate: "semantic-versioning-with-conventional-commits",
      published: true,
    },
    // {
    //   title:
    //     "Docker & Kubernetes: Security, StatefulSets, and Cluster Management",
    //   readingTime: "approx 20 mins",
    //   type: "Practical",
    //   date: "06/04/2026",
    //   tags: [
    //     { name: "DevOps" },
    //     { name: "Docker", background: "#fff", icon: <DockerSVG /> },
    //     { name: "Kubernetes", background: "#326DE6", icon: <KubernetesSVG /> },
    //   ],
    //   intro: `Part two of the Docker and Kubernetes series. Covers Pod Security Standards, container security contexts, StatefulSets with persistent storage, and cluster management with namespaces and resource quotas...`,
    //   navigate: "docker-kubernetes-advanced",
    //   published: true,
    // },
    // {
    //   title: "Building Your Own Analytics Stack",
    //   readingTime: "approx 18 mins",
    //   type: "Practical",
    //   date: "16/04/2026",
    //   tags: [
    //     { name: "Terraform", background: "#7B42BC", icon: <TerraformSVG /> },
    //     { name: "AWS", background: "#FF9900", icon: <AWSWhiteBackgroundSVG /> },
    //     { name: "JavaScript", background: "#F4BF36", icon: <JavascriptSVG /> },
    //   ],
    //   intro: `I was using Google Analytics on this portfolio and it bothered me more than it should have. Not for any deep privacy reason - more that I was sending every visitor's data to Google just to see which blog
    //   posts people actually read. It felt lazy. So I built quiet-ly instead...`,
    //   navigate: "building-your-own-analytics",
    //   published: true,
    // },
    // {
    //   title: "AWS Security Scorecard CLI",
    //   readingTime: "approx 12 mins",
    //   type: "Practical",
    //   date: "19/04/2026",
    //   tags: [
    //     { name: "AWS", background: "#FF9900", icon: <AWSWhiteBackgroundSVG /> },
    //     { name: "IAM", background: "#FF9900", icon: <AWSIAMSVG /> },
    //     { name: "Bash", background: "#2d3436", icon: <BashSVG /> },
    //   ]ro: `I've written a lot of journal posts about AWS security services - IAM, KMS, CloudTrail, VPC, Secrets Manager. I covered how they work, what the controls are, why they matter. I used this project as an excuse to
    //   see if I could build something useful which encapsulates the above...`,
    //   navigate: "aws-sec-audit",
    //   published: true,
    // },
    {
      title: "When Output Outruns Understanding",
      readingTime: "approx 8 mins",
      type: "Reflection",
      date: "25/04/2026",
      tags: [{ name: "Misc", background: "#23262E", icon: <Journal /> }],
      intro: `I think it's fair to say that 'AI' has been the latest significant breakthrough in human history, arguably more significant than the internet and even the industrial revolution. We are currently living in truely unprecedented times...`,
      navigate: "when-output-outruns-understanding",
      published: true,
    },
    {
      title: "Publishing an npm Package",
      readingTime: "approx 8 mins",
      type: "Practical",
      date: "28/04/2026",
      tags: [
        { name: "npm", background: "#CB3837", icon: <NpmSVG /> },
        { name: "JavaScript", background: "#F4BF36", icon: <JavascriptSVG /> },
      ],
      intro: `I want to give a quick overview of publishing packages to npm, and I have most recently done so for architexter, a small package I use across this portfolio to render text outlines as ASCII diagrams. I thought that it would make for a decent topic...`,
      navigate: "publishing-an-npm-package",
      published: true,
    },
    {
      title: "Lambda Powertools & Middy",
      readingTime: "approx 20 mins",
      type: "Journal",
      date: "01/05/2026",
      tags: [
        { name: "AWS", background: "#FF9900", icon: <AWSWhiteBackgroundSVG /> },
        { name: "Lambda", background: "#FF9900", icon: <AWSLambdaSVG /> },
        { name: "JavaScript", background: "#3178C6", icon: <TypeScriptSVG /> },
      ],
      intro: `I've always been a stickler for consistency and convention and I've experienced throughout my professional career that when it comes to lambda functions, there's often a lack of coherency with handling the basics such as logging, tracing, and metrics...`,
      navigate: "lambda-powertools",
      published: true,
    },
    {
      title: "AWS Multi-Account Setup",
      readingTime: "approx 20 minutes",
      type: "Journal",
      date: "19/05/2026",
      tags: [
        { name: "AWS", background: "#FF9900", icon: <AWSWhiteBackgroundSVG /> },
        {
          name: "Organisations",
          background: "#FF9900",
          icon: <AWSOrganisationsSVG />,
        },
        { name: "IAM", background: "#FF9900", icon: <AWSIAMSVG /> },
        {
          name: "Control Tower",
          background: "#FF9900",
          icon: <AWSControlTowerSVG />,
        },
      ],
      intro: `This post is a blueprint for the conventional AWS multi-account architecture: a Management account acting as both the organisation root and the platform hub, alongside separate Dev, Stage, and Prod workload accounts. It covers why you would structure things this way, how each piece fits together, and the supporting services that make the setup complete...`,
      navigate: "aws-multi-account-setup",
      published: true,
    },
    {
      title: "AWS Patch Management",
      readingTime: "approx 20 minutes",
      type: "Journal",
      date: "15/06/2026",
      tags: [
        {
          name: "AWS",
          background: "#FF9900",
          icon: <AWSWhiteBackgroundSVG />,
        },
        {
          name: "SSM",
          background: "#FF9900",
          icon: <AWSSSMSVG />,
        },
        {
          name: "EC2",
          background: "#FF9900",
          icon: <AWSEC2SVG />,
        },
        {
          name: "Terraform",
          background: "#7B42BC",
          icon: <TerraformSVG />,
        },
      ],
      intro: `By the end of this post you will understand how software vulnerabilities are discovered, scored, and tracked; how AWS SSM Patch Manager automates in-place patching across a fleet of EC2 instances; how EC2 Image Builder bakes patches into pre-hardened AMIs before any...`,
      navigate: "aws-patch-management",
      published: true,
    },
    {
      title: "Deploying to EC2",
      readingTime: "approx 25 minutes",
      type: "Practical",
      date: "20/07/2026",
      tags: [
        { name: "AWS", background: "#FF9900", icon: <AWSWhiteBackgroundSVG /> },
        { name: "EC2", background: "#FF9900", icon: <AWSEC2SVG /> },
        { name: "Terraform", background: "#7B42BC", icon: <TerraformSVG /> },
      ],
      intro: `I want to walkthrough how we can deploy to an EC2 instance, how it can be configured to be secure, to scale, and to be resilient. The goal is to walk through different configurations and show the differences between them. Everything below happens in the AWS Console and can be easily replicated in any AWS account...`,
      navigate: "deploy-to-ec2",
      published: true,
    },
    {
      title: "AWS VPC Networking Deep Dive",
      readingTime: "approx 18 mins",
      type: "Journal",
      date: "10/08/2026",
      tags: [
        { name: "AWS", background: "#FF9900", icon: <AWSWhiteBackgroundSVG /> },
        { name: "VPC", background: "#FF9900", icon: <AWSVPCSVG /> },
        { name: "EC2", background: "#FF9900", icon: <AWSEC2SVG /> },
      ],
      intro: `This post breaks down the networking concepts behind AWS VPCs and explains how the technical components fit together. I've found having a fundamental understanding of how the network is mapped out along with the traffic and security aspects makes for a strong architect and developer...`,
      navigate: "aws-vpc-networking-deep-dive",
      published: true,
    },
    {
      title: "Agile & Sprint Setups",
      readingTime: "approx 15 mins",
      type: "Journal",
      date: "11/09/2026",
      tags: [
        { name: "DevOps", background: "#2d3436" },
        { name: "Jira", background: "#0052CC", icon: <JIRASVG /> },
        {
          name: "Confluence",
          background: "#172B4D",
          icon: <ConfluenceSVG />,
        },
      ],
      intro: `In this post, I'd like to share my personal experience with Agile and Scrum, and how I've seen them implemented in practice. I have found throughout working with various teams that, although Agile and Scrum are well documented and defined, people can have different opinions on what "correct" Agile looks like...`,
      navigate: "agile-sprint-setups",
      published: true,
    },
    {
      title: "AWS Backups with Tags",
      readingTime: "approx 20 minutes",
      type: "Journal",
      date: "16/12/2026",
      tags: [
        { name: "AWS", background: "#FF9900", icon: <AWSWhiteBackgroundSVG /> },
        {
          name: "Organisations",
          background: "#FF9900",
          icon: <AWSOrganisationsSVG />,
        },
        { name: "Terraform", background: "#7B42BC", icon: <TerraformSVG /> },
      ],
      intro: `This post covers how it's possible to backup AWS resources by using a tagging convention and how to enforce it across multiple accounts. It also covers how to monitor for missing backups and how to test restores What does almost every AWS resource have in common? You can assign tags...`,
      navigate: "aws-backup-tagging",
      published: true,
    },
    {
      title: "Migrating to AWS",
      readingTime: "N/A",
      type: "Practical",
      date: "18/12/2026",
      tags: [
        { name: "Netlify", background: "#00C7B7", icon: <NetlifySVG /> },
        { name: "AWS", background: "#FF9900", icon: <AWSWhiteBackgroundSVG /> },
        { name: "S3", background: "#FF9900", icon: <AWSS3SVG /> },
        { name: "EC2", background: "#FF9900", icon: <AWSEC2SVG /> },
        {
          name: "CloudFront",
          background: "#FF9900",
          icon: <AWSCloudfrontSVG />,
        },
        { name: "Route53", background: "#FF9900", icon: <AWSRoute53SVG /> },
        {
          name: "CodePipeline",
          background: "#FF9900",
          icon: <AWSCodePipelineSVG />,
        },
        { name: "CodeBuild", background: "#FF9900", icon: <AWSCodeBuildSVG /> },
        {
          name: "CodeDeploy",
          background: "#FF9900",
          icon: <AWSCodeDeploySVG />,
        },
      ],
      intro: `This idea has been on my mind for a while and I'm finally getting around to it. I want to migrate my portfolio off of Netlify and onto AWS. Hopefully, this will provide a practical methodical approach that can be referenced when looking to repeat the process for other projects.`,
      navigate: "migrating-to-aws",
      published: false,
    },
  ].reverse();

  useEffect(() => {
    const normalisedSearch = search.toLowerCase();
    const filteredPosts = defaultArr.filter((post) => {
      const matchesFilter =
        activeFilter === "All" ||
        post.tags.some((tag) => tag.name === activeFilter);
      const matchesSearch =
        normalisedSearch === "" ||
        post.title.toLowerCase().includes(normalisedSearch) ||
        post.type.toLowerCase().includes(normalisedSearch);

      return matchesFilter && matchesSearch;
    });

    setIsEmpty(filteredPosts.length === 0);
    setBlogPosts(filteredPosts);
  }, [search, activeFilter]);

  const searchDebounceRef = useRef(null);
  const searchInputRef = useRef(null);

  // The clear button unmounts once the search is empty, so hand focus back
  const handleSearchClear = () => {
    setCurrentPage(1);
    setSearch("");
    searchInputRef.current?.focus();
  };

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setCurrentPage(1);
    setSearch(value);
    clearTimeout(searchDebounceRef.current);
    if (value.trim().length >= 2) {
      searchDebounceRef.current = setTimeout(() => {
        Analytics.track("blog_searched", { query: value.trim() });
      }, 600);
    }
  };

  const handlePillButtonClick = (button) => {
    setCurrentPage(1);
    setActiveFilter(button.name);
    if (button.name !== "All") {
      Analytics.track("blog_filter_applied", { filter: button.name });
    }
  };

  const handlePageChange = (page) => {
    if (page > 1) {
      Analytics.track("blog_page_changed", { page, filter: activeFilter });
    }
    setCurrentPage(page);
  };

  return (
    <PageWrapper>
      <SearchBarWrapper>
        <StyledSearchIcon aria-hidden="true" />
        <StyledSearchBar
          ref={searchInputRef}
          aria-label={searchBlogPostsText(language)}
          placeholder={searchPlaceholderText(language)}
          type="text"
          onChange={handleSearchChange}
          value={search}
        />
        {search && (
          <StyledCloseButton
            onClick={handleSearchClear}
            aria-label={clearSearchText(language)}
          >
            <StyledCloseIcon aria-hidden="true" />
          </StyledCloseButton>
        )}
      </SearchBarWrapper>
      <FilterRow>
        <StyledPillButtonWrapper
          role="toolbar"
          aria-label={filterBlogPostsText(language)}
        >
          {filterButtons.map((button, key) => {
            return (
              <StyledPillButton
                key={key}
                type="button"
                $color={button.colour}
                $textColor={button.textColor}
                $active={activeFilter === button.name}
                onClick={() => handlePillButtonClick(button)}
                aria-pressed={activeFilter === button.name}
              >
                {button.name === "All" ? allText(language) : button.name}
              </StyledPillButton>
            );
          })}
        </StyledPillButtonWrapper>
        {activeFilter === "AWS" && (
          <StudyNudge
            to="/flashcards/saa-c03"
            onClick={() =>
              Analytics.track("flashcards_nudge_clicked", {
                from: "blog-aws-filter",
              })
            }
          >
            SAA-C03 Exam Prep
          </StudyNudge>
        )}
      </FilterRow>
      {!isEmpty ? (
        <Pagination
          currentPage={currentPage}
          setCurrentPage={handlePageChange}
          itemsPerPage={6}
          items={blogPosts}
        />
      ) : (
        <Container>
          <Message>{blogNoResultsTitleText(language)}</Message>
          <Description>{blogNoResultsDescriptionText(language)}</Description>
          <Button onClick={() => setSearch("")}>{clearText(language)}</Button>
        </Container>
      )}
    </PageWrapper>
  );
}
