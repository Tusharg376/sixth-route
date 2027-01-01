// All site copy lives here. Source: "Sixthroute Webpage.pdf" brief + Figma "Writing" frame.
// Items marked TODO need real details from the client before launch.

export const NAV_LINKS = [
  { label: "Home", href: "#top" },
  { label: "Services", href: "/work/#services" },
  { label: "Work", href: "/work/" },
  { label: "About Us", href: "#about" },
  { label: "FAQ", href: "#faq" },
  { label: "Contact Us", href: "/contact/" },
];

export const CONTACT_HREF = "/contact/";
/** The standing call to action (nav button, phone thumb button). */
export const START_PROJECT = { label: "Start a Project", href: CONTACT_HREF };
export const EMAIL = "connect@sixthroute.com";
export const PHONE_CONTACT = {
  display: "+91 95305 52254",
  href: "tel:+919530552254",
  whatsappHref: "https://wa.me/919530552254",
};

export const HERO = {
  eyebrow: "Creative · Strategy · Technology",
  headline: ["The future doesn't", "follow a route."],
  accent: "It creates one.",
  body:
    "We bring creativity, strategy, design, and technology together to build brands and digital experiences ready for what's next.",
  primary: "Let's Build Something",
  secondary: "Explore Our Work",
};

export const INTRO = {
  eyebrow: "About Sixth Route",
  headline: "A sharper route from idea to impact.",
  lead:
    "We believe the best ideas begin where conventional thinking ends. By connecting creativity, strategy, and technology, we find fresh perspectives and build smarter ways forward.",
  body:
    "Sixthroute brings creative, strategic, and technical thinking together under one roof. Instead of treating each service separately, we connect the dots to create cohesive solutions that move businesses forward.",
  statement: "Beyond the obvious.",
  link: "Discover Our Story",
};

// Name story. Written from the brand line "Beyond the obvious"; confirm the wording with the client.
export const NAME_STORY = {
  eyebrow: "Why “Sixth Route”",
  headline: ["Every brief arrives with", "five obvious routes."],
  accent: "We take the sixth.",
  body:
    "The safe one, the familiar one, the one everyone expects, the one copied from a competitor, the one chasing this month's trend. They all lead somewhere — usually somewhere already crowded. The sixth route is the one that hasn't been drawn yet. Finding it is the job, and it's where our name comes from.",
  /** Phones: the end of the story on its own, for the orange card (StoryStack). */
  close: "The one that hasn't been drawn yet. Finding it is the job, and it's where our name comes from.",
  routes: ["The safe route", "The familiar route", "The expected route", "The copied route", "The trending route"],
  sixth: "The sixth route",
};

export const MANIFESTO = [
  "What if we took a different route?",
  "Let's make ideas meaningful.",
  "Experiences accessible.",
  "Possibilities limitless.",
  "Let's make the unexpected official.",
  "The ordinary innovative.",
  "The static dynamic.",
  "And the future… something we create.",
  "Different thinking.",
  "A better direction.",
  "This is just the beginning.",
  "Welcome to Sixthroute.",
];

// The manifesto as a sequence of reroutes: the obvious word gets struck out, the new one underlined.
export const MANIFESTO_SCENE = {
  question: ["What if we took a", "different route?"],
  verb: "Let's make",
  pairs: [
    ["ideas", "meaningful."],
    ["experiences", "accessible."],
    ["possibilities", "limitless."],
    ["the unexpected", "official."],
    ["the ordinary", "innovative."],
    ["the static", "dynamic."],
  ] as [string, string][],
  future: ["And the future…", "something we create."],
  closers: ["Different thinking.", "A better direction.", "This is just the beginning."],
  welcome: "Welcome to Sixthroute.",
};

export type IconName = "spark" | "arrow" | "circles" | "squares" | "layers" | "dots" | "radial" | "plus";

/** A discipline's name in addresses (/work/#seo, /work/?show=web) and in each project's `services`. */
export type ServiceSlug = "creative" | "marketing" | "social" | "content" | "visualization" | "web" | "seo" | "strategy";

export const CAPABILITIES: { slug: ServiceSlug; title: string; body: string; icon: IconName }[] = [
  { slug: "creative", title: "Creative & Design", body: "Graphic design, branding, art direction and visual identity.", icon: "spark" },
  { slug: "marketing", title: "Marketing & Advertising", body: "Digital marketing, paid ads, campaigns and lead generation.", icon: "arrow" },
  { slug: "social", title: "Social Media", body: "Social media management, content calendars and platform growth.", icon: "circles" },
  { slug: "content", title: "Content & Production", body: "Content creation, video editing, photography and production.", icon: "squares" },
  { slug: "visualization", title: "3D & Visualization", body: "3D design, CGI, rendering, animation and virtual staging.", icon: "layers" },
  { slug: "web", title: "Technology & Web", body: "Website design, development, UI/UX and technical solutions.", icon: "dots" },
  { slug: "seo", title: "SEO & Online Presence", body: "SEO, AEO, website optimization and organic visibility.", icon: "radial" },
  {
    slug: "strategy",
    title: "Strategy & Creative Innovation",
    body: "Brand strategy, creative concepts, campaign planning and future-facing creative solutions.",
    icon: "plus",
  },
];

export const CAPABILITIES_HEAD = {
  eyebrow: "What We Do",
  headline: "Eight disciplines. One bigger picture.",
  body:
    "From creative and marketing to technology and strategy, we bring diverse expertise together to solve challenges, seize opportunities, and help businesses move forward.",
};

/** Client project: work for a client. Studio project: Sixth Route's own work. */
export type ProjectLabel = "Client project" | "Studio project";

export type Project = {
  title: string;
  label: ProjectLabel;
  /**
   * Which of the eight disciplines this work shows. The Work page builds its filters and the
   * "projects" links in its services list from these, so tag only what the project really involved.
   */
  services: ServiceSlug[];
  /** Short tags on the card and in the case study. */
  disciplines: string[];
  /** The brief. */
  challenge: string;
  /** What we built. */
  approach: string;
  /** What we delivered: four short items, so the case study fits without scrolling. */
  delivered: string[];
  /** The live site, shown as a link in the case study. Leave out when it isn't public. */
  url?: string;
} & (
  | {
      /**
       * Websites and apps. Real screenshots: public/work/<slug>-desktop.webp and <slug>-phone.webp,
       * shown on the project's own colour (tint). How they are taken: README.md → "Project screenshots".
       */
      shots: { slug: string; tint: string };
      picture?: undefined;
    }
  | {
      /** Everything else (a brand, a render, a campaign): one picture that fills the frame. */
      picture: { src: string; alt: string };
      shots?: undefined;
    }
);

// Client work first, then the studio's own. Never say who owns a client project, and give no
// usage figures (users, clubs, bookings and the like). Clients have agreed to be shown.
export const PROJECTS: Project[] = [
  {
    title: "Scorefast",
    label: "Client project",
    services: ["web"],
    disciplines: ["Product design", "Web app", "Realtime"],
    challenge:
      "Clubs still score badminton, table tennis and volleyball on flip-cards. They wanted a live scoreboard any phone could run, with no app to install.",
    approach:
      "A screen behind the court shows the score, and a QR code hands control to any phone's browser. Every tap is saved on the server, so no point is lost and undo works from any phone.",
    delivered: [
      "Live scoreboard for a screen",
      "Phone remote, no app needed",
      "Club and tournament tools",
      "Marketing website",
    ],
    shots: { slug: "scorefast", tint: "#0E1A12" },
    url: "https://www.scorefast.in",
  },
  {
    title: "NextProblems",
    label: "Client project",
    services: ["web"],
    disciplines: ["Product design", "AI research", "Web design"],
    challenge:
      "AI made building easy, so the hard part is knowing what to build. Builders needed a way to spot the problems that are about to matter.",
    approach:
      "AI scans research, policy, funding, builder forums and search trends, and analysts check every lead. Each problem becomes a short brief, scored and written in plain words.",
    delivered: [
      "AI research pipeline",
      "Analyst-checked briefs",
      "Problem scoring system",
      "Website and problem library",
    ],
    shots: { slug: "nextproblems", tint: "#272B5E" },
    url: "https://nextproblems.com",
  },
  {
    title: "Westcoast Accounting",
    label: "Client project",
    services: ["web"],
    disciplines: ["Web design", "3D & interaction", "Web development"],
    challenge:
      "An accounting firm in Surrey, BC wanted a website that stood apart from look-alike competitors, with an inquiry form always within reach.",
    approach:
      "One idea, order from chaos: a desk of loose receipts that files itself into labelled folders as you scroll. Fast pages, plain words, and an inquiry form that emails the firm directly.",
    delivered: [
      "Website design and build",
      "Interactive 3D hero",
      "Spam-protected inquiry form",
      "Domain, hosting and email",
    ],
    shots: { slug: "westcoast", tint: "#FFE14A" },
    url: "https://www.westcoastaccounting.ca",
  },
  {
    title: "Sangam Wellness & Yoga",
    label: "Client project",
    services: ["web"],
    disciplines: ["Web design", "Online booking", "English & Hindi"],
    challenge:
      "A yoga and wellness centre needed a website that sells its retreats and takes bookings, in both English and Hindi.",
    approach:
      "A retreat-first site with programme pages, upcoming dates, a booking pop-up and workshop videos. Every page works in English and Hindi, and visitors switch without losing their place.",
    delivered: [
      "Website in English and Hindi",
      "Retreat and programme pages",
      "Online booking and enquiries",
      "Workshop video gallery",
    ],
    shots: { slug: "sangam", tint: "#1B3A2A" },
    // No link until the site moves to its own domain: the client will supply it. Don't link the temporary address.
  },
  {
    title: "LogiqAI",
    label: "Client project",
    services: ["web"],
    disciplines: ["Algo trading", "AI", "Web app"],
    challenge:
      "A client wanted a private algo-trading platform, built for his own use, that brings research, decisions and trades into one place.",
    approach:
      "We designed and built the whole platform: AI-assisted market analysis, a calm dashboard that shows only what needs attention, and a practice mode to test ideas first.",
    delivered: [
      "Algo-trading platform",
      "AI-assisted analysis",
      "Trading dashboard",
      "Practice trading mode",
    ],
    shots: { slug: "logiqai", tint: "#0B1B3F" },
  },
  {
    title: "Sixth Route brand & website",
    label: "Studio project",
    services: ["web"],
    disciplines: ["Brand identity", "Web design", "3D & motion"],
    challenge:
      "Our own brand had to hold creative, marketing and technology under one roof, and our website had to prove it rather than claim it.",
    approach:
      "One idea runs through it all: a route that bends away from the obvious and becomes a 6. It is the logo, the opening animation, the 3D hero and Route, our mascot.",
    delivered: [
      "Logo, mark and wordmark",
      "Brand design system",
      "Website design and build",
      "Animation and mascot",
    ],
    shots: { slug: "sixthroute", tint: "#420D0F" },
  },
];

export const PROJECTS_HEAD = {
  eyebrow: "Featured Projects",
  headline: "Ideas in action.",
  body:
    "A selection of projects exploring creative thinking, strategic problem-solving, and digital execution. Each one offers a closer look at the thinking, process, and craft behind the work.",
};

/** The Work page (/work/): the projects, then every service with the work that shows it. */
export const WORK_PAGE = {
  eyebrow: "Work & Services",
  headline: "One studio.",
  accent: "Every side of the work.",
  body: "Brands, websites, 3D, campaigns and search, made by one team. See what we've built, then what we can build for you.",
  primary: "See the work",
  secondary: "Our services",
  work: {
    eyebrow: "Selected work",
    headline: "What we've made so far.",
    body: "Open any project for the brief, what we built and what we delivered.",
  },
  services: {
    eyebrow: "What we do",
    headline: ["Eight disciplines.", "One team."],
    body: "Pick one to see the work behind it, or to ask us what we'd do with yours.",
  },
  hire: {
    eyebrow: "Ways to work with us",
    headline: "Come for one thing. Or the whole route.",
    ways: [
      {
        title: "One discipline",
        body: "A brand identity, a website, a campaign or a 3D render. Bring us a single requirement and we'll take it from brief to finished work.",
      },
      {
        title: "Several, joined up",
        body: "Strategy, design, content and technology run as one project, with one point of contact and one direction.",
      },
    ],
  },
};

export const WHY = {
  eyebrow: "The Sixthroute difference",
  headline: ["Less juggling.", "More connected thinking."],
  body:
    "Sixthroute brings diverse expertise into one coordinated process, connecting strategy with execution while adapting the team and approach to each project's needs.",
  points: [
    { title: "One point of contact", body: "One team holds the whole brief, so nothing gets lost between vendors." },
    { title: "Clearer collaboration", body: "Strategy, creative and technology sit in the same room from day one." },
    { title: "One direction", body: "Every deliverable moves the same way, toward the same goal." },
  ],
};

export const PROCESS_HEAD = {
  eyebrow: "Our Process",
  headline: "How We Make Things Happen",
  body:
    "Every project needs the right mix of thinking, talent, and execution. Our process connects the dots between your business goals and the work required to bring them to life.",
};

export const PROCESS = [
  {
    title: "Discover & Understand",
    body: "We learn about your business, audience, challenges, and goals to understand what the project needs.",
  },
  {
    title: "Strategise & Align",
    body: "We define the scope, select the right capabilities, and establish a clear direction, timeline, and deliverables.",
  },
  {
    title: "Create & Execute",
    body: "We bring together the right expertise across creative, marketing, content, 3D, technology, and strategy to deliver the work.",
  },
  {
    title: "Launch & Evolve",
    body: "We deliver the final work, review outcomes where applicable, and identify opportunities to improve or build on what comes next.",
  },
];

export const PROOF = {
  eyebrow: "Proof, not promises",
  headline: "The Work Speaks for Itself.",
  body: "Explore how we approach creative challenges, connect disciplines, and turn ideas into considered solutions.",
  items: [
    { title: "Selected projects", body: "Client work we have designed, built and launched.", href: "/work/", icon: "squares" as IconName },
    { title: "Behind the work", body: "The challenge, approach, and design decisions behind each project.", href: "#work", icon: "spark" as IconName },
    { title: "Our capabilities", body: "Relevant examples of design, marketing, content, and technology work.", href: "/work/#services", icon: "layers" as IconName },
  ],
};

export const FAQ_HEAD = {
  eyebrow: "FAQs",
  headline: "Have a different question?",
  body: "Let's talk about your next move.",
};

export const FAQS = [
  {
    q: "What does Sixthroute do?",
    a: "Sixthroute is a multidisciplinary creative, marketing, and technology agency that brings strategy, design, content, digital marketing, 3D visualization, web development, and SEO together to help businesses build their presence and grow.",
  },
  {
    q: "What services does Sixthroute offer?",
    a: "Our services span creative and graphic design, branding, visual identity, digital marketing, paid advertising, social media management, content production, video editing, 3D design and animation, website design and development, UI/UX, SEO, AEO, and creative strategy.",
  },
  {
    q: "Can I hire Sixthroute for a single service?",
    a: "Yes. You can work with us on a specific requirement, such as a brand identity, website, marketing campaign, or content project, or combine multiple services into a coordinated solution.",
  },
  {
    q: "How does Sixthroute approach a new project?",
    a: "We begin by understanding your business, audience, objectives, and challenges. From there, we define the scope, identify the right expertise, establish a clear direction, and move into creation, execution, and delivery.",
  },
  {
    q: "Does Sixthroute work with startups and established businesses?",
    a: "We work with businesses at different stages, from startups building their identity and digital presence to established companies looking to strengthen their marketing, improve their digital experiences, or explore new opportunities.",
  },
  {
    q: "Can Sixthroute handle an entire project from strategy to execution?",
    a: "Where the project scope allows, yes. We can connect strategic planning with design, content, marketing, and technical execution, helping maintain consistency across the different parts of a project.",
  },
  {
    q: "Does Sixthroute create custom solutions or use standard packages?",
    a: "Our approach depends on your goals, scope, and budget. We tailor the combination of services and deliverables to the project rather than forcing every business into the same solution.",
  },
  {
    q: "How do I get started with Sixthroute?",
    a: "Tell us about your business, what you want to achieve, and the challenge you need to solve. We'll discuss your requirements, recommend a suitable approach, and outline the next steps.",
  },
];

export const CTA = {
  eyebrow: "Start a project",
  headline: ["Have a Vision?", "Let's Give It Direction."],
  primary: "Start a Project",
  secondary: "Tell Us About Your Project",
};

export const FOOTER = {
  description:
    "Sixthroute is a multidisciplinary creative, marketing and technology studio. We connect strategy, design, content and code to build brands ready for what's next.",
  columns: [
    {
      title: "Main Pages",
      links: [
        { label: "Home", href: "#top" },
        { label: "Services", href: "/work/#services" },
        { label: "Work", href: "/work/" },
        { label: "About", href: "#about" },
        { label: "FAQ", href: "#faq" },
        { label: "Contact", href: "/contact/" },
      ],
    },
    {
      title: "Services",
      links: [
        { label: "Creative & Design", href: "/work/#creative" },
        { label: "Marketing & Advertising", href: "/work/#marketing" },
        { label: "Social Media", href: "/work/#social" },
        { label: "3D & Visualization", href: "/work/#visualization" },
        { label: "Technology & Web", href: "/work/#web" },
        { label: "SEO & Online Presence", href: "/work/#seo" },
      ],
    },
    {
      title: "Utility Pages",
      links: [
        { label: "Contact form", href: "/contact/#brief" },
        { label: "404", href: "/404.html" },
      ],
    },
    {
      title: "Legal",
      links: [
        { label: "Privacy Policy", href: "/privacy/" },
        { label: "Terms of Service", href: "/terms/" },
      ],
    },
    {
      title: "Social",
      links: [
        { label: "Facebook", href: "https://www.facebook.com/thesixthroute/" },
        { label: "LinkedIn", href: "https://www.linkedin.com/company/sixthroute" },
        { label: "Instagram", href: "https://www.instagram.com/thesixthroute/" },
        { label: "YouTube", href: "https://www.youtube.com/@Sixthroute" },
        { label: "X", href: "https://x.com/thesixthroute" },
        { label: "WhatsApp", href: PHONE_CONTACT.whatsappHref },
      ],
    },
  ],
};

export const CONTACT_PAGE = {
  eyebrow: "Contact Us",
  headline: "Have a vision?",
  accent: "Let's give it direction.",
  body:
    "Tell us about your business, what you want to achieve, and the challenge you need to solve. We'll discuss your requirements, recommend a suitable approach, and outline the next steps.",
  next: [
    { title: "You share the brief", body: "A few lines about your business, your goals and what's in the way." },
    { title: "We talk it through", body: "We discuss your requirements and ask the questions that shape the scope." },
    { title: "We recommend a route", body: "You get a suitable approach, the right mix of capabilities and clear next steps." },
  ],
  timelines: ["As soon as possible", "In the next 3 months", "Later this year", "Not sure yet"],
};

export const NOT_FOUND = {
  headline: "This route doesn't go anywhere.",
  body: "The link may be broken, or the page may have moved. Pick a route below to get back on track.",
  links: [
    { label: "Services", href: "/work/#services" },
    { label: "Work", href: "/work/" },
    { label: "About", href: "/#about" },
    { label: "FAQ", href: "/#faq" },
    { label: "Contact", href: "/contact/" },
  ],
};

/** Social profiles (the footer's "Social" column), reused by the menu and the contact page. */
export const SOCIAL = FOOTER.columns.find((c) => c.title === "Social")?.links ?? [];
