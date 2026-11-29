/** Lead pipeline stages and the money each stage holds. */
export const LEAD_STAGES = [
  { value: "TO_CONTACT", label: "To contact", tone: "status-neutral" },
  { value: "CONTACTED", label: "Contacted", tone: "status-info" },
  { value: "IN_TALKS", label: "In talks", tone: "status-primary" },
  { value: "CLOSED", label: "Closed", tone: "status-success" },
  { value: "LOST", label: "Lost", tone: "status-danger" },
];

export function leadStage(value) {
  return LEAD_STAGES.find((stage) => stage.value === value) ?? LEAD_STAGES[0];
}

const money = (value) => Number(value) || 0;

/** Count, upfront cash and monthly recurring potential for every stage. */
export function buildStageTotals(leads = []) {
  return LEAD_STAGES.map((stage) => {
    const rows = leads.filter((lead) => (lead.status ?? "TO_CONTACT") === stage.value);
    return {
      ...stage,
      count: rows.length,
      upfront: rows.reduce((total, lead) => total + money(lead.upfrontCash), 0),
      monthly: rows.reduce((total, lead) => total + money(lead.monthlyRecurring), 0),
    };
  });
}