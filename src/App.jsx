import { useEffect, useState } from "react";
import { defaultProjectData } from "./data/defaultProjects";

const ADMIN_PATH = "/admin-portfolio";
const ADMIN_TOKEN_KEY = "portfolio_admin_token";
const DEFAULT_PROFILE_IMAGE = "/profile.jpg";
const DEFAULT_RESUME = { resumeUrl: "", resumeLabel: "View Resume" };

function Portfolio({ projectData, profileImage, resumeData }) {
  const { flagshipProject, projects } = projectData;
  const [isResumeOpen, setIsResumeOpen] = useState(false);

  useEffect(() => {
    const revealItems = document.querySelectorAll(".reveal");
    const navLinks = document.querySelectorAll(".nav-link");
    const sections = document.querySelectorAll("[data-section][id]");

    const setActiveNav = (activeId) => {
      navLinks.forEach((link) => {
        const isCurrent = link.getAttribute("href") === `#${activeId}`;
        link.classList.toggle("active", isCurrent);
        if (isCurrent) {
          link.setAttribute("aria-current", "page");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    };

    if (!("IntersectionObserver" in window)) {
      revealItems.forEach((item) => item.classList.add("visible"));
      return undefined;
    }

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add("visible");
        });
      },
      { threshold: 0.14 }
    );

    revealItems.forEach((item, index) => {
      item.style.transitionDelay = `${Math.min(index * 65, 320)}ms`;
      revealObserver.observe(item);
    });

    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          setActiveNav(entry.target.id);
        });
      },
      { rootMargin: "-45% 0px -48% 0px", threshold: 0.01 }
    );

    sections.forEach((section) => navObserver.observe(section));

    return () => {
      revealObserver.disconnect();
      navObserver.disconnect();
    };
  }, []);

  useEffect(() => {
    const brand = document.querySelector(".brand");

    if (!brand) {
      return undefined;
    }

    let tapCount = 0;
    let tapTimer = null;
    let holdTimer = null;

    const openAdmin = () => {
      window.location.assign(ADMIN_PATH);
    };

    const resetTapSequence = () => {
      tapCount = 0;
      if (tapTimer) {
        window.clearTimeout(tapTimer);
        tapTimer = null;
      }
    };

    const handleTap = (event) => {
      event.preventDefault();
      tapCount += 1;

      if (tapTimer) {
        window.clearTimeout(tapTimer);
      }

      if (tapCount >= 5) {
        resetTapSequence();
        openAdmin();
        return;
      }

      tapTimer = window.setTimeout(() => {
        resetTapSequence();
      }, 1600);
    };

    const startHold = () => {
      holdTimer = window.setTimeout(() => {
        resetTapSequence();
        openAdmin();
      }, 1400);
    };

    const clearHold = () => {
      if (holdTimer) {
        window.clearTimeout(holdTimer);
        holdTimer = null;
      }
    };

    brand.addEventListener("click", handleTap);
    brand.addEventListener("pointerdown", startHold);
    brand.addEventListener("pointerup", clearHold);
    brand.addEventListener("pointerleave", clearHold);
    brand.addEventListener("pointercancel", clearHold);

    return () => {
      resetTapSequence();
      clearHold();
      brand.removeEventListener("click", handleTap);
      brand.removeEventListener("pointerdown", startHold);
      brand.removeEventListener("pointerup", clearHold);
      brand.removeEventListener("pointerleave", clearHold);
      brand.removeEventListener("pointercancel", clearHold);
    };
  }, []);

  return (
    <>
      <div className="bg-orb orb-a" />
      <div className="bg-orb orb-b" />

      <header className="site-header">
        <a
          className="brand"
          href="#home"
          aria-label="Rituraj Bhargava home"
          title="Rituraj Bhargava"
        >
          <span className="brand-badge" aria-hidden="true">RB</span>
        </a>
        <nav aria-label="Primary navigation">
          <a className="nav-link" href="#about">About</a>
          {resumeData.resumeUrl ? <a className="nav-link" href="#resume">Resume</a> : null}
          <a className="nav-link" href="#projects">Projects</a>
          <a className="nav-link" href="#skills">Skills</a>
          <a className="nav-link" href="#contact">Contact</a>
        </nav>
      </header>

      <main id="home">
        <section className="hero reveal" id="about" data-section>
          <div className="hero-left">
            <div className="profile-intro">
              <div className="profile-photo-slot" aria-label="Profile photo">
                <img
                  src={profileImage || DEFAULT_PROFILE_IMAGE}
                  alt="Rituraj Bhargava"
                  width="132"
                  height="132"
                  loading="eager"
                  decoding="async"
                />
              </div>
              <div className="profile-identity">
                <p className="profile-name">Rituraj Bhargava</p>
                <p className="profile-subtitle">Full Stack Developer</p>
              </div>
            </div>

            <div className="hero-copy">
              <p className="eyebrow">Full Stack Developer | Node.js | React</p>
              <h1>
                I build <span className="hero-emphasis">fast, reliable</span> software for
                <span className="hero-emphasis"> real business operations</span>.
              </h1>
              <p className="lead">
                I work on end-to-end products including accounting automation tools, e-commerce platforms,
                API integrations, dashboards, and internal business software. From planning to deployment,
                I focus on secure architecture, clean code, and production-ready delivery.
              </p>

              <div className="hero-actions">
                <a className="btn btn-primary" href="#projects">Explore My Work</a>
                {resumeData.resumeUrl ? (
                  <button
                    className="btn btn-secondary"
                    type="button"
                    onClick={() => setIsResumeOpen((current) => !current)}
                  >
                    {resumeData.resumeLabel || "View Resume"}
                  </button>
                ) : null}
                <a className="btn btn-secondary" href="mailto:riturajbhargava008@gmail.com">Contact Me</a>
              </div>

              <ul className="availability">
                <li>Open for Full-time Roles</li>
                <li>Available for Freelance Projects</li>
              </ul>

              <div className="hero-services">
                <article>
                  <h4>Web Apps</h4>
                  <p>Responsive product websites, admin panels, and business dashboards.</p>
                </article>
                <article>
                  <h4>Automation</h4>
                  <p>Accounting and Excel workflow automation to reduce manual effort.</p>
                </article>
                <article>
                  <h4>Integrations</h4>
                  <p>OAuth, payment gateways, and API-based integrations for production use.</p>
                </article>
              </div>
            </div>
          </div>

          <aside className="hero-code">
            <div className="window-top">
              <span /><span /><span />
              <p>developer-profile.ts</p>
            </div>

            <div className="hero-panel-content">
              <div className="panel-card info-block">
                <p className="quick-title">Quick Information</p>
                <p className="quick-copy">Full Stack Developer focused on secure APIs, accounting automation, and production-grade deployments.</p>
              </div>

              <div className="panel-card hero-stack-block" id="skills" data-section>
                <p className="quick-title">Tech Stack</p>
                <div className="mini-tech">
                  <span>Node.js</span>
                  <span>React</span>
                  <span>Express</span>
                  <span>MongoDB</span>
                  <span>MySQL</span>
                  <span>AWS EC2</span>
                  <span>OAuth2</span>
                  <span>ExcelJS</span>
                </div>
              </div>

              <div className="panel-card hero-stats-block">
                <p className="quick-title">Highlights</p>
                <div className="hero-stats-grid">
                  <article><h3>7+</h3><p>Projects</p></article>
                  <article><h3>3</h3><p>Live Apps</p></article>
                  <article><h3>3</h3><p>Platforms</p></article>
                  <article><h3>Node + React</h3><p>Core Stack</p></article>
                </div>
              </div>

              <div className="panel-card hero-contact-block" id="contact" data-section>
                <p className="quick-title">Contact</p>
                <div className="mini-contact">
                  <a href="mailto:riturajbhargava008@gmail.com">Email</a>
                  <a href="https://www.linkedin.com/in/rituraj-bhargava-986b73249/" target="_blank" rel="noreferrer noopener">LinkedIn</a>
                  <a href="https://github.com/Rituraj1205" target="_blank" rel="noreferrer noopener">GitHub</a>
                  {resumeData.resumeUrl ? (
                    <button
                      type="button"
                      className="mini-contact-button"
                      onClick={() => setIsResumeOpen((current) => !current)}
                    >
                      {resumeData.resumeLabel || "Resume"}
                    </button>
                  ) : null}
                </div>
              </div>

              <div className="panel-card hero-github-block">
                <p className="quick-title">GitHub Snapshot</p>
                <div className="github-cards">
                  <article>
                    <h4>Profile</h4>
                    <p>Explore repositories, commits, and ongoing work.</p>
                    <a href="https://github.com/Rituraj1205" target="_blank" rel="noreferrer noopener">Open GitHub</a>
                  </article>
                  <article>
                    <h4>Top Focus</h4>
                    <p>Node.js, React, automation tooling, API integrations.</p>
                    <a href="https://github.com/Rituraj1205?tab=repositories" target="_blank" rel="noreferrer noopener">View Repositories</a>
                  </article>
                </div>
              </div>
            </div>
          </aside>
        </section>

        {resumeData.resumeUrl && isResumeOpen ? (
          <section id="resume" className="reveal section-block" data-section>
            <div className="panel resume-section">
              <div className="resume-section-head">
                <div>
                  <p className="flagship-tag">Resume</p>
                  <h2>Resume Preview</h2>
                  <p>Ye section portfolio UI ka part hai. Yahin se preview aur download dono mil jayega.</p>
                </div>
                <a
                  className="btn btn-primary"
                  href={resumeData.resumeUrl}
                  download="Rituraj-Bhargava-Resume.pdf"
                >
                  Download PDF
                </a>
                <button
                  className="btn btn-secondary"
                  type="button"
                  onClick={() => setIsResumeOpen(false)}
                >
                  Close Preview
                </button>
              </div>

              <div className="resume-inline-frame-wrap">
                <iframe
                  className="resume-inline-frame"
                  src={resumeData.resumeUrl}
                  title="Resume PDF Preview"
                />
              </div>
            </div>
          </section>
        ) : null}

        <section id="projects" className="reveal section-block" data-section>
          <div className="section-head">
            <h2>Projects That Show My Work</h2>
            <p>Real deployments, real integrations, and business-focused outcomes.</p>
          </div>

          <article className="flagship">
            <div>
              <p className="flagship-tag">Flagship Product</p>
              <h3>{flagshipProject.title}</h3>
              <p>{flagshipProject.description}</p>
              <p className="tech"><strong>Tech:</strong> {flagshipProject.tech}</p>
            </div>
            <a className="btn btn-primary" href={flagshipProject.href} target="_blank" rel="noreferrer noopener">
              {flagshipProject.label}
            </a>
          </article>

          <div className="project-grid">
            {projects.map((project) => (
              <article key={project.title} className="project-card">
                <div className="project-body">
                  <h3>{project.title}</h3>
                  <p>{project.description}</p>
                  <p className="tech"><strong>Tech:</strong> {project.tech}</p>
                </div>
                <div className="project-meta">
                  {project.href ? (
                    <a
                      className="project-link"
                      href={project.href}
                      target="_blank"
                      rel="noreferrer noopener"
                      aria-label={`${project.title} live application`}
                    >
                      {project.label || "Open Project"}
                    </a>
                  ) : null}
                  {project.status ? (
                    <span className={`status ${project.statusType === "progress" ? "status-progress" : "status-confidential"}`}>
                      {project.status}
                    </span>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer>
        <p>&copy; {new Date().getFullYear()} Rituraj Bhargava. All rights reserved.</p>
      </footer>
    </>
  );
}

function LoginPanel({ email, password, isLoading, message, isError, onEmailChange, onPasswordChange, onSubmit }) {
  return (
    <section className="admin-card">
      <p className="eyebrow">Private Admin</p>
      <h1>Admin Login</h1>
      <p className="admin-copy">
        Login ke baad hi project add aur profile image update options dikhengi.
      </p>

      <form className="admin-form" onSubmit={onSubmit}>
        <label>
          <span>Admin Email</span>
          <input
            type="email"
            value={email}
            onChange={onEmailChange}
            placeholder="Enter admin email"
            required
          />
        </label>

        <label>
          <span>Admin Password</span>
          <input
            type="password"
            value={password}
            onChange={onPasswordChange}
            placeholder="Enter admin password"
            required
          />
        </label>

        <button className="btn btn-primary" type="submit" disabled={isLoading}>
          {isLoading ? "Logging in..." : "Login"}
        </button>

        {message ? (
          <p className={isError ? "admin-message admin-error" : "admin-message admin-success"}>
            {message}
          </p>
        ) : null}
      </form>

      <a className="btn btn-secondary admin-back" href="/">Back To Portfolio</a>
    </section>
  );
}

function AdminDashboard({
  profileImage,
  form,
  imageUrl,
  resumeForm,
  isSavingProject,
  isSavingImage,
  isSavingResume,
  message,
  isError,
  onFormChange,
  onProjectSubmit,
  onImageUrlChange,
  onImageFileChange,
  onImageSubmit,
  onResumeLabelChange,
  onResumeUrlChange,
  onResumeFileChange,
  onResumeSubmit,
  onLogout,
}) {
  return (
    <section className="admin-card admin-dashboard">
      <div className="admin-toolbar">
        <div>
          <p className="eyebrow">Private Admin</p>
          <h1>Manage Portfolio</h1>
          <p className="admin-copy">
            Yahan se project add karo aur profile image update karo.
          </p>
        </div>
        <button className="btn btn-secondary" type="button" onClick={onLogout}>
          Logout
        </button>
      </div>

      {message ? (
        <p className={isError ? "admin-message admin-error" : "admin-message admin-success"}>
          {message}
        </p>
      ) : null}

      <div className="admin-grid">
        <div className="admin-panel">
          <div className="section-head compact">
            <h2>Add Project</h2>
            <p>Naya project public portfolio list me top par add hoga.</p>
          </div>

          <form className="admin-form" onSubmit={onProjectSubmit}>
            <label>
              <span>Project Title</span>
              <input
                type="text"
                name="title"
                value={form.title}
                onChange={onFormChange}
                placeholder="Project name"
                required
              />
            </label>

            <label>
              <span>Description</span>
              <textarea
                name="description"
                value={form.description}
                onChange={onFormChange}
                rows="4"
                placeholder="What did you build?"
                required
              />
            </label>

            <label>
              <span>Tech Stack</span>
              <input
                type="text"
                name="tech"
                value={form.tech}
                onChange={onFormChange}
                placeholder="React, Node.js, MongoDB"
                required
              />
            </label>

            <label>
              <span>Live Link / GitHub Link</span>
              <input
                type="url"
                name="href"
                value={form.href}
                onChange={onFormChange}
                placeholder="https://example.com"
              />
            </label>

            <label>
              <span>Button Label</span>
              <input
                type="text"
                name="label"
                value={form.label}
                onChange={onFormChange}
                placeholder="Live App"
              />
            </label>

            <label>
              <span>Status</span>
              <input
                type="text"
                name="status"
                value={form.status}
                onChange={onFormChange}
                placeholder="Status: In Development"
              />
            </label>

            <label>
              <span>Status Type</span>
              <select name="statusType" value={form.statusType} onChange={onFormChange}>
                <option value="confidential">Confidential</option>
                <option value="progress">In Progress</option>
              </select>
            </label>

            <button className="btn btn-primary" type="submit" disabled={isSavingProject}>
              {isSavingProject ? "Saving..." : "Add Project"}
            </button>
          </form>
        </div>

        <div className="admin-panel">
          <div className="section-head compact">
            <h2>Change Profile Image</h2>
            <p>Image upload karo ya direct image URL paste karo.</p>
          </div>

          <div className="admin-image-preview">
            <img src={profileImage || DEFAULT_PROFILE_IMAGE} alt="Current profile" />
          </div>

          <form className="admin-form" onSubmit={onImageSubmit}>
            <label>
              <span>Image URL</span>
              <input
                type="url"
                value={imageUrl}
                onChange={onImageUrlChange}
                placeholder="https://example.com/profile.jpg"
              />
            </label>

            <label>
              <span>Or Upload Image</span>
              <input
                type="file"
                accept="image/*"
                onChange={onImageFileChange}
              />
            </label>

            <button className="btn btn-primary" type="submit" disabled={isSavingImage}>
              {isSavingImage ? "Updating..." : "Update Image"}
            </button>
          </form>
        </div>

        <div className="admin-panel">
          <div className="section-head compact">
            <h2>Manage Resume</h2>
            <p>Resume PDF upload karo ya direct link paste karo. Public hero section me button dikh jayega.</p>
          </div>

          <form className="admin-form" onSubmit={onResumeSubmit}>
            <label>
              <span>Button Label</span>
              <input
                type="text"
                value={resumeForm.resumeLabel}
                onChange={onResumeLabelChange}
                placeholder="View Resume"
              />
            </label>

            <label>
              <span>Resume URL</span>
              <input
                type="url"
                value={resumeForm.resumeUrl}
                onChange={onResumeUrlChange}
                placeholder="https://example.com/resume.pdf"
              />
            </label>

            <label>
              <span>Or Upload PDF</span>
              <input
                type="file"
                accept="application/pdf"
                onChange={onResumeFileChange}
              />
            </label>

            <button className="btn btn-primary" type="submit" disabled={isSavingResume}>
              {isSavingResume ? "Updating..." : "Update Resume"}
            </button>
          </form>
        </div>
      </div>

      <a className="btn btn-secondary admin-back" href="/">Back To Portfolio</a>
    </section>
  );
}

function AdminPage({ onProjectAdded, profileImage, onProfileImageChange, resumeData, onResumeChange }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState(() => window.sessionStorage.getItem(ADMIN_TOKEN_KEY) || "");
  const [form, setForm] = useState({
    title: "",
    description: "",
    tech: "",
    href: "",
    label: "Live App",
    status: "",
    statusType: "confidential",
  });
  const [imageUrl, setImageUrl] = useState("");
  const [resumeForm, setResumeForm] = useState(() => ({
    resumeUrl: resumeData.resumeUrl || "",
    resumeLabel: resumeData.resumeLabel || DEFAULT_RESUME.resumeLabel,
  }));
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSavingProject, setIsSavingProject] = useState(false);
  const [isSavingImage, setIsSavingImage] = useState(false);
  const [isSavingResume, setIsSavingResume] = useState(false);
  const [isCheckingSession, setIsCheckingSession] = useState(Boolean(token));

  useEffect(() => {
    setResumeForm({
      resumeUrl: resumeData.resumeUrl || "",
      resumeLabel: resumeData.resumeLabel || DEFAULT_RESUME.resumeLabel,
    });
  }, [resumeData]);

  useEffect(() => {
    if (!token) {
      setIsCheckingSession(false);
      return;
    }

    let isMounted = true;

    fetch("/api/admin/session", {
      headers: {
        authorization: `Bearer ${token}`,
      },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Session expired.");
        }
        return response.json();
      })
      .then(() => {
        if (!isMounted) return;
        setIsCheckingSession(false);
      })
      .catch(() => {
        if (!isMounted) return;
        window.sessionStorage.removeItem(ADMIN_TOKEN_KEY);
        setToken("");
        setIsCheckingSession(false);
      });

    return () => {
      isMounted = false;
    };
  }, [token]);

  const resetMessage = () => {
    setMessage("");
    setIsError(false);
  };

  const authorizedFetch = async (url, options = {}) => {
    const response = await fetch(url, {
      ...options,
      headers: {
        ...(options.headers || {}),
        authorization: `Bearer ${token}`,
      },
    });

    if (response.status === 401) {
      window.sessionStorage.removeItem(ADMIN_TOKEN_KEY);
      setToken("");
      throw new Error("Session expired. Dobara login karo.");
    }

    return response;
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    setIsLoading(true);
    resetMessage();

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(payload.message || "Login failed.");
      }

      window.sessionStorage.setItem(ADMIN_TOKEN_KEY, payload.token);
      setToken(payload.token);
      setPassword("");
      setMessage("Login successful.");
      setIsError(false);
    } catch (error) {
      setMessage(error.message);
      setIsError(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleProjectSubmit = async (event) => {
    event.preventDefault();
    setIsSavingProject(true);
    resetMessage();

    try {
      const response = await authorizedFetch("/api/projects", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          href: form.href.trim() || undefined,
          label: form.href.trim() ? form.label.trim() || "Live App" : undefined,
          status: form.status.trim() || undefined,
          statusType: form.status.trim() ? form.statusType : undefined,
        }),
      });

      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(payload.message || "Project save failed.");
      }

      onProjectAdded(payload);
      setMessage("Project add ho gaya.");
      setForm({
        title: "",
        description: "",
        tech: "",
        href: "",
        label: "Live App",
        status: "",
        statusType: "confidential",
      });
    } catch (error) {
      setMessage(error.message);
      setIsError(true);
    } finally {
      setIsSavingProject(false);
    }
  };

  const handleImageFileChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleImageSubmit = async (event) => {
    event.preventDefault();
    setIsSavingImage(true);
    resetMessage();

    try {
      if (!imageUrl.trim()) {
        throw new Error("Image URL ya upload required hai.");
      }

      const response = await authorizedFetch("/api/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          imageSrc: imageUrl.trim(),
        }),
      });

      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(payload.message || "Image update failed.");
      }

      onProfileImageChange(payload.imageSrc);
      setMessage("Profile image update ho gayi.");
    } catch (error) {
      setMessage(error.message);
      setIsError(true);
    } finally {
      setIsSavingImage(false);
    }
  };

  const handleResumeFileChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setResumeForm((current) => ({
          ...current,
          resumeUrl: reader.result,
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleResumeSubmit = async (event) => {
    event.preventDefault();
    setIsSavingResume(true);
    resetMessage();

    try {
      if (!resumeForm.resumeUrl.trim()) {
        throw new Error("Resume URL ya PDF upload required hai.");
      }

      const response = await authorizedFetch("/api/resume", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          resumeUrl: resumeForm.resumeUrl.trim(),
          resumeLabel: resumeForm.resumeLabel.trim() || DEFAULT_RESUME.resumeLabel,
        }),
      });

      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(payload.message || "Resume update failed.");
      }

      onResumeChange(payload);
      setMessage("Resume update ho gaya.");
    } catch (error) {
      setMessage(error.message);
      setIsError(true);
    } finally {
      setIsSavingResume(false);
    }
  };

  const handleLogout = async () => {
    resetMessage();

    try {
      if (token) {
        await authorizedFetch("/api/admin/logout", {
          method: "POST",
        });
      }
    } catch {
      // Ignore logout request errors and clear local session anyway.
    } finally {
      window.sessionStorage.removeItem(ADMIN_TOKEN_KEY);
      setToken("");
      setEmail("");
      setPassword("");
      setMessage("Logged out.");
      setIsError(false);
    }
  };

  return (
    <>
      <div className="bg-orb orb-a" />
      <div className="bg-orb orb-b" />
      <main className="admin-shell">
        {isCheckingSession ? (
          <section className="admin-card">
            <p className="eyebrow">Private Admin</p>
            <h1>Checking Session</h1>
            <p className="admin-copy">Please wait...</p>
          </section>
        ) : token ? (
          <AdminDashboard
            profileImage={profileImage}
            form={form}
            imageUrl={imageUrl}
            resumeForm={resumeForm}
            isSavingProject={isSavingProject}
            isSavingImage={isSavingImage}
            isSavingResume={isSavingResume}
            message={message}
            isError={isError}
            onFormChange={handleFormChange}
            onProjectSubmit={handleProjectSubmit}
            onImageUrlChange={(event) => setImageUrl(event.target.value)}
            onImageFileChange={handleImageFileChange}
            onImageSubmit={handleImageSubmit}
            onResumeLabelChange={(event) =>
              setResumeForm((current) => ({ ...current, resumeLabel: event.target.value }))
            }
            onResumeUrlChange={(event) =>
              setResumeForm((current) => ({ ...current, resumeUrl: event.target.value }))
            }
            onResumeFileChange={handleResumeFileChange}
            onResumeSubmit={handleResumeSubmit}
            onLogout={handleLogout}
          />
        ) : (
          <LoginPanel
            email={email}
            password={password}
            isLoading={isLoading}
            message={message}
            isError={isError}
            onEmailChange={(event) => setEmail(event.target.value)}
            onPasswordChange={(event) => setPassword(event.target.value)}
            onSubmit={handleLogin}
          />
        )}
      </main>
    </>
  );
}

export default function App() {
  const [projectData, setProjectData] = useState(defaultProjectData);
  const [profileImage, setProfileImage] = useState(DEFAULT_PROFILE_IMAGE);
  const [resumeData, setResumeData] = useState(DEFAULT_RESUME);
  const isAdminPage = window.location.pathname === ADMIN_PATH;

  useEffect(() => {
    let isMounted = true;

    fetch("/api/projects")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Could not load projects.");
        }

        return response.json();
      })
      .then((payload) => {
        if (isMounted && payload?.projects?.length) {
          setProjectData(payload);
        }
      })
      .catch(() => {
        // Keep fallback data when API is unavailable.
      });

    fetch("/api/profile")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Could not load profile.");
        }

        return response.json();
      })
      .then((payload) => {
        if (isMounted && payload?.imageSrc) {
          setProfileImage(payload.imageSrc);
        }
      })
      .catch(() => {
        // Keep default image when API is unavailable.
      });

    fetch("/api/resume")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Could not load resume.");
        }

        return response.json();
      })
      .then((payload) => {
        if (isMounted && payload) {
          setResumeData({
            resumeUrl: payload.resumeUrl || "",
            resumeLabel: payload.resumeLabel || DEFAULT_RESUME.resumeLabel,
          });
        }
      })
      .catch(() => {
        // Keep default resume when API is unavailable.
      });

    return () => {
      isMounted = false;
    };
  }, []);

  if (isAdminPage) {
    return (
      <AdminPage
        profileImage={profileImage}
        onProfileImageChange={setProfileImage}
        resumeData={resumeData}
        onResumeChange={setResumeData}
        onProjectAdded={(project) => {
          setProjectData((current) => ({
            ...current,
            projects: [project, ...current.projects],
          }));
        }}
      />
    );
  }

  return <Portfolio projectData={projectData} profileImage={profileImage} resumeData={resumeData} />;
}
