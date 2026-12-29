# Events by Mira website

Single-page SolidJS site on a Hono Cloudflare Worker. Setup, content and launch steps are in `README.md`. Its sibling, `../../Flowers by Salvi/Website`, shares the same structure, so carry a fix in shared code over to it: `src/server/index.ts`, `src/lib/submission.ts`, `src/lib/turnstile.ts`, `src/shared/validate.ts`, `src/components/fields.tsx`, `scripts/`.

## Rules

- Everything stated must be true. No invented reviews, counts, awards or "our past work" captions on stock photos. Reviews appear only once they are real.
- The audience is broad, and the site quietly welcomes Turkish families. Keep Turkish to short labels marked `lang="tr"`. Never announce the audience in the copy.
- One main action: "Check My Date". Don't add a second competing button.
- Keep the form short. One contact field follows the chosen reply method.
- `src/shared` runs in the browser, the prerender and the Worker, so nothing there may use `import.meta.env` or `window`.
- The security policy blocks inline styles. Use classes, not `style` attributes.
- Import Font Awesome icons by name in `Icon.tsx`. Load anything heavy or rarely used on demand.
- Confirmation emails go to an address a stranger typed. Never put free text from the form in them.
- Events by Mira decorates tables but doesn’t provide them. Never write that it brings, supplies or rents tables, or that it provides music.
- The numbers on `RoomPlan.tsx` match the order of `roomParts` in `src/shared/content.ts`. Change them together.
- The hall plan shows one layout: the music table centered across from the couple’s table, matching doors on both sides of it, and an aisle that curves from the right door around the music and up the middle. The owner chose it over a version with several entrances.
- "Dim the Lights" is the signature. Text on the hero must stay readable in both states.
- Copy about traditions follows what families describe. Don’t add customs (such as money pinning or a bindallı) without checking with the owner.

## Before you finish

Run `npm run test:all`, then look at the page at 390, 820 and 1440 px.
