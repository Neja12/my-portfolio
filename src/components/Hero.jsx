import "./Hero.css";
import { motion } from "framer-motion";
import { PROFILE as DEFAULT_PROFILE } from "../data/portfolio";

export default function Hero({ profile = DEFAULT_PROFILE, onOpenResume }) {
  return (
    <section className="hero" id="home">
      <div className="hero-backdrop" aria-hidden="true">
        <div className="hero-glow" />
        <div className="hero-grid" />
      </div>

      <motion.div
        className="hero-content"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: "easeOut" }}
      >
        <div className="hero-badge">
          <span className="hero-badge-dot" aria-hidden="true" />
          <span>{profile.tagline}</span>
        </div>

        <p className="hero-greeting">Hello, I&apos;m</p>

        <h1>
          {profile.firstName} <span>{profile.lastName}</span>
        </h1>

        <h2>{profile.role}</h2>

        <p className="hero-description">
          I&apos;m a Software Engineering student passionate about building
          modern web applications, exploring new technologies, and solving
          real-world problems through clean, thoughtful code.
        </p>

        <div className="hero-buttons">
          <a href="#projects" className="btn-primary">
            Explore My Work
            <svg
              width="16"
              height="16"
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
          </a>

          <button
            type="button"
            className="btn-secondary"
            onClick={onOpenResume}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" x2="8" y1="13" y2="13" />
              <line x1="16" x2="8" y1="17" y2="17" />
            </svg>
            View Resume
          </button>

          <a href="#contact" className="btn-secondary">
            Get In Touch
          </a>
        </div>

        <div className="hero-scroll">
          <a href="#about">
            <span>Scroll to explore</span>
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
              <path d="M12 5v14" />
              <path d="m19 12-7 7-7-7" />
            </svg>
          </a>
        </div>
      </motion.div>
    </section>
  );
}
