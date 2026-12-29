/** Every word on the site comes from here. Source: Cherish's resume and brief. */

export const person = {
  name: "Cherish John Pinto",
  roles: ["AI/ML Enthusiast", "Full Stack Developer", "MCA Student"],
  location: ["Mangaluru", "Karnataka", "India"],
  email: "cherishpinto1@gmail.com",
  phone: "+91-7892120181",
  linkedin: "https://linkedin.com/in/cherish-pinto",
  github: "https://github.com/cherish-pinto",
};

export const mailto = (body = "") =>
  `mailto:${person.email}?subject=${encodeURIComponent("Let's build something")}` +
  (body ? `&body=${encodeURIComponent(body)}` : "");

export const hero = {
  title: ["Building Intelligent", "Experiences", "Through Code."],
  text: "I'm Cherish John Pinto, an MCA student and developer passionate about Artificial Intelligence, Machine Learning and Full Stack Development. I build intelligent applications that connect technology with real-world problems.",
};

export const about = {
  title: ["Turning Ideas Into", "Intelligent Solutions"],
  beats: [
    {
      eyebrow: "The foundation",
      tone: "ember" as const,
      text: "I'm an MCA student at St. Aloysius (Deemed to be University), with a strong foundation in computer applications, programming and full-stack development.",
    },
    {
      eyebrow: "The focus",
      tone: "sky" as const,
      text: "My interests lie in Artificial Intelligence, Machine Learning, Generative AI and building scalable web applications.",
    },
    {
      eyebrow: "The practice",
      tone: "sky" as const,
      text: "Through internships, hackathons and academic projects, I've gained practical experience in developing applications, integrating APIs, managing databases and solving real-world problems through technology.",
    },
  ],
  belief:
    "I believe in continuous learning, experimentation and building solutions that create meaningful impact.",
};

export type Skill = { name: string; code: string };
export const expertise: { id: string; label: string; title: string[]; skills: Skill[] }[] = [
  {
    id: "languages",
    label: "Languages",
    title: ["Programming", "Languages"],
    skills: [
      { name: "Python", code: "Py" },
      { name: "JavaScript", code: "JS" },
      { name: "TypeScript", code: "TS" },
      { name: "C", code: "C" },
      { name: "C++", code: "C++" },
      { name: "PHP", code: "PHP" },
      { name: "Java", code: "Jv" },
    ],
  },
  {
    id: "frontend",
    label: "Frontend",
    title: ["Frontend", "Development"],
    skills: [
      { name: "Next.js", code: "N" },
      { name: "React.js", code: "Re" },
      { name: "HTML5", code: "</>" },
      { name: "CSS3", code: "{ }" },
      { name: "Tailwind CSS", code: "Tw" },
    ],
  },
  {
    id: "backend",
    label: "Backend",
    title: ["Backend", "Development"],
    skills: [
      { name: "Express.js", code: "Ex" },
      { name: "Node.js", code: "No" },
      { name: "FastAPI", code: "Fa" },
      { name: "REST APIs", code: "GET" },
    ],
  },
  {
    id: "databases",
    label: "Data",
    title: ["Databases"],
    skills: [
      { name: "MongoDB", code: "Mo" },
      { name: "MySQL", code: "My" },
      { name: "PostgreSQL", code: "Pg" },
      { name: "Convex", code: "Cx" },
    ],
  },
  {
    id: "ai",
    label: "AI & CV",
    title: ["AI &", "Computer Vision"],
    skills: [
      { name: "AI and API Integration", code: "AI" },
      { name: "OpenCV", code: "CV" },
      { name: "MediaPipe", code: "MP" },
      { name: "Generative AI", code: "Gen" },
      { name: "LLMs", code: "LLM" },
    ],
  },
  {
    id: "tools",
    label: "Tools",
    title: ["Tools &", "Platforms"],
    skills: [
      { name: "Git", code: "Git" },
      { name: "GitHub", code: "Hub" },
      { name: "Docker", code: "Dk" },
      { name: "Postman", code: "Pm" },
      { name: "VS Code", code: "VS" },
      { name: "N8N", code: "n8n" },
      { name: "GCP", code: "GCP" },
      { name: "CI/CD", code: "CI" },
    ],
  },
];

export const experience = {
  title: ["Building Experience", "Through Innovation"],
  roles: [
    {
      label: "MERN intern",
      title: ["MERN Stack", "Web Development", "Intern"],
      company: "CodeLab Systems",
      place: "Mangaluru",
      from: "May 2025",
      to: "June 2025",
      flowTitle: "Stack",
      flow: ["React.js", "Express.js", "Node.js", "MongoDB"],
      points: [
        "Developed web applications using MongoDB, Express.js, React.js and Node.js.",
        "Implemented frontend components and backend functionality.",
        "Gained practical experience in database operations, API integration, debugging and testing.",
      ],
    },
    {
      label: "Full stack intern",
      title: ["Full Stack", "Development", "Intern"],
      company: "Cognifyz IT Solutions Pvt. Ltd.",
      place: "Remote",
      from: "May 2026",
      to: "June 2026",
      flowTitle: "Scope",
      flow: ["Requirements", "Frontend", "Backend", "Database"],
      points: [
        "Built full-stack web applications.",
        "Contributed to frontend development, backend functionality and database management.",
        "Worked on analysing requirements, implementing features, troubleshooting and testing.",
      ],
    },
  ],
};

export const projects = [
  {
    id: "agrimate",
    label: "Agrimate",
    title: ["Agrimate"],
    subtitle: "AI-Powered Agricultural Intelligence Platform",
    overview:
      "Developed an AI-powered agricultural platform designed to provide intelligent agricultural insights and support data-driven decision-making for farmers.",
    build:
      "Built the frontend using Next.js and TypeScript, developed backend services with FastAPI and managed structured data using PostgreSQL while integrating AI/ML capabilities.",
    stack: [
      ["Frontend", "Next.js, TypeScript"],
      ["Backend", "FastAPI"],
      ["Data", "PostgreSQL"],
      ["Intelligence", "AI"],
    ],
  },
  {
    id: "floodshield",
    label: "FloodShield",
    title: ["FloodShield", "AI"],
    subtitle: "Coastal Flood Prediction and Emergency Response Platform",
    overview:
      "Built a coastal flood intelligence platform that simulates flood scenarios and visualizes risk across Indian coastal zones to support earlier and more actionable warnings.",
    build:
      "Developed an interactive dashboard, implemented simulation and risk-analysis APIs and managed zone and alert data.",
    stack: [
      ["Frontend", "Next.js, React"],
      ["Backend", "FastAPI"],
      ["Data", "PostgreSQL, SQLite"],
      ["Intelligence", "AI/ML"],
    ],
  },
  {
    id: "olavinahalli",
    label: "Olavinahalli",
    title: ["Olavina\u00adhalli"],
    subtitle: "Rehabilitation Center Management System",
    overview:
      "Developed a web-based management system for Olavinahalli, an NGO supporting rehabilitation services.",
    build:
      "Built the application using React with a PHP/MySQL backend and managed domain and hosting deployment.",
    stack: [
      ["Frontend", "React"],
      ["Backend", "PHP"],
      ["Data", "MySQL"],
      ["Deployment", "GoDaddy, Hostinger"],
    ],
  },
  {
    id: "swatch-city",
    label: "Swatch City",
    title: ["Swatch", "City"],
    subtitle: "Smart City Cleanliness & Sustainability Platform",
    overview:
      "Developed a web platform promoting urban cleanliness and sustainable energy awareness, supporting community participation and eco-friendly initiatives.",
    build: "Implemented frontend components, backend logic and database functionality.",
    stack: [
      ["Frontend", "React.js"],
      ["Logic", "JavaScript"],
      ["Data", "MongoDB"],
      ["Intelligence", "AI"],
    ],
  },
];

export const milestones = {
  title: ["Milestones That", "Define My Journey"],
  podium: [
    { label: "CodeSprint", place: "Winner", event: "CodeSprint", note: "National-level hackathon", year: "2026" },
    { label: "Future Sprint", place: "Runner-Up", event: "Future Sprint", note: "Hackathon", year: "2026" },
  ],
  record: [
    { n: 4, label: "Featured projects" },
    { n: 2, label: "Internships" },
    { n: 8, label: "Certifications" },
  ],
  more: [
    { role: "Participant", event: "International-Level Hackathon", at: "Christ University, Bengaluru" },
    { role: "Event Head", event: "EPITOME IT Fest", at: "2026" },
    { role: "Core Committee Member", event: "INNOVISION", at: "2026" },
    { role: "Participant", event: "SEMAPHORE Web Designing", at: "NITTE University" },
    { role: "Certificate Holder", event: "NCC ‘C’ Certificate", at: "National Cadet Corps" },
  ],
};

export const certifications = [
  { name: "Responsive Web Design", by: "freeCodeCamp" },
  { name: "Basics of Python", by: "Infosys Springboard" },
  { name: "Bootstrap Essentials", by: "Building Responsive Web Design" },
  { name: "Introduction to Cyber Security", by: "SWAYAM NPTEL" },
  { name: "Generative AI", by: "Infosys Springboard" },
  { name: "Blockchain and its Application", by: "SWAYAM NPTEL" },
  { name: "AI for All", by: "Infosys Springboard" },
  { name: "Advanced Computing", by: "Workshop" },
];

export const education = [
  {
    degree: "Master of Computer Applications",
    short: "MCA",
    school: "St. Aloysius (Deemed to be University), Mangaluru",
    from: 2025,
    to: 2027,
    status: "Pursuing",
  },
  {
    degree: "Bachelor of Computer Applications",
    short: "BCA",
    school: "St. Aloysius College (Autonomous), Mangaluru",
    from: 2022,
    to: 2025,
    status: "CGPA: 7.89",
  },
];

export const contact = {
  title: ["Have an Idea?", "Let's Build Something", "Extraordinary."],
  text: "I'm always interested in exploring innovative ideas, collaborating on exciting projects and connecting with people who share a passion for technology.",
};
