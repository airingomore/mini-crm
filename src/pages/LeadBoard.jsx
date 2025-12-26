import React, { useMemo, useState } from "react";
import { useCrm } from "../state/CrmStore.jsx";
import { PIPELINE_STAGES } from "../state/demoData.js";
import Modal from "../components/Modal.jsx";
import LeadDetails from "./components/LeadDetails.jsx";
import LeadForm from "./components/LeadForm.jsx";

export default function Pipeline() {
  const { state, updateLead, deleteLead } = useCrm();
  const [selectedLeadId, setSelectedLeadId] = useState(null);
  const [dragOverStage, setDragOverStage] = useState(null);
  const [q, setQ] = useState("");

  const leadsByStage = useMemo(() => {
    const needle = q.trim().toLowerCase();

    const filtered = !needle
      ? state.leads
      : state.leads.filter((l) => {
          return (
            l.name.toLowerCase().includes(needle) ||
            (l.company ?? "").toLowerCase().includes(needle) ||
            (l.email ?? "").toLowerCase().includes(needle) ||
            (l.source ?? "").toLowerCase().includes(needle)
          );
        });

    const map = new Map();
    for (const s of PIPELINE_STAGES) map.set(s, []);
    for (const lead of filtered) {
      const stage = PIPELINE_STAGES.includes(lead.stage) ? lead.stage : "New";
      map.get(stage).push(lead);
    }
    return map;
  }, [state.leads, q]);

  function onDragStart(e, leadId) {
    e.dataTransfer.setData("text/plain", leadId);
    e.dataTransfer.effectAllowed = "move";
  }

  function onDrop(e, stage) {
    e.preventDefault();
    const leadId = e.dataTransfer.getData("text/plain");
    if (!leadId) return;
    updateLead(leadId, { stage });
    setDragOverStage(null);
  }

  function onDragOver(e, stage) {
    e.preventDefault();
    setDragOverStage(stage);
  }

  function onDragLeave(stage) {
    if (dragOverStage === stage) setDragOverStage(null);
  }

  const selectedLead = state.leads.find((l) => l.id === selectedLeadId) ?? null;

  return (
    <div className="col">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div>
          <h1 className="h1">Lead board</h1>
          <p className="h2">Drag leads across lead status</p>
        </div>

        <div className="row">
          <input
            className="input"
            style={{ width: 320 }}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search leads..."
          />
        </div>
      </div>

      <div className="grid" style={{ gridTemplateColumns: "1fr" }}>
        <div className="card">
          <div className="row" style={{ justifyContent: "space-between", marginBottom: 10 }}>
            <div className="muted small">Add lead</div>
            <div className="pill">Click a card to open details</div>
          </div>
          <LeadForm />
        </div>

        <div className="kanban">
          {PIPELINE_STAGES.map((stage) => {
            const leads = leadsByStage.get(stage) ?? [];
            return (
              <div className="column" key={stage}>
                <div className="columnHeader">
                  <div className="columnTitle">{stage}</div>
                  <div className="pill">{leads.length}</div>
                </div>

                <div
                  className={`dropZone ${dragOverStage === stage ? "over" : ""}`}
                  onDrop={(e) => onDrop(e, stage)}
                  onDragOver={(e) => onDragOver(e, stage)}
                  onDragLeave={() => onDragLeave(stage)}
                >
                  {leads.map((lead) => (
                    <div
                      key={lead.id}
                      className="leadCard"
                      draggable
                      onDragStart={(e) => onDragStart(e, lead.id)}
                      onClick={() => setSelectedLeadId(lead.id)}
                      title="Click to open details"
                    >
                      <p className="leadTitle">{lead.name}</p>
                      <div className="leadMeta">
                        <span>{lead.company}</span>
                        <span>{Number(lead.value || 0)}€</span>
                        <span>{lead.source || "Unknown"}</span>
                      </div>
                    </div>
                  ))}
                  {leads.length === 0 && <div className="muted small">Drop leads here</div>}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <Modal open={!!selectedLead} onClose={() => setSelectedLeadId(null)}>
        {selectedLead && (
          <div className="col">
            <div className="modalTop">
              <div>
                <div style={{ fontSize: 18 }}>{selectedLead.name}</div>
                <div className="muted small">{selectedLead.company}</div>
              </div>

              <div className="row">
                <button
                  className="btn danger"
                  onClick={() => {
                    deleteLead(selectedLead.id);
                    setSelectedLeadId(null);
                  }}
                  type="button"
                >
                  Delete lead
                </button>
                <button className="btn" onClick={() => setSelectedLeadId(null)} type="button">
                  Close
                </button>
              </div>
            </div>

            <LeadDetails lead={selectedLead} />
          </div>
        )}
      </Modal>
    </div>
  );
}
