export const LEAD_STATUSES = ["New", "Working", "Qualified", "Disqualified"];
export const PIPELINE_STAGES = LEAD_STATUSES;

export const OPPORTUNITY_STAGES = [
  "Prospecting",
  "Qualification",
  "Proposal",
  "Negotiation",
  "Closed Won",
  "Closed Lost"
];

export function createDemoState() {
  const now = new Date();

  const daysFromNow = (d) => {
    const x = new Date(now);
    x.setDate(x.getDate() + d);
    return x.toISOString().slice(0, 10);
  };

  const currentUser = { id: "u1", name: "Irene" };

  return {
    currentUser,

    accounts: [
      { id: "a1", name: "Ortega Design", website: "https://ortega.design", industry: "Design", notes: ["Existing customer context"] },
      { id: "a2", name: "Ruiz Logistics", website: "", industry: "Logistics", notes: [] }
    ],

    contacts: [
      {
        id: "c1",
        accountId: "a1",
        name: "Ana Pérez",
        email: "ana@example.com",
        phone: "+34 600 111 222",
        company: "Ortega Design"
      }
    ],

    leads: [
      {
        id: "l1",
        ownerId: "u1",
        ownerName: "Irene",
        name: "María Ortega",
        company: "Ortega Design",
        industry: "Design",
        website: "https://ortega.design",
        email: "maria@ortega.design",
        stage: "New",
        value: 1200,
        source: "Referral",
        nextStep: "Send intro email",
        notes: ["Asked for pricing", "Wants a quick timeline"]
      },
      {
        id: "l2",
        ownerId: "u1",
        ownerName: "Irene",
        name: "David Ruiz",
        company: "Ruiz Logistics",
        industry: "Logistics",
        website: "https://ruizlog.com",
        email: "david@ruizlog.com",
        stage: "Working",
        value: 3500,
        source: "LinkedIn",
        nextStep: "Schedule call",
        notes: []
      },
      {
        id: "l3",
        ownerId: "u2",
        ownerName: "Alex",
        name: "Inés Vidal",
        company: "Vidal Bakery",
        industry: "Food",
        website: "https://vidalbakery.com",
        email: "ines@vidalbakery.com",
        stage: "Qualified",
        value: 2200,
        source: "Website",
        nextStep: "Prepare proposal",
        notes: ["Wants fast delivery"]
      }
    ],

    opportunities: [
      {
        id: "o1",
        accountId: "a1",
        primaryContactId: "c1",
        name: "Ortega Design - Website refresh",
        stage: "Prospecting",
        amount: 1200,
        closeDate: daysFromNow(21),
        source: "Referral",
        nextStep: "Discovery call",
        notes: []
      }
    ],

    tasks: [
      { id: "t1", title: "Follow up with David", dueDate: daysFromNow(1), done: false, relatedLeadId: "l2" },
      { id: "t2", title: "Prep discovery questions", dueDate: daysFromNow(5), done: false, relatedOpportunityId: "o1" }
    ]
  };
}
