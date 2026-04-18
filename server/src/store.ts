import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_PATH = join(__dirname, "..", "data", "todos.json");

export type Todo = {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
};

type Store = { todos: Todo[] };

async function ensureDataFile(): Promise<void> {
  await mkdir(dirname(DATA_PATH), { recursive: true });
  try {
    await readFile(DATA_PATH, "utf-8");
  } catch {
    await writeFile(DATA_PATH, JSON.stringify({ todos: [] }, null, 2), "utf-8");
  }
}

async function readStore(): Promise<Store> {
  await ensureDataFile();
  const raw = await readFile(DATA_PATH, "utf-8");
  const parsed = JSON.parse(raw) as Store;
  if (!parsed.todos || !Array.isArray(parsed.todos)) {
    return { todos: [] };
  }
  return parsed;
}

async function writeStore(store: Store): Promise<void> {
  await writeFile(DATA_PATH, JSON.stringify(store, null, 2), "utf-8");
}

export async function listTodos(): Promise<Todo[]> {
  const { todos } = await readStore();
  return todos.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function createTodo(title: string): Promise<Todo> {
  const store = await readStore();
  const todo: Todo = {
    id: crypto.randomUUID(),
    title: title.trim(),
    completed: false,
    createdAt: new Date().toISOString(),
  };
  store.todos.push(todo);
  await writeStore(store);
  return todo;
}

export async function updateTodo(
  id: string,
  patch: { title?: string; completed?: boolean }
): Promise<Todo | null> {
  const store = await readStore();
  const idx = store.todos.findIndex((t) => t.id === id);
  if (idx === -1) return null;
  const current = store.todos[idx]!;
  const next: Todo = {
    ...current,
    ...(patch.title !== undefined ? { title: patch.title.trim() } : {}),
    ...(patch.completed !== undefined ? { completed: patch.completed } : {}),
  };
  store.todos[idx] = next;
  await writeStore(store);
  return next;
}

export async function deleteTodo(id: string): Promise<boolean> {
  const store = await readStore();
  const before = store.todos.length;
  store.todos = store.todos.filter((t) => t.id !== id);
  if (store.todos.length === before) return false;
  await writeStore(store);
  return true;
}
