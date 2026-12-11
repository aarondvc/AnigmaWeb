/**
 * Project data for the Projects section.
 *
 * Empty strings / empty arrays are intentional placeholders: the UI hides a
 * link or falls back to a generated preview until you fill them in.
 */

export const featuredProject = {
  id: "brickology",
  title: "Brickology",
  featured: true,
  // Orbit map look: which planet design to use and its glow colour
  planet: "brick",
  accent: "#FFB000",
  tagline: "Know what your LEGO collection is worth.",
  blurb: "A full-stack app for cataloguing and valuing a LEGO collection.",
  summary:
    "A full-stack web app for inventorying a LEGO collection — sets, minifigures and parts — scanning pieces, and valuing everything against live and historical market prices.",
  stack: ["Next.js App Router", "TypeScript", "Supabase", "PostgreSQL"],

  // TODO(Aaron): drop in real links when ready. Empty = button hidden.
  liveUrl: "",
  repoUrl: "",

  /**
   * Each view is one "inspection" tab in the featured preview.
   * Add a screenshot path (e.g. "/projects/brickology/collection.png") to
   * replace the generated stud-grid placeholder for that tab.
   */
  views: [
    {
      id: "collection",
      label: "Collection",
      screenshot: "/projects/brickology/collection.png",
      heading: "Sets, minifigures and parts in one inventory",
      body: "Track sets, minifigures and parts in one place, with a detail page for every set.",
    },
    {
      id: "valuation",
      label: "Valuation",
      screenshot: "/projects/brickology/valuation.png",
      heading: "Collection value from market data",
      body: "Prices land in catalog_prices with snapshots kept in price_history, so the app can show current value and how it moved over time.",
    },
    {
      id: "scanning",
      label: "Scanning",
      screenshot: "/projects/brickology/scanning.png",
      heading: "Identify a part from a photo",
      body: "Brickognize image recognition identifies loose pieces so they can be added without typing part numbers.",
    },
    {
      id: "integrations",
      label: "Integrations",
      screenshot: "/projects/brickology/integrations.png",
      heading: "Three catalog APIs, kept within budget",
      body: "BrickLink, Brickset and Brickognize calls go through daily budgets and rate limits, so syncing never exhausts an API quota.",
    },
    {
      id: "demo",
      label: "Demo mode",
      screenshot: "/projects/brickology/demo.png",
      heading: "Try it without an account",
      body: "A demo mode loads a sample collection so visitors can explore valuation and set pages without signing up.",
    },
  ],

  engineering: [
    "Server Components with cacheComponents and <Suspense> boundaries stream slow price lookups without blocking the page.",
    "Hydration-safe markup, so server-rendered HTML and the client always agree.",
    "Supabase (PostgreSQL) for collection data, catalog prices and price history.",
  ],
};

export const projects = [
  {
    id: 1,
    title: "Cherry On Top",
    planet: "cake",
    accent: "#FF6FA3",
    badge: "University",
    blurb: "A tower defense game in Unity where toppings defend against cherries.",
    description:
      "Cherry On Top was a semester-long team project focused on designing and implementing a tower defense game using Unity with C#. The game features cherries (enemy mobs) that traverse a fixed track, requiring players to strategically place and upgrade toppings (towers) to prevent the cherries from reaching the end. Within a 12+ person team, I was a Topping Developer, responsible for adding a targeting system to the towers for enemy tracking and detection, as well as implementing a buff system to enhance tower attributes and add a strategic layer to gameplay. I also contributed to the design and balancing of various toppings, ensuring each had unique abilities and upgrade paths to provide diverse tactical options for players.",
    image: "/projects/CherryOnTopHomePic.png",
    tags: ["Unity", "C#", "Game Dev"],
    demoLink: "",
    githubUrl: "/private-repo",
  },
  {
    id: 2,
    title: "Android Ride-Share App",
    planet: "route",
    accent: "#8B6CFF",
    badge: "University",
    blurb: "An Android app for posting and requesting rides, with points and dual confirmation.",
    description:
      "Ride-Share was an Android application enabling users to post and request rides, featuring a point-based reward system and a dual confirmation mechanism for ride verification. Collaborated in a three-person development team, managing data persistence through SQLite and implementing core user stories including trip validation, profile creation, and transaction tracking. Optimized ride listings to display only active trips, improving UI clarity and reducing on-screen clutter by 33%, while ensuring secure and reliable backend communication between passengers and drivers.",
    image: "/projects/RideShareHomePic.png",
    tags: ["Java", "Android Studio", "Firebase", "Mobile Dev"],
    demoLink: "",
    githubUrl: "/private-repo",
  },
  {
    id: 3,
    title: "Portfolio Website",
    planet: "wire",
    accent: "#4FA8FF",
    blurb: "This site: React, Tailwind CSS and Framer Motion.",
    description:
      "AnigmaDev is a responsive portfolio website to showcase personal projects, technical skills, and professional experience. Built using ReactJS with Tailwind CSS for modular design and Framer Motion for interactive animations. Implemented a dark/light mode toggle, dynamic navigation bar, and smooth page transitions for an intuitive user experience. Deployed on Vercel with optimized loading performance and accessibility standards, the site serves as a central hub for my work, integrating GitHub repositories, project demos, and a downloadable resume. The website is currently in development.",
    image: "/projects/AnigmaWebHomePic.png",
    tags: ["ReactJS", "TailwindCSS", "Web Dev"],
    demoLink: "",
    githubUrl: "https://github.com/aarondvc/AnigmaWeb",
  },
];

/**
 * Work experience. Shown as a planet like the projects, with its own
 * details panel (role, dates and grouped highlights).
 */
export const experience = [
  {
    id: "hp-2020-companies",
    type: "experience",
    title: "HP × 2020 Companies",
    role: "HP Sales Representative",
    dates: "Nov 2025 – Present",
    location: "", // TODO(Aaron): store city, e.g. "Buford, GA"
    planet: "chip",
    accent: "#0096D6",
    badge: "Current role",
    blurb:
      "In-store HP brand representative through 2020 Companies: I sell HP laptops and PCs on the floor, train store teams to do the same, and turn high-level technical specs into plain answers for customers.",
    tags: [
      "Consultative Sales",
      "Product Training",
      "Technical Specs",
      "Merchandising",
      "Vendor Collaboration",
      "HP × Snapdragon",
    ],
    /**
     * TODO(Aaron): replace each [X]/[Y]/[Z] with the real figure before
     * this goes live, e.g. "120+", "$85K", "#4".
     */
    results: [
      { value: "[X]", label: "sales closed since November 2025" },
      { value: "[Y]", label: "in revenue generated" },
      { value: "[Z]", label: "peak rank, up from [Z] last year" },
    ],
    highlights: [
      {
        heading: "Sales and results",
        items: [
          "Closed [X] sales since November 2025, generating [Y] in revenue.",
          "Climbed to a peak rank of [Z], up from [Z] the year before.",
        ],
      },
      {
        heading: "Training store teams",
        items: [
          "Led [X] trainings for in-store associates across numerous departments, so HP products get recommended well even when I'm not on the floor.",
          "Ran multi-level trainings with store management, shift leads, associates and other vendors, pitched at each group's role.",
        ],
      },
      {
        heading: "HP × Snapdragon launch",
        items: [
          "My store was selected for a [X] project from HP and Snapdragon to promote their jointly built product.",
        ],
      },
      {
        heading: "On the floor",
        items: [
          "Explain processors, memory, displays and battery life in plain terms to any customer, matching the machine to how they will use it.",
          "Handle merchandising and down-stocking so HP displays stay complete, accurate and ready to sell.",
        ],
      },
    ],
  },
  {
    id: "goods-unite-us",
    type: "experience",
    title: "Goods Unite Us",
    role: "Mobile Development Intern",
    dates: "Oct 2025 – Jun 2026",
    location: "Buford, GA",
    planet: "flow",
    accent: "#3B82F6",
    badge: "Internship",
    blurb:
      "iOS internship on a political money tracker: an app that shows which corporations donate to which politicians, and how corporate funding moves through politics.",
    tags: ["Swift", "Xcode", "Firebase", "Google OAuth", "Google Analytics", "Figma"],
    /**
     * App walkthrough video and screenshots. Put files in
     * public/experience/goods-unite-us/ and set the paths here; empty slots
     * show a phone-shaped placeholder.
     */
    media: {
      video: "", // e.g. "/experience/goods-unite-us/walkthrough.mp4"
      poster: "", // still frame shown before the video plays
      screenshots: [
        { src: "/experience/goods-unite-us/triviagame.jpg", caption: "Trivia mini-game" },
        { src: "/experience/goods-unite-us/marketplace.jpg", caption: "Store and Marketplace discovery" },
        { src: "/experience/goods-unite-us/tutorial.jpg", caption: "Interactive tutorial" },
      ],
    },
    // Figures from the résumé, shown as a small results row
    results: [
      { value: "15%", label: "boost in user retention from the trivia mini-game" },
      { value: "50+", label: "user interactions tracked in Google Analytics" },
      { value: "3–4", label: "features delivered per sprint" },
    ],
    highlights: [
      {
        heading: "Features and UI/UX in Swift",
        items: [
          "Engineered an interactive political trivia mini-game: rebalanced question odds from 70/30 to 50/50 and generated questions dynamically from company data, boosting user retention by 15%.",
          "Built the Store, Marketplace and ETF discovery screens with intermediate navigation flows and dynamic UI components, including an ad-collapsed layout for premium subscribers.",
          "Created an interactive in-app tutorial with clickable, step-by-step feature summaries.",
          "Integrated Google OAuth into onboarding, built notification systems to support engagement and retention, and worked on layout components and Figma design tasks.",
        ],
      },
      {
        heading: "Localization and analytics",
        items: [
          "Led full-app internationalization, migrating every string asset to Spanish localization.",
          "Refactored Google Analytics event-naming conventions to track more than 50 distinct user interactions.",
        ],
      },
      {
        heading: "APIs and data",
        items: [
          "Migrated the Categories, Issues and Politicians APIs.",
          "Added local client-side caching to cut Firebase database calls and reduce third-party dependency overhead.",
        ],
      },
      {
        heading: "Working with the team",
        items: [
          "Demoed UI/UX prototypes and sized backlog story points in weekly syncs with the CFO and Lead Engineer, delivering 3–4 features per sprint.",
        ],
      },
    ],
  },
];

/**
 * Every planet, in the order they orbit from the star outward. The newest
 * project sits closest, then work experience (current role first).
 */
export const allProjects = [featuredProject, ...experience, ...projects];
