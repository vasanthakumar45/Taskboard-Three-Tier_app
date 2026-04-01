import { useState, useEffect } from "react";

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [text, setText] = useState("");
  const API = "/api";

  useEffect(() => {
    fetch(`${API}/tasks`).then(r => r.json()).then(setTasks);
  }, []);

  const addTask = async () => {
    if (!text.trim()) return;
    const res = await fetch(`${API}/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: text }),
    });
    setTasks([...tasks, await res.json()]);
    setText("");
  };

  const deleteTask = async (id) => {
    await fetch(`${API}/tasks/${id}`, { method: "DELETE" });
    setTasks(tasks.filter(t => t.id !== id));
  };

  return (
    <div style={{ maxWidth: 520, margin: "60px auto", fontFamily: "sans-serif", padding: "0 16px" }}>
      <h1 style={{ fontSize: 28, marginBottom: 24 }}>TaskBoard</h1>
      <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        <input
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={e => e.key === "Enter" && addTask()}
          placeholder="Add a new task..."
          style={{ flex: 1, padding: "10px 14px", fontSize: 14, borderRadius: 6, border: "1px solid #ddd" }}
        />
        <button
          onClick={addTask}
          style={{ padding: "10px 20px", background: "#3b82f6", color: "#fff", border: "none", borderRadius: 6, cursor: "pointer" }}
        >
          Add
        </button>
      </div>
      {tasks.length === 0 && <p style={{ color: "#888" }}>No tasks yet.</p>}
      {tasks.map(t => (
        <div key={t.id} style={{
          display: "flex", justifyContent: "space-between", alignItems: "center",
          padding: "12px 16px", border: "1px solid #eee", borderRadius: 8, marginBottom: 8,
          background: "#fafafa"
        }}>
          <span style={{ fontSize: 14 }}>{t.title}</span>
          <button onClick={() => deleteTask(t.id)}
            style={{ background: "none", border: "none", color: "#ef4444", cursor: "pointer", fontSize: 18 }}>
            &times;
          </button>
        </div>
      ))}
    </div>
  );
}