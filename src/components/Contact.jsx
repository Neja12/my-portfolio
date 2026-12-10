import { useState } from "react";
import emailjs from "@emailjs/browser";
import { submitContactMessage } from "../api/portfolioApi";
import { PROFILE as DEFAULT_PROFILE } from "../data/portfolio";
import "./Contact.css";

export default function Contact({ profile = DEFAULT_PROFILE }) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ type: "", message: "" });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus({ type: "", message: "" });

    const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
    const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
    const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;
    const hasEmailJs = Boolean(serviceId && templateId && publicKey);

    try {
      let savedToDb = false;
      try {
        await submitContactMessage(formData);
        savedToDb = true;
      } catch (dbErr) {
        if (dbErr.status === 400 || !hasEmailJs) {
          throw dbErr;
        }
      }

      if (hasEmailJs) {
        const emailPromise = emailjs.send(
          serviceId,
          templateId,
          {
            from_name: formData.name,
            from_email: formData.email,
            message: formData.message,
          },
          publicKey
        );

        if (savedToDb) {
          emailPromise.catch((err) => {
            console.warn("Optional EmailJS relay failed:", err);
          });
        } else {
          await emailPromise;
        }
      }

      setStatus({ type: "success", message: "Message sent successfully!" });
      setFormData({ name: "", email: "", message: "" });
    } catch (error) {
      setStatus({
        type: "error",
        message:
          error.message ||
          "Message could not be sent. Please try again later.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="contact" id="contact">
      <div className="section-container">
        <div className="section-header">
          <span className="section-eyebrow">Get In Touch</span>
          <h2>Let&apos;s Work Together</h2>
          <p className="section-lead">
            Have an idea, a project, or an opportunity? I&apos;d love to hear
            from you.
          </p>
        </div>

        <div className="contact-content">
          <div className="contact-info">
            <h3>Let&apos;s talk!</h3>
            <p className="contact-info-lead">
              I&apos;m always interested in discussing new projects, creative
              ideas, and opportunities to learn and grow.
            </p>

            <div className="contact-info-list">
              <div className="contact-info-item">
                <span className="contact-icon" aria-hidden="true">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect width="20" height="16" x="2" y="4" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                </span>
                <div>
                  <h4>Email</h4>
                  <a href={`mailto:${profile.email}`}>{profile.email}</a>
                </div>
              </div>

              <div className="contact-info-item">
                <span className="contact-icon" aria-hidden="true">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                </span>
                <div>
                  <h4>Location</h4>
                  <p>{profile.location}</p>
                </div>
              </div>

              <div className="contact-info-item">
                <span className="contact-icon" aria-hidden="true">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                  </svg>
                </span>
                <div>
                  <h4>Social Profiles</h4>
                  <div className="contact-socials">
                    <a href={profile.github} target="_blank" rel="noreferrer">
                      GitHub
                    </a>
                    <a href={profile.linkedin} target="_blank" rel="noreferrer">
                      LinkedIn
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <form className="contact-form" onSubmit={handleSubmit}>
            <h3>Send Me a Message</h3>

            <div className="form-field">
              <label htmlFor="name">Your Name</label>
              <input
                id="name"
                type="text"
                name="name"
                placeholder="Enter your name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                name="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="message">Your Message</label>
              <textarea
                id="message"
                name="message"
                placeholder="Tell me about your project..."
                rows="5"
                value={formData.message}
                onChange={handleChange}
                required
              />
            </div>

            <button type="submit" disabled={loading}>
              {loading ? "Sending..." : "Send Message"}
              {!loading && (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12h14" />
                  <path d="m12 5 7 7-7 7" />
                </svg>
              )}
            </button>

            {status.message && (
              <p
                className={`form-status ${
                  status.type === "error" ? "is-error" : "is-success"
                }`}
                role="status"
              >
                {status.message}
              </p>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
