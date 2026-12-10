import "./ProjectCard.css";
import { motion } from "framer-motion";

export default function ProjectCard({ project, index = 0, onSelect }) {
  const hasLiveDemo = Boolean(project.demo && project.demo !== "#");
  const hasGithub = Boolean(project.github && project.github !== "#");
  const cardNumber = String(index + 1).padStart(2, "0");

  return (
    <motion.article
      className="project-card"
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
    >
      <div className="project-card-top">
        <div className="project-folder-icon" aria-hidden="true">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
          </svg>
        </div>

        <div className="project-meta-badges">
          <span className="project-category-badge">{project.category}</span>
          <span className="project-number">{cardNumber}</span>
        </div>
      </div>

      <h3 className="project-name">{project.name}</h3>

      <p className="project-description">{project.description}</p>

      <div className="project-technologies">
        {project.technologies.map((technology) => (
          <span key={technology}>{technology}</span>
        ))}
      </div>

      <div className="project-links">
        <button
          type="button"
          className="project-link-primary"
          onClick={() => onSelect(project)}
        >
          Case Study
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M5 12h14" />
            <path d="m12 5 7 7-7 7" />
          </svg>
        </button>

        {hasLiveDemo && (
          <a
            href={project.demo}
            target={project.demo.startsWith("#") ? undefined : "_blank"}
            rel={project.demo.startsWith("#") ? undefined : "noreferrer"}
            className="project-link-secondary"
          >
            Demo
          </a>
        )}

        {hasGithub && (
          <a
            href={project.github}
            target="_blank"
            rel="noreferrer"
            className="project-link-secondary"
            aria-label={`View ${project.name} on GitHub`}
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
              <path d="M9 18c-4.51 2-5-2-7-2" />
            </svg>
            GitHub
          </a>
        )}
      </div>
    </motion.article>
  );
}
