import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  PROFILE as DEFAULT_PROFILE,
  PROJECTS as DEFAULT_PROJECTS,
  SKILL_CATEGORIES as DEFAULT_SKILLS,
} from "../data/portfolio";
import "./ResumeModal.css";

export default function ResumeModal({
  open,
  onClose,
  profile = DEFAULT_PROFILE,
  projects = DEFAULT_PROJECTS,
  skillCategories = DEFAULT_SKILLS,
}) {
  useEffect(() => {
    if (!open) return undefined;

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
  }, [open, onClose]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="modal-backdrop resume-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="resume-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="resume-modal-title"
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="resume-toolbar">
              <span className="resume-toolbar-label">Curriculum Vitae</span>
              <div className="resume-toolbar-actions">
                <button
                  type="button"
                  className="resume-print-btn"
                  onClick={handlePrint}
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
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" x2="12" y1="15" y2="3" />
                  </svg>
                  Print / Save PDF
                </button>
                <button
                  type="button"
                  className="modal-close-btn"
                  onClick={onClose}
                  aria-label="Close resume"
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
            </div>

            <div className="resume-sheet" id="printable-resume">
              <header className="resume-header">
                <div>
                  <h2 id="resume-modal-title">{profile.name}</h2>
                  <p className="resume-role">{profile.role}</p>
                </div>
                <div className="resume-contact-meta">
                  <span>{profile.location}</span>
                  <span>{profile.email}</span>
                  <span>github.com/{profile.githubUsername}</span>
                </div>
              </header>

              <section className="resume-block">
                <h3>Summary</h3>
                <p>{profile.bio}</p>
              </section>

              <section className="resume-block">
                <h3>Education</h3>
                <div className="resume-entries">
                  <div className="resume-entry">
                    <div className="resume-entry-top">
                      <strong>{profile.degree}</strong>
                      <span>{profile.location}</span>
                    </div>
                    <p className="resume-entry-org">{profile.university}</p>
                    <p className="resume-entry-desc">
                      Focused on software engineering principles, web
                      development, databases, and practical application design.
                    </p>
                  </div>
                </div>
              </section>

              <section className="resume-block">
                <h3>Technical Skills</h3>
                <div className="resume-skills-grid">
                  {skillCategories.map((cat) => (
                    <div key={cat.id} className="resume-skill-row">
                      <strong>{cat.title}:</strong>{" "}
                      <span>{cat.skills.join(", ")}</span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="resume-block">
                <h3>Selected Projects</h3>
                <div className="resume-entries">
                  {projects.map((project) => (
                    <div className="resume-entry" key={project.id}>
                      <div className="resume-entry-top">
                        <strong>{project.name}</strong>
                        <span>{project.technologies.join(" · ")}</span>
                      </div>
                      <p className="resume-entry-desc">
                        {project.overview || project.description}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
