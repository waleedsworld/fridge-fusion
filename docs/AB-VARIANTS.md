# Landing-page A/B variants

Fridge-to-Feast ships the marketing landing page (`/` and `/home`, rendered by
`src/pages/Index.tsx`) in two hero variants so headline, layout, and CTA copy can
be compared without redeploying.

## How to switch

The variant is chosen entirely by a URL query parameter — no cookies, no flags,
no build step:

| URL | Variant | Hero |
| --- | --- | --- |
| `https://mealgenerator.app/` | **A** (default) | Original centered hero |
| `https://mealgenerator.app/?variant=b` | **B** | Alternate split hero |

Anything other than `variant=b` (missing, empty, `variant=a`, typos) falls back
to variant A, so the default experience is byte-for-byte the original.

## What differs

| | Variant A (control) | Variant B (`?variant=b`) |
| --- | --- | --- |
| **Headline** | "Transform Your Fridge Contents Into Delicious Meals" (feature framing) | "Dinner is already in your fridge." (outcome framing) |
| **Layout** | Single centered column; copy stacked above the upload card | Asymmetric two-column split — copy + trust signals left, upload card right |
| **Primary CTA** | "Generate Recipes" (inside the card) | "Cook Something Now" (headline-level, plus the in-card "Generate Recipes") |
| **Extras** | — | Trust row (`~30s recipe`, `Cut food waste`, `One photo`), soft blurred-blob background, "Try a demo" secondary button |

Both variants drive the **exact same** recipe-generation logic — file upload,
drag & drop, demo image, auth gating, and the `POST /api/recipe` call all live in
`Index.tsx` and are passed into variant B as props. Only presentation changes.

## Implementation

- `src/hooks/useVariant.ts` — reads and normalizes `?variant=` from the URL,
  returning `"a"` or `"b"`.
- `src/components/HeroVariantB.tsx` — the variant B hero. Purely presentational;
  every interaction is delegated to the parent via props, so there is a single
  source of truth for upload behaviour.
- `src/pages/Index.tsx` — calls `useVariant()` and renders `<HeroVariantB />`
  when the variant is `"b"`, otherwise the original `<section>` hero. Nothing
  below the hero (features, pricing, footer) changes between variants.

To add a variant C, add a branch to `useVariant`, create a new hero component,
and add one conditional in `Index.tsx` — no other file needs to change.
