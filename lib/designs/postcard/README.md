# Adding a postcard theme

The flip, the sound, the layout, the reply form, the editor and the demo are shared. A theme is pictures plus one file.

## What to prepare

Pictures on a plain white background, one thing per picture (a sheet of stickers is fine too):

| Slot | Where it goes | Party Animals used |
| --- | --- | --- |
| `garland` | across the top | bunting |
| `topLeft`, `topRight` | upper corners | two balloon bunches |
| `edgeLeft`, `edgeRight` | peeking in from the sides (the right one is mirrored for you) | a fern |
| `accentLeft`, `accentRight` | small sprigs higher up the sides, on a phone only | a flower sprig |
| `sideLeft`, `sideRight` | two characters above the bottom row | parrot, hippo |
| `bottom1` … `bottom4` | the bottom row, left to right | elephant, turtle, tiger, zebra |
| `ground1` … `ground3` | behind the bottom row | grass |
| `hero` | the big picture of the stamp side | parrot |
| `stampPic` | on the postage stamp | cake |
| `thanksPic` | above the thank-you | cupcake |
| `sharePic` | on the envelope of the link preview | parrot |

Any slot may stay empty. Also: the words, the colours, and up to a few songs (`public/music/<id>.mp3`) you have the right to use.

## Steps

1. Cut the backgrounds off: `node scripts/postcard-art.mjs <folder> <theme> --sheets balloons`
2. Copy `party-animals.ts` to `<theme>.ts`, change the slug, name, colours, words, songs and slots.
3. Add it to `LIST` in `index.ts`. Every list of the app (templates, music, demo, defaults) reads it from there.
4. Look at it: `/dev-postcard?d=<slug>` (`&s=cover` or `&s=street` holds one side still).
5. Fine-tune a picture in its slot with `size`, `x`, `y`, `flip`.
6. Small pictures and link preview: `node scripts/postcard-pictures.mjs <slug>`
7. On deploy, add its row to the `templates` table (copy `supabase/migrations/0043_*.sql` under the next number).

## Movement

`motion: { type: "float" | "bob" | "sway" }` moves a whole picture. A part that moves on its own (a wing, an arm,
a candle flame) needs the picture split into layers first, then `swing`, `grow` or `flicker` on that layer. That is
the slow part: without it a theme is quick.

Also `glow` (a lamp's light) and `glint` (a shine across glasses; its picture is just the shape of the lenses). A theme whose
artwork needs other places than the usual slots gets its own block at the end of `app/templates/postcard.css`, as
Safari Adventure has.

A new font is loaded in `app/layout.tsx` and named in the theme's `fonts`.
Occasions so far: `birthday` and `christmas` (link preview, calendar file and e-mail wording follow it).
