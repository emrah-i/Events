# Events by Mira website

SolidJS site on a Hono Cloudflare Worker: one main page. A 3D designer for stages and guest tables is in the code but turned off. Setup, content and launch steps are in `README.md`. Its sibling, `../../Flowers by Salvi/Website`, shares the same structure, so carry a fix in shared code over to it: `src/server/index.ts`, `src/lib/submission.ts`, `src/lib/turnstile.ts`, `src/shared/validate.ts`, `src/components/fields.tsx`, `scripts/`.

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
- The designer is turned off at the owner’s request (January 2027), but its code stays. Everything that led to it is commented out and marked `DESIGNER OFF`, and the Worker sends `/design` to the home page. Don’t link to it, delete it or turn it back on without asking. The designer rules below still hold for its code.
- The owner had the business phone number taken off the site. Don’t add one. Customers still choose how we reply, so the form keeps its text and WhatsApp options.
- The stage designer always says its picture is a computer render. Its scan credits must stay (CC BY 4.0). The home page must not download any of it. It shows one of its pictures, with the credits under it (`PictureCredits`).
- The watermark stays in front of the stage and on saved pictures. Words a customer types go to the owner only, never in the confirmation email or its link.
- In the designer, the guest tables, chairs, plates and glasses are the hall’s. We only dress them, and the page says so.
- Prices in `designer-prices.json` are guesses until the owner sets `confirmed`. Never show or quote them before that.
- `src/content/availability.json` decides what customers can pick in the designer, and `designer.md` explains every choice. Update both with the menu. To drop a choice, switch it off instead of deleting it.
- Never rename or reorder what `encode` in `src/shared/design.ts` or `encodeTable` in `src/shared/table.ts` writes. Customers keep those links.
- The brand is red `#cc432f`, dark green `#1d2f29`, lilac `#e4e0e8` and white. The logo is traced from `../Logos/events-by-mira-logo.png`: "EVENTS BY" is black and "Mira" red on light colors, and all of it is white on dark ones. Add no other accent color: warm browns and golds belong only in photos and the 3D scene.
- Strings of lights run through the page (`Lights.tsx`): under the headings, holding the celebrations, and over the request form. Bulbs are red by day and white when dimmed. Two or three words per heading get them.
- Nothing ends in a hard edge. Photos behind text and changes of background fade out, and parts come in with `data-reveal` or `data-draw`. The page must stay complete without scripts and still for people who prefer less motion.
- “More Celebrations” lists everything else, from `more-celebrations.json`. The owner asked for this list, including ceremonies from other traditions, and confirmed on 2026-12-31 that they decorate all of them. Ask before adding more. Each has a one-line `about`, shown in a see-through note on hover. Check what a ceremony is before you write one. The owner asked for the tradition in parentheses there (`tradition`), so that is the one place the page names one. The list itself names only events, and stays in one space so the page doesn’t grow.
- A new celebration with its own photo and price needs an entry in `celebrations.json`, a type with the same id in `eventTypes`, and a drawing in `Charm.tsx`.
- "Dim the Lights" is the signature. Text on the hero must stay readable in both states.
- Copy about traditions follows what families describe. Don’t add customs (such as money pinning or a bindallı) without checking with the owner.

## Before you finish

Run `npm run test:all`, then look at the page at 390, 820 and 1440 px.
