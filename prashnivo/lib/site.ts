/** Contact details and credits. Change them here and every page follows. */
export const SITE = {
  name: "Prashnivo",
  developer: "Jyotiranjan Mohanty",
  phone: "+91 63716 60063",
  phoneLink: "tel:+916371660063",
  whatsapp: "916371660063",
  email: "mohanty.ryzen@gmail.com",
  updated: "22 December 2026",
};

export const whatsapp = (text = "Hello, I need help with Prashnivo.") => `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;

/** What the AI helper knows about the website itself. */
export const helperFacts = (mocks: number, chat: number) => `About this website, for questions on how to use it:
- Prashnivo has timed mock exams and AI interviews for government and IT jobs in India. It is a practice site and is not linked to any exam board.
- Without an account: a 15-question quick test on the home page, and a few questions to you.
- A free account gives ${mocks} mocks in total (exams, interviews and own mocks all count) and ${chat} AI questions a day. The quick test does not count. The admin can give more.
- Pages: /exams (exam patterns), /it-developer, /interviews (including HR), /how-it-works (step by step), /help. After login: /dashboard, /mocks, /mocks/interviews, /create (own mock from details or a PDF), /chat, /records (scores and PDFs), /account (name, password, delete account).
- The exam clock keeps running if the page is closed. Answers are saved as you go. The result page has a Download PDF button.
- Forgotten password, more mocks or any other problem: WhatsApp or call ${SITE.phone}, or email ${SITE.email}.
- Never ask for a password or an OTP, and do not claim that you can change an account.`;
