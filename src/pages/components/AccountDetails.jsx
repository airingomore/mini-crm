import React, { useMemo, useState } from "react";
import { useCrm } from "../../state/CrmStore.jsx";
import Modal from "../../components/Modal.jsx";

const TABS = ["Overview", "Notes", "Contacts", "Opportunities", "Tasks"];

export default function AccountDetails({ account, onClose }) {
  const { state, updateAccount, deleteAccount, addAccountNote, addContact } = useCrm();
  const [tab, setTab] = useState("Overview");
  const [note, setNote] = useState("");

  const [createContactOpen, setCreateContactOpen] = useState(false);
  const [newContact, setNewContact] = useState({ name: "", email: "", phone: "" });

  const contacts = useMemo(() => {
    return (state.contacts ?? []).filter((c) => c.accountId === account.id);
  }, [state.contacts, account.id]);

  const opportunities = useMemo(() => {
    return (state.opportunities ?? []).filter((o) => o.accountId === account.id);
  }, [state.opportunities, account.id]);

  const tasks = useMemo(() => {
    const contactIds = new Set(contacts.map((c) => c.id));
    const oppIds = new Set(opportunities.map((o) => o.id));

    return (state.tasks ?? []).filter((t) => {
      if (t.relatedAccountId && t.relatedAccountId === account.id) return true;
      if (t.relatedContactId && contactIds.has(t.relatedContactId)) return true;
      if (t.relatedOpportunityId && oppIds.has(t.relatedOpportunityId)) return true;
      return false;
    });
  }, [state.tasks, account.id, contacts, opportunities]);

  const accountNotes = Array.isArray(account.notes) ? account.notes : [];

  function onAddNote() {
    const trimmed = note.trim();
    if (!trimmed) return;
    addAccountNote(account.id, trimmed);
    setNote("");
  }

  function resetNewContact() {
    setNewContact({ name: "", email: "", phone: "" });
  }

  function openCreateContact() {
    resetNewContact();
    setCreateContactOpen(true);
  }

  function closeCreateContact() {
    setCreateContactOpen(false);
    resetNewContact();
  }

  function onCreateContact(e) {
    e.preventDefault();
    const name = newContact.name.trim();
    if (!name) return;

    addContact({
      accountId: account.id,
      company: account.name,
      name,
      email: newContact.email.trim(),
      phone: newContact.phone.trim()
    });

    closeCreateContact();
  }

  function TabButton({ label }) {
    const active = tab === label;
    return (
      <button
        type="button"
        className={active ? "tab active" : "tab"}
        onClick={() => setTab(label)}
        aria-current={active ? "page" : undefined}
      >
        {label}
      </button>
    );
  }

  return (
    <div className="col">
      <div className="modalTop">
        <div>
          <div style={{ fontSize: 18 }}>{account.name}</div>
          <div className="muted small">
            {account.industry || "No industry"} · {contacts.length} contacts · {opportunities.length} opportunities
          </div>
        </div>

        <div className="row">
          <button
            className="btn danger"
            onClick={() => {
              deleteAccount(account.id);
              onClose();
            }}
            type="button"
          >
            Delete
          </button>
          <button className="btn" onClick={onClose} type="button">
            Close
          </button>
        </div>
      </div>

      <div className="tabs" style={{ marginTop: 12 }}>
        {TABS.map((t) => (
          <TabButton key={t} label={t} />
        ))}
      </div>

      {tab === "Overview" && (
        <div className="card" style={{ marginTop: 12 }}>
          <div className="muted small" style={{ marginBottom: 10 }}>
            Account fields
          </div>

          <div className="grid" style={{ gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <div style={{ gridColumn: "1 / 3" }}>
              <div className="label">Name</div>
              <input
                className="input"
                value={account.name || ""}
                onChange={(e) => updateAccount(account.id, { name: e.target.value })}
              />
            </div>

            <div>
              <div className="label">Industry</div>
              <input
                className="input"
                value={account.industry || ""}
                onChange={(e) => updateAccount(account.id, { industry: e.target.value })}
              />
            </div>

            <div>
              <div className="label">Website</div>
              <input
                className="input"
                value={account.website || ""}
                onChange={(e) => updateAccount(account.id, { website: e.target.value })}
              />
            </div>
          </div>
        </div>
      )}

      {tab === "Notes" && (
        <div className="card" style={{ marginTop: 12 }}>
          <div className="muted small" style={{ marginBottom: 10 }}>
            Notes
          </div>

          <div className="row">
            <input
              className="input"
              placeholder="Add a note..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
            <button className="btn primary" onClick={onAddNote} type="button">
              Add
            </button>
          </div>

          <div style={{ marginTop: 10 }}>
            {accountNotes.length === 0 && <div className="muted small">No notes yet</div>}
            {accountNotes.map((n, idx) => (
              <div key={idx} className="pill" style={{ margin: "6px 6px 0 0" }}>
                {n}
              </div>
            ))}
          </div>

          <p className="muted small" style={{ marginTop: 12 }}>
            Lead notes are moved here during conversion.
          </p>
        </div>
      )}

      {tab === "Contacts" && (
        <div className="card" style={{ marginTop: 12 }}>
          <div className="row" style={{ justifyContent: "space-between", marginBottom: 10 }}>
            <div className="row" style={{ gap: 10 }}>
              <div className="muted small">Contacts</div>
              <div className="pill">{contacts.length}</div>
            </div>

            <button className="btn primary" type="button" onClick={openCreateContact}>
              New contact
            </button>
          </div>

          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
              </tr>
            </thead>
            <tbody>
              {contacts.map((c) => (
                <tr key={c.id}>
                  <td>{c.name}</td>
                  <td className="muted">{c.email}</td>
                  <td className="muted">{c.phone}</td>
                </tr>
              ))}
              {contacts.length === 0 && (
                <tr>
                  <td colSpan={3} className="muted">
                    No contacts yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          <p className="muted small" style={{ marginTop: 10 }}>
            Contacts will also be accessible via Global Search later.
          </p>

          <Modal open={createContactOpen} onClose={closeCreateContact}>
            <div className="col">
              <div className="modalTop">
                <div>
                  <div style={{ fontSize: 18 }}>New contact</div>
                  <div className="muted small">Account: {account.name}</div>
                </div>

                <div className="row">
                  <button className="btn" type="button" onClick={closeCreateContact}>
                    Close
                  </button>
                </div>
              </div>

              <form
                className="grid"
                style={{ gridTemplateColumns: "1fr 1fr", marginTop: 12 }}
                onSubmit={onCreateContact}
              >
                <div style={{ gridColumn: "1 / 3" }}>
                  <div className="label">Name</div>
                  <input
                    className="input"
                    value={newContact.name}
                    onChange={(e) => setNewContact({ ...newContact, name: e.target.value })}
                    autoFocus
                  />
                </div>

                <div>
                  <div className="label">Email</div>
                  <input
                    className="input"
                    value={newContact.email}
                    onChange={(e) => setNewContact({ ...newContact, email: e.target.value })}
                  />
                </div>

                <div>
                  <div className="label">Phone</div>
                  <input
                    className="input"
                    value={newContact.phone}
                    onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })}
                  />
                </div>

                <div className="row" style={{ justifyContent: "flex-end", gridColumn: "1 / 3", marginTop: 6 }}>
                  <button className="btn primary" type="submit">
                    Create contact
                  </button>
                </div>
              </form>
            </div>
          </Modal>
        </div>
      )}

      {tab === "Opportunities" && (
        <div className="card" style={{ marginTop: 12 }}>
          <div className="row" style={{ justifyContent: "space-between", marginBottom: 10 }}>
            <div className="muted small">Opportunities</div>
            <div className="pill">{opportunities.length}</div>
          </div>

          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Stage</th>
                <th>Amount</th>
                <th>Close date</th>
              </tr>
            </thead>
            <tbody>
              {opportunities.map((o) => (
                <tr key={o.id}>
                  <td>{o.name}</td>
                  <td className="muted">{o.stage}</td>
                  <td className="muted">{Number(o.amount || 0)}€</td>
                  <td className="muted">{o.closeDate || ""}</td>
                </tr>
              ))}
              {opportunities.length === 0 && (
                <tr>
                  <td colSpan={4} className="muted">
                    No opportunities yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          <p className="muted small" style={{ marginTop: 10 }}>
            To edit opportunities, use the Opportunities pipeline for now.
          </p>
        </div>
      )}

      {tab === "Tasks" && (
        <div className="card" style={{ marginTop: 12 }}>
          <div className="row" style={{ justifyContent: "space-between", marginBottom: 10 }}>
            <div className="muted small">Tasks</div>
            <div className="pill">{tasks.length}</div>
          </div>

          <table className="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Due</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((t) => (
                <tr key={t.id}>
                  <td>{t.title}</td>
                  <td className="muted">{t.dueDate || ""}</td>
                  <td className="muted">{t.done ? "Done" : "Open"}</td>
                </tr>
              ))}
              {tasks.length === 0 && (
                <tr>
                  <td colSpan={3} className="muted">
                    No tasks yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
