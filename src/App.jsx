import { useCallback, useEffect, useState } from "react";
import "./App.css";
import { fetchPortfolio } from "./api/portfolioApi";
import {
  PROFILE as DEFAULT_PROFILE,
  PROJECT_CATEGORIES as DEFAULT_CATEGORIES,
  PROJECTS as DEFAULT_PROJECTS,
  SKILL_CATEGORIES as DEFAULT_SKILLS,
} from "./data/portfolio";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import About from "./components/About";
import Skills from "./components/Skills";
import ProjectsSection from "./components/ProjectsSection";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import ResumeModal from "./components/ResumeModal";
import AdminDashboard from "./components/AdminDashboard";

const THEME_STORAGE_KEY = "portfolio-theme";

function getInitialDarkMode() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === "dark") return true;
    if (saved === "light") return false;
    return Boolean(
      window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: dark)").matches
    );
  } catch {
    return false;
  }
}

export default function App() {
  const [darkMode, setDarkMode] = useState(getInitialDarkMode);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(
    () => window.location.hash === "#admin"
  );

  const [portfolio, setPortfolio] = useState({
    profile: DEFAULT_PROFILE,
    projects: DEFAULT_PROJECTS,
    projectCategories: DEFAULT_CATEGORIES,
    skillCategories: DEFAULT_SKILLS,
  });

  const applyPortfolioData = useCallback((data) => {
    setPortfolio((prev) => ({
      profile: data.profile || prev.profile,
      projects: Array.isArray(data.projects) ? data.projects : prev.projects,
      projectCategories: Array.isArray(data.projectCategories)
        ? data.projectCategories
        : prev.projectCategories,
      skillCategories: Array.isArray(data.skillCategories)
        ? data.skillCategories
        : prev.skillCategories,
    }));
  }, []);

  const loadPortfolio = useCallback(async () => {
    try {
      const data = await fetchPortfolio();
      applyPortfolioData(data);
    } catch {
      // Fall back cleanly to static data if API server is not running
    }
  }, [applyPortfolioData]);

  useEffect(() => {
    let cancelled = false;
    fetchPortfolio()
      .then((data) => {
        if (!cancelled) applyPortfolioData(data);
      })
      .catch(() => {
        // Fall back cleanly to static data if API server is not running
      });

    return () => {
      cancelled = true;
    };
  }, [applyPortfolioData]);

  useEffect(() => {
    document.body.classList.toggle("dark-mode", darkMode);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, darkMode ? "dark" : "light");
    } catch {
      // Ignore storage failures in restricted browsing modes
    }
  }, [darkMode]);

  useEffect(() => {
    const handleHashChange = () => {
      if (window.location.hash === "#admin") {
        setAdminOpen(true);
      }
    };

    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  const handleCloseAdmin = () => {
    setAdminOpen(false);
    if (window.location.hash === "#admin") {
      window.history.replaceState(null, "", window.location.pathname);
    }
  };

  return (
    <div className="app-shell">
      <Navbar
        profile={portfolio.profile}
        darkMode={darkMode}
        onToggleTheme={() => setDarkMode((prev) => !prev)}
        onOpenResume={() => setResumeOpen(true)}
      />

      <main className="app-main">
        <Hero
          profile={portfolio.profile}
          onOpenResume={() => setResumeOpen(true)}
        />
        <About profile={portfolio.profile} />
        <Skills skillCategories={portfolio.skillCategories} />
        <ProjectsSection
          projects={portfolio.projects}
          categories={portfolio.projectCategories}
        />
        <Contact profile={portfolio.profile} />
      </main>

      <Footer
        profile={portfolio.profile}
        onOpenAdmin={() => setAdminOpen(true)}
      />

      <ResumeModal
        open={resumeOpen}
        onClose={() => setResumeOpen(false)}
        profile={portfolio.profile}
        projects={portfolio.projects}
        skillCategories={portfolio.skillCategories}
      />

      <AdminDashboard
        open={adminOpen}
        onClose={handleCloseAdmin}
        profile={portfolio.profile}
        projects={portfolio.projects}
        skillCategories={portfolio.skillCategories}
        onPortfolioChanged={loadPortfolio}
      />
    </div>
  );
}
