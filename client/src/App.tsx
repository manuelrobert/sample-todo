import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  createTodo,
  deleteTodo,
  fetchTodos,
  patchTodo,
  type Todo,
} from './api'
import './App.css'

type Filter = 'all' | 'active' | 'completed'

function App() {
  const [todos, setTodos] = useState<Todo[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [draft, setDraft] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [busyId, setBusyId] = useState<string | null>(null)

  const load = useCallback(async () => {
    setError(null)
    try {
      const list = await fetchTodos()
      setTodos(list)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load todos')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const visible = useMemo(() => {
    if (filter === 'active') return todos.filter((t) => !t.completed)
    if (filter === 'completed') return todos.filter((t) => t.completed)
    return todos
  }, [todos, filter])

  const counts = useMemo(() => {
    const active = todos.filter((t) => !t.completed).length
    const completed = todos.length - active
    return { active, completed }
  }, [todos])

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    const title = draft.trim()
    if (!title) return
    setError(null)
    try {
      const created = await createTodo(title)
      setTodos((prev) => [created, ...prev])
      setDraft('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add todo')
    }
  }

  async function toggle(todo: Todo) {
    setBusyId(todo.id)
    setError(null)
    try {
      const updated = await patchTodo(todo.id, {
        completed: !todo.completed,
      })
      setTodos((prev) => prev.map((t) => (t.id === updated.id ? updated : t)))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update')
    } finally {
      setBusyId(null)
    }
  }

  async function remove(id: string) {
    setBusyId(id)
    setError(null)
    try {
      await deleteTodo(id)
      setTodos((prev) => prev.filter((t) => t.id !== id))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="app">
      <header className="header">
        <h1>Todos</h1>
        <p className="subtitle">Simple list synced to the API</p>
      </header>

      <form className="composer" onSubmit={onSubmit}>
        <label className="sr-only" htmlFor="new-todo">
          New task
        </label>
        <input
          id="new-todo"
          className="input"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="What needs doing?"
          autoComplete="off"
          maxLength={500}
        />
        <button className="btn primary" type="submit" disabled={!draft.trim()}>
          Add
        </button>
      </form>

      {error && (
        <div className="banner error" role="alert">
          {error}
        </div>
      )}

      <div className="toolbar" role="tablist" aria-label="Filter todos">
        {(
          [
            ['all', 'All'],
            ['active', `Active (${counts.active})`],
            ['completed', `Done (${counts.completed})`],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={filter === key}
            className={`tab ${filter === key ? 'active' : ''}`}
            onClick={() => setFilter(key)}
          >
            {label}
          </button>
        ))}
      </div>

      <section className="list-wrap" aria-live="polite">
        {loading ? (
          <p className="muted center">Loading…</p>
        ) : visible.length === 0 ? (
          <p className="muted center">
            {todos.length === 0
              ? 'No tasks yet. Add one above.'
              : 'Nothing in this view.'}
          </p>
        ) : (
          <ul className="list">
            {visible.map((todo) => (
              <li key={todo.id} className="row">
                <label className="check-label">
                  <input
                    type="checkbox"
                    className="check"
                    checked={todo.completed}
                    disabled={busyId === todo.id}
                    onChange={() => void toggle(todo)}
                  />
                  <span
                    className={`title ${todo.completed ? 'done' : ''}`}
                    title={todo.title}
                  >
                    {todo.title}
                  </span>
                </label>
                <button
                  type="button"
                  className="btn ghost danger"
                  aria-label={`Delete ${todo.title}`}
                  disabled={busyId === todo.id}
                  onClick={() => void remove(todo.id)}
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

export default App
