# 🥕 Fridge-to-Feast

**Snap your fridge. Skip the food waste. Feast.**

Ever stood in front of an open fridge, staring at a random cast of half-onions,
leftover chicken, and one lonely bell pepper, thinking *"there's literally nothing to eat"*?
Fridge-to-Feast is here to prove you wrong. Take a photo of what you've got, and an AI
kitchen sidekick figures out your ingredients and hands you a step-by-step recipe — turning
"nothing to eat" into "ooh, actually, dinner."

No more sad takeout. No more forgotten veggies wilting in the crisper drawer. Just good food
from the stuff you already own.

![Fridge-to-Feast landing page](docs/media/hero-desktop.png)

---

## ✨ What's inside

- **📸 Snap & cook** — upload (or drag & drop) a photo of your fridge and get a real recipe back.
- **🃏 Recipe flashcards** — recipes arrive as swipeable, step-by-step cards so you cook without scrolling.
- **🥗 Nutrition dashboard** — calorie gauges, macro pie charts, and a micronutrient radar to keep an eye on the good stuff.
- **🎯 Goals & tracking** — set health goals and watch your progress with charts that don't need a nutrition degree to read.
- **🏅 Achievement badges** — a little gamification because healthy eating should be fun, not a chore.
- **🔔 Notifications** — gentle nudges so you never forget you had a plan.
- **💳 Premium plans** — a free generation to try, then unlimited cooking with a subscription.
- **📱 Mobile-first** — a proper bottom nav bar and layouts that feel at home on your phone (where you'll actually use it, standing in the kitchen).

![On mobile](docs/media/hero-mobile.png)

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
| 🔀 **React Router** | Client-side routing |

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

### 6. Build for production

```bash
npm run build      # outputs to dist/
npm run preview    # preview the production build locally
```

---

## 📂 Project layout

```
fridge-fusion/
├── src/
│   ├── pages/              # Route-level screens (Index, Dashboard, Recipes, Goals…)
│   ├── components/
│   │   ├── dashboard/      # Charts, gauges, dialogs, nav bar, badges
│   │   └── ui/             # shadcn/ui primitives
│   ├── contexts/           # Auth + Notifications providers
│   ├── hooks/              # use-mobile, use-toast, …
│   ├── integrations/
│   │   └── supabase/       # Supabase client + generated types
│   └── lib/                # API client + helpers
├── supabase/
│   └── functions/          # Edge functions (payment verify + fallback)
├── public/                 # Static assets
└── docs/media/             # Screenshots for this README
```

---

## 📸 A few more looks

**The whole journey — hero to pricing to footer:**

![Full landing page](docs/media/landing-full.png)

**How it works, on mobile:**

![Steps on mobile](docs/media/steps-mobile.png)

---

## 🌐 Live demo

**Deploying soon.** The build is production-ready (`npm run build` → static `dist/`),
so a live link is coming to this spot shortly.

---

## 🤝 Contributing

Found a bug, or have a tasty feature idea? Open an issue or a PR. Keep it kind, keep it typed,
and run `npm run build` before you push to make sure nothing burns.

---

## 📜 License

Personal project — all rights reserved. Reach out if you'd like to use a slice of it.

Made with fresh ingredients and a mild obsession with never wasting food. 🥬
