// Milestones for the homepage countdown rail. Plain data so client components can import it.
// Dates match DEADLINES in qti.ts. Keep them in sync when a date changes.

export type Milestone = {
  key: string;
  date: string;          // ISO date the counter counts to (midnight UTC)
  when: string;          // how the date is shown
  short: string;         // label on the rail
  rail: string;          // short date on the rail
  line: string;          // one-line summary under the counter
  title: string;         // label above the counter
  estimate?: boolean;    // date is a target, not fixed
  what: string;          // what happens on that date
  links: { href: string; label: string }[];
};

export const MILESTONES: Milestone[] = [
  {
    key: "cnsa",
    rail: "Jan 2027",
    line: "New equipment bought for US national security systems is expected to support CNSA 2.0 post-quantum algorithms.",
    date: "2027-01-01",
    when: "Jan 1, 2027",
    short: "CNSA 2.0",
    title: "the US CNSA 2.0 buying rule",
    what: "From this date, new equipment bought for US national security systems is expected to support the NSA's CNSA 2.0 post-quantum algorithms. Governments are moving first, and suppliers follow.",
    links: [{ href: "/threat-index", label: "How policy feeds the Threat Index" }],
  },
  {
    key: "hegota",
    rail: "Q1 2027",
    line: "Ethereum's next upgrade is planned to let accounts switch to post-quantum keys and keep the same address. The date is not final.",
    date: "2027-03-31",
    when: "Q1 2027",
    short: "Hegotá",
    title: "Ethereum's Hegotá upgrade",
    estimate: true,
    what: "Ethereum's next upgrade is planned to let accounts switch to post-quantum keys while keeping the same address. A test network went live on December 14, 2026. The date is a target and not final yet.",
    links: [
      { href: "/quantum-safe/ethereum", label: "Is Ethereum quantum safe?" },
      { href: "/guides/bn254-warning", label: "The BN254 warning" },
    ],
  },
  {
    key: "google",
    rail: "Dec 2029",
    line: "Google aims to finish moving its own systems to post-quantum cryptography, the same target Ethereum's roadmap sets for its base layer.",
    date: "2029-12-31",
    when: "Dec 31, 2029",
    short: "Google 2029",
    title: "Google's post-quantum deadline",
    what: "Google aims to have its own systems on post-quantum cryptography by the end of 2029, and Ethereum's roadmap targets base-layer quantum resistance by the same time. Big companies are treating this as a real deadline, not a theory.",
    links: [
      { href: "/tracker#stages", label: "Which chains are ready" },
      { href: "/guides/quantum-safe-bitcoin-today", label: "Quantum-safe Bitcoin today" },
    ],
  },
  {
    key: "nist",
    rail: "Dec 2030",
    line: "NIST plans to deprecate RSA and the elliptic-curve signatures most wallets use, and disallow them after 2035.",
    date: "2030-12-31",
    when: "Dec 31, 2030",
    short: "NIST 2030",
    title: "NIST retiring today's wallet crypto",
    what: "NIST plans to deprecate quantum-vulnerable public-key algorithms such as RSA and the elliptic curves behind ECDSA after 2030, and disallow them after 2035. These are the signatures most crypto wallets use today.",
    links: [
      { href: "/guides/satoshi-coins-quantum", label: "What happens to Satoshi's coins" },
      { href: "/tracker", label: "Open the PQ Map" },
    ],
  },
];

export const DEFAULT_MILESTONE = "google";
