# Prashnivo

Mock exams and AI interviews for government and IT jobs in India. One Next.js app holds the pages (rendered on the server), the API and the database code.

## What it does

- **Visitors** can take a 15-question test and see their score. Answers, explanations and the PDF need an account.
- **Students** get 4 free mocks and 20 AI questions a day. Records, scores and weak topics are saved.
- **Ready papers:** Government IT Developer, OPSC ASO Paper I, Bank IT Officer, SSC CGL Tier I.
- **AI interviews:** HR, government IT panel, bank IT officer, officer personality test, software developer. Type or speak the answers.
- **Make my own:** the AI writes an exam or interview from details or a PDF.
- **Website pages:** exam patterns, IT developer path, interview guides, step-by-step guide, About, Contact, Help, Terms and Privacy.
- **AI helper** on every page except during a test or interview. Visitors get 5 questions a day, and all visitors together 100.
- **Phone view** with app-style buttons at the bottom. Students can add it to the home screen.
- **Admin** has no limits, and can change limits, reset passwords and block students at `/admin`.

## Set it up

You need [Node.js](https://nodejs.org) 20.9 or newer.

1. **Install.** Open a terminal in this folder and run `npm install`.
2. **Database (free).** Make an account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and create a free **M0** cluster. Add a database user with a password. Under **Network Access**, allow your IP address. Then press **Connect**, choose **Drivers** and copy the connection string. Put your real password in place of `<db_password>`.
3. **AI key (free).** Create a key at [Google AI Studio](https://aistudio.google.com/apikey).
4. **Settings.** Run `npm run setup` and answer the questions. You choose the admin email and password here. The answers go into `.env.local`. Never share that file.
5. **Start.** Run `npm run dev` and open http://localhost:3000.

## Update a copy that already runs

1. Stop the app with Ctrl + C.
2. Copy everything from the new `prashnivo` folder over your old one and choose **Replace**. Your `.env.local` is not in the new folder, so your settings stay. Accounts and records are in MongoDB and are not touched.
3. Run `npm install`, then `npm run dev`.
4. If the website is online through GitHub and Vercel, commit and push the changed files. Vercel updates the website by itself.

## Put it online (free)

1. Put this folder in a **private** GitHub repository. `.env.local` is left out automatically.
2. Import the repository at [Vercel](https://vercel.com/new).
3. In **Environment Variables**, add every line of your `.env.local`, without the quotes. If a password has `\$` in it, write only `$`.
4. In MongoDB Atlas, under **Network Access**, add `0.0.0.0/0`, because Vercel has no fixed address. Use a long database password.
5. Press **Deploy**.

Vercel's free plan is for personal, non-commercial use. If you charge students, use a paid plan or another host.

## Good to know

- **Free AI limits.** Google changes them. In late 2026 reports put this model at about 500 requests a day for the whole app. One interview uses about 8. A 20-question mock uses 1 or 2. When the limit is reached, the app says so and gives the mock back. Set `GROQ_API_KEY` for a free backup.
- **Privacy.** Google may use free-plan content to improve its products. The upload page tells students this.
- **Questions.** The ready papers use 255 questions in `lib/bank`. Add more there in the same format: `a` is the position of the correct option, starting from 0. Two attempts at the same paper share many questions until the bank grows. Current affairs get old, so update `ga.json`.
- **Contact details and developer name** are in `lib/site.ts`. Every page and the AI helper read them from there.
- **Terms and privacy** pages describe what the app does today. Ask a legal adviser to check them before you charge money.
- **Exam dates** are in `lib/catalogue.ts`. Update them from the official sites.
- **Email.** The app does not send email, so it does not check email addresses, and the admin resets forgotten passwords.
