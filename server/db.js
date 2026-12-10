import dotenv from "dotenv";
import mysql from "mysql2/promise";
import {
  ABOUT_HIGHLIGHTS,
  PROFILE,
  PROJECTS,
  SKILL_CATEGORIES,
} from "../src/data/portfolio.js";

function isLoopbackHost(host) {
  const normalized = String(host || "").trim().toLowerCase();
  return (
    normalized === "127.0.0.1" ||
    normalized === "localhost" ||
    normalized === "::1"
  );
}

function getMySqlConfig() {
  dotenv.config({ override: true, quiet: true });

  const rawUrl = (process.env.MYSQL_URL || process.env.DATABASE_URL || "").trim();
  if (rawUrl) {
    const parsed = new URL(rawUrl);
    const sslParam = parsed.searchParams.get("ssl-mode") || parsed.searchParams.get("ssl");
    const useSsl =
      process.env.MYSQL_SSL === "true" ||
      sslParam === "true" ||
      sslParam === "REQUIRED";

    return {
      host: parsed.hostname,
      port: Number(parsed.port) || 3306,
      user: decodeURIComponent(parsed.username || "root"),
      password: decodeURIComponent(parsed.password || ""),
      database: parsed.pathname.replace(/^\//, "") || "portfolio_db",
      allowPublicKeyRetrieval: isLoopbackHost(parsed.hostname),
      ...(useSsl
        ? {
            ssl: {
              rejectUnauthorized:
                process.env.MYSQL_SSL_REJECT_UNAUTHORIZED !== "false",
            },
          }
        : {}),
    };
  }

  const host = (process.env.MYSQL_HOST || "127.0.0.1").trim();
  const allowPublicKeyRetrieval =
    process.env.MYSQL_ALLOW_PUBLIC_KEY_RETRIEVAL !== undefined
      ? process.env.MYSQL_ALLOW_PUBLIC_KEY_RETRIEVAL === "true"
      : isLoopbackHost(host);
  const useSsl = process.env.MYSQL_SSL === "true";

  return {
    host,
    port: Number(process.env.MYSQL_PORT) || 3306,
    user: (process.env.MYSQL_USER || "root").trim(),
    password: process.env.MYSQL_PASSWORD ?? "",
    database: (process.env.MYSQL_DATABASE || "portfolio_db").trim(),
    allowPublicKeyRetrieval,
    ...(useSsl
      ? {
          ssl: {
            rejectUnauthorized:
              process.env.MYSQL_SSL_REJECT_UNAUTHORIZED !== "false",
          },
        }
      : {}),
  };
}

let pool;

export function getPool() {
  if (!pool) {
    throw new Error("MySQL pool has not been initialized yet.");
  }
  return pool;
}

function parseJson(value, fallback) {
  if (Array.isArray(value)) return value;
  if (typeof value !== "string") return fallback;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

export async function initDatabase() {
  const cfg = getMySqlConfig();
  const safeDbName = cfg.database.replace(/[^a-zA-Z0-9_]/g, "");
  if (!safeDbName) {
    throw new Error("Invalid MYSQL_DATABASE name.");
  }

  if (pool) {
    await pool.end().catch(() => {});
  }

  const poolConfig = {
    host: cfg.host,
    port: cfg.port,
    user: cfg.user,
    password: cfg.password,
    database: safeDbName,
    allowPublicKeyRetrieval: cfg.allowPublicKeyRetrieval,
    ...(cfg.ssl ? { ssl: cfg.ssl } : {}),
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  };

  pool = mysql.createPool(poolConfig);

  try {
    await pool.query("SELECT 1");
  } catch (err) {
    if (err.code !== "ER_BAD_DB_ERROR") {
      throw err;
    }

    const bootstrapConn = await mysql.createConnection({
      host: cfg.host,
      port: cfg.port,
      user: cfg.user,
      password: cfg.password,
      allowPublicKeyRetrieval: cfg.allowPublicKeyRetrieval,
      ...(cfg.ssl ? { ssl: cfg.ssl } : {}),
    });

    await bootstrapConn.query(
      `CREATE DATABASE IF NOT EXISTS \`${safeDbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
    await bootstrapConn.end();
  }

  await pool.query(`
    CREATE TABLE IF NOT EXISTS profile (
      id INT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      first_name VARCHAR(120) NOT NULL,
      last_name VARCHAR(120) NOT NULL,
      initials VARCHAR(16) NOT NULL,
      role VARCHAR(255) NOT NULL,
      tagline VARCHAR(255) NOT NULL,
      university VARCHAR(255) NOT NULL,
      degree VARCHAR(255) NOT NULL,
      location VARCHAR(255) NOT NULL,
      focus VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL,
      github VARCHAR(500) NOT NULL,
      github_username VARCHAR(120) NOT NULL,
      linkedin VARCHAR(500) NOT NULL,
      profile_image VARCHAR(500) NOT NULL,
      bio TEXT NOT NULL,
      about_highlights LONGTEXT NOT NULL,
      updated_at VARCHAR(64) NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS projects (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      category VARCHAR(100) NOT NULL,
      year VARCHAR(20) NOT NULL DEFAULT '2026',
      status VARCHAR(50) NOT NULL DEFAULT 'Completed',
      description TEXT NOT NULL,
      overview TEXT NOT NULL,
      highlights LONGTEXT NOT NULL,
      challenges TEXT NOT NULL,
      technologies LONGTEXT NOT NULL,
      github VARCHAR(500) NOT NULL DEFAULT '#',
      demo VARCHAR(500) NOT NULL DEFAULT '#',
      sort_order INT NOT NULL DEFAULT 0,
      created_at VARCHAR(64) NOT NULL,
      updated_at VARCHAR(64) NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS skill_categories (
      id VARCHAR(120) PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      description TEXT NOT NULL,
      skills LONGTEXT NOT NULL,
      sort_order INT NOT NULL DEFAULT 0,
      updated_at VARCHAR(64) NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS contact_messages (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(120) NOT NULL,
      email VARCHAR(255) NOT NULL,
      message TEXT NOT NULL,
      is_read TINYINT(1) NOT NULL DEFAULT 0,
      created_at VARCHAR(64) NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await seedIfEmpty();
}

async function seedIfEmpty() {
  const now = new Date().toISOString();

  const [profileRows] = await pool.query(
    "SELECT COUNT(*) AS count FROM profile"
  );
  if (profileRows[0].count === 0) {
    await pool.execute(
      `
      INSERT INTO profile (
        id, name, first_name, last_name, initials, role, tagline,
        university, degree, location, focus, email, github,
        github_username, linkedin, profile_image, bio, about_highlights, updated_at
      ) VALUES (
        1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
      )
    `,
      [
        PROFILE.name,
        PROFILE.firstName,
        PROFILE.lastName,
        PROFILE.initials,
        PROFILE.role,
        PROFILE.tagline,
        PROFILE.university,
        PROFILE.degree,
        PROFILE.location,
        PROFILE.focus,
        PROFILE.email,
        PROFILE.github,
        PROFILE.githubUsername,
        PROFILE.linkedin,
        PROFILE.profileImage,
        PROFILE.bio,
        JSON.stringify(ABOUT_HIGHLIGHTS),
        now,
      ]
    );
  }

  const [projectRows] = await pool.query(
    "SELECT COUNT(*) AS count FROM projects"
  );
  if (projectRows[0].count === 0) {
    for (let idx = 0; idx < PROJECTS.length; idx += 1) {
      const project = PROJECTS[idx];
      await pool.execute(
        `
        INSERT INTO projects (
          name, category, year, status, description, overview,
          highlights, challenges, technologies, github, demo,
          sort_order, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
        [
          project.name,
          project.category,
          project.year || "2026",
          project.status || "Completed",
          project.description,
          project.overview || project.description,
          JSON.stringify(project.highlights || []),
          project.challenges || "",
          JSON.stringify(project.technologies || []),
          project.github || "#",
          project.demo || "#",
          idx + 1,
          now,
          now,
        ]
      );
    }
  }

  const [skillRows] = await pool.query(
    "SELECT COUNT(*) AS count FROM skill_categories"
  );
  if (skillRows[0].count === 0) {
    for (let idx = 0; idx < SKILL_CATEGORIES.length; idx += 1) {
      const cat = SKILL_CATEGORIES[idx];
      await pool.execute(
        `
        INSERT INTO skill_categories (
          id, title, description, skills, sort_order, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?)
      `,
        [
          cat.id,
          cat.title,
          cat.description,
          JSON.stringify(cat.skills || []),
          idx + 1,
          now,
        ]
      );
    }
  }
}

export function mapProfileRow(row) {
  if (!row) return null;
  return {
    name: row.name,
    firstName: row.first_name,
    lastName: row.last_name,
    initials: row.initials,
    role: row.role,
    tagline: row.tagline,
    university: row.university,
    degree: row.degree,
    location: row.location,
    focus: row.focus,
    email: row.email,
    github: row.github,
    githubUsername: row.github_username,
    linkedin: row.linkedin,
    profileImage: row.profile_image,
    bio: row.bio,
    aboutHighlights: parseJson(row.about_highlights, ABOUT_HIGHLIGHTS),
    updatedAt: row.updated_at,
  };
}

export function mapProjectRow(row) {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    year: row.year,
    status: row.status,
    description: row.description,
    overview: row.overview,
    highlights: parseJson(row.highlights, []),
    challenges: row.challenges,
    technologies: parseJson(row.technologies, []),
    github: row.github,
    demo: row.demo,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapSkillRow(row) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    skills: parseJson(row.skills, []),
    sortOrder: row.sort_order,
    updatedAt: row.updated_at,
  };
}

export async function getPortfolioSnapshot() {
  const [profileRows] = await pool.query("SELECT * FROM profile WHERE id = 1");
  const [projectRows] = await pool.query(
    "SELECT * FROM projects ORDER BY sort_order ASC, id ASC"
  );
  const [skillRows] = await pool.query(
    "SELECT * FROM skill_categories ORDER BY sort_order ASC, id ASC"
  );

  const projects = projectRows.map(mapProjectRow);
  const categories = Array.from(
    new Set(["All", ...projects.map((project) => project.category)])
  );

  return {
    profile: mapProfileRow(profileRows[0]),
    projects,
    projectCategories: categories,
    skillCategories: skillRows.map(mapSkillRow),
  };
}
