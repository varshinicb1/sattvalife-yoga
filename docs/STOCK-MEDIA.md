# Stock footage and photos

Free stock standing in for Sattvalife photographs that do not exist yet. The owner asked for it on 2026-12-26. Replace each one when a real photo arrives (sizes and briefs are in `src/data/photos.ts`), then delete its files and its row here.

| Where | Files | Shows | Creator | Source |
|---|---|---|---|---|
| Home, "Back, belly and breath" (`homeMat`) | `public/video/mat-portrait.mp4`, `public/video/mat-wide.mp4`, `public/images/opt/mat-unrolling-864.webp`, `public/images/opt/mat-unrolling-wide-1440.webp` | Hands unrolling a yoga mat | Yan Krukau | https://www.pexels.com/video/a-person-rolling-a-yoga-mat-on-the-floor-8480816/ |
| Special Occasions, card and page (`serviceOccasions`) | `public/video/bowls.mp4`, `public/images/opt/singing-bowls-760.webp` | Brass singing bowls among candles | Anastasia Shuraeva | https://www.pexels.com/video/brass-bowls-used-to-produce-sound-6013196/ |
| Individual Wellness, card and page (`serviceIndividual`) | `public/images/opt/mat-hands-760.webp` | Hands reaching to a mat | Roman Odintsov | https://www.pexels.com/photo/a-person-touching-the-feet-6193697/ |

All downloaded on 2026-12-26 under the [Pexels licence](https://www.pexels.com/license/): free to use and edit, credit not required. It does not allow selling unaltered copies, showing people in a bad light, implying that anyone pictured endorses a business, or use in a trade mark.

Edits: cropped, resized, sound removed, made to loop; the mat clip was also warmed and slightly softened to sit with the cream background.

## Computer-made rooms

The olive rooms in `public/images/rooms/` (the morning room, the candles, the bowls, the laid table and the gold leaf) were drawn by computer for the redesign of 2026-12-26. They are not photographs, and not the Oadby hall or any place Sattvalife teaches.

| Slot | Where | Files |
|---|---|---|
| `heroPortrait` | Home, first screen | `morning*.webp` (the `late` pair is the evening light that fades in while scrolling, `tall` is for phones) |
| `roomCandles` | Home, "Take one breath with us"; Journal | `candles*.webp` (`bright` fades in and out with the breath) |
| `roomBowls` | Home, "Listen until it fades" | `bowls*.webp` |
| `roomTable` | Special Occasions | `table*.webp` |
| `serviceCouples` | Couples Wellness | the candles picture |

- Never caption one as a venue, and never put a person in one.
- They are marked `scene` in `photos.ts`, so the admin page lists them as waiting for a real photo. When the studio replaces one, the effects drawn for it (late light, candles, tappable bowls) switch themselves off, in `src/lib/siteEdits.ts`.

## Rules

- No faces, and nothing that suggests the picture is Amisha, Nish, their students or the Oadby hall. Alt text says only what is shown.
- Clips are silent loops under 1 MB whose first frame is the still beneath them. They load after the page, play only on screen, can be paused, and do not load for people who prefer less motion, save data or are on a slow connection (`src/components/Footage.tsx`).
- The Classes page keeps no stand-in for the Tuesday hall: a stock room there would look like the real venue.
