import React, { useMemo, useState } from "react";
import { useCrm } from "../../state/CrmStore.jsx";
import { OPPORTUNITY_STAGES } from "../../state/demoData.js";

export default function OpportunityDetails({ opportunity }) {
  const { state, updateOpportunity, addOpportunityNote, addTask } = useCrm();
  const [note, setNote] = useState("");
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDue, setTaskDue] = useState("");

  const accounts = useMemo(() => {
    return [...(state.accounts ?? [])].sort((a, b) => (a.name || "").localeCompare(b.name || ""));
  }, [state.accounts]);

  const relatedTasks = useMemo(() => {
    return (state.tasks ?? [])
      .filter((t) => t.relatedOpportunityId === opportunity.id)
      .sort((a, b) => (a.dueDate || "").localeCompare(b.dueDate || ""));
  }, [state.tasks, opportunity.id]);

  function onAddNote() {
    const trimmed = note.trim();
    if (!trimmed) return;
    addOpportunityNote(opportunity.id, trimmed);
    setNote("");
  }

  function onCreateTask() {
    const title = taskTitle.trim();
    if (!title) return;
    addTask({ title, dueDate: taskDue || "", relatedOpportunityId: opportunity.id });
    setTaskTitle("");
    setTaskDue("");
  }

  return (
    <div className="grid" style={{ gridTemplateColumns: "1fr 1fr", marginTop: 12 }}>
      <div className="card">
        <div className="muted small" style={{ marginBottom: 10 }}>
          Details
        </div>

        <div className="grid" style={{ gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <div style={{ gridColumn: "1 / 3" }}>
            <div className="label">Opportunity name</div>
            <input
              className="input"
              value={opportunity.name}
              onChange={(e) => updateOpportunity(opportunity.id, { name: e.target.value })}
            />
          </div>

          <div>
            <div className="label">Account</div>
            <select
              className="select"
              value={opportunity.accountId}
              onChange={(e) => updateOpportunity(opportunity.id, { accountId: e.target.value })}
            >
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="label">Stage</div>
            <select
              className="select"
              value={opportunity.stage}
              onChange={(e) => updateOpportunity(opportunity.id, { stage: e.target.value })}
            >
              {OPPORTUNITY_STAGES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>

          <div>
            <div className="label">Amount (€)</div>
            <input
              className="input"
              type="number"
              value={Number(opportunity.amount || 0)}
              onChange={(e) => updateOpportunity(opportunity.id, { amount: Number(e.target.value) || 0 })}
            />
          </div>

          <div>
            <div className="label">Close date</div>
            <input
              className="input"
              type="date"
              value={opportunity.closeDate || ""}
              onChange={(e) => updateOpportunity(opportunity.id, { closeDate: e.target.value })}
            />
          </div>

          <div style={{ gridColumn: "1 / 3" }}>
            <div className="label">Next step</div>
            <input
              className="input"
              value={opportunity.nextStep || ""}
              onChange={(e) => updateOpportunity(opportunity.id, { nextStep: e.target.value })}
            />
          </div>
        </div>
      </div>

      <div className="col">
        <div className="card">
          <div className="muted small" style={{ marginBottom: 10 }}>
            Notes
          </div>

          <div className="row">
            <input className="input" placeholder="Add a note..." value={note} onChange={(e) => setNote(e.target.value)} />
            <button className="btn primary" onClick={onAddNote} type="button">
              Add
            </button>
          </div>

          <div style={{ marginTop: 10 }}>
            {(opportunity.notes ?? []).length === 0 && <div className="muted small">No notes yet</div>}
            {(opportunity.notes ?? []).map((n, idx) => (
              <div key={idx} className="pill" style={{ margin: "6px 6px 0 0" }}>
                {n}
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="muted small" style={{ marginBottom: 10 }}>
            Related tasks
          </div>

          <div className="grid" style={{ gridTemplateColumns: "1fr 160px 110px", gap: 10 }}>
            <input
              className="input"
              placeholder="Task title"
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
            />
            <input className="input" type="date" value={taskDue} onChange={(e) => setTaskDue(e.target.value)} />
            <button className="btn primary" onClick={onCreateTask} type="button">
              Create
            </button>
          </div>

          <div style={{ marginTop: 10 }}>
            {relatedTasks.length === 0 && <div className="muted small">No tasks for this opportunity</div>}
            {relatedTasks.map((t) => (
              <div key={t.id} className="row" style={{ justifyContent: "space-between", marginTop: 8 }}>
                <div>
                  <div>{t.title}</div>
                  <div className="muted small">{t.dueDate ? `Due ${t.dueDate}` : "No due date"}</div>
                </div>
                <span className="pill">{t.done ? "Done" : "Open"}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
