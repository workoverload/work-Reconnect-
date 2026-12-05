# Reconnect Work (`work-Reconnect-`)

A lightweight, bilingual (English / Urdu) web application that connects **Clients** with skilled local **Workers** (Painters, Electricians, Plumbers, Carpenters, Masons, and Cleaners), complete with role-based dashboards, live job-to-worker matching, ratings, and AI-powered worker recommendations using Google Gemini.

---

## Features

- **Landing Page & Modern UI**: Clean, responsive interface built with vanilla HTML, CSS (`Outfit` font), and JavaScript.
- **Bilingual Support (English & Urdu)**: Instant language switching on the landing and authentication screens (`اردو / English`), persisted in `localStorage`.
- **Role-Based Authentication & Dashboards**:
  - **Client**: Post jobs (work type, city/area, budget in PKR, description), view posted jobs, inspect matching available workers, request Gemini AI worker suggestions, and assign workers.
  - **Worker**: Register with city, phone number, and multiple skills; toggle availability (`Available` / `Busy`); browse matching open jobs; accept jobs; mark work as completed; and rate clients (1–5 stars).
  - **Admin**: View platform stats (Total Users, Total Jobs, Available Workers, Recent Jobs) and manage live matches via the Matching Dashboard.
- **Live Matching Dashboard**: View open jobs alongside matching available workers and already-matched jobs in one place.
- **AI Match Suggestions (Google Gemini)**: Uses the Gemini `gemini-1.5-flash` API to evaluate job requirements, worker locations, ratings, and skills and recommend the best 1–2 workers.
- **Client-Side Persistence**: Stores users, jobs, reviews, active session, and language preference in browser `localStorage`—no backend server required to run the prototype.

---

## Project Structure

```text
mazdoor-app/
├── index.html          # Landing page, login/registration forms, and app shell
├── styles.css          # Responsive layout, theme variables, and component styles
├── script.js           # Auth, role dashboards, matching, reviews, i18n, and Gemini API calls
├── secrets.example.js  # Safe template for local API keys (tracked in Git)
├── secrets.js          # Local-only secrets file (ignored by Git — not uploaded to GitHub)
├── .gitignore          # Excludes secrets, .env files, local IDE/tooling state, and OS files
└── README.md           # Project documentation
```

---

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/workoverload/work-Reconnect-.git
cd work-Reconnect-
```

### 2. Configure Local Secrets (Required for AI Suggestions)

API keys are kept out of version control. Create your local `secrets.js` file from the provided template:

```bash
# Windows (PowerShell)
Copy-Item secrets.example.js secrets.js

# macOS / Linux
cp secrets.example.js secrets.js
```

Open `secrets.js` and add your Google Gemini API key:

```js
window.APP_SECRETS = {
  GEMINI_API_KEY: 'YOUR_ACTUAL_GEMINI_API_KEY',
};
```

> **Security Note:** `secrets.js` (along with `.env`, `*.key`, `*.pem`, `.vscode/`, and `.aura/`) is listed in `.gitignore` so your keys and local configuration stay on your machine and are never pushed to GitHub.

### 3. Run the Application

Because this is a static frontend application, you can run it in either of two ways:

1. **VS Code Live Server (Recommended):**
   - Open the project folder in VS Code.
   - Right-click `index.html` and select **Open with Live Server**.
2. **Direct Browser Open:**
   - Double-click `index.html` to open it directly in your browser.

---

## Usage & Demo Flows

### Default Admin Account
The app automatically seeds a default admin user on first load:
- **Email:** `admin@reconnect.com`
- **Password:** `admin123`

### Typical Workflow
1. **Register a Worker:** Click **Get Started** → **Register**, choose **Worker**, enter city, phone number, and select skills (e.g., `Painter`, `Electrician`, `Plumber`).
2. **Register a Client:** Register another account with the **Client** role.
3. **Post a Job (Client):** Log in as the client, click **Post Job**, pick the matching category, location, budget (PKR), and description.
4. **Match & Assign:**
   - As the **Client**, click **Find Workers** on an open job to see available workers with matching skills, click **AI Suggestion** for a Gemini recommendation, or click **Select This Worker** to assign.
   - Or as a **Worker**, browse **Available Jobs** and click **Accept Job**.
5. **Complete & Rate (Worker):** Under **My Work**, click **Mark as Completed** and enter a 1–5 star rating for the client.

---

## Storage & Technical Notes

- **Browser `localStorage` Keys:**
  - `rw_users_v2` — Registered users and worker profiles
  - `rw_jobs_v2` — Posted, assigned, accepted, and completed jobs
  - `rw_reviews_v2` — Ratings and reviews
  - `rw_current_v2` — Currently logged-in user session
  - `rw_lang` — Active UI language (`en` or `ur`)
- **AI Endpoint:** Calls `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent` directly from the browser using the key in `secrets.js`.
- **Prototype Scope:** Authentication and data persistence run entirely in browser `localStorage` for rapid prototyping. Before deploying to production, move authentication, database storage, and Gemini API calls to a secure backend server so API keys are never exposed in client-side requests.

---

## License

This project is provided as a prototype/educational project.
