# HUB Design System

Consistency in HUB comes from **shared tokens and primitives**, not identical page templates. Apps may have their own layouts and navigation, but they build them from the pieces below.

- Tokens: [`src/app/globals.css`](../src/app/globals.css)
- Primitives (shadcn/ui + Radix): [`src/components/ui/`](../src/components/ui/)
- Platform components: [`src/components/platform/`](../src/components/platform/)

## The golden rule

**Everything is built from the system; nothing is set by hand.** Components use tokens only: no `rounded-[10px]`, `min-[400px]:`, `text-red-600`, `bg-white` or other hand-set values. If a value is missing, add a token to `globals.css` (and to this page), then use it. ESLint enforces this (`no-restricted-syntax` in `eslint.config.mjs`) everywhere in `src/` except the generated primitives in `src/components/ui/`, which build on the same tokens.

Values that depend on data (a progress bar's width, a chart segment's share) are not style and may be set inline. Places CSS can't reach (generated images, the manifest, the browser theme color) take colors and the mark's shape from `src/platform/brand.ts`, which mirrors the tokens.

## Principles

1. **Calm.** Neutral surfaces, restrained color, generous whitespace. Color comes mostly from app identity.
2. **Semantic over literal.** Use `bg-card` and `text-muted-foreground`, never `bg-white` or `text-gray-500`. Raw palette values only appear in `globals.css`.
3. **Accessible by default.** WCAG 2.2 AA: visible focus, ≥ 4.5:1 text contrast, ≥ 24 px targets (prefer 36–44 px for touch), and reduced motion respected.
4. **Add when needed.** No component is built until a screen needs it.

## Tokens

All tokens are CSS variables defined in `:root` (light) and `.dark`, and exposed as Tailwind utilities through `@theme`.

### Color

| Role              | Utility                                                    | Use                                                                                  |
| ----------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Page background   | `bg-background` / `text-foreground`                        | The canvas                                                                           |
| Surface           | `bg-card` / `text-card-foreground`                         | Cards, tiles, panels                                                                 |
| Elevated surface  | `bg-popover` / `text-popover-foreground`                   | Menus, dialogs, popovers (add `shadow-overlay`)                                      |
| Subtle fill       | `bg-muted`                                                 | Tracks, wells, placeholder icons                                                     |
| Secondary text    | `text-muted-foreground`                                    | Descriptions, metadata (≥ 4.5:1 on background and muted)                             |
| Borders           | `border-border`, `border-input`                            | Dividers / form controls                                                             |
| Focus             | `ring-ring`                                                | Focus rings (applied by primitives)                                                  |
| Interactive       | `bg-primary` / `text-primary-foreground`                   | Primary actions                                                                      |
| Quiet interactive | `bg-secondary`, `bg-accent`                                | Secondary actions, hover fills                                                       |
| Status            | `text-success`, `text-warning`, `text-destructive`         | Status text and icons, e.g. up and down trends. Use `bg-*/10` for tinted backgrounds |
| App identity      | `bg-app-{blue,green,amber,rose,violet,teal,fuchsia,slate}` | App icons and data series (Finance portfolio)                                        |
| On app identity   | `text-app-foreground`                                      | Icons and text on an app color (≥ 3:1)                                               |

### Typography

- Family: **Inter Tight** (`font-sans`; Latin and Cyrillic) via `next/font`, self-hosted with no layout shift.
- Scale: Tailwind defaults. Common choices:
  - Page title `text-2xl font-semibold tracking-tight`
  - Section title `text-lg font-semibold tracking-tight`
  - Body `text-base`, secondary text `text-sm text-muted-foreground`
- Use `text-balance` on headings and `text-pretty` on paragraphs.
- The HUB wordmark uses `tracking-brand`.

### Spacing & layout

- Spacing: Tailwind's 4 px scale.
- **Page gutter:** `px-gutter`, which is 16 px on phones, 32 px from 768 px and 48 px from 1280 px. Use it for page-level horizontal padding so every screen aligns.
- Content width: `mx-auto max-w-5xl` for platform pages. Apps may choose their own.
- **Header:** `h-header` (56 px) for the sticky header; `h-below-header` is the screen's height under it.
- **Breakpoints:** Tailwind's, plus `xs` (400 px) for larger phones.

### Radius, elevation, motion

| Token               | Utilities                                                           | Notes                                                  |
| ------------------- | ------------------------------------------------------------------- | ------------------------------------------------------ |
| Radius (base 12 px) | `rounded-sm` … `rounded-4xl`                                        | All scaled from `--radius` (see below)                 |
| Pill                | `rounded-pill`                                                      | Circles and pills, from `--pill`. Never `rounded-full` |
| Elevation           | `shadow-raised`, `shadow-overlay`                                   | Raised = resting surfaces; overlay = floating UI       |
| Motion              | `duration-fast` (120 ms), `duration-base` (200 ms), `ease-standard` | Animate opacity and transform only                     |

### Corner radius

One value, `--radius` (12 px), sets every corner; each size is a multiple of it, so the proportions hold whatever the base:

| Utility        | Size         | Used for                                   |
| -------------- | ------------ | ------------------------------------------ |
| `rounded-sm`   | 0.6 × radius | Small details                              |
| `rounded-md`   | 0.8 × radius | Buttons, inputs, small app icons, HUB mark |
| `rounded-lg`   | 1 × radius   | Base                                       |
| `rounded-xl`   | 1.4 × radius | Cards, large app icons                     |
| `rounded-2xl`  | 1.8 × radius | Sign-in panel                              |
| `rounded-3xl`  | 2.2 × radius | Home widgets                               |
| `rounded-4xl`  | 2.6 × radius | Spare                                      |
| `rounded-pill` | `--pill`     | Dots, bars, badges, round buttons          |

To restyle: `--radius: 0` makes every corner sharp while pills stay round; also set `--pill: 0` to square them too.

All animation and transition durations collapse under `prefers-reduced-motion: reduce`, so don't build features that depend on motion.

## Themes

Light / Dark / System via `next-themes` (`class` strategy on `<html>`). The choice persists per device in `localStorage` and is applied before first paint.

- Set it with `<ThemeControl />` (Settings).
- Style dark-only overrides with the `dark:` variant, but prefer tokens: a token already switches with the theme.

## Primitives (`src/components/ui`)

Generated by the shadcn CLI (`radix-nova` style) and edited sparingly, so future `shadcn add` updates stay easy.

| Component        | Notes                                                                                                                                            |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Button`         | Variants: `default`, `secondary`, `outline`, `ghost`, `destructive`, `link`. Use `size="lg"` for primary touch actions. `asChild` wraps a `Link` |
| `Input`, `Label` | Always pair them. Mark validation errors with `aria-invalid`                                                                                     |
| `Card`           | `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`                                                                |
| `Badge`          | Short status labels, e.g. "Soon"                                                                                                                 |
| `ToggleGroup`    | `type="single"` renders an accessible radio group                                                                                                |
| `Skeleton`       | Loading placeholders that match the final layout                                                                                                 |

**Adding one:** `pnpm exec shadcn add <name>`. Then run `pnpm format` and use it in a real screen in the same change.

## Platform components (`src/components/platform`)

| Component       | Use                                                                                                                                                                                                |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PageHeader`    | Page `h1` with an optional description and trailing `actions` slot                                                                                                                                 |
| `EmptyState`    | "Nothing here yet." Neutral, and offers the next step via `action`                                                                                                                                 |
| `ErrorState`    | "Something failed." Announced with `role="alert"`; never shows raw error details                                                                                                                   |
| `ThemeControl`  | Light / Dark / System segmented control                                                                                                                                                            |
| `ThemeProvider` | Mounted once in the root layout                                                                                                                                                                    |
| `AppIcon`       | An app's icon on its identity color (`sm` for headers, `lg` for tiles). Decorative, so always pair it with the name                                                                                |
| `WidgetCard`    | An app's card on the HUB home. Active apps link to the app and show its widget in the app's accent; coming-soon apps get an empty, non-interactive card with a "Soon" badge and screen-reader text |
| `AppShell`      | Optional page frame: back to HUB, identity, title, `nav` slot, `actions`, content. Used by Settings                                                                                                |

## States checklist (every screen)

- **Loading:** a `loading.tsx` with `Skeleton`s shaped like the content
- **Empty:** `EmptyState` with a next step
- **Error:** an `error.tsx` using `ErrorState` with a retry
- **Not found / unauthorized:** `notFound()` or a redirect. Never render a half-empty page
- **Validation:** inline field messages with `aria-invalid` and `aria-describedby`
