export const PROFILE = {
  name: "Neja Bahru",
  firstName: "Neja",
  lastName: "Bahru",
  initials: "NB",
  role: "Software Engineer & Developer",
  tagline: "Software Engineering Student · Open to Collaborate",
  university: "Haramaya University",
  degree: "B.Sc. in Software Engineering",
  location: "Ethiopia",
  focus: "React & Full-Stack Web Apps",
  email: "nejat5040@gmail.com",
  github: "https://github.com/Neja12",
  githubUsername: "Neja12",
  linkedin: "https://www.linkedin.com/in/neja-bahru",
  profileImage: "/profile.jpg",
  bio: "Software Engineering student at Haramaya University focused on building practical, modern web applications and solving real-world problems through code.",
};

export const PROJECT_CATEGORIES = ["All", "Frontend", "Full-Stack", "Backend"];

export const PROJECTS = [
  {
    id: 1,
    name: "Portfolio Website",
    category: "Frontend",
    year: "2026",
    status: "Live",
    description:
      "A personal portfolio website built with React and Vite to showcase projects, technical skills, and interactive UI craft.",
    overview:
      "Designed and engineered a full-stack personal portfolio backed by Express and MySQL, featuring light and dark editorial themes, smooth Framer Motion transitions, project case studies, an admin CMS dashboard, and a contact workflow.",
    highlights: [
      "Dual light/dark theme engine with persistent storage",
      "Filterable project showcase with detailed case-study modals and printable CV view",
      "Express + MySQL REST API with an authenticated Admin Dashboard for managing projects, skills, profile info, and inbox messages",
    ],
    challenges:
      "Balanced distinct typographic and color identities between light and dark modes while maintaining accessible contrast ratios and zero layout shift.",
    technologies: ["React", "JavaScript", "CSS", "Vite", "Framer Motion"],
    github: "https://github.com/Neja12",
    demo: "#home",
  },
  {
    id: 2,
    name: "E-commerce Platform",
    category: "Full-Stack",
    year: "2025",
    status: "In Development",
    description:
      "An online storefront and order management platform with product browsing, cart workflows, and relational database backing.",
    overview:
      "Built a full-stack e-commerce web application supporting product catalog browsing, shopping cart state, user authentication, and order persistence backed by a relational MySQL schema.",
    highlights: [
      "Structured RESTful backend endpoints in Node.js for catalog, cart, and order handling",
      "Normalized MySQL database schema for products, users, and order line items",
      "Responsive product grid with dynamic cart totals and checkout validation",
    ],
    challenges:
      "Designed transactional order creation and inventory updates in SQL to prevent inconsistent cart/checkout states.",
    technologies: ["JavaScript", "Node.js", "MySQL", "HTML", "CSS"],
    github: "https://github.com/Neja12",
    demo: "#",
  },
  {
    id: 3,
    name: "Student Management System",
    category: "Backend",
    year: "2025",
    status: "Completed",
    description:
      "A web application to manage student records, course enrollments, and academic performance cleanly.",
    overview:
      "Developed a Django-powered academic records system enabling administrators and instructors to manage student profiles, course registrations, and grade tracking with clean server-side validation.",
    highlights: [
      "CRUD workflows for student records, courses, and semester grade entries",
      "Role-aware views and server-side form validation using Django",
      "Relational SQLite schema with filtered search and GPA summary calculations",
    ],
    challenges:
      "Structured clean relational models for multi-semester enrollments and automated GPA computation across varying credit hours.",
    technologies: ["Python", "Django", "SQLite", "SQL"],
    github: "https://github.com/Neja12",
    demo: "#",
  },
];

export const SKILL_CATEGORIES = [
  {
    id: "frontend",
    title: "Frontend Development",
    description: "Crafting responsive interfaces and smooth user interactions.",
    skills: ["HTML", "CSS", "JavaScript", "React"],
  },
  {
    id: "backend",
    title: "Backend Development",
    description: "Building structured application logic and server-side workflows.",
    skills: ["Java", "Python"],
  },
  {
    id: "database",
    title: "Database",
    description: "Designing relational schemas and writing clean queries.",
    skills: ["MySQL", "SQL"],
  },
  {
    id: "tools",
    title: "Tools & Technologies",
    description: "Everyday workflow tools for version control and development.",
    skills: ["Git", "GitHub", "VS Code"],
  },
];

export const ABOUT_HIGHLIGHTS = [
  {
    number: "01",
    title: "Education",
    items: ["Software Engineering", "Haramaya University"],
  },
  {
    number: "02",
    title: "Interests",
    items: ["Web Development", "Problem Solving", "Software Development"],
  },
  {
    number: "03",
    title: "Current Focus",
    items: [
      "React & Modern Frontend Architecture",
      "Building Practical Full-Stack Projects",
      "Learning New Technologies",
    ],
  },
];
