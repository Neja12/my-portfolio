import { PROFILE as DEFAULT_PROFILE } from "../data/portfolio";
import "./Footer.css";

export default function Footer({ profile = DEFAULT_PROFILE, onOpenAdmin }) {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <p>
          © {new Date().getFullYear()} <span>{profile.name}</span>. All rights
          reserved.
        </p>

        <div className="footer-links">
          <a href={profile.github} target="_blank" rel="noreferrer">
            GitHub
          </a>

          <a href={profile.linkedin} target="_blank" rel="noreferrer">
            LinkedIn
          </a>

          <a href={`mailto:${profile.email}`}>Email</a>

          <button
            type="button"
            className="footer-admin-btn"
            onClick={onOpenAdmin}
          >
            Admin
          </button>

          <a href="#home" className="footer-top">
            Back to Top ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
