/** Text for the exam pattern pages. Patterns were checked on coaching sites in December 2026. */
export type Guide = { stages: string[]; topics: { name: string; list: string }[]; plan: string[] };

export const GUIDES: Record<string, Guide> = {
  "govt-it-developer": {
    stages: ["Computer-based test with technical and general questions", "Interview or document check, as the notification says"],
    topics: [
      { name: "Core computing", list: "Data structures, algorithms, programming, operating systems, computer organisation" },
      { name: "Data and networks", list: "Databases and SQL, computer networks, web and cloud" },
      { name: "Practice", list: "Software engineering, testing, information security, the IT Act" },
      { name: "General", list: "Reasoning, quantitative aptitude, general awareness" },
    ],
    plan: ["Do the technical section first, while you are fresh. It has 78 of the 120 marks.", "Give about 100 minutes to technical and 60 to the general sections. Keep 20 for review.", "Skip a long output or number question on the first round and mark it for review."],
  },
  "opsc-aso-paper-1": {
    stages: ["Written exam: Paper I General Awareness, Paper II Reasoning and Maths, Paper III English and Odia", "Computer skill test, qualifying"],
    topics: [
      { name: "Most asked in 2025", list: "Polity, current affairs, history" },
      { name: "Next", list: "Environment, geography, economy, science" },
      { name: "Local", list: "Odisha history, geography, schemes and budget" },
    ],
    plan: ["Start with polity. It had about 24 of the 100 questions in the 2025 paper.", "Answer all the questions you know in the first 50 minutes, then return to the rest.", "Guess only when you can remove two options. A wrong answer cuts 0.25."],
  },
  "ibps-so-it-officer": {
    stages: ["Preliminary exam", "Main exam, where Professional Knowledge carries the most marks", "Interview"],
    topics: [
      { name: "Must know", list: "Databases, computer networks, operating systems" },
      { name: "Regular", list: "Data structures, programming, software engineering, computer organisation" },
      { name: "Banking side", list: "Information security, encryption, web and cloud" },
    ],
    plan: ["You have 48 seconds for each question, so read the last line of a long question first.", "Two marks for a correct answer and half a mark cut: leave a question if you have no idea.", "Revise your PDF of wrong answers the day before the next mock."],
  },
  "ssc-cgl-tier-1": {
    stages: ["Tier I computer-based test, qualifying", "Tier II, which decides the final merit"],
    topics: [
      { name: "Reasoning", list: "Series, coding, analogy, syllogism, blood relations, Venn diagrams" },
      { name: "General awareness", list: "Polity, history, geography, economy, science, current affairs" },
      { name: "Quantitative aptitude", list: "Percentage, ratio, time and work, algebra, mensuration, data interpretation" },
      { name: "English", list: "Error spotting, vocabulary, idioms, voice, narration" },
    ],
    plan: ["Each section closes after 15 minutes, so practise each one with a clock.", "Finish general awareness fast. You either know the answer or you do not.", "In maths, solve the short questions first and leave long calculations for the last minutes."],
  },
};

export type InterviewGuide = { marks: string[]; prepare: string[]; avoid: string[] };
export const INTERVIEW_GUIDES: Record<string, InterviewGuide> = {
  hr: {
    marks: ["Clear and honest answers", "Real examples from your study or work", "Interest in this job and this company", "Calm behaviour on salary, gaps and weaknesses"],
    prepare: ["Write a 60-second introduction: who you are, what you have done, why this job.", "Prepare five short stories: a success, a failure, a conflict, a deadline and a time you helped someone.", "Read the company website and the job notice. Note two reasons why you fit.", "Know your expected salary, notice period and preferred location."],
    avoid: ["Speaking badly about an old company or teacher", "Learning answers word for word", "Saying \"I have no weakness\""],
  },
  "govt-it-developer": {
    marks: ["Strong basics", "Safe and simple system design", "Care for citizens with slow phones and networks", "Respect for rules and records"],
    prepare: ["Revise databases, networks, operating systems and one language deeply.", "Be ready to draw and explain one project you built.", "Read about DigiLocker, UMANG, e-Office and the Digital Personal Data Protection Act."],
    avoid: ["Naming tools without knowing how they work", "Agreeing to skip approval because a task is urgent"],
  },
  "bank-it-officer": {
    marks: ["Technical basics", "How banking systems work", "Security habits", "Customer care"],
    prepare: ["Learn how UPI, NEFT, RTGS and ATM transactions move.", "Revise encryption, database transactions and backup.", "Read recent RBI news on digital payments."],
    avoid: ["Giving only textbook definitions", "Saying that job security is your only reason"],
  },
  "civil-services-personality": {
    marks: ["Balance", "Ethics", "Knowledge of your own district and state", "Clear decisions"],
    prepare: ["Know your district: problems, schemes, economy and culture.", "Practise giving both sides of a public issue and then your own view.", "Be able to discuss every word of your application form."],
    avoid: ["Extreme opinions", "Bluffing. Say that you do not know, politely"],
  },
  "software-developer": {
    marks: ["Problem solving", "Depth in your own project", "Clean communication", "Debugging sense"],
    prepare: ["Be ready to explain one project from the problem to the result.", "Practise data structures and one system design question a day.", "Say your thinking aloud while you solve."],
    avoid: ["Silence while thinking", "Claiming the team's work as yours"],
  },
};

export const INTERVIEW_STEPS = [
  { title: "Choose the interview", text: "Pick HR, government IT, bank IT, officer or software developer. For any other job, use Make my own and add the job notice or your resume." },
  { title: "Get ready like the real day", text: "Sit in a quiet place with good light. Keep a pen, your resume and water near you. Allow the microphone if you want to speak." },
  { title: "Introduce yourself", text: "The first question is usually about you. Take 60 to 90 seconds: present, past, then why this job." },
  { title: "Listen, think, answer", text: "Take five seconds before you speak. Give the answer first, then one reason and one real example." },
  { title: "Use the STAR order for stories", text: "Situation, Task, Action, Result. Two sentences for the first two, more for what you did, and end with a result." },
  { title: "Handle a hard question", text: "Say what you know, say what you are unsure of, and explain how you would find out. Do not bluff. You can also skip a question." },
  { title: "Read your report", text: "You get marks out of 10 for each answer, what was missing, and a better answer. Download the PDF." },
  { title: "Repeat the weak answers", text: "Speak the better answer in your own words three times. Then take the interview again after two days." },
];
export const EXAM_STEPS = [
  { title: "Read the pattern", text: "Open the exam page. Check the questions, minutes, sections and the cut for a wrong answer." },
  { title: "Start the mock", text: "Press Start. The clock runs like the real exam, also when the page is closed, and your answers are saved as you go." },
  { title: "Answer in two rounds", text: "First answer everything you know. Mark the doubtful ones for review and come back to them." },
  { title: "Submit and see your score", text: "The score is at the top, with sections and topics. Every question shows the correct answer and the reason." },
  { title: "Download the PDF", text: "Keep it on your phone and revise the wrong answers before the next mock." },
  { title: "Fix the weak topic", text: "The dashboard shows your weak topics. Ask the AI tutor, or make a short mock on that topic only." },
];
