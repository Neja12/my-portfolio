import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { PROFILE as DEFAULT_PROFILE } from "../data/portfolio";
import ThemeToggle from "./ThemeToggle";
import "./Navbar.css";

const NAV_ITEMS = [
  { href: "#home", id: "home", label: "Home" },
  { href: "#about", id: "about", label: "About" },
  { href: "#skills", id: "skills", label: "Skills" },
  { href: "#projects", id: "projects", label: "Projects" },
];

export default function Navbar({
  profile = DEFAULT_PROFILE,
  darkMode,
  onToggleTheme,
  onOpenResume,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [failedImageSrc, setFailedImageSrc] = useState("");
  const [activeSection, setActiveSection] = useState("home");
  const [scrolled, setScrolled] = useState(false);
  const profileRef = useRef(null);

  const showPhoto =
    Boolean(profile.profileImage) && failedImageSrc !== profile.profileImage;

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 12);

      const scrollOffset = window.scrollY + 140;
      const allIds = [...NAV_ITEMS.map((item) => item.id), "contact"];

      for (let i = allIds.length - 1; i >= 0; i -= 1) {
        const el = document.getElementById(allIds[i]);
        if (el && el.offsetTop <= scrollOffset) {
          setActiveSection(allIds[i]);
          break;
        }
      }
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!profileOpen) return undefined;

    const handlePointerDown = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [profileOpen]);

  const handleLinkClick = () => {
    setMenuOpen(false);
    setProfileOpen(false);
  };

  return (
    <header className={`navbar-wrap ${scrolled ? "is-scrolled" : ""}`}>
      <nav className="navbar" aria-label="Main navigation">
        <div className="navbar-brand-area" ref={profileRef}>
          <button
            type="button"
            className={`profile-trigger ${profileOpen ? "is-open" : ""}`}
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setMenuOpen(false);
            }}
            aria-expanded={profileOpen}
            aria-controls="navbar-profile-card"
            aria-label="Toggle profile summary"
          >
            <span className="profile-avatar">
              {showPhoto ? (
                <img
                  src={profile.profileImage}
                  alt={profile.name}
                  onError={() => setFailedImageSrc(profile.profileImage)}
                />
              ) : (
                <span>{profile.initials}</span>
              )}
            </span>
            <span className="navbar-logo">
              {profile.firstName}
              <span>.</span>
            </span>
            <svg
              className="profile-chevron"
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
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>

          <AnimatePresence>
            {profileOpen && (
              <motion.div
                id="navbar-profile-card"
                className="profile-popover"
                role="dialog"
                aria-label="Profile details"
                initial={{ opacity: 0, y: 8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.98 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
              >
                <div className="profile-popover-header">
                  <div className="profile-popover-avatar">
                    {showPhoto ? (
                      <img
                        src={profile.profileImage}
                        alt={profile.name}
                        onError={() => setFailedImageSrc(profile.profileImage)}
                      />
                    ) : (
                      <span>{profile.initials}</span>
                    )}
                  </div>

                  <div className="profile-popover-title">
                    <h3>{profile.name}</h3>
                    <p>{profile.role}</p>
                  </div>

                  <button
                    type="button"
                    className="profile-popover-close"
                    onClick={() => setProfileOpen(false)}
                    aria-label="Close profile card"
                  >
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
                      <path d="M18 6 6 18" />
                      <path d="m6 6 12 12" />
                    </svg>
                  </button>
                </div>

                <p className="profile-popover-bio">{profile.bio}</p>

                <dl className="profile-popover-meta">
                  <div>
                    <dt>University</dt>
                    <dd>{profile.university}</dd>
                  </div>
                  <div>
                    <dt>Location</dt>
                    <dd>{profile.location}</dd>
                  </div>
                  <div>
                    <dt>Focus</dt>
                    <dd>{profile.focus}</dd>
                  </div>
                </dl>

                <div className="profile-popover-actions">
                  <a
                    href="#contact"
                    className="profile-action-primary"
                    onClick={handleLinkClick}
                  >
                    Get In Touch
                  </a>
                  <button
                    type="button"
                    className="profile-action-secondary"
                    onClick={() => {
                      setProfileOpen(false);
                      onOpenResume();
                    }}
                  >
                    View CV
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="navbar-desktop">
          <ul className="navbar-links">
            {NAV_ITEMS.map((item) => (
              <li key={item.id}>
                <a
                  href={item.href}
                  className={activeSection === item.id ? "is-active" : ""}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="navbar-actions">
            <ThemeToggle darkMode={darkMode} onToggle={onToggleTheme} />
            <a href="#contact" className="nav-contact">
              Contact Me
            </a>
          </div>
        </div>

        <div className="navbar-mobile-controls">
          <ThemeToggle darkMode={darkMode} onToggle={onToggleTheme} />
          <button
            type="button"
            className="menu-toggle"
            onClick={() => {
              setMenuOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
          >
            {menuOpen ? (
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            ) : (
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="4" x2="20" y1="6" y2="6" />
                <line x1="4" x2="20" y1="12" y2="12" />
                <line x1="4" x2="20" y1="18" y2="18" />
              </svg>
            )}
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div id="mobile-nav-drawer" className="mobile-drawer">
          <ul>
            {NAV_ITEMS.map((item) => (
              <li key={item.id}>
                <a
                  href={item.href}
                  className={activeSection === item.id ? "is-active" : ""}
                  onClick={handleLinkClick}
                >
                  {item.label}
                </a>
              </li>
            ))}
            <li>
              <button
                type="button"
                className="mobile-drawer-btn"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenResume();
                }}
              >
                View Resume / CV
              </button>
            </li>
            <li>
              <a
                href="#contact"
                className="mobile-contact"
                onClick={handleLinkClick}
              >
                Contact Me
              </a>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}
