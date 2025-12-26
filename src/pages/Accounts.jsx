import React, { useMemo, useState } from "react";
import { useCrm } from "../state/CrmStore.jsx";
import Modal from "../components/Modal.jsx";
import AccountDetails from "./components/AccountDetails.jsx";

export default function Accounts() {
  const { state, addAccount } = useCrm();

  const [q, setQ] = useState("");
  const [selectedId, setSelectedId] = useState(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({ name: "", industry: "", website: "" });

  const accounts = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = [...(state.accounts ?? [])];
    if (!needle) return list;

    return list.filter((a) => {
      return (
        (a.name || "").toLowerCase().includes(needle) ||
        (a.industry || "").toLowerCase().includes(needle) ||
        (a.website || "").toLowerCase().includes(needle)
      );
    });
  }, [state.accounts, q]);

  const selected = (state.accounts ?? []).find((a) => a.id === selectedId) ?? null;

  function resetCreateForm() {
    setCreateForm({ name: "", industry: "", website: "" });
  }

  function onCreateAccountSubmit(e) {
    e.preventDefault();
    const name = createForm.name.trim();
    if (!name) return;

    addAccount({
      name,
      industry: createForm.industry.trim(),
      website: createForm.website.trim(),
      notes: []
    });

    setCreateOpen(false);
    resetCreateForm();
  }

  return (
    <div className="col">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div>
          <h1 className="h1">Accounts</h1>
          <p className="h2">List view with related lists and notes</p>
        </div>

        <div className="row">
          <input
            className="input"
            style={{ width: 320 }}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search accounts..."
          />
          <button className="btn primary" type="button" onClick={() => setCreateOpen(true)}>
            New account
          </button>
        </div>
      </div>

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Industry</th>
              <th>Website</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            {accounts.map((a) => (
              <tr
                key={a.id}
                style={{ cursor: "pointer" }}
                onClick={() => setSelectedId(a.id)}
                title="Open account"
              >
                <td>{a.name}</td>
                <td className="muted">{a.industry || ""}</td>
                <td className="muted">{a.website || ""}</td>
                <td className="muted">{Array.isArray(a.notes) ? a.notes.length : 0}</td>
              </tr>
            ))}

            {accounts.length === 0 && (
              <tr>
                <td colSpan={4} className="muted">
                  No accounts found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal open={!!selected} onClose={() => setSelectedId(null)}>
        {selected && <AccountDetails account={selected} onClose={() => setSelectedId(null)} />}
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
              <div style={{ fontSize: 18 }}>New account</div>
              <div className="muted small">Create an account to group contacts, opportunities, tasks and notes</div>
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

          <form className="grid" style={{ gridTemplateColumns: "1fr 1fr", marginTop: 12 }} onSubmit={onCreateAccountSubmit}>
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
              <div className="label">Industry</div>
              <input
                className="input"
                value={createForm.industry}
                onChange={(e) => setCreateForm({ ...createForm, industry: e.target.value })}
              />
            </div>

            <div>
              <div className="label">Website</div>
              <input
                className="input"
                value={createForm.website}
                onChange={(e) => setCreateForm({ ...createForm, website: e.target.value })}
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
