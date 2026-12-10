import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  adminLogin,
  createProject,
  createSkillCategory,
  deleteMessage,
  deleteProject,
  deleteSkillCategory,
  fetchHealth,
  fetchMessages,
  getStoredAdminToken,
  setStoredAdminToken,
  toggleMessageRead,
  updateProfile,
  updateProject,
  updateSkillCategory,
  verifyAdminSession,
} from "../api/portfolioApi";
import "./AdminDashboard.css";

const EMPTY_PROJECT_FORM = {
  name: "",
  category: "Frontend",
  year: String(new Date().getFullYear()),
  status: "Completed",
  description: "",
  overview: "",
  highlightsText: "",
  challenges: "",
  technologiesText: "",
  github: "https://github.com/Neja12",
  demo: "#",
};

const EMPTY_SKILL_FORM = {
  title: "",
  description: "",
  skillsText: "",
};

function projectToForm(project) {
  return {
    name: project.name || "",
    category: project.category || "Frontend",
    year: project.year || String(new Date().getFullYear()),
    status: project.status || "Completed",
    description: project.description || "",
    overview: project.overview || "",
    highlightsText: (project.highlights || []).join("\n"),
    challenges: project.challenges || "",
    technologiesText: (project.technologies || []).join(", "),
    github: project.github || "#",
    demo: project.demo || "#",
  };
}

function profileToForm(profile) {
  return {
    firstName: profile.firstName || "",
    lastName: profile.lastName || "",
    role: profile.role || "",
    tagline: profile.tagline || "",
    university: profile.university || "",
    degree: profile.degree || "",
    location: profile.location || "",
    focus: profile.focus || "",
    email: profile.email || "",
    github: profile.github || "",
    githubUsername: profile.githubUsername || "",
    linkedin: profile.linkedin || "",
    profileImage: profile.profileImage || "/profile.jpg",
    bio: profile.bio || "",
  };
}

export default function AdminDashboard({
  open,
  onClose,
  profile,
  projects,
  skillCategories,
  onPortfolioChanged,
}) {
  const [token, setToken] = useState(() => getStoredAdminToken());
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [activeTab, setActiveTab] = useState("projects");
  const [feedback, setFeedback] = useState({ type: "", text: "" });
  const [saving, setSaving] = useState(false);

  const [editingProjectId, setEditingProjectId] = useState(null);
  const [projectForm, setProjectForm] = useState(EMPTY_PROJECT_FORM);

  const [editingSkillId, setEditingSkillId] = useState(null);
  const [skillForm, setSkillForm] = useState(EMPTY_SKILL_FORM);

  const [profileForm, setProfileForm] = useState(() => profileToForm(profile));
  const [messages, setMessages] = useState([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [dbWarning, setDbWarning] = useState("");

  const checkingAuth = Boolean(open && token && !authenticated);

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

  const handleApiError = useCallback((err) => {
    if (err?.status === 401) {
      setStoredAdminToken("");
      setToken("");
      setAuthenticated(false);
    }
    setFeedback({ type: "error", text: err?.message || "Request failed." });
  }, []);

  const loadInbox = useCallback(
    async (activeToken) => {
      setLoadingMessages(true);
      try {
        const data = await fetchMessages(activeToken);
        setMessages(data.messages || []);
      } catch (err) {
        handleApiError(err);
      } finally {
        setLoadingMessages(false);
      }
    },
    [handleApiError]
  );

  useEffect(() => {
    if (!open) return undefined;

    let cancelled = false;
    fetchHealth()
      .then(() => {
        if (!cancelled) setDbWarning("");
      })
      .catch((err) => {
        if (!cancelled) {
          setDbWarning(
            err.status === 503
              ? err.message
              : "Backend API server is not reachable. Start it with: npm run dev"
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [open]);

  useEffect(() => {
    if (!open || !token || authenticated) return;

    let cancelled = false;

    verifyAdminSession(token)
      .then(() => {
        if (!cancelled) {
          setAuthenticated(true);
          loadInbox(token);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setStoredAdminToken("");
          setToken("");
          setAuthenticated(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [open, token, authenticated, loadInbox]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback({ type: "", text: "" });
    try {
      const data = await adminLogin(password);
      setStoredAdminToken(data.token);
      setToken(data.token);
      setAuthenticated(true);
      setPassword("");
      loadInbox(data.token);
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    setStoredAdminToken("");
    setToken("");
    setAuthenticated(false);
    setMessages([]);
    setFeedback({ type: "", text: "" });
  };

  const handleSaveProject = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback({ type: "", text: "" });

    const payload = {
      name: projectForm.name,
      category: projectForm.category,
      year: projectForm.year,
      status: projectForm.status,
      description: projectForm.description,
      overview: projectForm.overview || projectForm.description,
      highlights: projectForm.highlightsText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
      challenges: projectForm.challenges,
      technologies: projectForm.technologiesText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      github: projectForm.github,
      demo: projectForm.demo,
    };

    try {
      if (editingProjectId) {
        await updateProject(token, editingProjectId, payload);
        setFeedback({ type: "success", text: "Project updated in MySQL." });
      } else {
        await createProject(token, payload);
        setFeedback({ type: "success", text: "New project added to MySQL." });
      }
      setEditingProjectId(null);
      setProjectForm(EMPTY_PROJECT_FORM);
      await onPortfolioChanged();
    } catch (err) {
      handleApiError(err);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProject = async (id) => {
    setSaving(true);
    setFeedback({ type: "", text: "" });
    try {
      await deleteProject(token, id);
      if (editingProjectId === id) {
        setEditingProjectId(null);
        setProjectForm(EMPTY_PROJECT_FORM);
      }
      setFeedback({ type: "success", text: "Project deleted." });
      await onPortfolioChanged();
    } catch (err) {
      handleApiError(err);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSkill = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback({ type: "", text: "" });

    const payload = {
      title: skillForm.title,
      description: skillForm.description,
      skills: skillForm.skillsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    };

    try {
      if (editingSkillId) {
        await updateSkillCategory(token, editingSkillId, payload);
        setFeedback({ type: "success", text: "Skill category updated." });
      } else {
        await createSkillCategory(token, payload);
        setFeedback({ type: "success", text: "New skill category added." });
      }
      setEditingSkillId(null);
      setSkillForm(EMPTY_SKILL_FORM);
      await onPortfolioChanged();
    } catch (err) {
      handleApiError(err);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSkill = async (id) => {
    setSaving(true);
    setFeedback({ type: "", text: "" });
    try {
      await deleteSkillCategory(token, id);
      if (editingSkillId === id) {
        setEditingSkillId(null);
        setSkillForm(EMPTY_SKILL_FORM);
      }
      setFeedback({ type: "success", text: "Skill category deleted." });
      await onPortfolioChanged();
    } catch (err) {
      handleApiError(err);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback({ type: "", text: "" });
    try {
      await updateProfile(token, {
        ...profileForm,
        name: `${profileForm.firstName} ${profileForm.lastName}`.trim(),
      });
      setFeedback({ type: "success", text: "Profile updated in MySQL." });
      await onPortfolioChanged();
    } catch (err) {
      handleApiError(err);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleRead = async (msg) => {
    try {
      const updated = await toggleMessageRead(token, msg.id, !msg.isRead);
      setMessages((prev) =>
        prev.map((m) =>
          m.id === msg.id ? { ...m, isRead: updated.isRead } : m
        )
      );
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleDeleteMessage = async (id) => {
    try {
      await deleteMessage(token, id);
      setMessages((prev) => prev.filter((m) => m.id !== id));
    } catch (err) {
      handleApiError(err);
    }
  };

  const unreadCount = messages.filter((m) => !m.isRead).length;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="admin-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Portfolio Admin Dashboard"
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-topbar">
              <div>
                <span className="admin-eyebrow">MySQL + Express CMS</span>
                <h2>Portfolio Manager</h2>
              </div>
              <div className="admin-topbar-actions">
                {authenticated && (
                  <button
                    type="button"
                    className="admin-ghost-btn"
                    onClick={handleLogout}
                  >
                    Sign Out
                  </button>
                )}
                <button
                  type="button"
                  className="modal-close-btn"
                  onClick={onClose}
                  aria-label="Close admin panel"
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

            {dbWarning && (
              <div className="admin-feedback is-error" role="alert">
                {dbWarning}
              </div>
            )}

            {feedback.text && (
              <div
                className={`admin-feedback ${
                  feedback.type === "error" ? "is-error" : "is-success"
                }`}
                role="status"
              >
                {feedback.text}
              </div>
            )}

            {checkingAuth ? (
              <div className="admin-auth-box">
                <p>Verifying session...</p>
              </div>
            ) : !authenticated ? (
              <form className="admin-auth-box" onSubmit={handleLogin}>
                <h3>Admin Sign In</h3>
                <p>
                  Enter your <code>ADMIN_PASSWORD</code> from <code>.env</code>{" "}
                  to manage projects, skills, profile info, and contact
                  messages.
                </p>
                <div className="admin-field">
                  <label htmlFor="admin-password">Admin Password</label>
                  <input
                    id="admin-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter admin password"
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="admin-primary-btn"
                  disabled={saving}
                >
                  {saving ? "Signing in..." : "Sign In"}
                </button>
              </form>
            ) : (
              <>
                <div className="admin-tabs" role="tablist">
                  {[
                    { id: "projects", label: `Projects (${projects.length})` },
                    {
                      id: "skills",
                      label: `Skills (${skillCategories.length})`,
                    },
                    { id: "profile", label: "Profile" },
                    {
                      id: "messages",
                      label: `Inbox${unreadCount > 0 ? ` (${unreadCount})` : ""}`,
                    },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={activeTab === tab.id}
                      className={`admin-tab-btn ${
                        activeTab === tab.id ? "is-active" : ""
                      }`}
                      onClick={() => {
                        setActiveTab(tab.id);
                        if (tab.id === "profile") {
                          setProfileForm(profileToForm(profile));
                        }
                        setFeedback({ type: "", text: "" });
                      }}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="admin-body">
                  {activeTab === "projects" && (
                    <div className="admin-split">
                      <div className="admin-list-col">
                        <div className="admin-col-header">
                          <h3>Saved Projects</h3>
                          {editingProjectId && (
                            <button
                              type="button"
                              className="admin-ghost-btn"
                              onClick={() => {
                                setEditingProjectId(null);
                                setProjectForm(EMPTY_PROJECT_FORM);
                              }}
                            >
                              + New Project
                            </button>
                          )}
                        </div>
                        <div className="admin-items">
                          {projects.map((proj) => (
                            <div className="admin-item-card" key={proj.id}>
                              <div>
                                <strong>{proj.name}</strong>
                                <p>
                                  {proj.category} · {proj.year} · {proj.status}
                                </p>
                              </div>
                              <div className="admin-item-actions">
                                <button
                                  type="button"
                                  className="admin-ghost-btn"
                                  onClick={() => {
                                    setEditingProjectId(proj.id);
                                    setProjectForm(projectToForm(proj));
                                  }}
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  className="admin-danger-btn"
                                  onClick={() => handleDeleteProject(proj.id)}
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <form
                        className="admin-form-col"
                        onSubmit={handleSaveProject}
                      >
                        <h3>
                          {editingProjectId ? "Edit Project" : "Add New Project"}
                        </h3>
                        <div className="admin-grid-2">
                          <div className="admin-field">
                            <label htmlFor="proj-name">Project Name</label>
                            <input
                              id="proj-name"
                              value={projectForm.name}
                              onChange={(e) =>
                                setProjectForm({
                                  ...projectForm,
                                  name: e.target.value,
                                })
                              }
                              required
                            />
                          </div>
                          <div className="admin-field">
                            <label htmlFor="proj-category">Category</label>
                            <input
                              id="proj-category"
                              value={projectForm.category}
                              onChange={(e) =>
                                setProjectForm({
                                  ...projectForm,
                                  category: e.target.value,
                                })
                              }
                              placeholder="Frontend / Full-Stack / Backend"
                              required
                            />
                          </div>
                          <div className="admin-field">
                            <label htmlFor="proj-year">Year</label>
                            <input
                              id="proj-year"
                              value={projectForm.year}
                              onChange={(e) =>
                                setProjectForm({
                                  ...projectForm,
                                  year: e.target.value,
                                })
                              }
                            />
                          </div>
                          <div className="admin-field">
                            <label htmlFor="proj-status">Status</label>
                            <input
                              id="proj-status"
                              value={projectForm.status}
                              onChange={(e) =>
                                setProjectForm({
                                  ...projectForm,
                                  status: e.target.value,
                                })
                              }
                            />
                          </div>
                        </div>

                        <div className="admin-field">
                          <label htmlFor="proj-desc">Short Description</label>
                          <textarea
                            id="proj-desc"
                            rows="2"
                            value={projectForm.description}
                            onChange={(e) =>
                              setProjectForm({
                                ...projectForm,
                                description: e.target.value,
                              })
                            }
                            required
                          />
                        </div>

                        <div className="admin-field">
                          <label htmlFor="proj-overview">
                            Full Overview (Case Study)
                          </label>
                          <textarea
                            id="proj-overview"
                            rows="3"
                            value={projectForm.overview}
                            onChange={(e) =>
                              setProjectForm({
                                ...projectForm,
                                overview: e.target.value,
                              })
                            }
                          />
                        </div>

                        <div className="admin-field">
                          <label htmlFor="proj-highlights">
                            Highlights (one per line)
                          </label>
                          <textarea
                            id="proj-highlights"
                            rows="3"
                            value={projectForm.highlightsText}
                            onChange={(e) =>
                              setProjectForm({
                                ...projectForm,
                                highlightsText: e.target.value,
                              })
                            }
                          />
                        </div>

                        <div className="admin-field">
                          <label htmlFor="proj-challenges">
                            Technical Challenges
                          </label>
                          <textarea
                            id="proj-challenges"
                            rows="2"
                            value={projectForm.challenges}
                            onChange={(e) =>
                              setProjectForm({
                                ...projectForm,
                                challenges: e.target.value,
                              })
                            }
                          />
                        </div>

                        <div className="admin-field">
                          <label htmlFor="proj-tech">
                            Technologies (comma-separated)
                          </label>
                          <input
                            id="proj-tech"
                            value={projectForm.technologiesText}
                            onChange={(e) =>
                              setProjectForm({
                                ...projectForm,
                                technologiesText: e.target.value,
                              })
                            }
                            placeholder="React, Express, MySQL"
                          />
                        </div>

                        <div className="admin-grid-2">
                          <div className="admin-field">
                            <label htmlFor="proj-github">GitHub URL</label>
                            <input
                              id="proj-github"
                              value={projectForm.github}
                              onChange={(e) =>
                                setProjectForm({
                                  ...projectForm,
                                  github: e.target.value,
                                })
                              }
                            />
                          </div>
                          <div className="admin-field">
                            <label htmlFor="proj-demo">Live Demo URL</label>
                            <input
                              id="proj-demo"
                              value={projectForm.demo}
                              onChange={(e) =>
                                setProjectForm({
                                  ...projectForm,
                                  demo: e.target.value,
                                })
                              }
                            />
                          </div>
                        </div>

                        <button
                          type="submit"
                          className="admin-primary-btn"
                          disabled={saving}
                        >
                          {saving
                            ? "Saving..."
                            : editingProjectId
                            ? "Update Project"
                            : "Add Project"}
                        </button>
                      </form>
                    </div>
                  )}

                  {activeTab === "skills" && (
                    <div className="admin-split">
                      <div className="admin-list-col">
                        <div className="admin-col-header">
                          <h3>Skill Categories</h3>
                          {editingSkillId && (
                            <button
                              type="button"
                              className="admin-ghost-btn"
                              onClick={() => {
                                setEditingSkillId(null);
                                setSkillForm(EMPTY_SKILL_FORM);
                              }}
                            >
                              + New Category
                            </button>
                          )}
                        </div>
                        <div className="admin-items">
                          {skillCategories.map((cat) => (
                            <div className="admin-item-card" key={cat.id}>
                              <div>
                                <strong>{cat.title}</strong>
                                <p>{(cat.skills || []).join(", ")}</p>
                              </div>
                              <div className="admin-item-actions">
                                <button
                                  type="button"
                                  className="admin-ghost-btn"
                                  onClick={() => {
                                    setEditingSkillId(cat.id);
                                    setSkillForm({
                                      title: cat.title,
                                      description: cat.description,
                                      skillsText: (cat.skills || []).join(", "),
                                    });
                                  }}
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  className="admin-danger-btn"
                                  onClick={() => handleDeleteSkill(cat.id)}
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <form
                        className="admin-form-col"
                        onSubmit={handleSaveSkill}
                      >
                        <h3>
                          {editingSkillId
                            ? "Edit Skill Category"
                            : "Add Skill Category"}
                        </h3>
                        <div className="admin-field">
                          <label htmlFor="skill-title">Category Title</label>
                          <input
                            id="skill-title"
                            value={skillForm.title}
                            onChange={(e) =>
                              setSkillForm({
                                ...skillForm,
                                title: e.target.value,
                              })
                            }
                            placeholder="e.g. Cloud & DevOps"
                            required
                          />
                        </div>
                        <div className="admin-field">
                          <label htmlFor="skill-desc">Description</label>
                          <textarea
                            id="skill-desc"
                            rows="2"
                            value={skillForm.description}
                            onChange={(e) =>
                              setSkillForm({
                                ...skillForm,
                                description: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div className="admin-field">
                          <label htmlFor="skill-items">
                            Skills (comma-separated)
                          </label>
                          <textarea
                            id="skill-items"
                            rows="3"
                            value={skillForm.skillsText}
                            onChange={(e) =>
                              setSkillForm({
                                ...skillForm,
                                skillsText: e.target.value,
                              })
                            }
                            placeholder="HTML, CSS, JavaScript, React"
                          />
                        </div>
                        <button
                          type="submit"
                          className="admin-primary-btn"
                          disabled={saving}
                        >
                          {saving
                            ? "Saving..."
                            : editingSkillId
                            ? "Update Category"
                            : "Add Category"}
                        </button>
                      </form>
                    </div>
                  )}

                  {activeTab === "profile" && (
                    <form
                      className="admin-form-col"
                      onSubmit={handleSaveProfile}
                    >
                      <h3>Profile &amp; Contact Information</h3>
                      <div className="admin-grid-2">
                        <div className="admin-field">
                          <label htmlFor="prof-first">First Name</label>
                          <input
                            id="prof-first"
                            value={profileForm.firstName}
                            onChange={(e) =>
                              setProfileForm({
                                ...profileForm,
                                firstName: e.target.value,
                              })
                            }
                            required
                          />
                        </div>
                        <div className="admin-field">
                          <label htmlFor="prof-last">Last Name</label>
                          <input
                            id="prof-last"
                            value={profileForm.lastName}
                            onChange={(e) =>
                              setProfileForm({
                                ...profileForm,
                                lastName: e.target.value,
                              })
                            }
                            required
                          />
                        </div>
                        <div className="admin-field">
                          <label htmlFor="prof-role">Role</label>
                          <input
                            id="prof-role"
                            value={profileForm.role}
                            onChange={(e) =>
                              setProfileForm({
                                ...profileForm,
                                role: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div className="admin-field">
                          <label htmlFor="prof-tagline">Hero Tagline</label>
                          <input
                            id="prof-tagline"
                            value={profileForm.tagline}
                            onChange={(e) =>
                              setProfileForm({
                                ...profileForm,
                                tagline: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div className="admin-field">
                          <label htmlFor="prof-uni">University</label>
                          <input
                            id="prof-uni"
                            value={profileForm.university}
                            onChange={(e) =>
                              setProfileForm({
                                ...profileForm,
                                university: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div className="admin-field">
                          <label htmlFor="prof-degree">Degree</label>
                          <input
                            id="prof-degree"
                            value={profileForm.degree}
                            onChange={(e) =>
                              setProfileForm({
                                ...profileForm,
                                degree: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div className="admin-field">
                          <label htmlFor="prof-loc">Location</label>
                          <input
                            id="prof-loc"
                            value={profileForm.location}
                            onChange={(e) =>
                              setProfileForm({
                                ...profileForm,
                                location: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div className="admin-field">
                          <label htmlFor="prof-focus">Focus</label>
                          <input
                            id="prof-focus"
                            value={profileForm.focus}
                            onChange={(e) =>
                              setProfileForm({
                                ...profileForm,
                                focus: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div className="admin-field">
                          <label htmlFor="prof-email">Email</label>
                          <input
                            id="prof-email"
                            type="email"
                            value={profileForm.email}
                            onChange={(e) =>
                              setProfileForm({
                                ...profileForm,
                                email: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div className="admin-field">
                          <label htmlFor="prof-gh">GitHub URL</label>
                          <input
                            id="prof-gh"
                            value={profileForm.github}
                            onChange={(e) =>
                              setProfileForm({
                                ...profileForm,
                                github: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div className="admin-field">
                          <label htmlFor="prof-gh-user">GitHub Username</label>
                          <input
                            id="prof-gh-user"
                            value={profileForm.githubUsername}
                            onChange={(e) =>
                              setProfileForm({
                                ...profileForm,
                                githubUsername: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div className="admin-field">
                          <label htmlFor="prof-li">LinkedIn URL</label>
                          <input
                            id="prof-li"
                            value={profileForm.linkedin}
                            onChange={(e) =>
                              setProfileForm({
                                ...profileForm,
                                linkedin: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div className="admin-field">
                          <label htmlFor="prof-img">Profile Image Path</label>
                          <input
                            id="prof-img"
                            value={profileForm.profileImage}
                            onChange={(e) =>
                              setProfileForm({
                                ...profileForm,
                                profileImage: e.target.value,
                              })
                            }
                          />
                        </div>
                      </div>
                      <div className="admin-field">
                        <label htmlFor="prof-bio">Bio</label>
                        <textarea
                          id="prof-bio"
                          rows="3"
                          value={profileForm.bio}
                          onChange={(e) =>
                            setProfileForm({
                              ...profileForm,
                              bio: e.target.value,
                            })
                          }
                        />
                      </div>
                      <button
                        type="submit"
                        className="admin-primary-btn"
                        disabled={saving}
                      >
                        {saving ? "Saving..." : "Save Profile"}
                      </button>
                    </form>
                  )}

                  {activeTab === "messages" && (
                    <div className="admin-messages">
                      <div className="admin-col-header">
                        <h3>Contact Messages ({messages.length})</h3>
                        <button
                          type="button"
                          className="admin-ghost-btn"
                          onClick={() => loadInbox(token)}
                        >
                          Refresh
                        </button>
                      </div>

                      {loadingMessages ? (
                        <p className="admin-empty">Loading messages...</p>
                      ) : messages.length === 0 ? (
                        <p className="admin-empty">
                          No contact messages saved yet.
                        </p>
                      ) : (
                        <div className="admin-items">
                          {messages.map((msg) => (
                            <div
                              className={`admin-message-card ${
                                msg.isRead ? "is-read" : "is-unread"
                              }`}
                              key={msg.id}
                            >
                              <div className="admin-message-top">
                                <div>
                                  <strong>{msg.name}</strong> ·{" "}
                                  <a href={`mailto:${msg.email}`}>{msg.email}</a>
                                </div>
                                <span>
                                  {new Date(msg.createdAt).toLocaleString()}
                                </span>
                              </div>
                              <p className="admin-message-body">
                                {msg.message}
                              </p>
                              <div className="admin-item-actions">
                                <button
                                  type="button"
                                  className="admin-ghost-btn"
                                  onClick={() => handleToggleRead(msg)}
                                >
                                  {msg.isRead ? "Mark Unread" : "Mark Read"}
                                </button>
                                <button
                                  type="button"
                                  className="admin-danger-btn"
                                  onClick={() => handleDeleteMessage(msg.id)}
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
