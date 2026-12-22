# Muhammad Anas: portfolio

A one-page portfolio built with Next.js. All the text, projects, dates and links live in `app/data.ts`, so updating the site usually means editing that one file.

## Run it on your computer

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Put it on Vercel

1. Create a new GitHub repo (for example `portfolio`) and push this folder to it.
2. On vercel.com, click **Add New → Project**, import the repo, and click **Deploy**. Vercel detects Next.js by itself.
3. Your site goes live at a link like `portfolio-xyz.vercel.app`. To get a cleaner one, open the project's **Settings → Domains** and change it to something like `muhammad-anas.vercel.app` if it's free.
4. Every push to `main` updates the live site automatically.

## Common edits

- **Add the Tabish Dental Clinic link:** in `app/data.ts`, find `tabish-dental-clinic`, fill in `did`, `stack` and `links` (the TODO comments show the format).
- **Add a project:** copy one project object in `app/data.ts`, change its fields, and set `featured: true` to give it a full case study.
- **Timeline dates:** `start` and `end` are months of 2026 (3 = March, 12.8 = late December). They're approximate, taken from repo dates.
- **Colours:** the four area colours are at the top of `app/globals.css`.
