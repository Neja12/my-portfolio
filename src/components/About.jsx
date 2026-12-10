import "./About.css";
import { motion } from "framer-motion";
import {
  ABOUT_HIGHLIGHTS as DEFAULT_HIGHLIGHTS,
  PROFILE as DEFAULT_PROFILE,
} from "../data/portfolio";

export default function About({ profile = DEFAULT_PROFILE }) {
  const highlights = profile.aboutHighlights || DEFAULT_HIGHLIGHTS;

  return (
    <section className="about" id="about">
      <motion.div
        className="section-container"
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.65, ease: "easeOut" }}
      >
        <div className="section-header">
          <span className="section-eyebrow">Get To Know Me</span>
          <h2>About Me</h2>
          <p className="section-lead">
            A quick look at my background, what drives my curiosity, and where
            I am focusing my energy right now.
          </p>
        </div>

        <div className="about-content">
          <div className="about-text">
            <h3>My Journey in Technology</h3>

            <p className="about-description">
              I&apos;m {profile.name}, a Software Engineering student at{" "}
              {profile.university} with a strong interest in web development and
              software engineering.
            </p>

            <p className="about-description">
              I enjoy learning new technologies, solving problems, and turning
              ideas into practical applications. I&apos;m continuously improving
              my programming skills by building projects and exploring modern
              tools.
            </p>

            <p className="about-description">
              My goal is to become a skilled software engineer and build useful
              solutions that make a positive impact on people&apos;s lives.
            </p>
          </div>

          <div className="about-details">
            {highlights.map((card) => (
              <div className="about-card" key={card.number}>
                <div className="about-card-top">
                  <span className="about-card-number">{card.number}</span>
                  <h3>{card.title}</h3>
                </div>
                <ul className="about-card-list">
                  {card.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
