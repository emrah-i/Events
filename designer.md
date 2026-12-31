# The stage and table designer

This is the guide to `/design`, where customers design their own stage and guest tables. It covers every choice they can make, how to turn choices on and off, and how to add new ones.

Everything is on right now. Before the site opens, read through the tables below and turn off anything you can’t make.

## Turn a choice on or off

Everything is controlled in one file: [`src/content/availability.json`](src/content/availability.json). Each choice is `true` (customers can pick it) or `false` (it’s hidden).

1. Open the file and find the choice. The tables below give its name in the file.
2. Change `true` to `false`, or back. Don’t add quotes, and leave the commas alone.
3. Publish the site the usual way, with `npm run deploy`. The change shows once the new version is live.

| To stop offering | Find | Then make this `false` |
|---|---|---|
| The heart arch | `arches` | `heart` |
| Navy balloons, but not navy fabric | `balloonColors` | `navy` |
| Only red roses | `flowerColors`, then `rose` | `red` |
| Sequin tablecloths in black | `tableclothColors`, then `sequin` | `black` |
| The “Navy and gold” colorway | `colorways` | `navy-and-gold` |

Good to know:

- **It checks itself.** A misspelled or missing choice stops the build and tells you what to fix, so a typo can’t reach the site.
- **“None” is always there.** Leaving something out is always possible, so “None,” “Open,” “No flowers” and “Left as they are” have no switch.
- **Whole groups can go.** If you turn off everything in `colorways`, `stageLooks`, `tableLooks`, `greenery`, `arches`, `archFills`, `archFlowers`, `signs`, `writing`, `seats`, `extras`, `layers`, `chairs`, `centerpieces`, `tableExtras`, `napkins` or `chargers`, that part of the page disappears. Every other group needs at least one `true`.
- **Two pairs of lists need a color in common.** Swags and panels share one color, so at least one color must be `true` in both `fabricColors` and `panelColors`. Ottomans match the head table, so the same goes for `seatColors` and `tableclothColors`, then `smooth`.
- **Colorways and looks hide themselves** while anything they need is off, so what a customer taps is what they get.
- **Old links still open.** If a saved design uses something you turned off, the designer picks the closest choice, or leaves it out, and tells the customer what changed.
- **You can still get a request for something you just turned off,** from a customer who had the page open before the change. The email lists what they chose, so you can suggest something else.
- **The home page isn’t controlled by this file.** If you stop offering something it mentions, change it in `src/shared/content.ts` and `src/content/looks.json` too.

## How it works for a customer

A switch at the top chooses between the stage and the guest tables. The tables start in the stage’s own flowers and colors.

| Stage step | What they choose |
|---|---|
| Start | A ready-made look, a colorway, the size, and the room in the picture |
| Backdrop | What hangs behind, the arch and what fills it, fabric, colors, and metal |
| Flowers | Where they go on the arch, how many, up to three kinds, and greenery |
| Words | A sign on the backdrop, light-up letters, and a welcome sign |
| Extras | Seats, and everything around them |
| Request | The full list, a link, a picture to save, and the request form |

| Guest table step | What they choose |
|---|---|
| Start | A ready-made look, a colorway, the table’s shape, how many tables, and the room in the picture |
| Linens | The tablecloth, a runner or overlay, and the chairs |
| Centerpiece | What stands in the middle, its flowers, and small things around it |
| Places | Napkins and charger plates |
| Request | The same as for the stage. They can send the stage, the tables, or both |

Nothing is ordered or paid for here. You get the list of choices and a link that opens the same design. Then you confirm the details and the price. The picture is a computer render, and the page says so.

The tables, chairs, plates and glasses are the hall’s. You only dress them, and the page says that too.

## Colors

### Colorways

In the file: `colorways`. On the page they’re under “Colors that go together.” One tap recolors the whole stage or table.

| On the page | In the file | Fabric, then second color | Metal | Flowers |
|---|---|---|---|---|
| Ivory and blush | `ivory-and-blush` | Ivory, blush | Gold | Blush, white, cream |
| All white | `all-white` | White | Gold | White, cream |
| Red and champagne | `red-and-champagne` | Champagne, red | Gold | Red, burgundy |
| Burgundy and rose | `burgundy-and-rose` | Dusty rose, burgundy | Gold | Burgundy, dusty mauve, blush |
| Lavender and silver | `lavender-and-silver` | White, lavender | Silver | Lavender, purple, white |
| Powder blue | `powder-blue` | White, powder blue | Silver | Blue, white, cream |
| Forest and gold | `forest-and-gold` | Ivory, forest | Gold | White, cream, yellow |
| Navy and gold | `navy-and-gold` | Navy, gold | Gold | White, blush, cream |
| Sage and peach | `sage-and-peach` | Sage, ivory | White | Peach, cream, coral |
| Black and white | `black-and-white` | Black, white | Gold | White, cream |

A flower that doesn’t come in one of these colors, or has it turned off, takes another color from the same colorway, or its first available color.

### Cloth, panel, carpet, balloon and lettering colors

Each list below has the same 15 colors, so you can run out of navy napkins and still offer navy fabric:

White, Ivory, Champagne, Blush, Dusty rose (`rose`), Red, Burgundy, Lavender, Purple, Powder blue (`blue`), Navy, Sage, Forest (`green`), Gold, Black.

| In the file | What it colors |
|---|---|
| `fabricColors` | Draping, swags, curtains, fabric in the arch, the canopy, and bows |
| `shimmerColors` | The shimmer wall |
| `panelColors` | Arched, wavy and fan panels, and the stepped arch |
| `letterColors` | Printed and raised letters, and the acrylic sign |
| `seatColors` | Sofas, chairs and ottomans |
| `carpetColors` | The carpet |
| `balloonColors` | Balloons |
| `tableclothColors` | Tablecloths, with a list for each kind: `smooth`, `velvet` and `sequin`. The head table and the table for two use `smooth` |
| `layerColors` | Runners and overlays |
| `sashColors` | Chair sashes. Chair covers match the tablecloth |
| `napkinColors` | Napkins |

### Light colors

In the file: `neonColors` for neon signs, and `uplightColors` for colored uplights. Both have the same eight: Warm white (`warm`), White, Pink, Red, Amber, Green, Blue, Purple.

### Metals

In the file: `metals`. Gold, Silver, White. This is the arch, stands, and other metal parts, for stages and tables. Charger plates have their own list.

## Flowers, for stages and tables

In the file: `flowers` turns a whole flower on or off, and `flowerColors` turns off one color of it.

| On the page | In the file | Colors |
|---|---|---|
| Rose | `rose` | White, Cream, Blush, Pink, Hot pink (`fuchsia`), Peach, Coral, Yellow, Red, Burgundy, Dusty mauve (`mauve`), Lavender, Purple, Blue |
| Garden rose | `garden-rose` | White, Cream, Blush, Pink, Peach, Coral, Yellow, Burgundy, Dusty mauve (`mauve`) |
| Peony | `peony` | White, Blush, Pink, Hot pink (`fuchsia`), Coral, Burgundy |
| Hydrangea | `hydrangea` | White, Blue, Pink, Lavender, Purple |
| Lisianthus | `lisianthus` | White, Cream, Blush, Pink, Peach, Lavender, Purple |
| Ranunculus | `ranunculus` | White, Cream, Blush, Pink, Hot pink (`fuchsia`), Peach, Coral, Yellow, Red, Burgundy |
| Carnation | `carnation` | White, Cream, Blush, Pink, Hot pink (`fuchsia`), Peach, Red, Burgundy, Lavender, Purple |
| Dahlia | `dahlia` | White, Cream, Blush, Pink, Peach, Coral, Yellow, Red, Burgundy, Purple |
| Lily | `lily` | White, Pink, Hot pink (`fuchsia`), Yellow, Burgundy |
| Orchid | `orchid` | White, Blush, Hot pink (`fuchsia`), Lavender, Purple, Yellow |

| In the file | Choices |
|---|---|
| `greenery` | Eucalyptus, Ruscus, Olive, Fern, Baby’s breath (`babys-breath`) |
| `flowerAmounts` | Light, Full, Extra full (`extra-full`) |
| `flowerTypes` | Fresh, Silk. “Not sure yet” shows only while both are on. If you offer just one, every design says so |

The designer doesn’t know about seasons. To stop offering a flower while it’s hard to get, turn it off here.

## Rooms

In the file: `rooms`. Light hall (`light`), Dark ballroom (`dark`), Garden. This is the setting of the picture. Turn off `garden` if you don’t work outdoors.

## Stages

### Ready-made looks

In the file: `stageLooks`. `garden-ring`, `red-and-gold`, `white-evening`, `blush-panels`, `lilac-swags`, `balloon-party`, `names-on-the-ring`, `flower-wall`, `henna-night`, `greenery-and-neon`, `sheer-and-starry`, `sweet-sixteen`, `first-birthday`.

### Size

In the file: `stageSizes`.

| On the page | In the file | About |
|---|---|---|
| Small | `small` | 8 feet wide, 8 feet tall |
| Medium | `medium` | 12 feet wide, 9 feet tall |
| Large | `large` | 16 feet wide, 10 feet tall |
| Extra large | `extra-large` | 20 feet wide, 11 feet tall |

### Backdrop

In the file: `backdrops` for what hangs behind, and `fabrics` for the kind of fabric (Smooth, Sheer, Velvet).

| On the page | In the file | What it is |
|---|---|---|
| Straight pleats | `pleats` | Fabric hanging straight down in folds. |
| Pleats and swags | `swags` | Pleats with curved drapes across the top, in a second color. |
| Tied-back curtains | `curtains` | Pleats with curtains tied to each side, in a second color. |
| Flower wall | `flowers` | A wall covered in the chosen flowers. |
| Greenery wall | `greenery` | A wall covered in leaves. |
| Shimmer wall | `shimmer` | Small shiny squares, in any color in `shimmerColors`. |

### Arch

In the file: `arches`.

| On the page | In the file | What it is |
|---|---|---|
| Round arch | `ring` | A metal circle. |
| Tall arch | `arch` | A metal arch with a rounded top. |
| Square arch | `square` | A square metal frame. |
| Arched panels | `panels` | Solid panels with rounded tops. |
| Wavy panels | `wavy` | Solid panels with wavy edges. |
| Heart | `heart` | A metal heart on a base. |
| Hexagon | `hexagon` | A six-sided metal frame. |
| Three arches | `triple` | Three metal arches side by side. |
| Fan panels | `fan` | Folded panels that open like a fan. |
| Four-post canopy | `canopy` | Four posts hung with light fabric, in the second color. |
| Patterned screen | `screen` | A metal screen with a cut-out pattern. |
| Crescent moon | `moon` | A metal crescent. |
| Half arches | `half` | Two half arches of different heights. |
| Stepped arch | `layered` | Solid arches set one in front of another. |

Inside the arch, in the file: `archFills`. These show for the round, tall and square arches, the heart, the hexagon and the three arches.

| On the page | In the file | What it is |
|---|---|---|
| Fitted cover | `cover` | Smooth fabric stretched over the whole arch. Lettering can be printed on it. |
| Gathered fabric | `drape` | Fabric gathered in soft folds. |
| Loose drape | `scarf` | One length of sheer fabric draped across the top. |
| Tied curtains | `tied` | Curtains tied to each side of the arch. |
| Greenery | `greenery` | Filled with leaves. |

Flowers on the arch, in the file: `archFlowers`. Two clusters (`corners`), Across the top (`top`), All the way around (`full`), One side (`side`), At the base (`base`).

### Words

In the file: `signs` for how the words on the backdrop are made.

| On the page | In the file | What it is |
|---|---|---|
| Printed lettering | `vinyl` | Printed on something smooth: arched or wavy panels, the stepped arch, or a fitted cover. It isn’t offered when none of those is possible. |
| Raised letters | `cutout` | Solid letters that stand out from the backdrop. |
| Neon sign | `neon` | Glowing letters, in any color in `neonColors`. |
| Acrylic sign | `acrylic` | Letters on a white board, or a black one when the letters are pale. |

| In the file | Choices |
|---|---|
| `letterStyles` | Handwritten (`script`), Classic (`serif`), Modern |
| `letterSizes` | Small, Medium, Large |
| `writing` | Big light-up letters (`marquee`), and a welcome sign on an easel (`welcome`) |

### Seats

In the file: `seats`.

| On the page | In the file | What it is |
|---|---|---|
| Sofa | `sofa` | A sofa for two. |
| Two chairs | `chairs` | Two matching chairs. |
| Head table | `table` | The hall’s long table, dressed with cloth, flowers and candles. |
| Table for two | `sweetheart` | The hall’s small table, dressed the same way. |
| Curved sofa | `chaise` | A long, low sofa with rounded ends. |
| Throne chair | `throne` | A tall, buttoned chair. |
| Peacock chair | `peacock` | A chair with a wide, round woven back. |

### Extras

In the file: `extras`.

| On the page | In the file | Good to know |
|---|---|---|
| Candles | `candles` | |
| Flowers on the floor | `floor` | |
| Flower pillars | `pillars` | |
| String lights | `bulbs` | |
| Balloons | `balloons` | Two colors, from `balloonColors` |
| Carpet | `carpet` | Colors in `carpetColors` |
| Raised stage | `riser` | |
| Fairy light curtain | `fairy` | |
| Colored uplights | `uplights` | Colors in `uplightColors` |
| Chandelier | `chandelier` | |
| Hanging flowers | `hanging` | |
| Tall candelabra | `candelabra` | |
| Lanterns | `lanterns` | |
| Cake display | `cake` | The cake is the customer’s to bring. You dress the stands around it |
| Scattered petals | `petals` | In the main flower’s color |
| Paper butterflies | `butterflies` | |
| Flower columns | `towers` | |
| Flowers along the front | `front` | |
| Fabric bows | `bows` | In the second fabric color |
| Round ottomans | `poufs` | They match the seat color |
| Aisle flowers | `aisle` | |
| Flower trees | `trees` | |

## Guest tables

### Ready-made looks

In the file: `tableLooks`. `garden-bowl`, `tall-and-white`, `red-and-gold`, `greenery-down-the-middle`, `candles-on-water`, `bud-vases`, `henna-night`, `lilac-and-glass`, `champagne-sparkle`.

### Table and linens

| In the file | Choices |
|---|---|
| `tableShapes` | Round, Long. This is the shape of the hall’s own tables |
| `tablecloths` | Smooth, Velvet, Sequin |
| `layers` | A runner down the middle (`runner`), or a second cloth over the first (`overlay`) |
| `chairs` | Sashes (`sash`), Covers and sashes (`cover`) |

### Centerpiece

In the file: `centerpieces`.

| On the page | In the file | What it is |
|---|---|---|
| Low flowers | `low` | A low bowl of flowers. |
| Tall stand | `tall` | Flowers on a tall metal stand, above eye level. |
| Tall glass vase | `vase` | Flowers at the top of a tall glass vase, above eye level. |
| Garland | `garland` | Leaves and flowers laid along the table. |
| Bud vases | `buds` | A group of small vases with a few stems each. |
| Floating candles | `floating` | Candles on water in glass, with flowers. |
| Lantern and flowers | `lantern` | A metal lantern with flowers around it. |
| Candelabra | `candelabra` | A tall candle stand with flowers. |

Around it, in the file: `tableExtras`. Votive candles (`votives`), Tall thin candles (`tapers`), Scattered petals (`petals`), Table number (`number`), Menu cards (`menus`), Favor boxes (`favors`), Fairy lights (`lights`).

### Places

| In the file | Choices |
|---|---|
| `napkins` | Folded flat (`flat`), In a ring (`ring`), Standing fan (`fan`) |
| `chargers` | Gold, Silver, White, Clear glass (`clear`) |

## Prices

Turning a choice off doesn’t change any prices. They’re in `src/content/designer-prices.json`, and customers don’t see an estimate until you check them and set `confirmed` to `true`.

## Add a new choice

A new choice needs a drawing, so it takes a little code. In short:

1. Add it to its list in `src/shared/design.ts` for stages, or `src/shared/table.ts` for tables. Never rename or reuse an `id`, because saved links use them.
2. Draw it in `src/designer/scene`: `stage.ts` puts a stage together and `table.ts` a guest table.
3. Add its price to `src/content/designer-prices.json`.
4. Add it to `src/content/availability.json`. The build tells you if you forget.
5. Make its small picture: `node scripts/designer/pictures.mjs frame-`, with the start of its name.
6. Describe it in this file. A test checks that every choice is listed here.
7. Run `npm run test:all`, then look at it from the front and the sides.

A new colorway takes no drawing: add it to `palettes` in `src/shared/design.ts`, then follow steps 4 and 6. Colorways, looks, sizes and amounts are named in the file after their name on the page, in lowercase with dashes. If you rename one, rename its switch too.

To remove a choice, turn it off instead of deleting it. That keeps old links working. The browser tests click through the full menu, so a few fail if something they use is off. That doesn’t stop you from publishing.
