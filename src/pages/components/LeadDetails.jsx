import React, { useState } from "react";
import { useCrm } from "../../state/CrmStore.jsx";
import { LEAD_STATUSES } from "../../state/demoData.js";

export default function LeadDetails({ lead, onClose }) {
  const { state, updateLead, deleteLead, addLeadNote, convertLead } = useCrm();
  const [note, setNote] = useState("");

  function onAddNote() {
    const trimmed = note.trim();
    if (!trimmed) return;
    addLeadNote(lead.id, trimmed);
    setNote("");
  }

  function onConvert() {
    convertLead(lead.id);
    onClose();
  }

  function onDelete() {
    deleteLead(lead.id);
    onClose();
  }

  return (
    <div className="col">
      <div className="modalTop">
        <div>
          <div style={{ fontSize: 18 }}>{lead.name}</div>
          <div className="muted small">
            {lead.company || "No company"} · Owner: {lead.ownerName || "Unknown"}
          </div>
        </div>

        <div className="row">
          <button className="btn primary" onClick={onConvert} type="button">
            Convert
          </button>
          <button className="btn danger" onClick={onDelete} type="button">
            Delete
          </button>
          <button className="btn" onClick={onClose} type="button">
            Close
          </button>
        </div>
      </div>

      <div className="grid" style={{ gridTemplateColumns: "1fr 1fr", marginTop: 12 }}>
        <div className="card">
          <div className="muted small" style={{ marginBottom: 10 }}>
            Lead details
          </div>

          <div className="grid" style={{ gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <div style={{ gridColumn: "1 / 3" }}>
              <div className="label">Name</div>
              <input
                className="input"
                value={lead.name || ""}
                onChange={(e) => updateLead(lead.id, { name: e.target.value })}
              />
            </div>

            <div>
              <div className="label">Company</div>
              <input
                className="input"
                value={lead.company || ""}
                onChange={(e) => updateLead(lead.id, { company: e.target.value })}
              />
            </div>

            <div>
              <div className="label">Email</div>
              <input
                className="input"
                value={lead.email || ""}
                onChange={(e) => updateLead(lead.id, { email: e.target.value })}
              />
            </div>

            <div>
              <div className="label">Industry</div>
              <input
                className="input"
                value={lead.industry || ""}
                onChange={(e) => updateLead(lead.id, { industry: e.target.value })}
              />
            </div>

            <div>
              <div className="label">Website</div>
              <input
                className="input"
                value={lead.website || ""}
                onChange={(e) => updateLead(lead.id, { website: e.target.value })}
              />
            </div>

            <div>
              <div className="label">Status</div>
              <select
                className="select"
                value={lead.stage || "New"}
                onChange={(e) => updateLead(lead.id, { stage: e.target.value })}
              >
                {LEAD_STATUSES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <div className="label">Value estimate (€)</div>
              <input
                className="input"
                type="number"
                value={Number(lead.value || 0)}
                onChange={(e) => updateLead(lead.id, { value: Number(e.target.value) || 0 })}
              />
            </div>

            <div style={{ gridColumn: "1 / 3" }}>
              <div className="label">Next step</div>
              <input
                className="input"
                value={lead.nextStep || ""}
                onChange={(e) => updateLead(lead.id, { nextStep: e.target.value })}
              />
            </div>

            <div style={{ gridColumn: "1 / 3" }}>
              <div className="label">Owner (Phase 0)</div>
              <select
                className="select"
                value={lead.ownerId || state.currentUser?.id || "u1"}
                onChange={(e) => {
                  const ownerId = e.target.value;
                  const ownerName =
                    ownerId === (state.currentUser?.id || "u1") ? state.currentUser?.name || "User" : "Alex";
                  updateLead(lead.id, { ownerId, ownerName });
                }}
              >
                <option value={state.currentUser?.id || "u1"}>{state.currentUser?.name || "User"}</option>
                <option value="u2">Alex</option>
              </select>
            </div>
          </div>
        </div>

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
            {(lead.notes ?? []).length === 0 && <div className="muted small">No notes yet</div>}
            {(lead.notes ?? []).map((n, idx) => (
              <div key={idx} className="pill" style={{ margin: "6px 6px 0 0" }}>
                {n}
              </div>
            ))}
          </div>

          <p className="muted small" style={{ marginTop: 12 }}>
            Convert creates an Account, a Contact, an Opportunity (Prospecting) and a follow up Task for tomorrow. Lead notes are moved to the Account.
          </p>
        </div>
      </div>
    </div>
  );
}
