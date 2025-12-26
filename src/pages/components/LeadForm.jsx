import React, { useState } from "react";
import { useCrm } from "../../state/CrmStore.jsx";

export default function LeadForm() {
  const { addLead } = useCrm();

  const [form, setForm] = useState({
    name: "",
    company: "",
    email: "",
    source: "Website",
    value: 0,
    nextStep: ""
  });

  function onSubmit(e) {
    e.preventDefault();
    if (!form.name.trim()) return;

    addLead({
      name: form.name.trim(),
      company: form.company.trim(),
      email: form.email.trim(),
      source: form.source,
      value: Number(form.value) || 0,
      nextStep: form.nextStep.trim()
    });

    setForm({ name: "", company: "", email: "", source: "Website", value: 0, nextStep: "" });
  }

  return (
    <form
      className="grid"
      style={{ gridTemplateColumns: "1fr 1fr 1fr 140px 160px" }}
      onSubmit={onSubmit}
    >
      <input
        className="input"
        placeholder="Name"
        value={form.name}
        onChange={(e) => setForm({ ...form, name: e.target.value })}
      />
      <input
        className="input"
        placeholder="Company"
        value={form.company}
        onChange={(e) => setForm({ ...form, company: e.target.value })}
      />
      <input
        className="input"
        placeholder="Email"
        value={form.email}
        onChange={(e) => setForm({ ...form, email: e.target.value })}
      />
      <input
        className="input"
        placeholder="Value (€)"
        type="number"
        value={form.value}
        onChange={(e) => setForm({ ...form, value: e.target.value })}
      />
      
      <select
        className="select"
        value={form.source}
        onChange={(e) => setForm({ ...form, source: e.target.value })}
      >
        <option>Website</option>
        <option>LinkedIn</option>
        <option>Referral</option>
        <option>Inbound</option>
        <option>Event</option>
      </select>

      <div style={{ gridColumn: "1 / 5" }}>
        <input
          className="input"
          placeholder="Next step (optional)"
          value={form.nextStep}
          onChange={(e) => setForm({ ...form, nextStep: e.target.value })}
        />
      </div>
      

      <button className="btn primary" type="submit">
        Add lead
      </button>
    </form>
  );
}
