import React, { useEffect, useState } from "react";
import { CiEdit } from "react-icons/ci";
import { RiCheckDoubleLine } from "react-icons/ri";
import { MdDelete } from "react-icons/md";
import './Todo.css';

const STORAGE_KEY = "todo-app-tasks";
const backgroundBubbles = [
  { size: 94, left: "6%", delay: "-2s", duration: "22s", drift: "110px", opacity: "0.18", blur: "0px" },
  { size: 54, left: "14%", delay: "-11s", duration: "18s", drift: "-70px", opacity: "0.16", blur: "0.4px" },
  { size: 128, left: "22%", delay: "-7s", duration: "26s", drift: "140px", opacity: "0.10", blur: "0px" },
  { size: 38, left: "33%", delay: "-15s", duration: "16s", drift: "-90px", opacity: "0.14", blur: "0.5px" },
  { size: 76, left: "44%", delay: "-4s", duration: "20s", drift: "80px", opacity: "0.15", blur: "0px" },
  { size: 44, left: "53%", delay: "-13s", duration: "17s", drift: "-60px", opacity: "0.12", blur: "0.3px" },
  { size: 110, left: "61%", delay: "-9s", duration: "24s", drift: "125px", opacity: "0.11", blur: "0px" },
  { size: 60, left: "70%", delay: "-5s", duration: "19s", drift: "-85px", opacity: "0.15", blur: "0.2px" },
  { size: 88, left: "79%", delay: "-17s", duration: "23s", drift: "95px", opacity: "0.13", blur: "0px" },
  { size: 48, left: "88%", delay: "-8s", duration: "15s", drift: "-65px", opacity: "0.17", blur: "0.4px" },
  { size: 36, left: "94%", delay: "-12s", duration: "21s", drift: "-40px", opacity: "0.10", blur: "0px" },
  { size: 68, left: "2%", delay: "-14s", duration: "25s", drift: "75px", opacity: "0.11", blur: "0.3px" },
];

const taskThemes = [
  {
    accent: "#ff4d8d",
    accent2: "#ffb36b",
    soft: "rgba(255, 77, 141, 0.14)",
    cardBg: "linear-gradient(135deg, rgba(255, 77, 141, 0.18), rgba(255, 179, 107, 0.14))",
  },
  {
    accent: "#3b82f6",
    accent2: "#22d3ee",
    soft: "rgba(59, 130, 246, 0.14)",
    cardBg: "linear-gradient(135deg, rgba(59, 130, 246, 0.16), rgba(34, 211, 238, 0.12))",
  },
  {
    accent: "#8b5cf6",
    accent2: "#ec4899",
    soft: "rgba(139, 92, 246, 0.14)",
    cardBg: "linear-gradient(135deg, rgba(139, 92, 246, 0.16), rgba(236, 72, 153, 0.12))",
  },
  {
    accent: "#10b981",
    accent2: "#34d399",
    soft: "rgba(16, 185, 129, 0.14)",
    cardBg: "linear-gradient(135deg, rgba(16, 185, 129, 0.16), rgba(52, 211, 153, 0.12))",
  },
  {
    accent: "#f59e0b",
    accent2: "#f97316",
    soft: "rgba(245, 158, 11, 0.14)",
    cardBg: "linear-gradient(135deg, rgba(245, 158, 11, 0.16), rgba(249, 115, 22, 0.12))",
  },
  {
    accent: "#ef4444",
    accent2: "#fb7185",
    soft: "rgba(239, 68, 68, 0.14)",
    cardBg: "linear-gradient(135deg, rgba(239, 68, 68, 0.16), rgba(251, 113, 133, 0.12))",
  },
];

const normalizeTask = (task) => {
  if (!task || typeof task !== "object") {
    return null;
  }

  const list = typeof task.list === "string" ? task.list.trim() : "";

  if (!list) {
    return null;
  }

  return {
    id: typeof task.id === "number" ? task.id : Date.now(),
    list,
    status: Boolean(task.status),
    createdAt: typeof task.createdAt === "string" ? task.createdAt : null,
  };
};

const formatTaskDate = (value) => {
  if (!value) {
    return "Date not saved";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date not saved";
  }

  return date.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const loadTasks = () => {
  if (typeof window === "undefined" || !window.localStorage) {
    return [];
  }

  try {
    const savedTasks = localStorage.getItem(STORAGE_KEY);
    const parsedTasks = savedTasks ? JSON.parse(savedTasks) : [];

    return Array.isArray(parsedTasks)
      ? parsedTasks.map(normalizeTask).filter(Boolean)
      : [];
  } catch {
    return [];
  }
};

const Todo = () => {
  const [taskText, setTaskText] = useState("");
  const [tasks, setTasks] = useState(loadTasks);
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // Ignore storage write failures and keep the app usable.
    }
  }, [tasks]);

  const saveTask = () => {
    const value = taskText.trim();

    if (!value) {
      return;
    }

    if (editingId !== null) {
      setTasks((prevTasks) =>
        prevTasks.map((item) =>
          item.id === editingId
            ? {
                ...item,
                list: value,
                createdAt: item.createdAt ?? new Date().toISOString(),
              }
            : item
        )
      );
      setEditingId(null);
    } else {
      setTasks((prevTasks) => [
        ...prevTasks,
        {
          list: value,
          id: Date.now(),
          status: false,
          createdAt: new Date().toISOString(),
        },
      ]);
    }

    setTaskText("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    saveTask();
  };

  const handleDelete = (id) => {
    setTasks((prevTasks) => prevTasks.filter((item) => item.id !== id));

    if (editingId === id) {
      setEditingId(null);
      setTaskText("");
    }
  };

  const handleComplete = (id) => {
    setTasks((prevTasks) =>
      prevTasks.map((item) =>
        item.id === id ? { ...item, status: !item.status } : item
      )
    );
  };

  const handleEdit = (item) => {
    setTaskText(item.list);
    setEditingId(item.id);
  };

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((item) => item.status).length;
  const activeTasks = totalTasks - completedTasks;

  return (
    <div className="todo-page">
      <div className="bubble-layer" aria-hidden="true">
        {backgroundBubbles.map((bubble, index) => (
          <span
            key={`${bubble.left}-${bubble.size}-${index}`}
            className={`bubble bubble-tone-${index % 3}`}
            style={{
              "--size": `${bubble.size}px`,
              "--left": bubble.left,
              "--delay": bubble.delay,
              "--duration": bubble.duration,
              "--drift": bubble.drift,
              "--opacity": bubble.opacity,
              "--blur": bubble.blur,
            }}
          />
        ))}
      </div>

      <main className="todo-app">
        <header className="todo-hero">
          <span className="todo-kicker">Daily Focus</span>
          <h1>Todo Board</h1>
          <p>
            Capture the work that matters, keep momentum visible, and finish
            the day with a clean list.
          </p>
        </header>

        <form className="todo-form" onSubmit={handleSubmit}>
          <input
            type="text"
            value={taskText}
            placeholder="Add a new task"
            onChange={(event) => setTaskText(event.target.value)}
            className="todo-input"
            autoComplete="off"
          />

          <button type="submit" className="todo-submit">
            {editingId !== null ? "Update task" : "Add task"}
          </button>
        </form>

        {editingId !== null && (
          <p className="edit-note">
            Editing mode is on. Update the text and press the button to save it.
          </p>
        )}

        <section className="todo-stats" aria-label="Task summary">
          <article className="stat-card">
            <span>Total</span>
            <strong>{totalTasks}</strong>
          </article>
          <article className="stat-card">
            <span>Active</span>
            <strong>{activeTasks}</strong>
          </article>
          <article className="stat-card">
            <span>Done</span>
            <strong>{completedTasks}</strong>
          </article>
        </section>

        <ul className="todo-list">
          {tasks.length === 0 ? (
            <li className="todo-empty">
              <h2>No tasks yet</h2>
              <p>Add something small to get the ball rolling.</p>
            </li>
          ) : (
            tasks.map((item, index) => {
              const theme = taskThemes[index % taskThemes.length];

              return (
                <li
                  key={item.id}
                  className={`todo-item ${item.status ? "is-complete" : ""}`}
                  style={{
                    "--accent": theme.accent,
                    "--accent-2": theme.accent2,
                    "--accent-soft": theme.soft,
                    "--card-bg": theme.cardBg,
                  }}
                >
                  <div className="todo-item-main">
                    <button
                      type="button"
                      className="todo-text"
                      onClick={() => handleComplete(item.id)}
                    >
                      <span className="todo-bullet" />
                      <span>{item.list}</span>
                    </button>

                    <div className="todo-meta">
                      <span className="todo-date">
                        Created {formatTaskDate(item.createdAt)}
                      </span>
                      <span
                        className={`todo-state ${
                          item.status ? "is-complete" : ""
                        }`}
                      >
                        {item.status ? "Completed" : "Active"}
                      </span>
                    </div>
                  </div>

                  <div className="todo-actions">
                    <button
                      type="button"
                      className="icon-btn edit-btn"
                      onClick={() => handleEdit(item)}
                      aria-label={`Edit ${item.list}`}
                      title="Edit"
                    >
                      <CiEdit />
                    </button>

                    <button
                      type="button"
                      className={`icon-btn complete-btn ${
                        item.status ? "is-active" : ""
                      }`}
                      onClick={() => handleComplete(item.id)}
                      aria-label={`${
                        item.status ? "Mark incomplete" : "Mark complete"
                      } ${item.list}`}
                      title="Complete"
                    >
                      <RiCheckDoubleLine />
                    </button>

                    <button
                      type="button"
                      className="icon-btn delete-btn"
                      onClick={() => handleDelete(item.id)}
                      aria-label={`Delete ${item.list}`}
                      title="Delete"
                    >
                      <MdDelete />
                    </button>
                  </div>
                </li>
              );
            })
          )}
        </ul>
      </main>
    </div>
  );
};

export default Todo;
