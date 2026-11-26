import { useState } from 'react';
import { Link } from 'react-router-dom';
import ProjectsSection from './ProjectsSection';
import GamesSection from './GamesSection';

type Skill = { name: string; logo?: string };

const monthsSince = (start: Date) => {
  const today = new Date();
  let months = (today.getFullYear() - start.getFullYear()) * 12 + (today.getMonth() - start.getMonth());
  if (today.getDate() < start.getDate()) months--;
  return Math.max(months, 1);
};

const formatDuration = (months: number) => {
  const years = Math.floor(months / 12);
  const rest = months % 12;
  const parts = [];
  if (years) parts.push(`${years} yr${years > 1 ? 's' : ''}`);
  if (rest) parts.push(`${rest} mo${rest > 1 ? 's' : ''}`);
  return parts.join(' ');
};

const marqueeItems = [
  'JavaScript', 'TypeScript', 'React', 'React Native', 'Next.js', 'Angular', 'Node.js', 'C#', '.NET',
  'AWS', 'Firebase', 'MySQL', 'PostgreSQL', 'Electron', 'Expo', 'PHP', 'Git',
];

const skillGroups: { title: string; icon: string; tone: 'lime' | 'violet' | 'orange'; skills: Skill[] }[] = [
  {
    title: 'Front-end',
    icon: 'fas fa-desktop',
    tone: 'lime',
    skills: [
      { name: 'React', logo: '/assets/home/React.png' },
      { name: 'TypeScript', logo: '/assets/home/TypeScript.png' },
      { name: 'Next.js', logo: '/assets/home/nextjs.png' },
      { name: 'Angular', logo: '/assets/home/angular.png' },
      { name: 'Tailwind CSS', logo: '/assets/home/Tailwind CSS.png' },
      { name: 'Bootstrap', logo: '/assets/home/bootstrap.png' },
    ],
  },
  {
    title: 'Back-end & cloud',
    icon: 'fas fa-cloud',
    tone: 'violet',
    skills: [
      { name: 'C# .NET', logo: '/assets/home/dotnet.png' },
      { name: 'Node.js', logo: '/assets/home/Node.js.png' },
      { name: 'AWS', logo: '/assets/home/aws.png' },
      { name: 'Firebase', logo: '/assets/home/firebase.png' },
      { name: 'MySQL', logo: '/assets/home/mysql.png' },
      { name: 'PostgreSQL', logo: '/assets/home/postgress.svg' },
      { name: 'PHP', logo: '/assets/home/PHP.png' },
    ],
  },
  {
    title: 'Apps & tooling',
    icon: 'fas fa-tools',
    tone: 'orange',
    skills: [
      { name: 'React Native', logo: '/assets/home/React.png' },
      { name: 'Expo', logo: '/assets/home/expo.png' },
      { name: 'Electron', logo: '/assets/home/Electron.png' },
      { name: 'Git', logo: '/assets/home/Git.png' },
      { name: 'WebSocket' },
      { name: 'REST APIs' },
    ],
  },
];

const experiences = [
  {
    company: 'MandB',
    logo: '/mandb-logo.png',
    website: 'https://mandb.com.br',
    role: 'Co-Founder & Full Stack Developer',
    employmentType: 'Co-Founder',
    period: 'Aug 2026 — Present',
    start: new Date('2026-08-01'),
    location: 'Belo Horizonte, MG, Brazil · Remote',
    description:
      'Co-founded a software studio with a college classmate to deliver custom websites and web applications for small businesses and entrepreneurs. I lead projects end-to-end — gathering requirements with clients, designing the UI, building the front end in React and the back end in C# .NET, and handling deployment — while balancing scope, deadlines and quality.',
    skills: ['React', 'C# .NET', 'Requirements gathering', 'Client communication', 'Deployment'],
  },
  {
    company: 'Tecnometrics',
    logo: '/tecnometrics-logo.png',
    website: 'https://tecnometrics.com.br',
    role: 'Junior Full Stack Software Engineer',
    employmentType: 'Self-employed',
    period: 'Dec 2025 — Present',
    start: new Date('2025-12-01'),
    location: 'Belo Horizonte, MG, Brazil · Remote',
    description:
      'Develop and maintain web applications with React and C# .NET. Responsible for part of the AWS infrastructure — serverless functions (Lambda), EC2 instances and WebSocket connections that power real-time features — applying clean architecture principles to keep the codebase maintainable and releases reliable.',
    skills: ['React', 'C# .NET', 'AWS Lambda', 'EC2', 'WebSocket', 'Clean architecture'],
  },
  {
    company: 'Criarti',
    logo: '/criarti-logo.png',
    website: 'https://criarti.com',
    role: 'Trainee Full Stack Software Engineer',
    employmentType: 'Part-time',
    period: 'May 2025 — Jan 2026',
    duration: '9 mos',
    location: 'Belo Horizonte, MG, Brazil · Remote',
    description:
      'Started my career contributing to full-stack web applications: built responsive interfaces in Angular and React, and integrated REST APIs and Firebase services into production products — a solid foundation in real-world development workflows.',
    skills: ['Angular', 'React', 'Node.js', 'Firebase', 'REST APIs'],
  },
];

type Job = (typeof experiences)[number];

const JobDetail = ({ job, duration }: { job: Job; duration: string }) => (
  <>
    <div className="hm-expHead">
      <div>
        <h3 className="hm-expRole">{job.role}</h3>
        <p className="hm-expCompany">
          <a href={job.website} target="_blank" rel="noreferrer">{job.company}</a> · {job.employmentType}
        </p>
      </div>
      <span className="hm-period">{duration}</span>
    </div>
    <p className="hm-expMeta">{job.period} · {job.location}</p>
    <p className="hm-expDesc">{job.description}</p>
    <div className="hm-tags">
      {job.skills.map((skill) => (
        <span key={skill} className="badge">{skill}</span>
      ))}
    </div>
  </>
);

const HomeView = () => {
  const [activeJob, setActiveJob] = useState(0);
  const job = experiences[activeJob];
  const jobDuration = job.duration ?? (job.start ? formatDuration(monthsSince(job.start)) : '');

  return (
    <main className="page">
      {/* HERO */}
      <section className="hm-hero" id="home">
        <div className="container hm-heroGrid">
          <div className="hm-heroContent">
            <p className="hm-heroEyebrow hm-rise">
              <span className="hm-dot" aria-hidden="true" />
              Mateus Sampaio · Full-stack developer
            </p>
            <h1 className="hm-heroTitle hm-rise d2">
              Full-stack developer shipping <span className="hm-highlight">reliable</span> web products
              <span className="hm-caret" aria-hidden="true">_</span>
            </h1>
            <p className="hm-heroText hm-rise d3">
              2+ years building web applications with React, TypeScript, C# .NET and AWS. I take products from idea to
              production — interface, API, cloud infrastructure and deploy — with a focus on clean, maintainable code.
            </p>
            <div className="hm-ctaRow hm-rise d4">
              <Link to="/#projects" className="btn btnPrimary btnLg">
                See projects <i className="fas fa-arrow-right" aria-hidden="true" />
              </Link>
              <a href="https://github.com/devsampaios" target="_blank" rel="noreferrer" className="btn btnSecondary btnLg">
                <i className="fab fa-github" aria-hidden="true" /> GitHub
              </a>
            </div>
          </div>

          <div className="hm-heroMedia">
            <div className="hm-heroRing" aria-hidden="true" />
            <div className="hm-avatar">
              <img src="/assets/home/imagemMateus.jpeg" alt="Mateus Sampaio" />
            </div>
            <span className="hm-sticker hm-sticker--violet">React + TypeScript</span>
            <span className="hm-sticker hm-sticker--white">C# .NET · AWS</span>
            <span className="hm-sticker hm-sticker--lime">
              <i className="fas fa-map-marker-alt" aria-hidden="true" /> Minas Gerais, BR
            </span>
          </div>
        </div>

        <div className="hm-marquee" aria-hidden="true">
          <div className="hm-marqueeTrack">
            {[...marqueeItems, ...marqueeItems].map((item, i) => (
              <span key={i}>{item} ✦</span>
            ))}
          </div>
        </div>
      </section>

      {/* EXPERIENCE */}
      <section className="section" id="experience">
        <div className="container">
          <div className="hm-sectionHead">
            <div className="sectionHeader">
              <p className="eyebrow">01 / EXPERIENCE</p>
              <h2 className="sectionTitle">Professional experience</h2>
            </div>
            <p className="sectionSubtitle">
              Remote roles where I've owned features end-to-end, from requirements to production.
            </p>
          </div>

          <div className="hm-expGrid">
            {/* Company list: rows on every screen. On mobile the details open right under the
                selected row (accordion); on desktop they show in the card on the right. */}
            <ul className="hm-tabs" aria-label="Companies">
              {experiences.map((exp, index) => {
                const isActive = index === activeJob;
                return (
                  <li key={exp.company} className={`hm-tabItem ${isActive ? 'isActive' : ''}`}>
                    <button
                      type="button"
                      id={`job-tab-${index}`}
                      aria-expanded={isActive}
                      aria-controls={`job-inline-${index}`}
                      className={`hm-tab ${isActive ? 'isActive' : ''}`}
                      onClick={() => setActiveJob(index)}
                    >
                      <span className="hm-tabLogo">
                        <img
                          src={exp.logo}
                          alt=""
                          loading="lazy"
                          onError={(e) => {
                            const parent = e.currentTarget.parentElement;
                            e.currentTarget.remove();
                            if (parent) parent.textContent = exp.company.slice(0, 1);
                          }}
                        />
                      </span>
                      <span className="hm-tabText">
                        <span className="hm-tabCompany">{exp.company}</span>
                        <span className="hm-tabPeriod">{exp.period}</span>
                      </span>
                      <i className="fas fa-chevron-down hm-tabChevron" aria-hidden="true" />
                    </button>

                    {isActive && (
                      <div className="hm-expInline" id={`job-inline-${index}`}>
                        <JobDetail job={job} duration={jobDuration} />
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>

            <article className="hm-expCard" aria-live="polite">
              <JobDetail job={job} duration={jobDuration} />
            </article>
          </div>
        </div>
      </section>

      {/* SKILLS */}
      <section className="section warm" id="skills">
        <div className="container">
          <div className="sectionHeader">
            <p className="eyebrow">02 / SKILLS</p>
            <h2 className="sectionTitle">Tech stack</h2>
          </div>

          <div className="hm-skillsGrid">
            {skillGroups.map((group) => (
              <div key={group.title} className={`hm-skillCard hm-skillCard--${group.tone}`}>
                <div className="hm-skillHead">
                  <h3>{group.title}</h3>
                  <i className={group.icon} aria-hidden="true" />
                </div>
                <div className="hm-chips">
                  {group.skills.map((skill) => (
                    <span key={skill.name} className="hm-chip">
                      {skill.logo && <img src={skill.logo} alt="" loading="lazy" />}
                      {skill.name}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ProjectsSection />

      <GamesSection />

      {/* CONTACT */}
      <section className="section" id="contact">
        <div className="container">
          <div className="hm-contact">
            <p className="eyebrow">05 / CONTACT</p>
            <h2 className="hm-contactTitle">Got an idea? Let's build it together.</h2>
            <p className="hm-contactText">
              Whether it's a role on your team, a freelance project or a product idea, I'd be glad to talk.
            </p>
            <div className="hm-ctaRow">
              <a href="mailto:mateussampaio2710@gmail.com" className="btn btnPrimary btnLg">
                <i className="fas fa-envelope" aria-hidden="true" /> Send an email
              </a>
              <a href="https://www.linkedin.com/in/devsampaio" target="_blank" rel="noreferrer" className="btn btnSecondary btnLg">
                <i className="fab fa-linkedin-in" aria-hidden="true" /> LinkedIn
              </a>
              <a href="https://github.com/devsampaios" target="_blank" rel="noreferrer" className="btn btnSecondary btnLg">
                <i className="fab fa-github" aria-hidden="true" /> GitHub
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default HomeView;
