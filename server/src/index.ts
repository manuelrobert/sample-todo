import cors from "cors";
import express from "express";
import { z } from "zod";
import {
  createTodo,
  deleteTodo,
  listTodos,
  updateTodo,
} from "./store.js";

const app = express();
const PORT = Number(process.env.PORT) || 3001;

app.use(cors({ origin: true }));
app.use(express.json());

const createBody = z.object({
  title: z.string().min(1).max(500),
});

const patchBody = z.object({
  title: z.string().min(1).max(500).optional(),
  completed: z.boolean().optional(),
});

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.get("/api/todos", async (_req, res) => {
  try {
    const todos = await listTodos();
    res.json(todos);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Failed to load todos" });
  }
});

app.post("/api/todos", async (req, res) => {
  const parsed = createBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }
  try {
    const todo = await createTodo(parsed.data.title);
    res.status(201).json(todo);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Failed to create todo" });
  }
});

app.patch("/api/todos/:id", async (req, res) => {
  const parsed = patchBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }
  if (Object.keys(parsed.data).length === 0) {
    res.status(400).json({ error: "No fields to update" });
    return;
  }
  try {
    const todo = await updateTodo(req.params.id!, parsed.data);
    if (!todo) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    res.json(todo);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Failed to update todo" });
  }
});

app.delete("/api/todos/:id", async (req, res) => {
  try {
    const ok = await deleteTodo(req.params.id!);
    if (!ok) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    res.status(204).send();
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Failed to delete todo" });
  }
});

app.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`);
});
