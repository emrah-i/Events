# Events by Mira

A wedding and event decor site: celebrations with starting prices, what the crew decorates, looks to start from, and a date request form. A 3D designer for stages and guest tables is in the code but turned off. Built with SolidJS, Vite and Tailwind CSS 4, and prerendered to HTML. A Hono Worker on Cloudflare serves it and sends each request by email through Resend.

Live address: https://eventsbymira.com A push to `main` builds and publishes it through Cloudflare, without the checks in `npm run deploy`, so run the tests first. The email, prices and photos are still marked as placeholders.

## Preview it

Needs Node.js 22.13 or newer.

```sh
npm ci
npm run build:preview
npm run dev:worker
```

Open http://localhost:8802. The preview form checks requests but never emails them. After another build, restart `dev:worker`.

For live editing, run `npm run dev` in a second terminal and open http://localhost:5182.

## Test it

```sh
npx playwright install chromium webkit   # once
npm run test:all
```

This runs the type check, the unit and server tests, and browser tests on desktop, Android and iPhone sizes.

## Change the content

| To change | Edit |
| --- | --- |
| Name, email, area, reply time, reviews | `src/content/site.json` |
| Celebrations and prices | `src/content/celebrations.json` |
| The longer list under “More Celebrations” | `src/content/more-celebrations.json`: remove a line to stop offering it, here and on the form |
| Gallery looks | `src/content/looks.json` |
| What the crew decorates | `roomParts` in `src/shared/content.ts` |
| Hall plan entrances | names and captions in `entrances` (`src/shared/content.ts`), drawings in `src/components/RoomPlan.tsx` |
| Questions, steps and other page text | `src/shared/content.ts`, `src/App.tsx` |
| What customers can pick in the designer, for stages and guest tables | `src/content/availability.json`, explained in `designer.md` |
| The designer’s full menu and ready-made looks | `src/shared/design.ts` for stages, `src/shared/table.ts` for tables |
| Colors and fonts | `@theme` at the top of `src/styles.css`, and `[data-lights]` below it for the dimmed page |
| Logo and icons | `src/shared/logo.ts`, and the icon files in `public` |

Reviews stay hidden until you add real ones: `{ "name": "…", "occasion": "…", "text": "…" }`.

### Photos

Every photo is a free-license Unsplash placeholder. Its source is in `src/content/photos.json`. To replace some, name your files after their ids there (for example `garden-table.jpg`), then:

```sh
npm run photos:prepare -- /folder/with/your/photos
```

This writes the web sizes (it needs `ffmpeg`). Update `alt` to describe the new photo and set `placeholder` to `false`.

The "Dim the Lights" button dims the whole page and swaps two photos of the same table: `stage-day-wide` and `stage-candle-wide`, plus `-tall` crops for phones. To keep it, photograph one of your own setups from a tripod with the room lights on, then off. Leave empty backdrop above and to the left of the table, because the words sit there. Give the script the largest originals you have: these two fill the whole screen and are saved up to 3200 px wide.

## Stage designer

**It is turned off for now** (January 2027). All of its code is still here, and its unit tests still run. Only the places where the site leads to it are commented out, each marked `DESIGNER OFF`, and `/design` sends people to the home page. To bring it back, search the project for `DESIGNER OFF` and undo each one: put the commented line back, and remove what replaced it. The rest of this section describes it when it is on.

At `/design`, a customer picks a size, a backdrop, an arch and what fills it, flowers, seats, extras and their own wording (printed, raised, neon or acrylic, plus light-up letters and a welcome sign), and sees a live 3D render of the stage. "Dim the Lights" shows it by candlelight. The design travels in the address (`/design?d=…`), and goes out with the date request: both emails list the choices and link to the stage. Only yours includes the words the customer typed.

"Guest Tables" on the same page does the same for a round or long table: cloth, runner or overlay, centerpiece, candles, chargers, napkins, and the hall’s chairs. It starts in the stage’s own flowers and colors, and has its own part of the address (`t=…`). A request can carry the stage, the tables, or both. The tables, chairs, plates and glasses in the picture stand for the hall’s own.

The logo and address of the site are written across every stage and saved picture. "Keep" saves up to eight stages and eight tables in the visitor's own browser and sends them nowhere.

- **Choices:** turn a choice, a color or a colorway on or off in `src/content/availability.json`, then publish. The build stops if a name there is misspelled. `designer.md` explains it and lists every choice. The choices themselves are in `src/shared/design.ts` for stages and `src/shared/table.ts` for tables. Switch one off instead of deleting it, and never change an `id`: saved links use them.
- **The 3D scene:** `src/designer/scene`. `stage.ts` puts a stage together and `table.ts` a guest table, `tableware.ts` models what stands on it, `kit.ts` holds the rooms and candles both use, `furniture.ts` and `cloth.ts` model it, `flora.ts` places the flowers, `signs.ts` finds room for the words, `print.ts` draws them, and `engine.ts` draws it.
- **Rough estimate:** every price in `src/content/designer-prices.json` is a made-up starting point, so customers don't see an estimate. Put in your own prices, then set `confirmed` to `true` to show it.
- **Menu and home page pictures:** `node scripts/designer/pictures.mjs` photographs them with the designer itself. Run it after changing looks, backdrops, arches, signs, seats, extras or anything for tables.
- **Flower models:** made from SE Floral's by `node scripts/designer/flowers.mjs <SE Floral Website folder>`. Eight come from CC BY 4.0 scans. Their credits, under "About the pictures" on the page, must stay. The home page shows one picture made with four of them, credited under it (`src/content/picture-credits.json`).

## Launch checklist

`npm run deploy` refuses to publish until every item below is done, and prints what is missing.

1. **Logo.** Done: `logoPlaceholder` is `false` in `src/content/site.json`.
2. **Contact details.** `hello@eventsbymira.com` is a guess. Set `email` in `site.json`, then `emailPlaceholder` to `false`. The site shows no phone number.
3. **Prices.** Check every "from" price in `src/content/celebrations.json`, then set `pricesConfirmed` to `true`.
4. **Promises.** Read the FAQ, steps and included services in `src/shared/content.ts`, the reply time in `site.json`, and the privacy note in `src/App.tsx`. Then set `policiesConfirmed` to `true`.
5. **Stage designer.** Only when the designer is on: read through `designer.md` and turn off anything you can't make in `src/content/availability.json`. Then set `designerConfirmed` to `true`.
6. **Photos.** Swap in your own (below), or set `placeholder` to `false` for any stock photo you decide to keep.
7. **Domain.** `eventsbymira.com` and `www.eventsbymira.com` are already set in `site.json` and `wrangler.json`. Add the domain to the same Cloudflare account before the first deploy.
8. **Spam check.** Create a Cloudflare Turnstile widget. Put its public key in `turnstileSiteKey` and its secret in the Worker: `npx wrangler secret put TURNSTILE_SECRET_KEY --env production`.
9. **Email.** Verify your sending domain in Resend. Set the sender and inbox in `src/server/email.ts`, then `npx wrangler secret put RESEND_API_KEY --env production`.
10. **Publish.** `npm run deploy`, then send yourself one real request with each reply method.

The production rate limit uses `namespace_id` 1006. It must be unique among the Workers in your Cloudflare account.

For cookie-free visitor counts, set `EVENTS_ANALYTICS_TOKEN` to your Cloudflare Web Analytics token when you build.
