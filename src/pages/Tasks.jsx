import React, { useMemo, useState } from "react";
import { useCrm } from "../state/CrmStore.jsx";

export default function Tasks() {
  const { state, addTask, toggleTask, deleteTask } = useCrm();

  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [relatedType, setRelatedType] = useState("none");
  const [relatedId, setRelatedId] = useState("");

  const sorted = useMemo(() => {
    const copy = [...state.tasks];
    copy.sort((a, b) => {
      const aKey = (a.done ? "1" : "0") + (a.dueDate || "9999-99-99");
      const bKey = (b.done ? "1" : "0") + (b.dueDate || "9999-99-99");
      return aKey.localeCompare(bKey);
    });
    return copy;
  }, [state.tasks]);

  const relatedOptions = useMemo(() => {
    if (relatedType === "lead") return state.leads.map((l) => ({ id: l.id, label: `${l.name} (${l.company || "—"})` }));
    if (relatedType === "contact") return state.contacts.map((c) => ({ id: c.id, label: `${c.name} (${c.company || "—"})` }));
    return [];
  }, [relatedType, state.leads, state.contacts]);

  function onSubmit(e) {
    e.preventDefault();
    const t = title.trim();
    if (!t) return;

    const payload = { title: t, dueDate: dueDate || "" };
    if (relatedType === "lead" && relatedId) payload.relatedLeadId = relatedId;
    if (relatedType === "contact" && relatedId) payload.relatedContactId = relatedId;

    addTask(payload);

    setTitle("");
    setDueDate("");
    setRelatedType("none");
    setRelatedId("");
  }

  function labelForTask(task) {
    if (task.relatedLeadId) {
      const lead = state.leads.find((l) => l.id === task.relatedLeadId);
      return lead ? `Lead: ${lead.name}` : "Lead: (deleted)";
    }
    if (task.relatedContactId) {
      const c = state.contacts.find((x) => x.id === task.relatedContactId);
      return c ? `Contact: ${c.name}` : "Contact: (deleted)";
    }
    if (task.relatedOpportunityId) {
      const o = state.opportunities.find((x) => x.id === task.relatedOpportunityId);
      return o ? `Opportunity: ${o.name}` : "Opportunity: (deleted)";
    }
    return "No link";
  }

  function isOverdue(task) {
    if (task.done) return false;
    if (!task.dueDate) return false;
    const today = new Date().toISOString().slice(0, 10);
    return task.dueDate < today;
  }

  return (
    <div className="col">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div>
          <h1 className="h1">Tasks</h1>
          <p className="h2">Track what you need to do next</p>
        </div>
        <div className="pill">{state.tasks.length} total</div>
      </div>

      <div className="grid" style={{ gridTemplateColumns: "1fr 1.4fr" }}>
        <div className="card">
          <div className="muted small" style={{ marginBottom: 10 }}>
            Add task
          </div>

          <form className="col" onSubmit={onSubmit}>
            <div>
              <div className="label">Title</div>
              <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>

            <div className="row">
              <div style={{ flex: 1 }}>
                <div className="label">Due date</div>
                <input className="input" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
              </div>

              <div style={{ flex: 1 }}>
                <div className="label">Link to</div>
                <select
                  className="select"
                  value={relatedType}
                  onChange={(e) => {
                    setRelatedType(e.target.value);
                    setRelatedId("");
                  }}
                >
                  <option value="none">None</option>
                  <option value="lead">Lead</option>
                  <option value="contact">Contact</option>
                </select>
              </div>
            </div>

            {relatedType !== "none" && (
              <div>
                <div className="label">Select {relatedType}</div>
                <select className="select" value={relatedId} onChange={(e) => setRelatedId(e.target.value)}>
                  <option value="">Pick one...</option>
                  {relatedOptions.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <button className="btn primary" type="submit">
              Add task
            </button>
          </form>
        </div>

        <div className="card">
          <div className="row" style={{ justifyContent: "space-between", marginBottom: 10 }}>
            <div className="muted small">Task list</div>
            <div className="pill">Open: {state.tasks.filter((t) => !t.done).length}</div>
          </div>

          <table className="table">
            <thead>
              <tr>
                <th>Done</th>
                <th>Title</th>
                <th>Due</th>
                <th>Linked</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {sorted.map((t) => (
                <tr key={t.id}>
                  <td style={{ width: 70 }}>
                    <input type="checkbox" checked={!!t.done} onChange={() => toggleTask(t.id)} />
                  </td>
                  <td>
                    <div>{t.title}</div>
                    {isOverdue(t) && <div className="bad small">Overdue</div>}
                  </td>
                  <td className="muted" style={{ width: 120 }}>
                    {t.dueDate || "—"}
                  </td>
                  <td className="muted" style={{ width: 180 }}>
                    {labelForTask(t)}
                  </td>
                  <td style={{ width: 110 }}>
                    <button className="btn danger" onClick={() => deleteTask(t.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}

              {sorted.length === 0 && (
                <tr>
                  <td colSpan={5} className="muted">
                    No tasks yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          <p className="muted small" style={{ marginTop: 10 }}>
            Tasks are sorted by status and due date.
          </p>
        </div>
      </div>
    </div>
  );
}
