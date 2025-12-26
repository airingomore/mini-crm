import React, { useMemo } from "react";
import { useCrm } from "../state/CrmStore.jsx";

export default function Dashboard() {
  const { state } = useCrm();

  const metrics = useMemo(() => {
    const totalLeads = state.leads.length;
    const totalContacts = state.contacts.length;
    const openTasks = state.tasks.filter((t) => !t.done).length;

    const pipelineValue = state.leads
      .filter((l) => l.stage !== "Won" && l.stage !== "Lost")
      .reduce((sum, l) => sum + (Number(l.value) || 0), 0);

    const wonValue = state.leads
      .filter((l) => l.stage === "Won")
      .reduce((sum, l) => sum + (Number(l.value) || 0), 0);

    return { totalLeads, totalContacts, openTasks, pipelineValue, wonValue };
  }, [state]);

  return (
    <div className="col">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div>
          <h1 className="h1">Dashboard</h1>
          <p className="h2">A simple overview of your CRM</p>
        </div>
        <div className="pill">Local mode (localStorage)</div>
      </div>

      <div className="grid" style={{ gridTemplateColumns: "repeat(5, minmax(0, 1fr))" }}>
        <div className="card">
          <div className="muted small">Leads</div>
          <div style={{ fontSize: 24, marginTop: 6 }}>{metrics.totalLeads}</div>
        </div>
        <div className="card">
          <div className="muted small">Contacts</div>
          <div style={{ fontSize: 24, marginTop: 6 }}>{metrics.totalContacts}</div>
        </div>
        <div className="card">
          <div className="muted small">Open tasks</div>
          <div style={{ fontSize: 24, marginTop: 6 }}>{metrics.openTasks}</div>
        </div>
        <div className="card">
          <div className="muted small">Open pipeline value</div>
          <div style={{ fontSize: 24, marginTop: 6 }}>{metrics.pipelineValue}€</div>
        </div>
        <div className="card">
          <div className="muted small">Won value</div>
          <div style={{ fontSize: 24, marginTop: 6 }}>{metrics.wonValue}€</div>
        </div>
      </div>

      <div className="card">
        <div className="row" style={{ justifyContent: "space-between" }}>
          <div>
            <div className="muted small">Next actions</div>
            <div style={{ marginTop: 6 }}>Go to Pipeline and drag leads across stages.</div>
          </div>
          <div className="row">
            <span className="pill">Add tasks to stay on track</span>
          </div>
        </div>
      </div>
    </div>
  );
}
