export type Todo = {
  id: string
  title: string
  completed: boolean
  createdAt: string
}

const base = import.meta.env.VITE_API_URL ?? ''

async function handle<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || res.statusText)
  }
  if (res.status === 204) {
    return undefined as T
  }
  return res.json() as Promise<T>
}

export async function fetchTodos(): Promise<Todo[]> {
  const res = await fetch(`${base}/api/todos`)
  return handle<Todo[]>(res)
}

export async function createTodo(title: string): Promise<Todo> {
  const res = await fetch(`${base}/api/todos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title }),
  })
  return handle<Todo>(res)
}

export async function patchTodo(
  id: string,
  patch: { title?: string; completed?: boolean },
): Promise<Todo> {
  const res = await fetch(`${base}/api/todos/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(patch),
  })
  return handle<Todo>(res)
}

export async function deleteTodo(id: string): Promise<void> {
  const res = await fetch(`${base}/api/todos/${id}`, { method: 'DELETE' })
  await handle<void>(res)
}
