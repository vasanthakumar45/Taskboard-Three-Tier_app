const express = require("express");
const cors    = require("cors");
const { Pool } = require("pg");

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  host:     process.env.DB_HOST     || "db",
  port:     Number(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME     || "taskboard",
  user:     process.env.DB_USER     || "postgres",
  password: process.env.DB_PASS     || "postgres",
});

// Auto-create table on start
pool.query(`
  CREATE TABLE IF NOT EXISTS tasks (
    id         SERIAL PRIMARY KEY,
    title      TEXT        NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
  )
`).catch(console.error);

// Routes
app.get("/health", (_, res) => res.json({ status: "ok" }));

app.get("/tasks", async (_, res) => {
  const { rows } = await pool.query(
    "SELECT * FROM tasks ORDER BY created_at DESC"
  );
  res.json(rows);
});

app.post("/tasks", async (req, res) => {
  const { title } = req.body;
  if (!title?.trim()) return res.status(400).json({ error: "title required" });
  const { rows } = await pool.query(
    "INSERT INTO tasks(title) VALUES($1) RETURNING *",
    [title.trim()]
  );
  res.status(201).json(rows[0]);
});

app.delete("/tasks/:id", async (req, res) => {
  await pool.query("DELETE FROM tasks WHERE id = $1", [req.params.id]);
  res.sendStatus(204);
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));