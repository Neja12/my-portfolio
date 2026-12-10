import { useMemo, useState } from "react";
import { AnimatePresence } from "framer-motion";
import {
  PROJECT_CATEGORIES as DEFAULT_CATEGORIES,
  PROJECTS as DEFAULT_PROJECTS,
} from "../data/portfolio";
import ProjectCard from "./ProjectCard";
import ProjectModal from "./ProjectModal";
import "./ProjectsSection.css";

export default function ProjectsSection({
  projects = DEFAULT_PROJECTS,
  categories = DEFAULT_CATEGORIES,
}) {
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedProject, setSelectedProject] = useState(null);

  const validCategory = categories.includes(activeCategory)
    ? activeCategory
    : "All";

  const filteredProjects = useMemo(() => {
    if (validCategory === "All") return projects;
    return projects.filter((project) => project.category === validCategory);
  }, [projects, validCategory]);

  const categoryCounts = useMemo(() => {
    const counts = { All: projects.length };
    for (const category of categories) {
      if (category !== "All") {
        counts[category] = projects.filter((p) => p.category === category).length;
      }
    }
    return counts;
  }, [categories, projects]);

  return (
    <section className="projects-section" id="projects">
      <div className="section-container">
        <div className="section-header">
          <span className="section-eyebrow">Selected Work</span>
          <h2>My Projects</h2>
          <p className="section-lead">
            A collection of web applications and systems I have built while
            sharpening my engineering skills. Click any project for a full case
            study.
          </p>
        </div>

        <div
          className="project-filters"
          role="tablist"
          aria-label="Filter projects by category"
        >
          {categories.map((category) => {
            const isActive = validCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`project-filter-btn ${isActive ? "is-active" : ""}`}
                onClick={() => setActiveCategory(category)}
              >
                <span>{category}</span>
                <span className="project-filter-count">
                  {categoryCounts[category] ?? 0}
                </span>
              </button>
            );
          })}
        </div>

        <div className="projects-container">
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project, index) => (
              <ProjectCard
                key={project.id}
                project={project}
                index={index}
                onSelect={setSelectedProject}
              />
            ))}
          </AnimatePresence>
        </div>
      </div>

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
}
