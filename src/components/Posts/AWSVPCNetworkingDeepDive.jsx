import React, { useEffect } from "react";
import styled from "styled-components";

// helpers
import { Analytics } from "../../helpers/analytics";

// animations
import SlideInBottom from "../../animations/SlideInBottom";

// layout
import {
  PageWrapper,
  PostTopBar,
  PostContainer as BasePostContainer,
  HeaderRow,
  IconWrapper,
  HeaderIcon,
} from "../BlogLayout/BlogLayout";

// typography
import {
  PageTitle,
  SectionHeading,
  SubSectionHeading,
  Paragraph,
  Strong,
  TextList,
  TextListItem,
  InlineHighlight,
} from "../Typography/Typography";

// icons
import { AWSSVG, AWSVPCSVG, AWSEC2SVG } from "../../resources/styles/icons";

// components
import BackButton from "../Button/BackButton";
import Banner from "../Banner/Banner";
import BeforeAndAfter from "../Visuals/BeforeAndAfter";
import Exchange from "../Visuals/Exchange";
import Chain from "../Visuals/Chain";
import Decision from "../Visuals/Decision";
import Anatomy from "../Visuals/Anatomy";
import Capacity from "../Visuals/Capacity";
import Table from "../Table/Table";

const PostContainer = styled(BasePostContainer)`
  animation: ${SlideInBottom} 0.5s forwards;
`;

const AWSVPCNetworkingDeepDive = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
    Analytics.pageview("/blog/aws-vpc-networking-deep-dive");
    Analytics.track("blog_page_viewed", {
      slug: "aws-vpc-networking-deep-dive",
    });
  }, []);

  return (
    <PageWrapper>
      <PostTopBar>
        <BackButton to="/blog" />
      </PostTopBar>

      <PostContainer>
        <HeaderRow>
          <PageTitle>AWS VPC Networking Deep Dive</PageTitle>
          <IconWrapper>
            <HeaderIcon>
              <AWSSVG />
            </HeaderIcon>
            <HeaderIcon>
              <AWSVPCSVG />
            </HeaderIcon>
            <HeaderIcon>
              <AWSEC2SVG />
            </HeaderIcon>
          </IconWrapper>
        </HeaderRow>

        <Paragraph>
          This post breaks down the networking concepts behind AWS VPCs and
          explains how the technical components fit together. I've found having
          a fundamental understanding of how the network is mapped out along
          with the traffic and security aspects makes for a strong architect and
          developer.
        </Paragraph>

        <Paragraph>
          I've never been a person who accepts "it just works" as an answer, so
          my hope is that this post can serve as a good resource to help uncover
          the little bits of magic that seem to tie everything together. In this
          post we'll explore the VPC, subnets, routing, the gateways that move
          traffic in and out, and the two layers that decide what is allowed.
        </Paragraph>

        <SectionHeading>The VPC and the Address Space</SectionHeading>

        <Paragraph>
          Let's start with the <Strong>VPC</Strong> which everything will reside
          in - it is essentially two things: a private range of addresses, and a
          set of rules about where traffic from those addresses may go. It is
          region bound which is a good thing to note when deciding where to put
          your resources. Not to say that if you decide to put resources in the
          US they can't be accessed from the EU and vice versa, but there will
          be implications for doing so.
        </Paragraph>

        <Paragraph>
          The first decision when it comes to creating a VPC is the address
          range, and it is something that cannot be undone or changed once it's
          been decided. A VPC's primary Classless Inter-Domain Routing (
          <Strong>CIDR</Strong>) block is fixed at creation. Every subnet, every
          route and every network interface is allocated out of it. Getting it
          correct the first time is pretty important, otherwise you'll have to
          recreate your VPC and start again.
        </Paragraph>

        <SubSectionHeading>Reading the notation</SubSectionHeading>

        <Paragraph>
          An IPv4 address is 32 bits. The number after the slash says how many
          of those bits are fixed, and the rest are yours to allocate. A{" "}
          <Strong>larger</Strong> prefix (number after the /) is a{" "}
          <Strong>smaller</Strong> network.
        </Paragraph>

        <Paragraph>
          <Strong>
            You are restricted to using /16 to /28 for the VPC's primary CIDR,
            and the same range for each subnet inside it.
          </Strong>
        </Paragraph>

        <Anatomy
          caption="Bits Breakdown"
          value="10.20.0.0/16"
          segments={[
            { value: "10", sub: "00001010" },
            { value: "20", sub: "00010100" },
            { value: "0", sub: "00000000" },
            { value: "0", sub: "00000000" },
          ]}
          groups={[
            {
              from: 0,
              to: 1,
              tone: "locked",
              label: "16 bits fixed",
              detail: "Every address in this VPC starts with 10.20",
            },
            {
              from: 2,
              to: 3,
              label: "16 bits free",
              detail: "65,536 addresses to hand out",
            },
          ]}
          note={`A bigger number after the slash locks more bits, which leaves you fewer
          addresses to hand out.`}
        />

        <Table
          columns={["Prefix", "Addresses", "What it is usually"]}
          data={[
            {
              Prefix: "/16",
              Addresses: "65,536",
              "What it is usually": "a whole VPC",
            },
            {
              Prefix: "/24",
              Addresses: "256",
              "What it is usually": "one subnet",
            },
            {
              Prefix: "/28",
              Addresses: "16",
              "What it is usually": "the smallest AWS will accept",
            },
            {
              Prefix: "/32",
              Addresses: "1",
              "What it is usually": "a single machine, and nothing else",
            },
          ]}
        />

        <SubSectionHeading>Sensible Allocations</SubSectionHeading>

        <Paragraph>
          It is worth knowing that three ranges have been{" "}
          <Strong>reserved</Strong>, deliberately, so that everybody could use
          them at the same time without colliding.
        </Paragraph>

        <Table
          columns={["Range", "Addresses", "Typically used by"]}
          data={[
            {
              Range: "10.0.0.0/8",
              Addresses: "16,777,216",
              "Typically used by": "large networks",
            },
            {
              Range: "172.16.0.0/12",
              Addresses: "1,048,576",
              "Typically used by": "AWS default VPCs, Docker",
            },
            {
              Range: "192.168.0.0/16",
              Addresses: "65,536",
              "Typically used by": "home routers",
            },
          ]}
        />

        <Paragraph>
          It works because internet routers discard these addresses, so two
          companies can both run <InlineHighlight>10.0.0.0/8</InlineHighlight>{" "}
          without any traffic collisions.
        </Paragraph>

        <SubSectionHeading>How does it get allocated?</SubSectionHeading>

        <Paragraph>
          With the number of addresses available it can be a struggle to know
          which ranges to allocate for which resource. There isn't a right or
          wrong way to do it but if you create a convention for yourself when
          creating subnets, you can make it easier to read and understand.
        </Paragraph>

        <Paragraph>
          I like the idea of mapping out a VPC like a hotel. Think of it like
          this - Room <Strong>207</Strong> is on the second floor and you know
          that without asking anyone, because the first digit signifies the
          floor and the rest is the room.
        </Paragraph>

        <Paragraph>
          We can similarly create a convention using the same approach. Give
          each tier a block of ten, and use one value inside that block per
          availability zone. That way we can quickly deduce where an address is
          located within the VPC without having to look it up.
        </Paragraph>

        <Table
          columns={["Band", "Tier", "Zone A", "Zone B", "Zone C"]}
          data={[
            {
              Band: "0 - 9",
              Tier: "public",
              "Zone A": "10.20.0.0/24",
              "Zone B": "10.20.1.0/24",
              "Zone C": "10.20.2.0/24",
            },
            {
              Band: "10 - 19",
              Tier: "private",
              "Zone A": "10.20.10.0/24",
              "Zone B": "10.20.11.0/24",
              "Zone C": "10.20.12.0/24",
            },
            {
              Band: "20 - 29",
              Tier: "database",
              "Zone A": "10.20.20.0/24",
              "Zone B": "10.20.21.0/24",
              "Zone C": "10.20.22.0/24",
            },
            {
              Band: "30 - 39",
              Tier: "services",
              "Zone A": "10.20.30.0/24",
              "Zone B": "10.20.31.0/24",
              "Zone C": "10.20.32.0/24",
            },
          ]}
        />

        <Paragraph>
          So <InlineHighlight>10.20.11.47</InlineHighlight> is a private subnet
          in Zone B, and you can see that from the address alone.
        </Paragraph>

        <Paragraph>
          Obviously you'll need to remember the convention you create, but that
          will be infinitely easier than trying to keep track of random IP
          addresses.
        </Paragraph>

        <SubSectionHeading>What comes with a VPC?</SubSectionHeading>

        <Paragraph>Creating the VPC produces three more objects:</Paragraph>

        <TextList>
          <TextListItem>
            <Strong>A main route table</Strong>, containing a route for the
            VPC's own range called <InlineHighlight>local</InlineHighlight>. It
            cannot be deleted. This is why every subnet in a VPC can reach every
            other subnet.
          </TextListItem>
          <TextListItem>
            <Strong>A default network ACL</Strong>, which allows everything in
            both directions.
          </TextListItem>
          <TextListItem>
            <Strong>A default security group</Strong>, which allows traffic from
            anything else carrying the same group.
          </TextListItem>
        </TextList>

        <Banner title="The distinction is important" variant="info">
          <Paragraph>
            Routing answers <Strong>where can this traffic go</Strong>. Security
            groups answer <Strong>what is allowed</Strong>.
          </Paragraph>
        </Banner>

        <Paragraph>
          There is a setting that is worth highlighting as it's off by default -{" "}
          <Strong>enableDnsHostnames</Strong>. Leave it off and your instances
          get a private address and nothing else. Turn it on and each one also
          gets a private name, built automatically out of its own private
          address - something like{" "}
          <InlineHighlight>
            ip-10-20-0-142.eu-west-2.compute.internal
          </InlineHighlight>
          . You can configure custom names with Route 53, but regardless this
          setting is required.
        </Paragraph>

        <SectionHeading>Subnets and the Internet Gateway</SectionHeading>

        <Paragraph>
          <Strong>AWS takes five addresses out of every subnet</Strong>, however
          large or small you made it. Each of these addresses has a specific
          purpose. It is always the same five - the first four and the last
          address:
        </Paragraph>

        <Anatomy
          caption="What AWS keeps, and what each one does"
          value="10.20.0.0/24"
          segments={[
            { value: "10.20.0.0" },
            { value: "10.20.0.1" },
            { value: "10.20.0.2" },
            { value: "10.20.0.3" },
            { value: "10.20.0.255" },
          ]}
          groups={[
            {
              from: 0,
              to: 0,
              label: "network",
              detail: "the address of the subnet itself",
            },
            {
              from: 1,
              to: 1,
              label: "router",
              detail:
                "the default gateway for the subnet - any packet leaving the subnet goes here first.",
            },
            {
              from: 2,
              to: 2,
              tone: "locked",
              label: "DNS resolver",
              detail:
                "turns names into addresses. One per VPC, not one per subnet",
            },
            {
              from: 3,
              to: 3,
              label: "reserved",
              detail:
                "reserved for future use - AWS has never said what for. It is simply unavailable.",
            },
            {
              from: 4,
              to: 4,
              label: "broadcast",
              detail:
                "would reach every device at once - but a VPC does not support it, so it is set aside and never used",
            },
          ]}
          note={`Gone from every subnet you ever create, whatever size you made it.`}
        />

        <Capacity
          caption="The same five addresses, in two different subnet sizes"
          blocks={[
            {
              label: "10.20.0.0/24",
              sub: "256 addresses",
              total: 256,
              marked: [0, 1, 2, 3, 255],
              legend: "5 gone, 251 yours - about 2%",
            },
            {
              label: "10.20.0.0/28",
              sub: "16 addresses",
              total: 16,
              marked: [0, 1, 2, 3, 15],
              legend: "5 gone, 11 yours - nearly a third",
            },
          ]}
          note={`The same five squares in both. Barely noticeable on a /24, nearly a third
          of a /28.`}
        />

        <SubSectionHeading>The role of the resolver</SubSectionHeading>

        <Paragraph>
          It is worth knowing the difference between the addresses and the names
          an instance gets when it launches. Let's review what each represents.
        </Paragraph>

        <Table
          columns={[
            "Attribute",
            "Example",
            "Where It Works",
            "Always Present?",
          ]}
          data={[
            {
              Attribute: "a private address",
              Example: "10.20.0.142",
              "Where It Works": "Inside the VPC",
              "Always Present?": "Yes",
            },
            {
              Attribute: "a private DNS name",
              Example: "ip-10-20-0-142.eu-west-2.compute.internal",
              "Where It Works": "Inside the VPC",
              "Always Present?": "if DNS hostnames are on",
            },
            {
              Attribute: "a public address",
              Example: "198.51.100.42",
              "Where It Works":
                "From the internet. An instance in a private subnet never gets one at all",
              "Always Present?": "Only if the subnet hands one out",
            },
            {
              Attribute: "a public DNS name",
              Example: "ec2-198-51-100-42.eu-west-2.compute.amazonaws.com",
              "Where It Works":
                "From anywhere - though the answer you get back depends on where you asked from",
              "Always Present?": "Only if it has a public address",
            },
          ]}
        />

        <Paragraph>
          The resolver belongs to the <Strong>VPC</Strong> and the whole reason
          it exists is to be able to take the public or private name of an
          instance and turn it into an address.
        </Paragraph>

        <Paragraph>
          Let's review traffic from within the VPC focusing on the private
          addresses and names. The asking is always done by whichever machine
          wants to open the connection. So an instance that needs to reach
          another instance asks the resolver first, waits for a number to come
          back, and only then sends anything at all.
        </Paragraph>

        <Exchange
          caption="Looking up the instance from the table above"
          parties={[
            "the instance at 10.20.10.161",
            "the resolver at 10.20.0.2",
          ]}
          entries={[
            {
              aside: "needs to reach ip-10-20-0-142.eu-west-2.compute.internal",
              side: "left",
            },
            {
              dir: "right",
              text: "what is the address for ip-10-20-0-142.eu-west-2.compute.internal?",
            },
            { dir: "left", text: "10.20.0.142" },
            {
              aside: "now it has the destination it can connect",
              side: "left",
              outcome: "connects to 10.20.0.142",
            },
          ]}
          note={`The resolver answers questions about names. It never carries the traffic
          itself.`}
        />

        <SubSectionHeading>The internet gateway</SubSectionHeading>

        <Paragraph>
          We've talked about traffic within the VPC, but what about traffic that
          leaves it? I mentioned that the public DNS name works from anywhere,
          and the answer you get back depends on where you asked from. So ask
          from outside the VPC and you are handed the public address{" "}
          <InlineHighlight>198.51.100.42</InlineHighlight>. If you ask from
          inside the VPC you get back{" "}
          <InlineHighlight>10.20.0.142</InlineHighlight>.
        </Paragraph>

        <Paragraph>
          Because the instances only know about the private address, there needs
          to be something that ties the two together and that's where the
          internet gateway comes in.{" "}
          <Strong>Swapping the addresses as traffic passes through</Strong>.
        </Paragraph>

        <BeforeAndAfter
          caption="Internet gateway - what changes"
          stage="internet gateway"
          steps={[
            {
              label: "The instance fetches an update",
              before: [
                ["from", "10.20.0.142"],
                ["to", "203.0.113.80"],
              ],
              after: [
                ["from", "198.51.100.42"],
                ["to", "203.0.113.80"],
              ],
            },
            {
              label: "The reply comes back",
              before: [
                ["from", "203.0.113.80"],
                ["to", "198.51.100.42"],
              ],
              after: [
                ["from", "203.0.113.80"],
                ["to", "10.20.0.142"],
              ],
            },
          ]}
          note={`One public address to one private address, sitting in the table whether or
          not any traffic is flowing.`}
        />

        <SectionHeading>Route Tables and the NAT Gateway</SectionHeading>

        <Paragraph>
          Everything from here is decided by a <Strong>route table</Strong>, so
          it is worth seeing what one holds before leaning on the word. Every
          entry is a pair: a <Strong>destination</Strong>, written as a CIDR
          range, and a <Strong>target</Strong>, which is whatever should receive
          anything matching that range. That is the whole structure.
        </Paragraph>

        <Paragraph>
          One target is worth recognising on sight, because it is not a resource
          you created and it turns up in every table you will ever open.{" "}
          <InlineHighlight>local</InlineHighlight> is the route that came free
          with the VPC, and it means{" "}
          <Strong>deliver this inside the VPC, directly</Strong> - no gateway,
          and nothing in the middle.
        </Paragraph>

        <SubSectionHeading>Public vs Private Subnets</SubSectionHeading>

        <Paragraph>
          What makes the private subnet different to a public subnet is the
          route table associated with it. A public subnet has a route to the
          internet gateway, and a private subnet does not. It's essentially
          saying that you don't want anything inside this subnet to be reachable
          from the internet.
        </Paragraph>

        <SubSectionHeading>When two routes both match</SubSectionHeading>

        <Paragraph>
          A public subnet's route table has two entries: the local route for{" "}
          <InlineHighlight>10.20.0.0/16</InlineHighlight> that came free with
          the VPC, and a route for <InlineHighlight>0.0.0.0/0</InlineHighlight>{" "}
          pointing at the internet gateway. An instance sending to{" "}
          <InlineHighlight>10.20.0.5</InlineHighlight> matches both of them,
          because <InlineHighlight>0.0.0.0/0</InlineHighlight> matches
          everything by definition. So which one is used?
        </Paragraph>

        <Paragraph>
          The rule is <Strong>longest prefix match</Strong>. The most specific
          route wins, and specific means the bigger number after the slash. A{" "}
          <InlineHighlight>/16</InlineHighlight> beats a{" "}
          <InlineHighlight>/0</InlineHighlight>, so traffic between instances
          stays inside the VPC without any configuration.
        </Paragraph>

        <SubSectionHeading>Reaching out</SubSectionHeading>

        <Paragraph>
          However, it is possible for instances inside a private subnet to reach
          out to the internet. Although you don't want anything connecting to
          the instance from the internet, you still want the instance itself to
          be able to install security updates, write to CloudWatch or read from
          S3.
        </Paragraph>

        <Paragraph>
          So you need one-way egress: connections that start inside can get out,
          and nothing from outside can get in. That's where{" "}
          <Strong>NAT Gateway</Strong> comes in.
        </Paragraph>

        <SubSectionHeading>NAT Gateway</SubSectionHeading>

        <Paragraph>
          A private address like <InlineHighlight>10.20.10.161</InlineHighlight>{" "}
          exists in millions of networks simultaneously, so a reply addressed to
          it could never find its way back. When a connection leaves, the
          gateway rewrites the source to its own public address and{" "}
          <Strong>writes down the mapping</Strong>. Replies come back to the
          public address, the gateway looks up the entry, and rewrites the
          destination to the private host.
        </Paragraph>

        <Paragraph>
          Now consider an unsolicited packet arriving from outside. There is no
          entry, because nothing inside opened anything. The gateway is not
          consulting a policy and deciding to refuse - it has no way to
          determine which of your private hosts the packet is for, because that
          information only ever comes into existence when a connection starts
          from the inside.
        </Paragraph>

        <BeforeAndAfter
          caption="NAT gateway - the same swap, one direction only"
          stage="NAT gateway"
          steps={[
            {
              label: "A private instance fetches an update",
              before: [
                ["from", "10.20.10.161"],
                ["to", "203.0.113.80"],
              ],
              after: [
                ["from", "192.0.2.55"],
                ["to", "203.0.113.80"],
              ],
            },
            {
              label: "Somebody on the internet tries to connect in",
              before: [
                ["from", "203.0.113.7"],
                ["to", "192.0.2.55"],
              ],
              blocked:
                "No entry in the table, so there is no private address to rewrite the destination to. Nothing to deliver it to, and nothing to refuse it with.",
            },
          ]}
          note={`The same swap the internet gateway makes. The difference is that the entry
          only exists because something went out first.`}
        />

        <SubSectionHeading>Where the NAT gateway sits</SubSectionHeading>

        <Paragraph>
          The NAT gateway does not live in the private subnet it serves. It
          lives in a <Strong>public</Strong> one, because it needs internet
          access itself - and the only way to have that is to sit somewhere with
          a route to the internet gateway.
        </Paragraph>

        <Paragraph>
          It is also worth knowing that a NAT gateway belongs to{" "}
          <Strong>one availability zone</Strong>, unlike the internet gateway
          which is region-wide and redundant with nothing to configure. The
          expensive way to get this wrong is three NAT gateways "for resilience"
          all sharing one private route table, with two of them sitting idle -
          because a route table has one default route, and it points at exactly
          one gateway.
        </Paragraph>

        <SubSectionHeading>Following one packet out</SubSectionHeading>

        <Paragraph>
          Which means a packet leaving a private instance crosses{" "}
          <Strong>two</Strong> route tables on its way, and it is worth
          following one the whole way through. These are both of the tables it
          meets.
        </Paragraph>

        <Table
          columns={[
            "Route table attached to",
            "Destination",
            "Target",
            "What it means",
          ]}
          data={[
            {
              "Route table attached to": "the private subnet 10.20.10.0/24",
              Destination: "10.20.0.0/16",
              Target: "local",
              "What it means":
                "anything addressed inside the VPC is delivered directly",
            },
            {
              "Route table attached to": "the private subnet 10.20.10.0/24",
              Destination: "0.0.0.0/0",
              Target: "NAT Gateway (nat-0a1b2c3d)",
              "What it means":
                "everything else is handed to the NAT gateway. No internet gateway appears anywhere in this table, which is exactly what makes the subnet private",
            },
            {
              "Route table attached to": "the public subnet 10.20.0.0/24",
              Destination: "10.20.0.0/16",
              Target: "local",
              "What it means":
                "identical to the first row. Every route table in the VPC has this entry",
            },
            {
              "Route table attached to": "the public subnet 10.20.0.0/24",
              Destination: "0.0.0.0/0",
              Target: "Internet Gateway (igw-4e5f6a7b)",
              "What it means":
                "everything else goes straight out through the internet gateway",
            },
          ]}
        />

        <Chain
          caption="One packet, two route tables"
          links={[
            {
              name: "10.20.10.161 wants to reach 203.0.113.80",
              detail:
                "203.0.113.80 is a package server somewhere out on the internet. The instance works none of this out for itself - it hands the packet to the router in its own subnet, 10.20.10.1, which is the second of the five addresses AWS reserved. From here the instance plays no further part.",
            },
            {
              name: "The route table attached to the private subnet",
              detail:
                "Two entries to check. Is 203.0.113.80 inside 10.20.0.0/16? No - that range only covers addresses starting 10.20, so the local route does not match. Is it inside 0.0.0.0/0? Yes, because that range covers every address there is. One route matched, its target is nat-0a1b2c3d, and the packet is sent there.",
            },
            {
              name: "The NAT gateway",
              detail:
                "It sits in the public subnet 10.20.0.0/24 and holds a public address of its own, 192.0.2.55. It swaps the source on the packet from 10.20.10.161 to 192.0.2.55 and writes down the pairing so it can undo it later. It is now a device in a different subnet - and route tables are attached to subnets.",
            },
            {
              name: "The route table attached to the public subnet",
              detail:
                "The same two checks run again on the same packet. 203.0.113.80 is still not inside 10.20.0.0/16, and is still inside 0.0.0.0/0. Same question, same matching rule - but this table's 0.0.0.0/0 points at igw-4e5f6a7b instead, so the packet goes to the internet gateway.",
            },
            {
              name: "The internet gateway, and out",
              detail:
                "The packet leaves AWS carrying 192.0.2.55 as its source, which is the only address 203.0.113.80 will ever see of it.",
            },
          ]}
          note={`Both tables hold the same two destinations. Only the target of 0.0.0.0/0
          differs, and that one entry is what makes a subnet public or private.`}
        />

        <SectionHeading>Security Groups and Network ACLs</SectionHeading>

        <Paragraph>
          We left that packet mid-journey. It went out of the private subnet
          from <InlineHighlight>10.20.10.161</InlineHighlight>, crossed two
          route tables and a NAT gateway, and arrived at{" "}
          <InlineHighlight>203.0.113.80</InlineHighlight> carrying a source
          address that was not its own. What has not happened yet is the{" "}
          <Strong>reply</Strong>, and the reply is where the other half of this
          lives.
        </Paragraph>

        <Paragraph>
          Because nothing in that journey ever asked whether the packet was{" "}
          <Strong>allowed</Strong>. Route tables have no opinion on the matter.
          They answer <Strong>where can this traffic go</Strong>, and that is
          the whole of their job. A perfectly good route will deliver a packet
          to a machine that drops it without a word. Two separate things decide
          whether it is accepted, and they work very differently.
        </Paragraph>

        <SubSectionHeading>Security groups</SubSectionHeading>

        <Paragraph>
          A security group is a <Strong>stateful allow-list</Strong> attached to
          a network interface.
        </Paragraph>

        <Paragraph>
          <Strong>Attached to a network interface</Strong> - not to a subnet,
          and not really to an instance either. An instance has a security group
          because its interface does. This is why a security group cannot
          protect a whole subnet, and why two instances sitting side by side in
          the same subnet can have completely different rules.
        </Paragraph>

        <Paragraph>
          <Strong>An allow-list</Strong> - you cannot write "block this address"
          in a security group, because deny rules do not exist. There are only
          allow rules, and anything you have not explicitly permitted is
          dropped.
        </Paragraph>

        <Paragraph>
          <Strong>Stateful</Strong> - allow a connection inbound and the reply
          is automatically allowed back out, whatever the outbound rules say.
          The reverse holds too, which is why the instance fetching an update
          earlier got its answer back without any inbound rule existing.
        </Paragraph>

        <Paragraph>
          That sounds like a convenience and it is rather more than one. A reply
          does not come back to the port you sent to - a request to port 443 is
          answered to whatever high-numbered port the instance happened to open
          the connection from. Anything without that memory has to allow the
          entire range inbound, which AWS puts at{" "}
          <InlineHighlight>1024 - 65535</InlineHighlight>, just to receive an
          answer it asked for itself. A security group simply remembers, and
          opens nothing.
        </Paragraph>

        <SubSectionHeading>Network ACLs</SubSectionHeading>

        <Paragraph>
          A network ACL is the second of those two, and almost every property is
          the other way round. It attaches to a <Strong>subnet</Strong> rather
          than an interface, it has <Strong>deny</Strong> rules as well as allow
          rules, its rules are <Strong>numbered</Strong> and evaluated in order
          until one matches, and it is <Strong>stateless</Strong> - it has no
          idea that an arriving packet is a reply to something that left.
        </Paragraph>

        <Table
          columns={["", "Security Group", "Network ACL"]}
          data={[
            {
              "": "attaches to",
              "Security Group": "a network interface",
              "Network ACL": "a subnet",
            },
            {
              "": "rule types",
              "Security Group": "allow only",
              "Network ACL": "allow and deny",
            },
            {
              "": "evaluation",
              "Security Group":
                "every rule is considered; if any one of them allows the traffic, it is permitted",
              "Network ACL":
                "rules are numbered and read in ascending order. The first match wins and evaluation stops there",
            },
            {
              "": "return traffic",
              "Security Group": "allowed automatically - it is stateful",
              "Network ACL":
                "needs its own explicit rule, because it is stateless",
            },
            {
              "": "default when created",
              "Security Group":
                "no inbound rules at all, so nothing can get in until you add one",
              "Network ACL":
                "the VPC's default one allows everything both ways. A new one you make yourself denies everything",
            },
          ]}
        />

        <SubSectionHeading>The reply, all the way back</SubSectionHeading>

        <Paragraph>
          The words "subnet" and "network interface" in that table are not just
          describing where you click. They decide which checks a packet actually
          meets. So here is the reply to the packet we sent, coming all the way
          home, with both layers in its path.
        </Paragraph>

        <Chain
          caption="203.0.113.80 answers, and everything the reply has to get past"
          links={[
            {
              name: "The reply is addressed to 192.0.2.55",
              detail:
                "That is the only address 203.0.113.80 ever saw. It has no idea that 10.20.10.161 exists, and nothing it sends could be addressed there even if it wanted to.",
            },
            {
              name: "The NAT gateway undoes the swap",
              detail:
                "It looks up the pairing it wrote down on the way out and changes the destination from 192.0.2.55 back to 10.20.10.161. Only now is the packet addressed into the private subnet.",
            },
            {
              name: "The private subnet's network ACL",
              detail:
                "First permission check, at the subnet boundary. It is stateless, so it has no memory of the packet that went out and no idea this is a reply. On the default ACL everything is allowed and you never notice. Write your own and you have to allow it back in explicitly.",
            },
            {
              name: "The security group on the instance's interface",
              detail:
                "Second check, and the last. This one does remember the outbound connection, so the reply is allowed through with no inbound rule existing at all. Same packet, same moment, and the two layers reach their answer in completely different ways.",
            },
            {
              name: "The process that asked for the update",
              detail:
                "And if nothing is listening by the time it arrives, every layer here did its job and you still get a refused connection - because being allowed to arrive is not the same as being wanted.",
            },
          ]}
          note={`Steps three and four are the whole difference between the two. One
          remembered the connection and one did not.`}
        />

        <Banner title="The layer that is skipped entirely">
          <Paragraph>
            A network ACL guards the <Strong>subnet boundary</Strong>. So two
            instances talking to each other inside the same subnet never cross
            one - step three simply does not happen, and no ACL rule you write
            will affect them. Only their security groups apply.
          </Paragraph>
          <Paragraph>
            Which is the same reason the local route never sends same-subnet
            traffic to a gateway. Nothing is being crossed, so nothing in the
            way gets consulted.
          </Paragraph>
        </Banner>

        <SubSectionHeading>Reading the failure</SubSectionHeading>

        <Paragraph>
          Which finally makes one error message worth more than any amount of
          logging, because it tells you which of the two halves of this post to
          go and look at.
        </Paragraph>

        <Decision
          caption="Debugging"
          question="The connection failed. What exactly did it say?"
          branches={[
            {
              answer: "connection refused",
              outcome: "You reached the machine.",
              detail:
                "Every route was right and both permission layers let you through. Something at the far end actively said no, so nothing is listening on that port - the service is down, or you have the wrong port.",
              tone: "ok",
            },
            {
              answer: "connection timed out",
              outcome: "You never reached the machine.",
              detail:
                "Nothing answered because nothing received it. A security group dropped it, a network ACL denied it, no route existed to carry it, or the address was wrong entirely.",
              tone: "warn",
            },
          ]}
          note={`Refused means stop looking at the network. Timed out means the packet never
          arrived, and the route tables and the permissions are both suspects.`}
        />

        <Paragraph>
          The most common practice is to use <Strong>security groups</Strong>{" "}
          for your real access control, because they are stateful and they
          travel with the instance, and to leave the{" "}
          <Strong>network ACL</Strong> alone unless you need the one thing a
          security group cannot express at all - a blanket deny across an entire
          subnet, which usually means blocking a specific address.
        </Paragraph>

        <SectionHeading>Wrapping Up</SectionHeading>

        <Paragraph>
          I hope the visual representations in this post help map out the
          networking within a VPC. I know it's reinforced my understanding and
          acts as a good reference point for the implications of allocating
          resources inside your own VPC.
        </Paragraph>

        <Paragraph>The points worth carrying out of it are these:</Paragraph>

        <Paragraph>
          <Strong>Nearly all of this is a route table.</Strong> A subnet is
          public because of a route and private because of a missing one. It
          reaches the internet through one gateway or another because of a
          route. And the moment a packet is handled by something in a different
          subnet, a different table applies to it.
        </Paragraph>

        <Paragraph>
          <Strong>
            A private address means nothing outside its own network.
          </Strong>{" "}
          That one fact explains why the reserved ranges exist, why both
          gateways rewrite addresses at all, why NAT can only ever work in one
          direction, and why an instance never knows its own public address.
          Every mechanism here is a different answer to the same problem.
        </Paragraph>

        <Paragraph>
          <Strong>A route and a permission are different things.</Strong> A
          route gets a packet to a machine and has no opinion on whether it
          should have arrived. A security group decides whether it is allowed in
          and has no way of getting it there. That's the difference between the
          connection being refused or timing out.
        </Paragraph>
      </PostContainer>
    </PageWrapper>
  );
};

export default AWSVPCNetworkingDeepDive;
