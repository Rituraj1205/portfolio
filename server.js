import express from "express";
import path from "node:path";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import crypto from "node:crypto";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const BASE_PORT = Number(process.env.PORT) || 5500;
const HOST = "0.0.0.0";
const DIST_DIR = path.join(__dirname, "dist");
const DATA_DIR = path.join(__dirname, "data");
const PROJECTS_FILE = path.join(DATA_DIR, "projects.json");
const PROFILE_FILE = path.join(DATA_DIR, "profile.json");
const RESUME_FILE = path.join(DATA_DIR, "resume.json");
const ADMIN_EMAIL = "rituraj@gmail.com";
const ADMIN_PASSWORD = "120528";
const DEFAULT_PROFILE_IMAGE = "/profile.jpg";
const DEFAULT_RESUME = { resumeUrl: "", resumeLabel: "View Resume" };
const activeSessions = new Map();
const hasDist = existsSync(DIST_DIR);

mkdirSync(DATA_DIR, { recursive: true });

if (!existsSync(PROJECTS_FILE)) {
  console.error("data/projects.json not found.");
  process.exit(1);
}

if (!existsSync(PROFILE_FILE)) {
  writeFileSync(
    PROFILE_FILE,
    `${JSON.stringify({ imageSrc: DEFAULT_PROFILE_IMAGE }, null, 2)}\n`,
    "utf8"
  );
}

if (!existsSync(RESUME_FILE)) {
  writeFileSync(RESUME_FILE, `${JSON.stringify(DEFAULT_RESUME, null, 2)}\n`, "utf8");
}

app.use(express.json());

if (hasDist) {
  app.use(express.static(DIST_DIR));
}

function readProjects() {
  return JSON.parse(readFileSync(PROJECTS_FILE, "utf8"));
}

function writeProjects(projectData) {
  writeFileSync(PROJECTS_FILE, `${JSON.stringify(projectData, null, 2)}\n`, "utf8");
}

function readProfile() {
  return JSON.parse(readFileSync(PROFILE_FILE, "utf8"));
}

function writeProfile(profileData) {
  writeFileSync(PROFILE_FILE, `${JSON.stringify(profileData, null, 2)}\n`, "utf8");
}

function readResume() {
  return JSON.parse(readFileSync(RESUME_FILE, "utf8"));
}

function writeResume(resumeData) {
  writeFileSync(RESUME_FILE, `${JSON.stringify(resumeData, null, 2)}\n`, "utf8");
}

function createSession() {
  const token = crypto.randomUUID();
  activeSessions.set(token, {
    createdAt: Date.now(),
  });
  return token;
}

function getAuthToken(req) {
  const authHeader = req.header("authorization") ?? "";
  if (!authHeader.startsWith("Bearer ")) {
    return null;
  }

  return authHeader.slice("Bearer ".length).trim() || null;
}

function requireAdmin(req, res, next) {
  const token = getAuthToken(req);

  if (!token || !activeSessions.has(token)) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  next();
}

app.get("/api/projects", (req, res) => {
  res.json(readProjects());
});

app.get("/api/profile", (req, res) => {
  res.json(readProfile());
});

app.get("/api/resume", (req, res) => {
  res.json(readResume());
});

app.post("/api/admin/login", (req, res) => {
  const { email, password } = req.body ?? {};

  if (email !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) {
    res.status(401).json({ message: "Invalid email or password." });
    return;
  }

  const token = createSession();
  res.json({ token });
});

app.get("/api/admin/session", requireAdmin, (req, res) => {
  res.json({ authenticated: true });
});

app.post("/api/admin/logout", requireAdmin, (req, res) => {
  const token = getAuthToken(req);
  activeSessions.delete(token);
  res.json({ success: true });
});

app.post("/api/projects", requireAdmin, (req, res) => {

  const { title, description, tech, href, label, status, statusType } = req.body ?? {};

  if (!title || !description || !tech) {
    res.status(400).json({ message: "title, description and tech are required." });
    return;
  }

  const projectData = readProjects();
  const nextProject = {
    title: String(title).trim(),
    description: String(description).trim(),
    tech: String(tech).trim(),
  };

  if (href) nextProject.href = String(href).trim();
  if (label) nextProject.label = String(label).trim();
  if (status) nextProject.status = String(status).trim();
  if (statusType) nextProject.statusType = String(statusType).trim();

  projectData.projects.unshift(nextProject);
  writeProjects(projectData);

  res.status(201).json(nextProject);
});

app.put("/api/profile", requireAdmin, (req, res) => {
  const { imageSrc } = req.body ?? {};

  if (typeof imageSrc !== "string" || !imageSrc.trim()) {
    res.status(400).json({ message: "imageSrc is required." });
    return;
  }

  const nextImage = imageSrc.trim();
  const isDataImage = /^data:image\/[a-zA-Z0-9.+-]+;base64,/.test(nextImage);
  const isPublicImage = nextImage.startsWith("/");
  const isHttpImage = /^https?:\/\//.test(nextImage);

  if (!isDataImage && !isPublicImage && !isHttpImage) {
    res.status(400).json({ message: "Use a valid image URL or uploaded image." });
    return;
  }

  writeProfile({ imageSrc: nextImage });
  res.json({ imageSrc: nextImage });
});

app.put("/api/resume", requireAdmin, (req, res) => {
  const { resumeUrl, resumeLabel } = req.body ?? {};

  if (typeof resumeUrl !== "string" || !resumeUrl.trim()) {
    res.status(400).json({ message: "resumeUrl is required." });
    return;
  }

  const nextResumeUrl = resumeUrl.trim();
  const isPdfData = /^data:application\/pdf;base64,/.test(nextResumeUrl);
  const isPublicFile = nextResumeUrl.startsWith("/");
  const isHttpFile = /^https?:\/\//.test(nextResumeUrl);

  if (!isPdfData && !isPublicFile && !isHttpFile) {
    res.status(400).json({ message: "Use a valid resume URL or PDF upload." });
    return;
  }

  const nextResume = {
    resumeUrl: nextResumeUrl,
    resumeLabel: typeof resumeLabel === "string" && resumeLabel.trim()
      ? resumeLabel.trim()
      : DEFAULT_RESUME.resumeLabel,
  };

  writeResume(nextResume);
  res.json(nextResume);
});

if (hasDist) {
  app.get("/{*path}", (req, res) => {
    res.sendFile(path.join(DIST_DIR, "index.html"));
  });
}

function startServer(port) {
  const server = app.listen(port, HOST, () => {
    console.log(`Portfolio running on http://localhost:${port}`);
  });

  server.on("error", (err) => {
    if (err.code === "EADDRINUSE") {
      const nextPort = port + 1;
      console.log(`Port ${port} is busy, trying ${nextPort}...`);
      startServer(nextPort);
      return;
    }

    console.error(err);
    process.exit(1);
  });
}

startServer(BASE_PORT);
