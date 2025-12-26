import React, { useMemo, useState } from "react";
import { useCrm } from "../../state/CrmStore.jsx";
import { OPPORTUNITY_STAGES } from "../../state/demoData.js";

export default function OpportunityForm() {
  const { state, addOpportunity } = useCrm();

  const accounts = useMemo(() => {
    return [...state.accounts].sort((a, b) => (a.name || "").localeCompare(b.name || ""));
  }, [state.accounts]);

  const [form, setForm] = useState({
    accountId: accounts[0]?.id || "",
    name: "",
    amount: 0,
    stage: OPPORTUNITY_STAGES[0],
    closeDate: "",
    source: "Website",
    nextStep: ""
  });

  function onSubmit(e) {
    e.preventDefault();
    if (!form.accountId) return;
    if (!form.name.trim()) return;

    addOpportunity({
      accountId: form.accountId,
      primaryContactId: "",
      name: form.name.trim(),
      amount: Number(form.amount) || 0,
      stage: form.stage,
      closeDate: form.closeDate || "",
      source: form.source,
      nextStep: form.nextStep.trim()
    });

    setForm({
      accountId: accounts[0]?.id || "",
      name: "",
      amount: 0,
      stage: OPPORTUNITY_STAGES[0],
      closeDate: "",
      source: "Website",
      nextStep: ""
    });
  }

  return (
    <form className="grid" style={{ gridTemplateColumns: "220px 1fr 140px 180px 160px" }} onSubmit={onSubmit}>
      <select className="select" value={form.accountId} onChange={(e) => setForm({ ...form, accountId: e.target.value })}>
        <option value="">Pick account...</option>
        {accounts.map((a) => (
          <option key={a.id} value={a.id}>
            {a.name}
          </option>
        ))}
      </select>

      <input
        className="input"
        placeholder="Opportunity name"
        value={form.name}
        onChange={(e) => setForm({ ...form, name: e.target.value })}
      />

      <input
        className="input"
        type="number"
        placeholder="Amount (€)"
        value={form.amount}
        onChange={(e) => setForm({ ...form, amount: e.target.value })}
      />

      <select className="select" value={form.stage} onChange={(e) => setForm({ ...form, stage: e.target.value })}>
        {OPPORTUNITY_STAGES.map((s) => (
          <option key={s}>{s}</option>
        ))}
      </select>

      <input
        className="input"
        type="date"
        value={form.closeDate}
        onChange={(e) => setForm({ ...form, closeDate: e.target.value })}
      />

      <div style={{ gridColumn: "1 / 5" }}>
        <input
          className="input"
          placeholder="Next step (optional)"
          value={form.nextStep}
          onChange={(e) => setForm({ ...form, nextStep: e.target.value })}
        />
      </div>

      <button className="btn primary" type="submit">
        Add
      </button>
    </form>
  );
}
