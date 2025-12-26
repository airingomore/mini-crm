import React, { useMemo, useState } from "react";
import { useCrm } from "../state/CrmStore.jsx";

export default function Contacts() {
  const { state, addContact, deleteContact } = useCrm();
  const [q, setQ] = useState("");
  const [form, setForm] = useState({ name: "", company: "", email: "", phone: "" });

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return state.contacts;

    return state.contacts.filter((c) => {
      return (
        c.name.toLowerCase().includes(needle) ||
        (c.company ?? "").toLowerCase().includes(needle) ||
        (c.email ?? "").toLowerCase().includes(needle) ||
        (c.phone ?? "").toLowerCase().includes(needle)
      );
    });
  }, [state.contacts, q]);

  function onSubmit(e) {
    e.preventDefault();
    if (!form.name.trim()) return;

    addContact({
      name: form.name.trim(),
      company: form.company.trim(),
      email: form.email.trim(),
      phone: form.phone.trim()
    });

    setForm({ name: "", company: "", email: "", phone: "" });
  }

  return (
    <div className="col">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div>
          <h1 className="h1">Contacts</h1>
          <p className="h2">People and companies you work with</p>
        </div>

        <div style={{ width: 320 }}>
          <input
            className="input"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search contacts..."
          />
        </div>
      </div>

      <div className="grid" style={{ gridTemplateColumns: "1fr 1.2fr" }}>
        <div className="card">
          <div className="muted small" style={{ marginBottom: 10 }}>
            Add contact
          </div>

          <form className="col" onSubmit={onSubmit}>
            <div>
              <div className="label">Name</div>
              <input
                className="input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div>
              <div className="label">Company</div>
              <input
                className="input"
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
              />
            </div>

            <div className="row">
              <div style={{ flex: 1 }}>
                <div className="label">Email</div>
                <input
                  className="input"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>

              <div style={{ flex: 1 }}>
                <div className="label">Phone</div>
                <input
                  className="input"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>
            </div>

            <button className="btn primary" type="submit">
              Add contact
            </button>
          </form>
        </div>

        <div className="card">
          <div className="row" style={{ justifyContent: "space-between", marginBottom: 10 }}>
            <div className="muted small">All contacts</div>
            <div className="pill">{filtered.length} shown</div>
          </div>

          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Company</th>
                <th>Email</th>
                <th>Phone</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.id}>
                  <td>{c.name}</td>
                  <td className="muted">{c.company}</td>
                  <td className="muted">{c.email}</td>
                  <td className="muted">{c.phone}</td>
                  <td style={{ width: 110 }}>
                    <button className="btn danger" onClick={() => deleteContact(c.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}

              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="muted">
                    No contacts found
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          <p className="muted small" style={{ marginTop: 10 }}>
            Editing can be added next (modal or inline).
          </p>
        </div>
      </div>
    </div>
  );
}
