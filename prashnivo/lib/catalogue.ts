import type { Section } from "./types";

export type BankName = "ga" | "it" | "reasoning" | "maths" | "english";

export type Paper = {
  slug: string;
  title: string;
  exam: string;
  about: string;
  minutes: number;
  mark: number;
  negative: number;
  sections: (Section & { bank: BankName; national?: boolean })[];
  sectional?: boolean;
  note: string;
};

export const PAPERS: Paper[] = [
  {
    slug: "govt-it-developer",
    title: "Government IT Developer",
    exam: "NIC / NIELIT Scientist B pattern",
    about: "Programming, databases, networks, operating systems, security and software engineering, with a general section.",
    minutes: 180,
    mark: 1,
    negative: 0.25,
    sections: [
      { name: "Technical", count: 78, bank: "it" },
      { name: "Reasoning", count: 14, bank: "reasoning" },
      { name: "Quantitative aptitude", count: 14, bank: "maths" },
      { name: "General awareness", count: 14, bank: "ga", national: true },
    ],
    note: "Pattern as published by coaching sites. The even split inside the general section is our own estimate.",
  },
  {
    slug: "opsc-aso-paper-1",
    title: "OPSC ASO Paper I",
    exam: "Odisha Assistant Section Officer",
    about: "General awareness with the topic mix of the 2025 paper: polity, current affairs, history, environment and Odisha.",
    minutes: 90,
    mark: 1,
    negative: 0.25,
    sections: [{ name: "General awareness", count: 100, bank: "ga" }],
    note: "Topic mix counted from the 2025 paper.",
  },
  {
    slug: "ibps-so-it-officer",
    title: "Bank IT Officer",
    exam: "IBPS SO Mains, Professional Knowledge",
    about: "The scoring round for Scale I IT officers. Fifty technical questions of two marks each in 40 minutes.",
    minutes: 40,
    mark: 2,
    negative: 0.5,
    sections: [{ name: "Professional knowledge", count: 50, bank: "it" }],
    note: "One-fourth of the marks of a question is cut for a wrong answer.",
  },
  {
    slug: "ssc-cgl-tier-1",
    title: "SSC CGL Tier I",
    exam: "Combined Graduate Level",
    about: "Four sections of 25 questions. Each section has its own 15 minutes, and you cannot carry time over.",
    minutes: 60,
    mark: 2,
    negative: 0.5,
    sectional: true,
    sections: [
      { name: "Reasoning", count: 25, minutes: 15, bank: "reasoning" },
      { name: "General awareness", count: 25, minutes: 15, bank: "ga", national: true },
      { name: "Quantitative aptitude", count: 25, minutes: 15, bank: "maths" },
      { name: "English", count: 25, minutes: 15, bank: "english" },
    ],
    note: "Section timing follows the 2026 pattern.",
  },
];

export const QUICK: Paper[] = [
  {
    slug: "quick-it",
    title: "Government IT Developer",
    exam: "15-question quick test",
    about: "",
    minutes: 12,
    mark: 1,
    negative: 0.25,
    sections: [{ name: "Technical", count: 15, bank: "it" }],
    note: "",
  },
  {
    slug: "quick-general",
    title: "General exam mix",
    exam: "15-question quick test",
    about: "",
    minutes: 12,
    mark: 1,
    negative: 0.25,
    sections: [
      { name: "General awareness", count: 5, bank: "ga", national: true },
      { name: "Reasoning", count: 5, bank: "reasoning" },
      { name: "Quantitative aptitude", count: 5, bank: "maths" },
    ],
    note: "",
  },
];

export type InterviewType = { slug: string; title: string; about: string; brief: string; plan: { q: string; points: string }[] };

export const INTERVIEW_LENGTH = 8;

export const INTERVIEWS: InterviewType[] = [
  {
    slug: "hr",
    title: "HR interview",
    about: "Questions that almost every company and many bank and PSU panels ask.",
    brief: "An HR interviewer at an Indian company meeting a fresher or early-career candidate. Test communication, honesty, self-awareness, motivation and fit. Do not ask technical questions.",
    plan: [
      { q: "Tell me about yourself.", points: "Present, past, future in 60 to 90 seconds, linked to the job" },
      { q: "Why do you want to work with us, and why this role?", points: "Specific reasons, knows the role, not only salary" },
      { q: "What is your biggest strength? Give me one example of it at work or in college.", points: "One strength, real example, result" },
      { q: "What is one weakness you are working on?", points: "Real but not fatal, steps taken, progress" },
      { q: "Tell me about a conflict in a team and how you handled it.", points: "STAR order, respect, own action, outcome" },
      { q: "You have two urgent tasks from two managers and time for only one. What do you do?", points: "Clarify priority, communicate early, propose a plan" },
      { q: "Where do you see yourself in five years?", points: "Realistic growth, linked to the role, commitment" },
      { q: "What salary do you expect, and do you have any questions for us?", points: "Researched range, flexible tone, one thoughtful question" },
    ],
  },
  {
    slug: "govt-it-developer",
    title: "Government IT Developer",
    about: "A technical panel for NIC, NIELIT, CDAC and state IT cell posts.",
    brief: "A technical interview panel for a software developer or Scientist B post in an Indian government IT organisation such as NIC. Test fundamentals, secure design of citizen services and suitability for public service.",
    plan: [
      { q: "Please introduce yourself and tell us why you want to build software for the government instead of a private company.", points: "Short background, relevant skills, honest interest in public service" },
      { q: "Explain database normalisation. When would you choose to denormalise a table in a live system?", points: "1NF to 3NF, anomalies, read performance trade-off, reporting tables" },
      { q: "A state scholarship portal becomes very slow on the last date of application. How will you find the cause and fix it?", points: "Measure first, logs and slow queries, indexes, caching, queue, load balancing, extension of date as an administrative option" },
      { q: "How would you protect a citizen portal that stores Aadhaar-linked data?", points: "Data minimisation, encryption in transit and at rest, access control, audit logs, OWASP risks, DPDP Act, CERT-In reporting" },
      { q: "What is the difference between a process and a thread, and how can a deadlock happen?", points: "Memory sharing, four conditions, prevention by lock ordering" },
      { q: "Many citizens use this service on a low-cost phone with a weak network. What will you change in your design?", points: "Light pages, SSR, offline or retry support, local languages, accessibility, SMS fallback" },
      { q: "A senior officer asks you to make a change directly on the production database, without approval, because it is urgent. What will you do?", points: "Follow change control, explain risk, offer a fast approved path, backup, written record" },
      { q: "Name one recent digital initiative of the Government of India. What does it do well, and what would you improve?", points: "Accurate facts, balanced criticism, a practical improvement" },
    ],
  },
  {
    slug: "bank-it-officer",
    title: "Bank IT Officer",
    about: "The IBPS SO style interview: core technology and banking awareness.",
    brief: "An IBPS Specialist Officer (IT Officer Scale I) interview panel of a public sector bank. Test technical basics, banking technology and customer focus.",
    plan: [
      { q: "Tell us about yourself and why you want to be an IT officer in a public sector bank.", points: "Relevant background, interest in banking, stability is not the only reason" },
      { q: "What happens in the background when a customer makes a UPI payment?", points: "PSP app, NPCI switch, remitter and beneficiary banks, debit then credit, reversal on failure" },
      { q: "What is a core banking solution, and why is high availability important for it?", points: "Central database for all branches, replication, disaster recovery site, RPO and RTO" },
      { q: "A customer says that money was debited but the ATM gave no cash. How would you look into it?", points: "Switch logs, electronic journal, reconciliation, auto reversal rule of RBI, communication" },
      { q: "Explain the difference between symmetric and asymmetric encryption, and where a bank uses each.", points: "AES for data, RSA or ECC for key exchange and signatures, TLS, HSM" },
      { q: "How would you help staff and customers avoid phishing?", points: "Awareness, never share OTP, 2FA, email filtering, reporting on 1930" },
      { q: "What are ACID properties? Explain them with a fund transfer.", points: "All four properties with one example" },
      { q: "You are posted to a rural branch with frequent network failure. What will you do in your first month?", points: "Assess, backup link, vendor escalation, offline process, train staff" },
    ],
  },
  {
    slug: "civil-services-personality",
    title: "Officer personality test",
    about: "A UPSC and state PSC style board. Opinion, ethics and current issues.",
    brief: "A personality test board in the style of UPSC or a State Public Service Commission. Test clarity, balance, ethics and awareness. Do not ask about religion, caste or political party choice.",
    plan: [
      { q: "Please tell the board about yourself, your home district and what it is known for.", points: "Clear, specific, knows the district" },
      { q: "What is one serious problem in your district, and what would you do about it as an officer?", points: "Specific problem, realistic steps, stakeholders, measurable result" },
      { q: "Should government services move fully online? Give both sides.", points: "Speed and transparency, digital divide, assisted centres, balanced view" },
      { q: "Your senior gives you an oral order that you think is against the rules. What will you do?", points: "Seek a written order, cite the rule respectfully, record, escalate if needed" },
      { q: "A cyclone is expected in 24 hours and you are in charge of a block. What are your first five actions?", points: "Evacuation, shelters, control room, vulnerable people, supplies and coordination" },
      { q: "What is the difference between the Directive Principles and the Fundamental Rights?", points: "Justiciability, purpose, Articles, harmony between them" },
      { q: "Tell us about a time you failed. What changed in you after it?", points: "Real example, ownership, learning" },
      { q: "Why should the board select you?", points: "Evidence rather than claims, link to the role" },
    ],
  },
  {
    slug: "software-developer",
    title: "Software Developer",
    about: "A private company interview for full-stack and backend roles.",
    brief: "A technical interviewer at an Indian software company hiring a junior to mid-level full-stack developer. Test practical depth, problem solving and communication.",
    plan: [
      { q: "Walk me through a project you built. What was the hardest technical decision?", points: "Problem, own role, trade-off, result" },
      { q: "What happens from the moment you type a URL in the browser until the page appears?", points: "DNS, TCP, TLS, HTTP, server, rendering" },
      { q: "How would you design the backend for a URL shortener?", points: "Key generation, storage, redirect, cache, collisions, analytics" },
      { q: "When would you choose MongoDB over a relational database, and when not?", points: "Document shape, transactions, joins, consistency, schema change" },
      { q: "What is server-side rendering, and how does it differ from client-side rendering?", points: "First paint, SEO, hydration, server cost" },
      { q: "An API that worked yesterday now returns errors for some users. How do you debug it?", points: "Reproduce, logs, recent changes, narrow down, roll back, test" },
      { q: "How do you find whether a linked list has a cycle? Give the complexity.", points: "Slow and fast pointers, O(n) time, O(1) space" },
      { q: "Tell me about a disagreement with a teammate and how you settled it.", points: "Specific, respectful, outcome" },
    ],
  },
];

/** Ready details for the "make my own mock" page. */
export const PRESETS = [
  { label: "OPSC ASO Paper II", kind: "exam", details: "OPSC ASO Paper II: Reasoning and Mental Ability (half) and Mathematics (half), graduate level. Give weight to probability, number system and algebra in maths, and to coding-decoding in reasoning." },
  { label: "OPSC ASO English", kind: "exam", details: "OPSC ASO Paper III, English part: mostly grammar (tenses, articles, prepositions, voice, narration, error correction), then vocabulary and a short comprehension." },
  { label: "SSC CHSL", kind: "exam", details: "SSC CHSL Tier I: equal parts of English language, general intelligence, quantitative aptitude and general awareness, 10+2 level." },
  { label: "Railway NTPC", kind: "exam", details: "RRB NTPC CBT 1: general awareness (40%), mathematics (30%) and general intelligence and reasoning (30%)." },
  { label: "UPSC Prelims GS", kind: "exam", details: "UPSC Civil Services Prelims GS Paper I: polity, history, geography, economy, environment and science, with statement-based questions." },
  { label: "Java developer", kind: "interview", details: "Interview for a Java Spring Boot developer with 2 years of experience: core Java, collections, multithreading, Spring Boot, SQL and REST API design." },
  { label: "OSSC / OSSSC interview", kind: "interview", details: "Interview for an Odisha state government office post. Ask about Odisha, office procedure, computer basics and public dealing." },
] as const;

export type UpcomingExam = { name: string; from: string; when: string; firm: boolean; site: string };

/** Checked on 22 December 2026 from exam calendar sites. `from` is used only to hide past exams. */
export const EXAMS_CHECKED = "22 December 2026";
export const UPCOMING: UpcomingExam[] = [
  { name: "OPSC ASO written exam", from: "2027-01-17", when: "17 Jan 2027", firm: false, site: "opsc.gov.in" },
  { name: "IBPS RRB Office Assistant Mains", from: "2027-01-30", when: "30 Jan 2027", firm: true, site: "ibps.in" },
  { name: "UPSC Engineering Services Prelims", from: "2027-01-31", when: "31 Jan 2027", firm: true, site: "upsc.gov.in" },
  { name: "GATE 2027", from: "2027-02-28", when: "February 2027", firm: false, site: "gate.iitk.ac.in" },
  { name: "SSC GD Constable", from: "2027-03-31", when: "Jan to Mar 2027", firm: false, site: "ssc.gov.in" },
  { name: "RBI Assistant Prelims", from: "2027-04-30", when: "Mar to Apr 2027", firm: false, site: "rbi.org.in" },
  { name: "UPSC CDS I and NDA I", from: "2027-04-11", when: "11 Apr 2027", firm: true, site: "upsc.gov.in" },
  { name: "UPSC Civil Services Prelims", from: "2027-05-23", when: "23 May 2027", firm: true, site: "upsc.gov.in" },
  { name: "RRB ALP CBT 1", from: "2027-06-30", when: "May to Jun 2027", firm: false, site: "rrbcdg.gov.in" },
  { name: "SSC CHSL Tier I", from: "2027-08-31", when: "Jul to Aug 2027", firm: false, site: "ssc.gov.in" },
];

export const upcoming = (day: string) => UPCOMING.filter((e) => e.from >= day).sort((a, b) => a.from.localeCompare(b.from));
