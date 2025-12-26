import React, { useMemo, useState } from "react";
import { useCrm } from "../state/CrmStore.jsx";
import { LEAD_STATUSES } from "../state/demoData.js";
import Modal from "../components/Modal.jsx";
import LeadDetails from "./components/LeadDetails.jsx";

export default function Leads() {
  const { state, addLead } = useCrm();

  const [scope, setScope] = useState("mine"); // mine | all
  const [status, setStatus] = useState("All");
  const [q, setQ] = useState("");
  const [selectedId, setSelectedId] = useState(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
  name: "",
  company: "",
  industry: "",
  website: "",
  email: "",
  source: "Website",
  stage: "New",
  value: 0,
  nextStep: ""
});


  const currentUserId = state.currentUser?.id;

  const leads = useMemo(() => {
    const needle = q.trim().toLowerCase();

    let list = [...(state.leads ?? [])];

    if (scope === "mine" && currentUserId) {
      list = list.filter((l) => l.ownerId === currentUserId);
    }

    if (status !== "All") {
      list = list.filter((l) => l.stage === status);
    }

    if (needle) {
      list = list.filter((l) => {
        return (
          (l.name || "").toLowerCase().includes(needle) ||
          (l.company || "").toLowerCase().includes(needle) ||
          (l.email || "").toLowerCase().includes(needle) ||
          (l.source || "").toLowerCase().includes(needle) ||
          (l.ownerName || "").toLowerCase().includes(needle)
        );
      });
    }

    return list;
  }, [state.leads, scope, status, q, currentUserId]);

  const selectedLead = (state.leads ?? []).find((l) => l.id === selectedId) ?? null;

  function resetCreateForm() {
    setCreateForm({
     name: "",
  company: "",
  industry: "",
  website: "",
  email: "",
  source: "Website",
  stage: "New",
  value: 0,
  nextStep: ""
    });
  }

  function onCreateLeadSubmit(e) {
    e.preventDefault();

    const payload = {
      name: createForm.name.trim(),
      company: createForm.company.trim(),
      email: createForm.email.trim(),
      source: createForm.source,
      stage: createForm.stage,
      industry: createForm.industry.trim(),
website: createForm.website.trim(),
      value: Number(createForm.value) || 0,
      nextStep: createForm.nextStep.trim()
    };

    if (!payload.name) return;

    addLead(payload);
    setCreateOpen(false);
    resetCreateForm();
  }

  return (
    <div className="col">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div>
          <h1 className="h1">Leads</h1>
          <p className="h2">List view with details modal and Convert</p>
        </div>

        <div className="row">
          <div className="pill">Current user: {state.currentUser?.name || "User"}</div>
          <button className="btn primary" type="button" onClick={() => setCreateOpen(true)}>
            New lead
          </button>
        </div>
      </div>

      <div className="card">
        <div className="row" style={{ justifyContent: "space-between", marginBottom: 10 }}>
          <div className="row">
            <button className={scope === "mine" ? "btn primary" : "btn"} onClick={() => setScope("mine")} type="button">
              My Leads
            </button>
            <button className={scope === "all" ? "btn primary" : "btn"} onClick={() => setScope("all")} type="button">
              All Leads
            </button>

            <select className="select" style={{ width: 200 }} value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="All">All statuses</option>
              {LEAD_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="row">
            <input
              className="input"
              style={{ width: 320 }}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search leads..."
            />
            <div className="pill">{leads.length} results</div>
          </div>
        </div>

        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Company</th>
              <th>Status</th>
              <th>Owner</th>
              <th>Source</th>
              <th>Value</th>
              <th>Next step</th>
            </tr>
          </thead>
          <tbody>
            {leads.map((l) => (
              <tr
                key={l.id}
                style={{ cursor: "pointer" }}
                onClick={() => setSelectedId(l.id)}
                title="Open lead details"
              >
                <td>{l.name}</td>
                <td className="muted">{l.company}</td>
                <td className="muted">{l.stage}</td>
                <td className="muted">{l.ownerName}</td>
                <td className="muted">{l.source}</td>
                <td className="muted">{Number(l.value || 0)}€</td>
                <td className="muted">{l.nextStep || ""}</td>
              </tr>
            ))}

            {leads.length === 0 && (
              <tr>
                <td colSpan={7} className="muted">
                  No leads found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal open={!!selectedLead} onClose={() => setSelectedId(null)}>
        {selectedLead && <LeadDetails lead={selectedLead} onClose={() => setSelectedId(null)} />}
      </Modal>

      <Modal
        open={createOpen}
        onClose={() => {
          setCreateOpen(false);
          resetCreateForm();
        }}
      >
        <div className="col">
          <div className="modalTop">
            <div>
              <div style={{ fontSize: 18 }}>New lead</div>
              <div className="muted small">Owner will be assigned to the current user</div>
            </div>

            <div className="row">
              <button
                className="btn"
                type="button"
                onClick={() => {
                  setCreateOpen(false);
                  resetCreateForm();
                }}
              >
                Close
              </button>
            </div>
          </div>

          <form className="grid" style={{ gridTemplateColumns: "1fr 1fr", marginTop: 12 }} onSubmit={onCreateLeadSubmit}>
            <div style={{ gridColumn: "1 / 3" }}>
              <div className="label">Name</div>
              <input
                className="input"
                value={createForm.name}
                onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
                autoFocus
              />
            </div>

            <div>
              <div className="label">Company</div>
              <input
                className="input"
                value={createForm.company}
                onChange={(e) => setCreateForm({ ...createForm, company: e.target.value })}
              />
            </div>

            <div>
              <div className="label">Email</div>
              <input
                className="input"
                value={createForm.email}
                onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
              />
            </div>

            <div>
              <div className="label">Source</div>
              <select className="select" value={createForm.source} onChange={(e) => setCreateForm({ ...createForm, source: e.target.value })}>
                <option>Website</option>
                <option>LinkedIn</option>
                <option>Referral</option>
                <option>Inbound</option>
                <option>Event</option>
              </select>
            </div>

            <div>
              <div className="label">Status</div>
              <select className="select" value={createForm.stage} onChange={(e) => setCreateForm({ ...createForm, stage: e.target.value })}>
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
                value={createForm.value}
                onChange={(e) => setCreateForm({ ...createForm, value: e.target.value })}
              />
            </div>

            <div>
              <div className="label">Next step</div>
              <input
                className="input"
                value={createForm.nextStep}
                onChange={(e) => setCreateForm({ ...createForm, nextStep: e.target.value })}
              />
            </div>

            <div className="row" style={{ justifyContent: "flex-end", gridColumn: "1 / 3", marginTop: 6 }}>
              <button className="btn primary" type="submit">
                Create
              </button>
            </div>
          </form>
        </div>
      </Modal>
    </div>
  );
}
