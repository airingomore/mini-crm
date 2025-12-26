import React, { createContext, useContext, useEffect, useMemo, useReducer } from "react";
import { createDemoState, OPPORTUNITY_STAGES } from "./demoData.js";

const STORAGE_KEY = "mini_crm_v4";

function safeLoad() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function safeSave(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}

function uid(prefix) {
  return `${prefix}_${Math.random().toString(16).slice(2)}_${Date.now().toString(16)}`;
}

function isoDateDaysFromNow(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function normalizeNotes(value) {
  if (Array.isArray(value)) return value.filter(Boolean);
  if (typeof value === "string" && value.trim()) return [value.trim()];
  return [];
}

const initialState = safeLoad() ?? createDemoState();

function reducer(state, action) {
  switch (action.type) {
    case "RESET_DEMO":
      return createDemoState();

    // Accounts
    case "ACCOUNT_ADD": {
      const payload = action.payload || {};
      const account = {
        id: uid("a"),
        name: payload.name || "Untitled account",
        website: payload.website || "",
        industry: payload.industry || "",
        notes: normalizeNotes(payload.notes),
        ...payload
      };
      account.notes = normalizeNotes(account.notes);
      return { ...state, accounts: [account, ...(state.accounts ?? [])] };
    }

    case "ACCOUNT_UPDATE": {
      const { id, patch } = action.payload;
      return {
        ...state,
        accounts: (state.accounts ?? []).map((a) => (a.id === id ? { ...a, ...patch } : a))
      };
    }

    case "ACCOUNT_ADD_NOTE": {
      const { id, note } = action.payload;
      const trimmed = (note || "").trim();
      if (!trimmed) return state;

      return {
        ...state,
        accounts: (state.accounts ?? []).map((a) => {
          if (a.id !== id) return a;
          const currentNotes = normalizeNotes(a.notes);
          return { ...a, notes: [...currentNotes, trimmed] };
        })
      };
    }

    case "ACCOUNT_DELETE": {
      const id = action.payload.id;

      const contactsToDelete = new Set((state.contacts ?? []).filter((c) => c.accountId === id).map((c) => c.id));
      const oppsToDelete = new Set((state.opportunities ?? []).filter((o) => o.accountId === id).map((o) => o.id));

      return {
        ...state,
        accounts: (state.accounts ?? []).filter((a) => a.id !== id),
        contacts: (state.contacts ?? []).filter((c) => c.accountId !== id),
        opportunities: (state.opportunities ?? []).filter((o) => o.accountId !== id),
        tasks: (state.tasks ?? []).filter((t) => {
          if (t.relatedContactId && contactsToDelete.has(t.relatedContactId)) return false;
          if (t.relatedOpportunityId && oppsToDelete.has(t.relatedOpportunityId)) return false;
          if (t.relatedAccountId && t.relatedAccountId === id) return false;
          return true;
        })
      };
    }

    // Contacts
    case "CONTACT_ADD": {
      const contact = { id: uid("c"), ...action.payload };
      return { ...state, contacts: [contact, ...(state.contacts ?? [])] };
    }
    case "CONTACT_UPDATE": {
      const { id, patch } = action.payload;
      return {
        ...state,
        contacts: (state.contacts ?? []).map((c) => (c.id === id ? { ...c, ...patch } : c))
      };
    }
    case "CONTACT_DELETE": {
      const id = action.payload.id;
      return {
        ...state,
        contacts: (state.contacts ?? []).filter((c) => c.id !== id),
        opportunities: (state.opportunities ?? []).map((o) => (o.primaryContactId === id ? { ...o, primaryContactId: "" } : o)),
        tasks: (state.tasks ?? []).filter((t) => t.relatedContactId !== id)
      };
    }

    // Leads
    case "LEAD_ADD": {
      const ownerId = state.currentUser?.id || "u1";
      const ownerName = state.currentUser?.name || "User";

      const lead = {
        id: uid("l"),
        ownerId,
        ownerName,
        notes: [],
        stage: "New",
        value: 0,
        ...action.payload
      };
      lead.notes = normalizeNotes(lead.notes);
      return { ...state, leads: [lead, ...(state.leads ?? [])] };
    }
    case "LEAD_UPDATE": {
      const { id, patch } = action.payload;
      return {
        ...state,
        leads: (state.leads ?? []).map((l) => (l.id === id ? { ...l, ...patch } : l))
      };
    }
    case "LEAD_DELETE": {
      const id = action.payload.id;
      return {
        ...state,
        leads: (state.leads ?? []).filter((l) => l.id !== id),
        tasks: (state.tasks ?? []).filter((t) => t.relatedLeadId !== id)
      };
    }
    case "LEAD_ADD_NOTE": {
      const { id, note } = action.payload;
      const trimmed = (note || "").trim();
      if (!trimmed) return state;

      return {
        ...state,
        leads: (state.leads ?? []).map((l) => {
          if (l.id !== id) return l;
          const currentNotes = normalizeNotes(l.notes);
          return { ...l, notes: [...currentNotes, trimmed] };
        })
      };
    }

    // Lead Convert: Lead -> Account + Contact + Opportunity + Task
    // Lead notes are moved into Account notes
    case "LEAD_CONVERT": {
  const id = action.payload.id;
  const lead = (state.leads ?? []).find((l) => l.id === id);
  if (!lead) return state;

  const leadNotes = normalizeNotes(lead.notes);

  const accountName = (lead.company || "").trim() || `${lead.name} (Individual)`;
  const existingAccount =
    (state.accounts ?? []).find((a) => (a.name || "").trim().toLowerCase() === accountName.toLowerCase()) ?? null;

  const accountId = existingAccount ? existingAccount.id : uid("a");

  const leadIndustry = (lead.industry || "").trim();
  const leadWebsite = (lead.website || "").trim();

  const accountToInsert = existingAccount
    ? null
    : {
        id: accountId,
        name: accountName,
        website: leadWebsite,
        industry: leadIndustry,
        notes: [...leadNotes]
      };

  const updatedAccounts = (state.accounts ?? []).map((a) => {
    if (!existingAccount) return a;
    if (a.id !== accountId) return a;

    const currentNotes = normalizeNotes(a.notes);

    const patched = { ...a, notes: [...currentNotes, ...leadNotes] };

    if (!patched.industry && leadIndustry) patched.industry = leadIndustry;
    if (!patched.website && leadWebsite) patched.website = leadWebsite;

    return patched;
  });

  const normalizedEmail = (lead.email || "").trim().toLowerCase();
  const existingContact =
    normalizedEmail
      ? (state.contacts ?? []).find((c) => (c.email || "").trim().toLowerCase() === normalizedEmail) ?? null
      : null;

  const contactId = existingContact ? existingContact.id : uid("c");
  const contactToInsert = existingContact
    ? null
    : {
        id: contactId,
        accountId,
        name: lead.name,
        company: accountName,
        email: lead.email || "",
        phone: ""
      };

  const oppId = uid("o");
  const oppStage = OPPORTUNITY_STAGES[0];
  const oppName = `${accountName} - New business`;

  const opp = {
    id: oppId,
    accountId,
    primaryContactId: contactId,
    name: oppName,
    stage: oppStage,
    amount: Number(lead.value) || 0,
    closeDate: isoDateDaysFromNow(30),
    source: lead.source || "",
    nextStep: lead.nextStep || "",
    notes: []
  };

  const followUpTask = {
    id: uid("t"),
    title: `Follow up on ${oppName}`,
    dueDate: isoDateDaysFromNow(1),
    done: false,
    relatedOpportunityId: oppId
  };

  return {
    ...state,
    accounts: accountToInsert ? [accountToInsert, ...updatedAccounts] : updatedAccounts,
    contacts: contactToInsert ? [contactToInsert, ...(state.contacts ?? [])] : state.contacts,
    opportunities: [opp, ...(state.opportunities ?? [])],
    tasks: [followUpTask, ...(state.tasks ?? []).filter((t) => t.relatedLeadId !== id)],
    leads: (state.leads ?? []).filter((l) => l.id !== id)
  };
}

    // Opportunities
    case "OPP_ADD": {
      const opp = {
        id: uid("o"),
        notes: [],
        stage: OPPORTUNITY_STAGES[0],
        amount: 0,
        closeDate: isoDateDaysFromNow(30),
        ...action.payload
      };
      opp.notes = normalizeNotes(opp.notes);
      return { ...state, opportunities: [opp, ...(state.opportunities ?? [])] };
    }
    case "OPP_UPDATE": {
      const { id, patch } = action.payload;
      return {
        ...state,
        opportunities: (state.opportunities ?? []).map((o) => (o.id === id ? { ...o, ...patch } : o))
      };
    }
    case "OPP_DELETE": {
      const id = action.payload.id;
      return {
        ...state,
        opportunities: (state.opportunities ?? []).filter((o) => o.id !== id),
        tasks: (state.tasks ?? []).filter((t) => t.relatedOpportunityId !== id)
      };
    }
    case "OPP_ADD_NOTE": {
      const { id, note } = action.payload;
      const trimmed = (note || "").trim();
      if (!trimmed) return state;

      return {
        ...state,
        opportunities: (state.opportunities ?? []).map((o) => {
          if (o.id !== id) return o;
          const currentNotes = normalizeNotes(o.notes);
          return { ...o, notes: [...currentNotes, trimmed] };
        })
      };
    }

    // Tasks
    case "TASK_ADD": {
      const task = { id: uid("t"), done: false, ...action.payload };
      return { ...state, tasks: [task, ...(state.tasks ?? [])] };
    }
    case "TASK_TOGGLE": {
      const id = action.payload.id;
      return {
        ...state,
        tasks: (state.tasks ?? []).map((t) => (t.id === id ? { ...t, done: !t.done } : t))
      };
    }
    case "TASK_DELETE": {
      const id = action.payload.id;
      return { ...state, tasks: (state.tasks ?? []).filter((t) => t.id !== id) };
    }

    default:
      return state;
  }
}

const CrmContext = createContext(null);

export function CrmProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    safeSave(state);
  }, [state]);

  const api = useMemo(() => {
    return {
      state,
      resetDemo: () => dispatch({ type: "RESET_DEMO" }),

      addAccount: (payload) => dispatch({ type: "ACCOUNT_ADD", payload }),
      updateAccount: (id, patch) => dispatch({ type: "ACCOUNT_UPDATE", payload: { id, patch } }),
      addAccountNote: (id, note) => dispatch({ type: "ACCOUNT_ADD_NOTE", payload: { id, note } }),
      deleteAccount: (id) => dispatch({ type: "ACCOUNT_DELETE", payload: { id } }),

      addContact: (payload) => dispatch({ type: "CONTACT_ADD", payload }),
      updateContact: (id, patch) => dispatch({ type: "CONTACT_UPDATE", payload: { id, patch } }),
      deleteContact: (id) => dispatch({ type: "CONTACT_DELETE", payload: { id } }),

      addLead: (payload) => dispatch({ type: "LEAD_ADD", payload }),
      updateLead: (id, patch) => dispatch({ type: "LEAD_UPDATE", payload: { id, patch } }),
      deleteLead: (id) => dispatch({ type: "LEAD_DELETE", payload: { id } }),
      addLeadNote: (id, note) => dispatch({ type: "LEAD_ADD_NOTE", payload: { id, note } }),
      convertLead: (id) => dispatch({ type: "LEAD_CONVERT", payload: { id } }),

      addOpportunity: (payload) => dispatch({ type: "OPP_ADD", payload }),
      updateOpportunity: (id, patch) => dispatch({ type: "OPP_UPDATE", payload: { id, patch } }),
      deleteOpportunity: (id) => dispatch({ type: "OPP_DELETE", payload: { id } }),
      addOpportunityNote: (id, note) => dispatch({ type: "OPP_ADD_NOTE", payload: { id, note } }),

      addTask: (payload) => dispatch({ type: "TASK_ADD", payload }),
      toggleTask: (id) => dispatch({ type: "TASK_TOGGLE", payload: { id } }),
      deleteTask: (id) => dispatch({ type: "TASK_DELETE", payload: { id } })
    };
  }, [state]);

  return <CrmContext.Provider value={api}>{children}</CrmContext.Provider>;
}

export function useCrm() {
  const ctx = useContext(CrmContext);
  if (!ctx) throw new Error("useCrm must be used within CrmProvider");
  return ctx;
}
