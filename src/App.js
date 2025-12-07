/* ——— SAME IMPORTS ——— */
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence, Reorder } from "framer-motion";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import "./App.css";


export default function App() {
  /* ——— SAME STATES AND LOGIC ——— */
  const [task, setTask] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [dueTime, setDueTime] = useState("");
  const [tasks, setTasks] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [darkMode, setDarkMode] = useState(false);

  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedTask, setSelectedTask] = useState(null);
  const [noteText, setNoteText] = useState("");

  const [weather] = useState({ temp: 31, condition: "Sunny" });

  const quotes = [
    "Discipline beats motivation.",
    "Small steps lead to big results.",
    "Focus on progress, not perfection.",
    "You only fail if you quit.",
    "Consistent effort compounds over time.",
    "Start where you are. Use what you have. Do what you can."
  ];

  const todaysQuote =
    quotes[
      new Date().toISOString().slice(0, 10).split("-").join("") %
        quotes.length
    ];

  /* ——— SAME LOADING + SAVE LOGIC ——— */
  useEffect(() => {
  fetch("http://localhost:5000/api/hello")
    .then(res => res.json())
    .then(data => {
      console.log(data.message);
    });
}, []);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("tasks"));
    const savedTheme = JSON.parse(localStorage.getItem("darkMode"));
    if (saved) setTasks(saved);
    if (savedTheme) setDarkMode(savedTheme);
  }, []);

  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem("darkMode", JSON.stringify(darkMode));
    document.body.className = darkMode ? "dark" : "";
  }, [darkMode]);

  /* ——— SAME UTILITIES ——— */
  const getDaysRemaining = (date) => {
    if (!date) return null;
    const today = new Date();
    const due = new Date(date);
    const diff = Math.ceil((due - today) / (1000 * 3600 * 24));
    return diff;
  };

  const getDueBadgeColor = (days) => {
    if (days === null) return "gray";
    if (days < 0) return "red";
    if (days === 0) return "orange";
    return "green";
  };

  const getDueText = (days) => {
    if (days === null) return "No due date";
    if (days < 0) return `Overdue by ${Math.abs(days)} day(s)`;
    if (days === 0) return "Due today";
    if (days === 1) return "Due tomorrow";
    return `Due in ${days} days`;
  };

  /* ——— SAME ADD/EDIT/DELETE/TASK LOGIC ——— */
  const addTask = () => {
    if (!task.trim()) return;

    const newTask = {
      id: Date.now(),
      text: task,
      completed: false,
      completedAt: null,
      category: category === "All" ? "General" : category,
      dueDate: dueDate || null,
      dueTime: dueTime || null,
      note: ""
    };

    setTasks([...tasks, newTask]);
    setTask("");
    setDueDate("");
    setDueTime("");
  };

  const openNotePanel = (taskObj) => {
    setSelectedTask(taskObj);
    setNoteText(taskObj.note || "");
  };

  const saveNote = () => {
    if (!selectedTask) return;
    setTasks(
      tasks.map((t) =>
        t.id === selectedTask.id ? { ...t, note: noteText } : t
      )
    );
  };

  const editTask = (id) => {
    const newText = prompt("Edit task text:");
    const newDue = prompt("Edit due date (YYYY-MM-DD):");
    const newTime = prompt("Edit due time (HH:MM):");

    setTasks(
      tasks.map((t) =>
        t.id === id
          ? {
              ...t,
              text: newText || t.text,
              dueDate: newDue || t.dueDate,
              dueTime: newTime || t.dueTime
            }
          : t
      )
    );
  };

  const toggleComplete = (id) => {
    setTasks(
      tasks.map((t) =>
        t.id === id
          ? {
              ...t,
              completed: !t.completed,
              completedAt: !t.completed ? new Date().toISOString() : null
            }
          : t
      )
    );
  };

  const deleteTask = (id) => {
    if (!window.confirm("Delete this task?")) return;
    setTasks(tasks.filter((t) => t.id !== id));
    if (selectedTask?.id === id) setSelectedTask(null);
  };

  /* ——— FILTERING ——— */
  const filteredTasksRaw = tasks.filter((t) => {
    const matchesSearch = t.text.toLowerCase().includes(search.toLowerCase());

    if (category === "Done Tasks") return matchesSearch && t.completed;
    if (category === "All") return matchesSearch && !t.completed;

    const matchesCategory = t.category === category;
    return matchesSearch && matchesCategory && !t.completed;
  });

  const filteredTasks = [...filteredTasksRaw].sort((a, b) => {
    if (!a.dueDate) return 1;
    if (!b.dueDate) return -1;
    return new Date(a.dueDate) - new Date(b.dueDate);
  });

  /* ——— SAME STATS ——— */
  const isSameDate = (iso, date = new Date()) => {
    if (!iso) return false;
    const d = new Date(iso);
    return (
      d.getFullYear() === date.getFullYear() &&
      d.getMonth() === date.getMonth() &&
      d.getDate() === date.getDate()
    );
  };

  const completedToday = tasks.filter(
    (t) => t.completed && isSameDate(t.completedAt)
  ).length;

  const computeStreak = () => {
    const completedDates = new Set(
      tasks
        .map((t) => t.completedAt)
        .filter(Boolean)
        .map((iso) => new Date(iso).toISOString().slice(0, 10))
    );

    let streak = 0;
    const today = new Date();
    for (let i = 0; ; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      if (completedDates.has(key)) streak++;
      else break;
    }
    return streak;
  };

  const streak = computeStreak();

  /* ——— RIGHT PANEL NUMBERS ——— */
  const completionPercent =
    tasks.length === 0
      ? 0
      : Math.round(
          (tasks.filter((t) => t.completed).length / tasks.length) * 100
        );

  const upcomingDeadlines = tasks
    .filter((t) => t.dueDate && !t.completed)
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 6);

  const categoriesList = ["Work", "School", "Personal", "General"];
  const categoryCounts = categoriesList.map(
    (c) =>
      tasks.filter(
        (t) => !t.completed && (t.category || "General") === c
      ).length
  );

  const totalActive = categoryCounts.reduce((s, n) => s + n, 0);

  /* ————————————————————————————————————————————————
     UI STARTS HERE
  ———————————————————————————————————————————————— */
  return (
    <div className="outer-layout">
      {/* LEFT PANEL — SAME */}
      <aside className="side-panel">
        <div className="calendar-box">
          <h2 className="side-title">Calendar</h2>
          <Calendar
            onChange={setSelectedDate}
            value={selectedDate}
            className="full-calendar"
            tileClassName={({ date, view }) => {
              if (view === "month") {
                const hasTaskDue = tasks.some(
                  (t) =>
                    t.dueDate &&
                    new Date(t.dueDate).toDateString() ===
                      date.toDateString()
                );
                return hasTaskDue ? "calendar-task-highlight" : null;
              }
            }}
          />
        </div>

        <h2 className="side-title">Categories</h2>

        <div className="side-tabs">
          {["All", "Work", "School", "Personal", "Done Tasks"].map((cat) => (
            <button
              key={cat}
              className={`side-tab ${category === cat ? "active" : ""}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <button
          className="side-theme-toggle"
          onClick={() => setDarkMode(!darkMode)}
        >
          <span className="material-symbols-rounded">
            {darkMode ? "light_mode" : "dark_mode"}
          </span>
        </button>
      </aside>

      {/* MAIN CONTENT — SAME */}
      <div className="main-card">
        <h1 className="app-title">📅Up2Date</h1>

        <div className="search-box">
          <input
            type="text"
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="add-box">
          <input
            type="text"
            placeholder="Enter a task..."
            value={task}
            onChange={(e) => setTask(e.target.value)}
          />

          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />

          <input
            type="time"
            value={dueTime}
            onChange={(e) => setDueTime(e.target.value)}
          />

          <button onClick={addTask}>
            <span className="material-symbols-rounded">add</span>
          </button>
        </div>

        {/* TASK LIST — SAME */}
        <div className="task-scroll-area">
          <Reorder.Group axis="y" values={filteredTasks} onReorder={setTasks}>
            <AnimatePresence>
              {filteredTasks.map((t) => {
                const days = getDaysRemaining(t.dueDate);
                const badgeColor = getDueBadgeColor(days);

                return (
                  <Reorder.Item key={t.id} value={t}>
                    <motion.li
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -5 }}
                      className="task-row"
                      onClick={() => openNotePanel(t)}
                    >
                      <div className="task-text-box">
                        <div className="checkbox-container">
                          <button
                            className="done-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleComplete(t.id);
                            }}
                          >
                            <span className="material-symbols-rounded">
                              {t.completed
                                ? "check_box"
                                : "check_box_outline_blank"}
                            </span>
                          </button>
                        </div>

                        <div className = {"task-info"}>
                          <span
                            className={`task-text ${
                              t.completed ? "completed" : ""
                            }`}
                          >
                            {t.text}
                          </span>

                          {category === "All" && (
                            <span className="category-badge">
                              {t.category}
                            </span>
                          )}
                        </div>

                        {category === "Done Tasks" && (
                          <span className="category-badge">
                            {t.category}
                          </span>
                        )}

                        <span className={`due-badge badge-${badgeColor}`}>
                          {t.dueDate || "No date"}
                        </span>

                        {t.dueTime && (
                          <span className="time-badge">
                            ⏰ {t.dueTime}
                          </span>
                        )}

                        <span className="due-remaining">
                          {getDueText(days)}
                        </span>
                      </div>

                      <div className="action-btn">
                        <button
                          className="edit-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            editTask(t.id);
                          }}
                        >
                          <span className="material-symbols-rounded">
                            edit
                          </span>
                        </button>

                        <button
                          className="delete-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteTask(t.id);
                          }}
                        >
                          <span className="material-symbols-rounded">
                            delete
                          </span>
                        </button>
                      </div>
                    </motion.li>
                  </Reorder.Item>
                );
              })}
            </AnimatePresence>
          </Reorder.Group>
        </div>
      </div>

      {/* ——————————————————————————————
          RIGHT PANEL (UPDATED)
          PIE CHART REMOVED
      —————————————————————————————— */}
      <aside className="right-panel dashboard-panel">
        {/* Progress widget — unchanged */}
        <div className="dashboard-section">
          <div className="widget-title">Progress</div>

          <div className="progress-row">
            <svg
              className="ring-svg"
              viewBox="0 0 120 120"
              width="120"
              height="120"
            >
              <defs>
                <linearGradient id="gradRing" x1="0" x2="1">
                  <stop offset="0%" stopColor="#f59e0b" />
                  <stop offset="50%" stopColor="#3b82f6" />
                  <stop offset="100%" stopColor="#34d399" />
                </linearGradient>
              </defs>
              <circle
                cx="60"
                cy="60"
                r="48"
                stroke="rgba(255,255,255,0.06)"
                strokeWidth="12"
                fill="none"
              />
              <circle
                cx="60"
                cy="60"
                r="48"
                stroke="url(#gradRing)"
                strokeWidth="12"
                strokeLinecap="round"
                fill="none"
                strokeDasharray={2 * Math.PI * 48}
                strokeDashoffset={
                  ((100 - completionPercent) / 100) * 2 * Math.PI * 48
                }
                style={{ transition: "stroke-dashoffset 700ms ease" }}
                transform="rotate(-90 60 60)"
              />
              <text
                x="60"
                y="62"
                textAnchor="middle"
                fontSize="20"
                fontWeight="700"
                fill="white"
              >
                {completionPercent}%
              </text>
            </svg>

            <div style={{ marginLeft: 16 }}>
              <div style={{ fontSize: 13, opacity: 0.8 }}>
                Overall completion
              </div>
              <div style={{ fontSize: 16, fontWeight: 800, marginTop: 6 }}>
                {tasks.filter((t) => t.completed).length} / {tasks.length}
              </div>
              <div style={{ marginTop: 8, fontSize: 12, opacity: 0.7 }}>
                Completed Today: <strong>{completedToday}</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Upcoming deadlines — unchanged */}
        <div className="dashboard-section">
          <div className="widget-title">Upcoming Deadlines</div>

          {upcomingDeadlines.length === 0 ? (
            <div style={{ padding: 12, opacity: 0.75 }}>
              No upcoming deadlines
            </div>
          ) : (
            <ul className="deadlines-list">
              {upcomingDeadlines.map((t) => {
                const days = getDaysRemaining(t.dueDate);
                return (
                  <li
                    key={t.id}
                    className="deadline-item"
                    onClick={() => openNotePanel(t)}
                  >
                    <div style={{ display: "flex", gap: 12 }}>
                      <div
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: 10,
                          background: "#3b82f6"
                        }}
                      />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700 }}>{t.text}</div>
                        <div style={{ fontSize: 12, opacity: 0.7 }}>
                          {t.category} • {getDueText(days)}
                        </div>
                      </div>
                      <div style={{ fontSize: 12, opacity: 0.8 }}>
                        {t.dueDate}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* CATEGORY LIST ONLY — pie removed */}
        <div className="dashboard-section" style={{ paddingBottom: 20 }}>
          <div className="widget-title">Category distribution</div>

          <div className="category-list">
            {categoriesList.map((cat, i) => {
              const count = categoryCounts[i];
              const perc =
                totalActive === 0
                  ? 0
                  : Math.round((count / totalActive) * 100);

              return (
                <div key={cat} className="pie-legend-row">
                  <div
                    className="legend-swatch"
                    style={{ background: ["#3b82f6", "#ef4444", "#f59e0b", "#7c3aed"][i] }}
                  />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700 }}>{cat}</div>
                    <div style={{ fontSize: 12, opacity: 0.7 }}>
                      {count} task{count === 1 ? "" : "s"}
                    </div>
                  </div>
                  <div style={{ fontWeight: 800 }}>{perc}%</div>
                </div>
              );
            })}
          </div>
        </div>
      </aside>

      {/* NOTE PANEL — unchanged */}
      <AnimatePresence>
        {selectedTask && (
          <motion.div
            className="note-panel"
            initial={{ x: 350 }}
            animate={{ x: 0 }}
            exit={{ x: 350 }}
            transition={{ type: "spring", stiffness: 70 }}
          >
            <div className="note-header">
              <h2>📝 Notes for:</h2>
            </div>

            <p className="note-title">{selectedTask.text}</p>

            <textarea
              className="note-input"
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
            />

            <button className="note-save-btn" onClick={saveNote}>
              Save Note
            </button>

            <button
              className="note-close-btn"
              onClick={() => setSelectedTask(null)}
            >
              Close
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
