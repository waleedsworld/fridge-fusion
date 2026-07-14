# 🥕 Fridge-to-Feast

**Snap your fridge. Skip the food waste. Feast.**

<p>
  <a href="https://mealgenerator.app"><img alt="Live" src="https://img.shields.io/badge/live-mealgenerator.app-158043?logo=vercel&logoColor=white"></a>
  <img alt="React" src="https://img.shields.io/badge/React-18-149ECA?logo=react&logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white">
  <img alt="Vite" src="https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white">
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind-3-38BDF8?logo=tailwindcss&logoColor=white">
  <img alt="Supabase" src="https://img.shields.io/badge/Supabase-3FCF8E?logo=supabase&logoColor=white">
  <img alt="Tests" src="https://img.shields.io/badge/tests-27%20passing-3FCF8E?logo=vitest&logoColor=white">
  <img alt="License" src="https://img.shields.io/badge/license-All%20rights%20reserved-lightgrey">
</p>

> **▶ Try it live: [mealgenerator.app](https://mealgenerator.app)**

Ever stood in front of an open fridge, staring at a random cast of half-onions,
leftover chicken, and one lonely bell pepper, thinking *"there's literally nothing to eat"*?
Fridge-to-Feast is here to prove you wrong. Take a photo of what you've got, and an AI
kitchen sidekick figures out your ingredients and hands you a step-by-step recipe — turning
"nothing to eat" into "ooh, actually, dinner."

No more sad takeout. No more forgotten veggies wilting in the crisper drawer. Just good food
from the stuff you already own.

![Fridge-to-Feast in action](docs/media/demo.gif)

<sub>The real app: glass nav, a display-type hero, a drag-and-drop uploader, and a demo image loaded in one click.</sub>

---

## ✨ What's inside

- **📸 Snap & cook** — upload (or drag & drop) a photo of your fridge and get a real recipe back.
- **🃏 Recipe flashcards** — recipes arrive as swipeable, step-by-step cards so you cook without scrolling.
- **🛒 Smart Shopping List** *(new)* — turn any recipe into an aisle-sorted grocery list, deduped and grouped so one trip covers everything.
- **👨‍🍳 Hands-free Cook Mode** *(new)* — a big-type, screen-awake cooking view with smart per-step timers, so your phone never sleeps mid-sauté.
- **🥗 Nutrition dashboard** — calorie gauges, macro pie charts, and a micronutrient radar to keep an eye on the good stuff.
- **🎯 Goals & tracking** — set health goals and watch your progress with charts that don't need a nutrition degree to read.
- **🏅 Achievement badges** — a little gamification because healthy eating should be fun, not a chore.
- **🔔 Notifications** — gentle nudges so you never forget you had a plan.
- **💳 Premium plans** — a free generation to try, then unlimited cooking with a subscription.
- **📱 Mobile-first** — safe-area-aware bottom nav and big touch targets that feel at home on your phone (where you'll actually use it, standing in the kitchen).

---

## 🆕 What's new in this release

This round was a proper deep-clean and glow-up. Highlights:

| Area | What shipped |
|---|---|
| 🛒 **Smart Shopping List** | New `/shopping-list` route — recipe ingredients parsed, deduplicated, and sorted by supermarket aisle. |
| 👨‍🍳 **Cook Mode** | New `/cook` route — hands-free, wake-lock-backed cooking with step-by-step smart timers. |
| 🎨 **Premium landing polish** | Glass navigation, `Fraunces` display type, a live scroll-progress bar, and a delightful recipe-loading overlay. |
| 🛡️ **Robustness** | App-level + route-level error boundaries with a friendly, recoverable fallback (no more white screen of doom). |
| ♿ **Accessibility & performance** | Route-level code-splitting (the landing chunk dropped ~70%), a skip-to-content link, `main`/`nav` landmarks, and reduced-motion support. |
| 🧪 **Tests & CI** | 27 unit tests (Vitest + Testing Library), a Playwright smoke suite, and a GitHub Actions workflow. |
| 🧭 **A/B hero variants** | A URL-flag-driven second hero for experimentation (see below). |
| 🔎 **SEO & PWA** | Canonical URL, JSON-LD structured data, `sitemap.xml`, `robots.txt`, a web manifest, and a full branded icon set. |

---

## 🧪 Landing-page A/B variants

The hero has two flavours, switched by a URL query param:

| Control — `/` | Variant B — `/?variant=b` |
|---|---|
| ![Default hero](docs/media/desktop-light.png) | ![Variant B hero](docs/media/variant-b.png) |
| Centered hero, "Transform Your Fridge Contents Into Delicious Meals." | Split two-column hero, "Dinner is already in your fridge.", trust signals + "Cook Something Now" CTA. |

Both share the exact same upload + recipe-generation logic — only the presentation changes.
Full details in [`docs/AB-VARIANTS.md`](docs/AB-VARIANTS.md).

---

## 📱 Looks great on a phone, too

![On mobile](docs/media/mobile.png)

Responsive from the first pixel: the glass nav collapses to a menu, the hero re-stacks,
and the app screens get a safe-area-aware bottom nav bar.

---

## 🧑‍🍳 The tech on the menu

| Ingredient | What it does |
|---|---|
| ⚡ **Vite** | Lightning-fast dev server + build |
| ⚛️ **React 18 + TypeScript** | The app itself, typed for sanity |
| 🎨 **Tailwind CSS + shadcn/ui** | Styling and a full component pantry |
| 🎞️ **Framer Motion** | The smooth little animations |
| 📊 **Recharts** | Nutrition charts and gauges |
| 🗄️ **Supabase** | Auth, database, and edge functions |
| 🔀 **React Router** | Client-side routing (now code-split per route) |
| 🧪 **Vitest + Playwright** | Unit and end-to-end testing |

---

## 🚀 Get it running (beginner-friendly, promise)

You don't need to be a chef *or* a senior dev. If you can copy-paste, you can run this.

### 1. Prerequisites

- **Node.js 18 or newer** — grab it from [nodejs.org](https://nodejs.org). Check with:
  ```bash
  node -v
  ```
- **npm** — comes bundled with Node. Check with `npm -v`.

### 2. Clone the repo

```bash
git clone https://github.com/waleedsworld/fridge-fusion.git
cd fridge-fusion
```

### 3. Install the dependencies

```bash
npm install
```
(Go make a coffee. It's a big pantry.)

### 4. Set up your environment (optional but recommended)

Copy the example env file and fill in your own Supabase project details:

```bash
cp .env.example .env
```

Open `.env` and add your `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
> The app ships with sensible defaults so it'll boot without this — but for your own
> deployment you'll want your own Supabase project. The anon key is safe for the browser;
> Supabase Row Level Security is what actually guards your data.

### 5. Fire up the dev server

```bash
npm run dev
```

Open the URL it prints (usually `http://localhost:8080`) and you're cooking. 🍳

### 6. Build & test

```bash
npm run build      # outputs to dist/
npm run preview    # preview the production build locally
npm run test       # run the unit test suite (Vitest)
npm run test:e2e   # run the Playwright smoke suite
```

---

## 📂 Project layout

```
fridge-fusion/
├── src/
│   ├── pages/              # Route-level screens (Index, Dashboard, Recipes, ShoppingList, CookMode, Goals…)
│   ├── components/
│   │   ├── marketing/      # Glass nav, scroll progress, recipe-loading overlay
│   │   ├── dashboard/      # Charts, gauges, dialogs, nav bar, badges
│   │   └── ui/             # shadcn/ui primitives
│   ├── contexts/           # Auth + Notifications providers
│   ├── hooks/              # use-mobile, use-toast, useVariant, …
│   ├── integrations/
│   │   └── supabase/       # Supabase client + generated types
│   └── lib/                # API client, shopping-list + cook-timer helpers (unit-tested)
├── e2e/                    # Playwright smoke tests
├── supabase/
│   └── functions/          # Edge functions (payment verify + fallback)
├── public/                 # Static assets, PWA manifest, icons, sitemap, robots
└── docs/media/             # GIF + screenshots for this README
```

---

## 🌐 Live demo

**It's live at [mealgenerator.app](https://mealgenerator.app).** The build is a static
`dist/` bundle (`npm run build`), so it deploys to any static host or CDN — SPA routing,
PWA manifest, and SEO tags included.

---

## 🤝 Contributing

Found a bug, or have a tasty feature idea? Open an issue or a PR. Keep it kind, keep it typed,
and run `npm run build && npm run test` before you push to make sure nothing burns.

---

## 📜 License

Personal project — all rights reserved. Reach out if you'd like to use a slice of it.

Made with fresh ingredients and a mild obsession with never wasting food. 🥬
