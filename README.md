# GlowCraft Admin

Internal inventory manager and CRM for the GlowCraft handcrafted soap business.

## Features

- **Inventory** — catalog each soap with image, recipe, ingredients, price, stock count, and per-soap low-stock threshold. Manually adjust stock (restocks, corrections, breakage) with an audit trail.
- **Sales (CRM)** — record each sale with customer info, line items (multiple soaps, quantity + per-sale price), date, channel/occasion, payment status, and notes. Selling auto-decrements stock atomically.
- **Customers** — auto-deduped by phone number. View purchase history and lifetime spend per customer.
- **Dashboard** — monthly + all-time revenue, total bars in stock, low-stock alerts, recent sales, top sellers.

## Setup

### 1. Supabase

1. Create a new project at [supabase.com](https://supabase.com).
2. In the **SQL Editor**, run these files **in order**:
   - `supabase/schema.sql` — tables, indexes, Row Level Security
   - `supabase/functions.sql` — stored procedures (create_sale, delete_sale, adjust_stock)
   - `supabase/storage.sql` — image storage bucket and policies
3. If the storage SQL fails, create the `soap-images` bucket manually in **Storage → New bucket → Public**.
4. Optional: run `supabase/seed.sql` to add sample soaps and a test customer for development.
5. Copy your **Project URL** and **anon public key** from **Project Settings → API**.

### 2. Environment variables

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_ADMIN_PASSWORD=your-chosen-password
```

### 3. Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:5173`, enter your password.

### 4. Deploy to Vercel

1. Push this `admin/` folder to a GitHub repo.
2. Create a new Vercel project, set **Root Directory** to `admin`.
3. Add the three env vars in Vercel's **Settings → Environment Variables**.
4. Build command: `npm run build` · Output: `dist`
5. Done — Vercel will give you a URL to share with your mom.

---

## Security — please read

**The admin password is not truly secret.** `VITE_*` environment variables are embedded in the JavaScript bundle that the browser downloads. Anyone who opens DevTools or views the page source can find the password.

**What this means in practice:**
- The password gate stops casual access if someone stumbles across the URL.
- The Supabase anon key + Row Level Security (`using (true)`) means the database is also technically accessible to anyone who reads the bundle.
- This is acceptable for soap inventory and customer names/phone numbers.
- **Do not store payment card numbers, ID documents, or anything you'd regret being public.**

**To harden this later (~30 min of work):**
1. Enable Supabase Auth, create an account for your mom's email with a magic link.
2. Change the RLS policies to `using (auth.uid() = '<your-user-id>')`.
3. Replace `AuthGate.jsx` with a Supabase session check.

---

## Tech stack

- React 18 + Vite
- Supabase (Postgres + Storage)
- React Router v6
- CSS Modules with shared design tokens from the GlowCraft marketing site
- No TypeScript, no Tailwind, no external component libraries
