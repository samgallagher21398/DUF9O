# Childcare & Learning Group — Safer Recruitment System

## Deploy to Vercel (no coding needed, ~15 minutes)

### Step 1 — GitHub
1. Go to github.com and sign up / log in
2. Click + → New repository → name it "clg-recruitment" → Private → Create repository
3. Click "uploading an existing file"
4. Unzip this folder and drag ALL files in, keeping the folder structure:
   - index.html  (top level)
   - package.json  (top level)
   - vite.config.js  (top level)
   - vercel.json  (top level)
   - src/App.jsx  (inside src folder)
   - src/main.jsx  (inside src folder)
5. Click "Commit changes"

### Step 2 — Vercel
1. Go to vercel.com → sign up with GitHub
2. Click "Add New Project" → select clg-recruitment → Deploy
3. Wait ~2 minutes

### Step 3 — Done
Your live URL will be something like: https://clg-recruitment.vercel.app

## Your PINs

| Access | PIN |
|--------|-----|
| Master (all nurseries) | 2103 |
| Cranbrook | 1234 |
| Anglo Spanish | 2345 |
| Millie's House | 3456 |
| Working Mums | 4567 |
| Castle Daycare | 5678 |

### Site PINs
- Cranbrook: Buttercup Barn 1101, Acorn Cottage 1102, Ivy Cottage 1103, Clover Court 1104
- Millie's House: Fulham Palace 3101, Fulham Reach 3102, Parsons Green 3103, Chelsea Waterfront 3104, Boatman's Court 3105, Westminster 3106, Cambridge Avenue 3107, Woodlands Avenue 3108
- Working Mums: Battersea 4101, East Sheen 4102, Mortlake 4103
- Castle Daycare: Shamley Green 5101, Markenfield 5102, Godalming 5103, South Hill 5104

## If you get errors on Vercel

The most common issues:

**"Build failed"** — Make sure ALL files are uploaded including the src/ subfolder with both App.jsx and main.jsx inside it.

**"Page not found" after deploy** — The vercel.json file handles this. Make sure it was uploaded.

**"Module not found"** — Check that main.jsx and App.jsx are both in the src/ folder.

## Changing PINs
Open src/App.jsx, find MASTER_PIN and the NURSERIES / SITES arrays near the top, change the pin values, re-upload to GitHub. Vercel redeploys automatically.

## Data storage note
This version stores data in the browser (localStorage). Data persists on each device. For a shared multi-device database, a developer can connect Supabase in about a day.
