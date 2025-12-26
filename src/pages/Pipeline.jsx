import React, { useMemo, useState } from "react";
import { useCrm } from "../state/CrmStore.jsx";
import { OPPORTUNITY_STAGES } from "../state/demoData.js";
import Modal from "../components/Modal.jsx";
import OpportunityForm from "./components/OpportunityForm.jsx";
import OpportunityDetails from "./components/OpportunityDetails.jsx";

export default function Pipeline() {
  const { state, updateOpportunity, deleteOpportunity } = useCrm();
  const [selectedOppId, setSelectedOppId] = useState(null);
  const [dragOverStage, setDragOverStage] = useState(null);
  const [q, setQ] = useState("");

  const accountsById = useMemo(() => {
    const m = new Map();
    for (const a of state.accounts) m.set(a.id, a);
    return m;
  }, [state.accounts]);

  const oppsByStage = useMemo(() => {
    const needle = q.trim().toLowerCase();

    const filtered = !needle
      ? state.opportunities
      : state.opportunities.filter((o) => {
          const accountName = accountsById.get(o.accountId)?.name || "";
          return (
            (o.name || "").toLowerCase().includes(needle) ||
            (o.source || "").toLowerCase().includes(needle) ||
            accountName.toLowerCase().includes(needle)
          );
        });

    const map = new Map();
    for (const s of OPPORTUNITY_STAGES) map.set(s, []);
    for (const opp of filtered) {
      const stage = OPPORTUNITY_STAGES.includes(opp.stage) ? opp.stage : OPPORTUNITY_STAGES[0];
      map.get(stage).push(opp);
    }
    return map;
  }, [state.opportunities, q, accountsById]);

  function onDragStart(e, oppId) {
    e.dataTransfer.setData("text/plain", oppId);
    e.dataTransfer.effectAllowed = "move";
  }

  function onDrop(e, stage) {
    e.preventDefault();
    const oppId = e.dataTransfer.getData("text/plain");
    if (!oppId) return;
    updateOpportunity(oppId, { stage });
    setDragOverStage(null);
  }

  function onDragOver(e, stage) {
    e.preventDefault();
    setDragOverStage(stage);
  }

  function onDragLeave(stage) {
    if (dragOverStage === stage) setDragOverStage(null);
  }

  const selectedOpp = state.opportunities.find((o) => o.id === selectedOppId) ?? null;
  const selectedAccountName = selectedOpp ? accountsById.get(selectedOpp.accountId)?.name || "" : "";

  return (
    <div className="col">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div>
          <h1 className="h1">Opportunities</h1>
          <p className="h2">Drag opportunities across stages</p>
        </div>

        <div className="row">
          <input
            className="input"
            style={{ width: 320 }}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search opportunities..."
          />
        </div>
      </div>

      <div className="grid" style={{ gridTemplateColumns: "1fr" }}>
        <div className="card">
          <div className="row" style={{ justifyContent: "space-between", marginBottom: 10 }}>
            <div className="muted small">Create opportunity</div>
            <div className="pill">Click a card to open details</div>
          </div>
          <OpportunityForm />
        </div>

        <div className="kanban">
          {OPPORTUNITY_STAGES.map((stage) => {
            const opps = oppsByStage.get(stage) ?? [];
            return (
              <div className="column" key={stage}>
                <div className="columnHeader">
                  <div className="columnTitle">{stage}</div>
                  <div className="pill">{opps.length}</div>
                </div>

                <div
                  className={`dropZone ${dragOverStage === stage ? "over" : ""}`}
                  onDrop={(e) => onDrop(e, stage)}
                  onDragOver={(e) => onDragOver(e, stage)}
                  onDragLeave={() => onDragLeave(stage)}
                >
                  {opps.map((o) => {
                    const accountName = accountsById.get(o.accountId)?.name || "No account";
                    return (
                      <div
                        key={o.id}
                        className="leadCard"
                        draggable
                        onDragStart={(e) => onDragStart(e, o.id)}
                        onClick={() => setSelectedOppId(o.id)}
                        title="Click to open details"
                      >
                        <p className="leadTitle">{o.name}</p>
                        <div className="leadMeta">
                          <span>{accountName}</span>
                          <span>{Number(o.amount || 0)}€</span>
                          <span>{o.closeDate || "No close date"}</span>
                        </div>
                      </div>
                    );
                  })}
                  {opps.length === 0 && <div className="muted small">Drop opportunities here</div>}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <Modal open={!!selectedOpp} onClose={() => setSelectedOppId(null)}>
        {selectedOpp && (
          <div className="col">
            <div className="modalTop">
              <div>
                <div style={{ fontSize: 18 }}>{selectedOpp.name}</div>
                <div className="muted small">{selectedAccountName}</div>
              </div>

              <div className="row">
                <button
                  className="btn danger"
                  onClick={() => {
                    deleteOpportunity(selectedOpp.id);
                    setSelectedOppId(null);
                  }}
                  type="button"
                >
                  Delete
                </button>
                <button className="btn" onClick={() => setSelectedOppId(null)} type="button">
                  Close
                </button>
              </div>
            </div>

            <OpportunityDetails opportunity={selectedOpp} />
          </div>
        )}
      </Modal>
    </div>
  );
}
