<p align="center"><img src="prashnivo/public/icon-192.png" width="88" alt="Prashnivo logo" /></p>
<h1 align="center">Prashnivo</h1>
<h3 align="center">Timed mock exams and AI interviews for government and IT jobs in India.</h3>
<p align="center">Sit a full paper against the clock, face an AI interview panel, and get every answer explained with a PDF to revise from.</p>

<p align="center"><a href="https://prashnivo-six.vercel.app/"><img src="https://img.shields.io/badge/Live_site-2438d6?style=for-the-badge&logo=vercel&logoColor=white" alt="Live site" /></a></p>
<p align="center"><b><a href="https://prashnivo-six.vercel.app/">prashnivo-six.vercel.app</a></b></p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js_16-05122A?style=for-the-badge&logo=nextdotjs" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/React_19-05122A?style=for-the-badge&logo=react" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-05122A?style=for-the-badge&logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/MongoDB-05122A?style=for-the-badge&logo=mongodb" alt="MongoDB" />
  <img src="https://img.shields.io/badge/Gemini_API-05122A?style=for-the-badge&logo=googlegemini" alt="Gemini API" />
</p>

![Prashnivo home page](docs/screenshots/home.png)

## ✨ Features

* 📝 **Timed mock exams** with negative marking, section timers, mark for review and answers saved as you go
* 🎙️ **AI interviews** of 8 questions. Type or speak your answers, get follow-up questions, then a score and a better answer for each one
* 🪄 **Make my own:** the AI writes an exam or interview from your details or a PDF, such as a syllabus, an old paper or a resume
* 📊 **Results that help you revise:** section scores, weak topics, explanations and a PDF download
* 💬 **AI tutor** on every page except during a test or interview
* 🚀 **Try it without an account:** a 15-question quick test, which joins your records if you sign up or log in within a day
* 📱 **Phone friendly:** a mobile layout that can be added to the home screen
* 🛡️ **Admin panel** to set limits, reset passwords and block accounts

## 📚 What you can practise

| Mock exam | Questions | Time | Marking |
| --- | --- | --- | --- |
| Government IT Developer (NIC / NIELIT Scientist B pattern) | 120 | 180 min | +1 / −0.25 |
| OPSC ASO Paper I | 100 | 90 min | +1 / −0.25 |
| Bank IT Officer (IBPS SO Mains) | 50 | 40 min | +2 / −0.5 |
| SSC CGL Tier I | 100 | 60 min, 15 per section | +2 / −0.5 |

**AI interview panels:** HR, Government IT Developer, Bank IT Officer, Officer personality test, and Software Developer.

The papers draw from a bank of 255 questions in [`prashnivo/lib/bank`](prashnivo/lib/bank). Prashnivo is a practice site and is not linked to any exam board.

## 📸 Screenshots

| Exam room | Result and explanations |
| --- | --- |
| ![Exam room with timer and question palette](docs/screenshots/exam.png) | ![Result page with score and weak topics](docs/screenshots/result.png) |
| **Dashboard** | **Interview panels** |
| ![Student dashboard](prashnivo/public/dashboard.png) | ![List of interview panels](docs/screenshots/interviews.png) |

## 🛠️ Tech stack

| Part | Built with |
| --- | --- |
| App and API | Next.js 16 (App Router, route handlers), React 19, TypeScript |
| Database | MongoDB with the official Node.js driver |
| Accounts | Signed JWT in an HTTP-only cookie (`jose`), passwords hashed with `bcryptjs` |
| AI | Google Gemini, with Groq as an optional backup |
| Voice | The browser's own speech recognition and speech synthesis |
| Hosting | [Vercel](https://prashnivo-six.vercel.app/) |
| PDFs | `pdfkit` to write results (with Hindi and Odia fonts), `unpdf` to read uploads for Groq |

## 🔍 How it works

* **The server runs the exam.** It keeps the clock, ignores answers that arrive too late, and does the marking. A test left open is submitted when its time is up.
* **Free limits are safe from double clicks.** Checking and using a mock is one atomic database step, and the mock is given back if the AI fails to write it.
* **AI output is checked before use.** Badly formed questions are dropped, and if a follow-up question fails, the interview carries on with the planned one.
* **Requests are rate limited** for login, sign-up, quick tests and visitor chat.

## 🚀 Run it locally

You need [Node.js](https://nodejs.org) 20.9 or newer, a free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster and a free [Gemini API key](https://aistudio.google.com/apikey).

```bash
git clone https://github.com/jyotiranjan1997/prashnivo.git
cd prashnivo/prashnivo   # the app is in the inner folder
npm install
npm run setup            # asks for your settings and writes .env.local
npm run dev              # http://localhost:3000
```

| Variable | Needed | What it is for |
| --- | --- | --- |
| `MONGODB_URI` | Yes | Database connection string |
| `MONGODB_DB` | No | Database name, `prashnivo` by default |
| `AUTH_SECRET` | Yes | Signs login cookies, 32 or more characters |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | For `/admin` | The one admin account |
| `GEMINI_API_KEY` | For AI features | Interviews, custom mocks and the tutor |
| `GEMINI_MODEL` | No | Changes the Gemini model |
| `GROQ_API_KEY`, `GROQ_MODEL` | No | Backup AI provider |

**Deploying to Vercel:** set **Root Directory** to `prashnivo`, then add the same variables. The [setup guide](prashnivo/README.md) has the full steps, including database access and free AI limits.

## 📁 Project structure

```text
prashnivo/
├── app/
│   ├── (site)/      pages: home, dashboard, mocks, records, admin and more
│   ├── (focus)/     exam and interview rooms, without the site menu
│   └── api/         route handlers
├── components/      React components
├── lib/             exam engine, AI, auth, limits, PDF and database code
│   └── bank/        question bank (JSON)
├── assets/fonts/    fonts for the PDFs
└── scripts/         the setup script
```

## 👨🏻‍💻 Developer

Built by **Jyotiranjan Mohanty**, Full Stack Developer (MERN).

<a href="https://www.jyotiranjantech.in"><img src="https://img.shields.io/badge/Portfolio-22d3ee?style=for-the-badge&logo=googlechrome&logoColor=black" alt="Portfolio" /></a>
<a href="https://www.linkedin.com/in/jyotiranjan0"><img src="https://img.shields.io/badge/LinkedIn-0077B5?style=for-the-badge" alt="LinkedIn" /></a>
<a href="mailto:mohanty.ryzen@gmail.com"><img src="https://img.shields.io/badge/Email-D14836?style=for-the-badge&logo=gmail&logoColor=white" alt="Email" /></a>
