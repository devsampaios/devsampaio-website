import { Link } from 'react-router-dom';
import { pastProjects, tools, type Tone } from '../../data/catalog';

const ProjectArt = ({ tone }: { tone: Tone }) => {
  if (tone === 'violet') {
    return (
      <div className="hm-projectArt hm-projectArt--violet" aria-hidden="true">
        <div className="hm-artLogo"><span>&lt;/&gt;</span>ds</div>
      </div>
    );
  }
  if (tone === 'lime') {
    return (
      <div className="hm-projectArt hm-projectArt--lime" aria-hidden="true">
        <div className="hm-artWindow">
          <i />
          <div><i /><i /><i /></div>
        </div>
      </div>
    );
  }
  return (
    <div className="hm-projectArt hm-projectArt--orange" aria-hidden="true">
      {[50, 90, 70, 120].map((h) => (
        <i key={h} className="hm-artBar" style={{ height: h }} />
      ))}
    </div>
  );
};

const ProjectsSection = () => (
  <section className="section" id="projects">
    <div className="container">
      <div className="hm-sectionHead">
        <div className="sectionHeader">
          <p className="eyebrow">03 / PROJECTS</p>
          <h2 className="sectionTitle">Projects &amp; tools</h2>
        </div>
        <p className="sectionSubtitle">
          Small tools you can use right now, plus the products I've built before. Everything runs in your browser.
        </p>
      </div>

      <div className="pj-block">
        <div className="pj-blockHead">
          <h3 className="pj-blockTitle">Live tools</h3>
          <span className="hm-status isLive">Try them now</span>
        </div>
        <div className="hm-projectsGrid">
          {tools.map((tool) => (
            <Link key={tool.to} to={tool.to} className={`pj-tool pj-tool--${tool.tone}`}>
              <span className="pj-toolIcon"><i className={tool.icon} aria-hidden="true" /></span>
              <h4 className="pj-toolName">{tool.name}</h4>
              <p className="hm-projectDesc">{tool.description}</p>
              <p className="hm-stack">{tool.stack}</p>
              <span className="pj-toolOpen">
                Open tool <i className="fas fa-arrow-right" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </div>

      <div className="pj-block">
        <div className="pj-blockHead">
          <h3 className="pj-blockTitle">Products I've built</h3>
          <a href="https://github.com/devsampaios" target="_blank" rel="noreferrer" className="hm-link">
            GitHub <i className="fas fa-arrow-right" aria-hidden="true" />
          </a>
        </div>
        <div className="hm-projectsGrid">
          {pastProjects.map((project) => (
            <article key={project.title} className="hm-project">
              <ProjectArt tone={project.art} />
              <div className="hm-projectBody">
                <div className="hm-projectHead">
                  <h4>{project.title}</h4>
                  <span className={`hm-status ${project.live ? 'isLive' : 'isOff'}`}>
                    {project.live ? 'Live' : 'Deactivated'}
                  </span>
                </div>
                <p className="hm-projectDesc">{project.description}</p>
                <p className="hm-stack">{project.stack}</p>
                <span className="hm-projectFoot">
                  {project.live ? 'You are here' : 'Personal project · archived'}
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  </section>
);

export default ProjectsSection;
