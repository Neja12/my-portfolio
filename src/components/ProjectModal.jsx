import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import "./ProjectModal.css";

export default function ProjectModal({ project, onClose }) {
  useEffect(() => {
    if (!project) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [project, onClose]);

  const hasLiveDemo = Boolean(project?.demo && project.demo !== "#");
  const hasGithub = Boolean(project?.github && project.github !== "#");

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="project-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="project-modal-header">
              <div className="project-modal-meta">
                <span className="project-category-badge">{project.category}</span>
                <span className="project-modal-year">{project.year}</span>
                <span className="project-modal-status">{project.status}</span>
              </div>

              <button
                type="button"
                className="modal-close-btn"
                onClick={onClose}
                aria-label="Close project details"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </svg>
              </button>
            </div>

            <h3 id="project-modal-title" className="project-modal-title">
              {project.name}
            </h3>

            <p className="project-modal-overview">{project.overview}</p>

            {project.highlights?.length > 0 && (
              <div className="project-modal-section">
                <h4>Key Features &amp; Architecture</h4>
                <ul className="project-modal-list">
                  {project.highlights.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {project.challenges && (
              <div className="project-modal-section">
                <h4>Technical Challenge &amp; Solution</h4>
                <p className="project-modal-challenge">{project.challenges}</p>
              </div>
            )}

            <div className="project-modal-section">
              <h4>Tech Stack</h4>
              <div className="project-technologies">
                {project.technologies.map((tech) => (
                  <span key={tech}>{tech}</span>
                ))}
              </div>
            </div>

            <div className="project-modal-footer">
              {hasLiveDemo ? (
                <a
                  href={project.demo}
                  target={project.demo.startsWith("#") ? undefined : "_blank"}
                  rel={project.demo.startsWith("#") ? undefined : "noreferrer"}
                  className="project-link-primary"
                  onClick={project.demo.startsWith("#") ? onClose : undefined}
                >
                  Open Live Demo
                </a>
              ) : (
                <span className="project-link-disabled" aria-disabled="true">
                  Demo Coming Soon
                </span>
              )}

              {hasGithub ? (
                <a
                  href={project.github}
                  target="_blank"
                  rel="noreferrer"
                  className="project-link-secondary"
                >
                  View Source on GitHub
                </a>
              ) : (
                <span className="project-link-disabled" aria-disabled="true">
                  Private Repository
                </span>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
