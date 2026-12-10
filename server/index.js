import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import {
  getPool,
  getPortfolioSnapshot,
  initDatabase,
  mapProfileRow,
  mapProjectRow,
  mapSkillRow,
} from "./db.js";
import {
  isUsingDefaultPassword,
  requireAdmin,
  signToken,
  verifyPassword,
} from "./auth.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, "..", "dist");
const PORT = Number(process.env.PORT) || 5000;

const app = express();
app.set("trust proxy", 1);
app.use(express.json({ limit: "1mb" }));

const allowedOrigins = (process.env.CORS_ORIGIN || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");

  const origin = req.headers.origin;
  if (origin && (allowedOrigins.includes("*") || allowedOrigins.includes(origin))) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader(
      "Access-Control-Allow-Headers",
      "Content-Type, Authorization"
    );
    res.setHeader(
      "Access-Control-Allow-Methods",
      "GET, POST, PUT, PATCH, DELETE, OPTIONS"
    );
    if (req.method === "OPTIONS") {
      return res.sendStatus(204);
    }
  }
  return next();
});

let dbReady = false;
let dbError = null;
let dbInitPromise = null;

async function ensureDatabase() {
  if (dbReady) return true;
  if (!dbInitPromise) {
    dbInitPromise = initDatabase()
      .then(() => {
        dbReady = true;
        dbError = null;
        return true;
      })
      .catch((err) => {
        dbReady = false;
        dbError = err;
        return false;
      })
      .finally(() => {
        dbInitPromise = null;
      });
  }
  return dbInitPromise;
}

async function requireDatabase(_req, res, next) {
  if (!dbReady) {
    await ensureDatabase();
  }
  if (!dbReady) {
    return res.status(503).json({
      error: `MySQL is not connected (${dbError?.message || "initializing"}). Check MYSQL_PASSWORD in .env and restart the server.`,
    });
  }
  return next();
}

function parsePositiveInt(value) {
  const num = Number(value);
  return Number.isInteger(num) && num > 0 ? num : null;
}

function normalizeStringArray(value) {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof value === "string") {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

function slugifyId(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim());
}

/* ---------------- Public Routes ---------------- */

app.get("/api/health", async (_req, res) => {
  if (!dbReady) {
    await ensureDatabase();
  }
  if (!dbReady) {
    return res.status(503).json({
      ok: false,
      database: "mysql",
      error: dbError?.message || "MySQL is not connected.",
    });
  }
  try {
    await getPool().query("SELECT 1");
    return res.json({ ok: true, database: "mysql" });
  } catch (err) {
    dbReady = false;
    dbError = err;
    return res.status(503).json({
      ok: false,
      database: "mysql",
      error: err.message,
    });
  }
});

app.get("/api/portfolio", requireDatabase, async (_req, res) => {
  const snapshot = await getPortfolioSnapshot();
  res.json(snapshot);
});

app.get("/api/projects", requireDatabase, async (req, res) => {
  const pool = getPool();
  const category = String(req.query.category || "").trim();
  const [rows] =
    category && category !== "All"
      ? await pool.execute(
          "SELECT * FROM projects WHERE category = ? ORDER BY sort_order ASC, id ASC",
          [category]
        )
      : await pool.query(
          "SELECT * FROM projects ORDER BY sort_order ASC, id ASC"
        );

  res.json({ projects: rows.map(mapProjectRow) });
});

app.get("/api/skills", requireDatabase, async (_req, res) => {
  const [rows] = await getPool().query(
    "SELECT * FROM skill_categories ORDER BY sort_order ASC, id ASC"
  );
  res.json({ skillCategories: rows.map(mapSkillRow) });
});

app.post("/api/contact", requireDatabase, async (req, res) => {
  const name = String(req.body?.name || "").trim();
  const email = String(req.body?.email || "").trim();
  const message = String(req.body?.message || "").trim();

  if (name.length < 2 || name.length > 120) {
    return res
      .status(400)
      .json({ error: "Please enter a valid name (2–120 characters)." });
  }

  if (!isValidEmail(email)) {
    return res
      .status(400)
      .json({ error: "Please enter a valid email address." });
  }

  if (message.length < 5 || message.length > 4000) {
    return res
      .status(400)
      .json({ error: "Message must be between 5 and 4000 characters." });
  }

  const createdAt = new Date().toISOString();
  const [result] = await getPool().execute(
    "INSERT INTO contact_messages (name, email, message, is_read, created_at) VALUES (?, ?, ?, 0, ?)",
    [name, email, message, createdAt]
  );

  return res.status(201).json({
    id: Number(result.insertId),
    message: "Message saved successfully!",
    createdAt,
  });
});

/* ---------------- Admin Auth Routes ---------------- */

app.post("/api/admin/login", (req, res) => {
  const password = String(req.body?.password || "");
  if (!verifyPassword(password)) {
    return res.status(401).json({
      error: "Invalid admin password. Check ADMIN_PASSWORD in your .env file.",
    });
  }

  return res.json({ token: signToken() });
});

app.get("/api/admin/verify", requireAdmin, (_req, res) => {
  res.json({ ok: true });
});

/* ---------------- Admin Profile Routes ---------------- */

app.put("/api/admin/profile", requireAdmin, requireDatabase, async (req, res) => {
  const pool = getPool();
  const [rows] = await pool.query("SELECT * FROM profile WHERE id = 1");
  if (rows.length === 0) {
    return res.status(404).json({ error: "Profile record not found." });
  }
  const current = mapProfileRow(rows[0]);

  const body = req.body || {};
  const firstName = String(body.firstName ?? current.firstName).trim();
  const lastName = String(body.lastName ?? current.lastName).trim();
  const fullName =
    String(body.name ?? `${firstName} ${lastName}`).trim() || current.name;
  const initials =
    String(
      body.initials ??
        `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase()
    ).trim() || current.initials;

  const updatedAt = new Date().toISOString();
  const aboutHighlights = Array.isArray(body.aboutHighlights)
    ? body.aboutHighlights
    : current.aboutHighlights;

  await pool.execute(
    `
    UPDATE profile SET
      name = ?, first_name = ?, last_name = ?, initials = ?,
      role = ?, tagline = ?, university = ?, degree = ?,
      location = ?, focus = ?, email = ?, github = ?,
      github_username = ?, linkedin = ?, profile_image = ?,
      bio = ?, about_highlights = ?, updated_at = ?
    WHERE id = 1
  `,
    [
      fullName,
      firstName,
      lastName,
      initials,
      String(body.role ?? current.role).trim(),
      String(body.tagline ?? current.tagline).trim(),
      String(body.university ?? current.university).trim(),
      String(body.degree ?? current.degree).trim(),
      String(body.location ?? current.location).trim(),
      String(body.focus ?? current.focus).trim(),
      String(body.email ?? current.email).trim(),
      String(body.github ?? current.github).trim(),
      String(body.githubUsername ?? current.githubUsername).trim(),
      String(body.linkedin ?? current.linkedin).trim(),
      String(body.profileImage ?? current.profileImage).trim(),
      String(body.bio ?? current.bio).trim(),
      JSON.stringify(aboutHighlights),
      updatedAt,
    ]
  );

  const [updatedRows] = await pool.query("SELECT * FROM profile WHERE id = 1");
  res.json({ profile: mapProfileRow(updatedRows[0]) });
});

/* ---------------- Admin Project Routes ---------------- */

app.post("/api/admin/projects", requireAdmin, requireDatabase, async (req, res) => {
  const pool = getPool();
  const body = req.body || {};
  const name = String(body.name || "").trim();
  const category = String(body.category || "").trim() || "Frontend";
  const description = String(body.description || "").trim();

  if (!name || !description) {
    return res
      .status(400)
      .json({ error: "Project name and short description are required." });
  }

  const now = new Date().toISOString();
  const [maxRows] = await pool.query(
    "SELECT COALESCE(MAX(sort_order), 0) AS max_order FROM projects"
  );
  const nextOrder = Number(maxRows[0].max_order) + 1;

  const [result] = await pool.execute(
    `
    INSERT INTO projects (
      name, category, year, status, description, overview,
      highlights, challenges, technologies, github, demo,
      sort_order, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `,
    [
      name,
      category,
      String(body.year || new Date().getFullYear()).trim(),
      String(body.status || "Completed").trim(),
      description,
      String(body.overview || description).trim(),
      JSON.stringify(normalizeStringArray(body.highlights)),
      String(body.challenges || "").trim(),
      JSON.stringify(normalizeStringArray(body.technologies)),
      String(body.github || "#").trim() || "#",
      String(body.demo || "#").trim() || "#",
      nextOrder,
      now,
      now,
    ]
  );

  const [createdRows] = await pool.execute(
    "SELECT * FROM projects WHERE id = ?",
    [result.insertId]
  );

  return res.status(201).json({ project: mapProjectRow(createdRows[0]) });
});

app.put("/api/admin/projects/:id", requireAdmin, requireDatabase, async (req, res) => {
  const pool = getPool();
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    return res.status(400).json({ error: "Invalid project ID." });
  }
  const [existingRows] = await pool.execute(
    "SELECT * FROM projects WHERE id = ?",
    [id]
  );

  if (existingRows.length === 0) {
    return res.status(404).json({ error: "Project not found." });
  }

  const current = mapProjectRow(existingRows[0]);
  const body = req.body || {};
  const name = String(body.name ?? current.name).trim();
  const description = String(body.description ?? current.description).trim();

  if (!name || !description) {
    return res
      .status(400)
      .json({ error: "Project name and short description are required." });
  }

  const updatedAt = new Date().toISOString();
  await pool.execute(
    `
    UPDATE projects SET
      name = ?, category = ?, year = ?, status = ?, description = ?,
      overview = ?, highlights = ?, challenges = ?, technologies = ?,
      github = ?, demo = ?, updated_at = ?
    WHERE id = ?
  `,
    [
      name,
      String(body.category ?? current.category).trim() || "Frontend",
      String(body.year ?? current.year).trim(),
      String(body.status ?? current.status).trim(),
      description,
      String(body.overview ?? current.overview).trim(),
      JSON.stringify(
        body.highlights !== undefined
          ? normalizeStringArray(body.highlights)
          : current.highlights
      ),
      String(body.challenges ?? current.challenges).trim(),
      JSON.stringify(
        body.technologies !== undefined
          ? normalizeStringArray(body.technologies)
          : current.technologies
      ),
      String(body.github ?? current.github).trim() || "#",
      String(body.demo ?? current.demo).trim() || "#",
      updatedAt,
      id,
    ]
  );

  const [updatedRows] = await pool.execute(
    "SELECT * FROM projects WHERE id = ?",
    [id]
  );
  return res.json({ project: mapProjectRow(updatedRows[0]) });
});

app.delete("/api/admin/projects/:id", requireAdmin, requireDatabase, async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    return res.status(400).json({ error: "Invalid project ID." });
  }
  const [result] = await getPool().execute(
    "DELETE FROM projects WHERE id = ?",
    [id]
  );
  if (result.affectedRows === 0) {
    return res.status(404).json({ error: "Project not found." });
  }
  return res.json({ ok: true });
});

/* ---------------- Admin Skill Category Routes ---------------- */

app.post("/api/admin/skills", requireAdmin, requireDatabase, async (req, res) => {
  const pool = getPool();
  const body = req.body || {};
  const title = String(body.title || "").trim();
  const description = String(body.description || "").trim();
  const skills = normalizeStringArray(body.skills);

  if (!title) {
    return res.status(400).json({ error: "Skill category title is required." });
  }

  const baseId = slugifyId(body.id || title) || `category-${Date.now()}`;
  let id = baseId;
  let suffix = 1;
  while (true) {
    const [existing] = await pool.execute(
      "SELECT 1 FROM skill_categories WHERE id = ?",
      [id]
    );
    if (existing.length === 0) break;
    id = `${baseId}-${suffix}`;
    suffix += 1;
  }

  const [maxRows] = await pool.query(
    "SELECT COALESCE(MAX(sort_order), 0) AS max_order FROM skill_categories"
  );
  const nextOrder = Number(maxRows[0].max_order) + 1;
  const now = new Date().toISOString();

  await pool.execute(
    `
    INSERT INTO skill_categories (id, title, description, skills, sort_order, updated_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `,
    [id, title, description, JSON.stringify(skills), nextOrder, now]
  );

  const [createdRows] = await pool.execute(
    "SELECT * FROM skill_categories WHERE id = ?",
    [id]
  );
  return res.status(201).json({ skillCategory: mapSkillRow(createdRows[0]) });
});

app.put("/api/admin/skills/:id", requireAdmin, requireDatabase, async (req, res) => {
  const pool = getPool();
  const id = String(req.params.id || "").trim();
  const [existingRows] = await pool.execute(
    "SELECT * FROM skill_categories WHERE id = ?",
    [id]
  );

  if (existingRows.length === 0) {
    return res.status(404).json({ error: "Skill category not found." });
  }

  const current = mapSkillRow(existingRows[0]);
  const body = req.body || {};
  const title = String(body.title ?? current.title).trim();

  if (!title) {
    return res.status(400).json({ error: "Skill category title is required." });
  }

  const updatedAt = new Date().toISOString();
  await pool.execute(
    `
    UPDATE skill_categories
    SET title = ?, description = ?, skills = ?, updated_at = ?
    WHERE id = ?
  `,
    [
      title,
      String(body.description ?? current.description).trim(),
      JSON.stringify(
        body.skills !== undefined
          ? normalizeStringArray(body.skills)
          : current.skills
      ),
      updatedAt,
      id,
    ]
  );

  const [updatedRows] = await pool.execute(
    "SELECT * FROM skill_categories WHERE id = ?",
    [id]
  );
  return res.json({ skillCategory: mapSkillRow(updatedRows[0]) });
});

app.delete("/api/admin/skills/:id", requireAdmin, requireDatabase, async (req, res) => {
  const id = String(req.params.id || "").trim();
  const [result] = await getPool().execute(
    "DELETE FROM skill_categories WHERE id = ?",
    [id]
  );
  if (result.affectedRows === 0) {
    return res.status(404).json({ error: "Skill category not found." });
  }
  return res.json({ ok: true });
});

/* ---------------- Admin Contact Inbox Routes ---------------- */

app.get("/api/admin/messages", requireAdmin, requireDatabase, async (_req, res) => {
  const [rows] = await getPool().query(
    "SELECT * FROM contact_messages ORDER BY id DESC"
  );

  const messages = rows.map((row) => ({
    id: row.id,
    name: row.name,
    email: row.email,
    message: row.message,
    isRead: Boolean(row.is_read),
    createdAt: row.created_at,
  }));

  res.json({ messages });
});

app.patch("/api/admin/messages/:id/read", requireAdmin, requireDatabase, async (req, res) => {
  const pool = getPool();
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    return res.status(400).json({ error: "Invalid message ID." });
  }
  const [existingRows] = await pool.execute(
    "SELECT * FROM contact_messages WHERE id = ?",
    [id]
  );
  if (existingRows.length === 0) {
    return res.status(404).json({ error: "Message not found." });
  }

  const nextRead =
    req.body?.isRead !== undefined
      ? req.body.isRead
        ? 1
        : 0
      : existingRows[0].is_read
      ? 0
      : 1;

  await pool.execute("UPDATE contact_messages SET is_read = ? WHERE id = ?", [
    nextRead,
    id,
  ]);
  return res.json({ id, isRead: Boolean(nextRead) });
});

app.delete("/api/admin/messages/:id", requireAdmin, requireDatabase, async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    return res.status(400).json({ error: "Invalid message ID." });
  }
  const [result] = await getPool().execute(
    "DELETE FROM contact_messages WHERE id = ?",
    [id]
  );
  if (result.affectedRows === 0) {
    return res.status(404).json({ error: "Message not found." });
  }
  return res.json({ ok: true });
});

/* ---------------- Production Static Frontend ---------------- */

if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get(/^(?!\/api).*/, (_req, res) => {
    res.sendFile(path.join(DIST_DIR, "index.html"));
  });
}

/* ---------------- Error Handler ---------------- */

app.use((err, _req, res, _next) => {
  console.error("API Error:", err);
  res.status(500).json({ error: "Internal server error." });
});

app.listen(PORT, () => {
  console.log(`Portfolio API running on http://localhost:${PORT}`);
  if (isUsingDefaultPassword()) {
    console.warn(
      "Warning: ADMIN_PASSWORD is not set in .env; using default dev password 'neja-admin-2026'."
    );
  }
});

ensureDatabase().then((ok) => {
  if (ok) {
    console.log("MySQL connected and portfolio database initialized.");
  } else {
    console.error("Failed to connect/initialize MySQL:", dbError?.message);
    console.error(
      "Check MYSQL_HOST, MYSQL_PORT, MYSQL_USER, MYSQL_PASSWORD, and MYSQL_DATABASE in .env."
    );
  }
});
