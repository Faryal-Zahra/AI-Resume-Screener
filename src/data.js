// ─── Sample Data ─────────────────────────────────────────────────────────────

const SAMPLE_JD = `Senior Full-Stack Engineer

We're looking for a Senior Full-Stack Engineer to join our product team. You'll own features end-to-end, working across React frontends and Node.js backends deployed on AWS.

Required Skills:
- 5+ years of professional software engineering experience
- Strong proficiency in React (hooks, context, performance optimization)
- Node.js / Express or similar backend framework
- PostgreSQL or similar relational database
- REST API design and implementation
- Git, CI/CD pipelines
- Strong communication and collaboration skills

Nice to Have:
- TypeScript experience
- AWS (EC2, S3, Lambda, RDS)
- Redis / caching strategies
- Experience in a startup or fast-paced environment
- Prior experience leading or mentoring junior engineers

Education:
- Bachelor's degree in Computer Science or equivalent practical experience

We value curiosity, ownership, and clear communication over credentials.`;

const SAMPLE_RESUMES = [
  {
    name: "Alice_Chen",
    text: `Alice Chen
alice.chen@email.com | linkedin.com/in/alicechen | github.com/alicechen

SUMMARY
Full-stack engineer with 7 years building scalable web applications. Passionate about React performance and clean API design. Former tech lead at a Series B fintech startup.

EXPERIENCE
Senior Software Engineer — Finova (Fintech Startup)  |  2020 – Present
- Led frontend architecture migration from Angular to React (TypeScript), reducing load time by 45%
- Built real-time transaction dashboard serving 200k+ users with React, Redux, WebSockets
- Designed and implemented REST APIs in Node.js/Express backed by PostgreSQL
- Mentored 3 junior engineers; conducted weekly code reviews
- Deployed microservices on AWS (EC2, Lambda, RDS, S3)

Software Engineer — DataBridge  |  2017 – 2020
- Developed internal analytics platform in React and Node.js
- Implemented Redis caching layer reducing DB load by 60%
- Established CI/CD pipelines with GitHub Actions and Docker

SKILLS
React, TypeScript, Node.js, PostgreSQL, Redis, AWS, Docker, GraphQL, REST APIs, Git

EDUCATION
B.S. Computer Science — UC Berkeley, 2017`
  },
  {
    name: "Bob_Martinez",
    text: `Bob Martinez
bob.m@mail.com

Experience:
- 3 years as a web developer at a marketing agency
- Worked with HTML, CSS, JavaScript, some React
- Built WordPress sites and landing pages
- Basic MySQL knowledge
- Used Git for version control

Education:
Graduated with a degree in Graphic Design, 2020. Took online courses in JavaScript and React.

Skills: HTML, CSS, JavaScript, React (beginner), WordPress, Photoshop, Figma

I'm looking to transition into a more engineering-focused role and am eager to learn.`
  },
  {
    name: "Priya_Nair",
    text: `PRIYA NAIR
priya.nair@dev.io | GitHub: priya-nair

ABOUT
8 years of experience in full-stack development. Deep expertise in React ecosystem and cloud-native backend services. Built and scaled systems to millions of users.

WORK HISTORY

Staff Engineer — CloudScale Systems  |  2021 – Present
• Architected multi-tenant SaaS platform using React + Node.js, handling 5M+ req/day
• Led team of 6 engineers, defined coding standards and review processes
• Migrated monolith to microservices on AWS (ECS, RDS, S3, CloudFront)
• Integrated Redis for session management and query caching
• TypeScript across full stack; 95% test coverage maintained

Senior Engineer — TechVentures  |  2016 – 2021
• Core contributor to React component library used across 4 products
• Designed PostgreSQL schemas, wrote complex queries and migrations
• Drove adoption of CI/CD with Jenkins → GitHub Actions

SKILLS
React, TypeScript, Node.js, Express, PostgreSQL, Redis, AWS (EC2/ECS/Lambda/S3/RDS), Docker, Kubernetes, GraphQL

EDUCATION
M.S. Software Engineering — Georgia Tech, 2016
B.Tech Computer Science — IIT Bombay, 2014`
  },
  {
    name: "James_O'Brien",
    text: `James O'Brien
jamesobrien@outlook.com

Professional Summary:
Software developer with 5 years of experience primarily in backend Python/Django development. Recently expanded skills to include some React work. Strong problem-solver with good communication skills.

Work Experience:

Backend Developer — RetailTech Co.  |  2019 – 2024
- Built and maintained REST APIs in Python/Django
- PostgreSQL database design and query optimization
- Worked with AWS S3 and EC2 for file storage and hosting
- Used Git and GitHub for version control; basic CI/CD with GitHub Actions
- Collaborated closely with frontend team on API contracts

Junior Developer — LocalSoft  |  2018 – 2019
- PHP/MySQL web applications
- Basic HTML/CSS/JavaScript

Skills: Python, Django, PostgreSQL, REST APIs, AWS (S3, EC2), Git, Docker, some React/JavaScript

Education: B.S. Information Technology — University of Dublin, 2018

Note: Looking to grow into full-stack role; comfortable picking up new technologies quickly.`
  },
  {
    name: "Sara_Kim",
    text: `Sara Kim | sara.kim@techmail.com

4 years experience as a React frontend engineer. Built consumer-facing products at a fast-growing e-commerce startup.

Skills:
- React (advanced), TypeScript, CSS-in-JS, performance optimization
- Node.js basics, REST API consumption
- Some AWS S3 / CloudFront for frontend deployments
- Git, GitHub Actions
- Strong design sensibility, close collaboration with product and design teams

Experience:
Frontend Engineer — ShopDash  |  2020 – 2024
- Built and maintained React TypeScript codebase serving 500k daily active users
- Reduced bundle size by 38% through code splitting and lazy loading
- Worked with backend team to define API contracts; wrote integration tests
- Onboarded and mentored 2 junior frontend engineers

Education: B.A. Human-Computer Interaction — Carnegie Mellon, 2020`
  }
];

// ─── Storage Helpers ──────────────────────────────────────────────────────────

const Storage = {
  getHistory() {
    try { return JSON.parse(localStorage.getItem('recruitiq_history') || '[]'); }
    catch { return []; }
  },
  saveHistory(history) {
    localStorage.setItem('recruitiq_history', JSON.stringify(history));
  },
  addScreening(screening) {
    const history = this.getHistory();
    history.unshift(screening);
    if (history.length > 20) history.pop();
    this.saveHistory(history);
  }
};
