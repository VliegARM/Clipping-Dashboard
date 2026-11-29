/**
 * Fictional records for a reference demo. These four clients are invented; no
 * real client, person or channel is described here.
 *
 * Nothing in this file is written to the database on its own: `demo-fns.js`
 * seeds it, and only when DEMO_MODE is switched on.
 */
export const DEMO_CLIENTS = [
  {
    name: "Northstar Finance",
    planType: "PERSONAL_INVOLVED",
    setupFee: 30000,
    monthlyFee: 6500,
    startDate: "2026-09-01",
    status: "ACTIVE",
    channelSummary:
      "Personal finance explainers for people in their thirties: budgeting systems, first investments, and honest talk about debt.",
    offers: "A paid budgeting course and a monthly newsletter.",
    discordServerName: "Northstar Finance",
    team: [
      { name: "Rowan Ellis", role: "CHANNEL_MANAGER", monthlyCost: 1400, capacityClients: 3 },
      { name: "Priya Nandakumar", role: "SHORT_FORM_EDITOR", monthlyCost: 1100, capacityClients: 4 },
      { name: "Tomas Berg", role: "THUMBNAIL_DESIGNER", monthlyCost: 700, capacityClients: 5 },
    ],
    payments: [
      { amount: 30000, type: "SETUP", dueDate: "2026-09-01", status: "PAID", paidDate: "2026-09-02" },
      { amount: 6500, type: "MONTHLY", dueDate: "2026-11-01", status: "PAID", paidDate: "2026-11-01" },
      { amount: 6500, type: "MONTHLY", dueDate: "2026-12-01", status: "PENDING" },
    ],
    snapshots: [
      { date: "2026-11-10", views: 184000, subscribers: 940, watchHours: 6100, impressionsCTR: 6.4 },
      { date: "2026-11-17", views: 211500, subscribers: 1180, watchHours: 7200, impressionsCTR: 6.9 },
    ],
  },
  {
    name: "Peak Performance Lab",
    planType: "TEAM_ONLY",
    setupFee: 30000,
    monthlyFee: 8200,
    startDate: "2026-08-12",
    status: "ACTIVE",
    channelSummary:
      "Strength and conditioning for amateur athletes, built around short explainer clips and long training breakdowns.",
    offers: "A twelve-week training programme and one-to-one coaching.",
    discordServerName: "Peak Performance Lab",
    team: [
      { name: "Rowan Ellis", role: "CHANNEL_MANAGER", monthlyCost: 1400, capacityClients: 3 },
      { name: "Ines Duarte", role: "LONG_FORM_EDITOR", monthlyCost: 1600, capacityClients: 2 },
      { name: "Tomas Berg", role: "THUMBNAIL_DESIGNER", monthlyCost: 700, capacityClients: 5 },
    ],
    payments: [
      { amount: 30000, type: "SETUP", dueDate: "2026-08-12", status: "PAID", paidDate: "2026-08-12" },
      { amount: 8200, type: "MONTHLY", dueDate: "2026-11-12", status: "PAID", paidDate: "2026-11-13" },
      { amount: 8200, type: "MONTHLY", dueDate: "2026-12-12", status: "PENDING" },
    ],
    snapshots: [
      { date: "2026-11-10", views: 96500, subscribers: 410, watchHours: 5400, impressionsCTR: 5.1 },
      { date: "2026-11-17", views: 103200, subscribers: 520, watchHours: 5900, impressionsCTR: 5.4 },
    ],
  },
  {
    name: "Creator Systems",
    planType: "CUSTOM",
    customPlanLabel: "Clipper retainer",
    setupFee: 15000,
    monthlyFee: 4500,
    startDate: "2026-10-03",
    status: "ACTIVE",
    channelSummary:
      "A working creator explaining the systems behind publishing consistently: batching, tooling and hiring.",
    offers: "A template pack and a paid community.",
    discordServerName: "Creator Systems",
    team: [
      { name: "Mara Okafor", role: "SHORT_FORM_EDITOR", monthlyCost: 950, capacityClients: 4 },
      { name: "Ines Duarte", role: "LONG_FORM_EDITOR", monthlyCost: 1600, capacityClients: 2 },
    ],
    payments: [
      { amount: 15000, type: "SETUP", dueDate: "2026-10-03", status: "PAID", paidDate: "2026-10-04" },
      { amount: 4500, type: "MONTHLY", dueDate: "2026-11-03", status: "OVERDUE" },
      { amount: 4500, type: "MONTHLY", dueDate: "2026-12-03", status: "PENDING" },
    ],
    snapshots: [
      { date: "2026-11-10", views: 52000, subscribers: 260, watchHours: 2100, impressionsCTR: 4.6 },
      { date: "2026-11-17", views: 58400, subscribers: 300, watchHours: 2400, impressionsCTR: 4.9 },
    ],
  },
  {
    name: "Atlas Nutrition",
    planType: "TEAM_ONLY",
    setupFee: 30000,
    monthlyFee: 5400,
    startDate: "2026-07-21",
    status: "ACTIVE",
    channelSummary:
      "Evidence-first nutrition for busy professionals, with myth-busting shorts and long-form food breakdowns.",
    offers: "A meal-plan subscription.",
    discordServerName: "Atlas Nutrition",
    team: [
      { name: "Mara Okafor", role: "SHORT_FORM_EDITOR", monthlyCost: 950, capacityClients: 4 },
      { name: "Rowan Ellis", role: "CHANNEL_MANAGER", monthlyCost: 1400, capacityClients: 3 },
    ],
    payments: [
      { amount: 30000, type: "SETUP", dueDate: "2026-07-21", status: "PAID", paidDate: "2026-07-22" },
      { amount: 5400, type: "MONTHLY", dueDate: "2026-11-21", status: "PAID", paidDate: "2026-11-21" },
      { amount: 5400, type: "MONTHLY", dueDate: "2026-12-21", status: "PENDING" },
    ],
    snapshots: [
      { date: "2026-11-10", views: 143000, subscribers: 780, watchHours: 4300, impressionsCTR: 5.8 },
      { date: "2026-11-17", views: 151800, subscribers: 820, watchHours: 4700, impressionsCTR: 6.1 },
    ],
  },
];