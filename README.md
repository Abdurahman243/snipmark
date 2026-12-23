# SnipMark

A fast, clean Markdown code-snippet manager built with **React**, **TypeScript**, and **Tailwind CSS v4**. Save, tag, search, and preview your code snippets in real time—all stored right in your browser.

🔗 **Live Demo:** <https://vercel.com/abdurahman243-projects/snipmark>

![SnipMark Screenshot](<img width="940" height="431" alt="Screenshot 2026-12-23 142954" src="https://github.com/user-attachments/assets/9f674b05-e903-4edf-866f-d85a0f914bf8" />
)

---

## Features

* **Live Markdown Preview:** Split-screen editor with real-time rendering for headings, blockquotes, and fenced code blocks.
* **Syntax-Highlighted Code Blocks:** Clean dark code boxes with a one-click **Copy** button.
* **Dark / Light Mode:** Smooth theme toggle powered by Tailwind CSS v4 (`@custom-variant dark`) and persisted in `localStorage`.
* **Mobile Responsive:** Slide-out sidebar drawer and Write/Preview tabs on smaller screens.
* **Search & Tag Filtering:** Instantly filter snippets by title, content, or `#tag`.
* **JSON Export / Import Backup:** Download all snippets as a `.json` backup file and restore them on any device.
* **Inline Delete Confirmation:** Safe two-step delete directly inside the sidebar row (no jarring browser popups).

---

## Tech Stack

* **React** + **TypeScript**
* **Vite**
* **Tailwind CSS v4**
* **Lucide React** (icons)
* **LocalStorage** (client-side persistence)

---

## Run Locally

```bash
# 1. Clone the repository
git clone https://github.com/Abdurahman243/snipmark.git
cd snipmark

# 2. Install dependencies
npm install

# 3. Start the dev server
npm run dev
```

---

## License

This project is open source and available for learning and portfolio use.
