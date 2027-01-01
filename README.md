<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/brand/mytrainlive-logo.png">
    <img src="public/brand/mytrainlive-logo.png" alt="MyTrainLive" width="280">
  </picture>
</h1>

<p align="center"><strong>Live Indian Railways Map, Coach Positions &amp; Seat Layouts</strong><br>
Track running trains across India, filter trains nearby your GPS station, explore real 2D/3D train liveries, and view interactive coach positions &amp; seat maps.</p>

<p align="center">
  <a href="https://rohanjsinha.github.io/">Open MyTrainLive</a> ·
  <a href="https://rohanjsinha.github.io/?ride=chenab&amp;light=night">Ride across the Chenab</a> ·
  <a href="https://rohanjsinha.github.io/?mystery=today">Play today’s mystery</a> ·
  <a href="CONTRIBUTING.md">Contribute</a>
</p>

<p align="center">Maintained &amp; customized by <strong>ROHAN</strong> (<a href="https://x.com/rohanjsinha">@rohanjsinha</a>) · Unofficial fan/utility app, not affiliated with Indian Railways.</p>

## Highlights

- **Interactive live map.** Explore Indian Railways across routes, stations, and live running reports (powered by browser-side [Loko](https://loko.devh.in/docs) reports combined with timetable/historical section estimates).
- **Nearby GPS range filter.** Standing near a station like `ARA` or `PNBE`? Filter running tracks within `20`, `30`, `40`, or `50 km`.
- **13 real 3D &amp; 2D train liveries.** Custom side-view transparent engine + coach assets and full-length map/popup sprites for Vande Bharat, Rajdhani, Shatabdi, Tejas / Tejas Rajdhani, Amrit Bharat, Duronto, Garib Rath, Humsafar, Superfast, Mail/Express, MEMU, Local EMU, and Heritage Steam.
- **Merged Coach Position &amp; 2D Seat Map.** One-card Finder-First light UI with `⇄ Reverse` rake order, coach type badges (`1A`, `2A`, `3A`, `3E`, `EC`, `CC`, `SL`, `2S`, `GEN`), live class filtering, and interactive seat search.
- **Mobile-first app layout.** Designed to feel like a native mobile app alongside a full desktop experience.
- **3D scenic rides, Mystery Station &amp; Rail Passport.** Take a window seat in 3D, play the daily station puzzle, or log your journeys locally in the browser.

## Run locally

Use **Node.js 24** and npm from the repository root:

```sh
git clone https://github.com/rohanjsinha/rohanjsinha.github.io.git
cd rohanjsinha.github.io
npm ci
npm run setup:map
npm run dev
```

Open the URL printed by Vite (usually `http://localhost:5173`).

## Checks &amp; build

| Command | What it checks |
| --- | --- |
| `npm test` | Data, routes, time calculations, geography, and logic |
| `npm run build` | TypeScript checks (`tsc --noEmit`) and production Vite build |
| `npm run check` | Unit tests, typecheck, and build |
| `npm run check:public` | Sensitive files, local paths, and documentation links |
| `npm run test:browser` | Phone and desktop flows (search, sharing, coach maps, 3D rides) |

## Accuracy note

MyTrainLive estimates train positions along mapped tracks using bundled timetables, historical section times, and on-demand public reports. Delays, cancellations, or new specials may be missing. Always verify with [NTES](https://enquiry.indianrail.gov.in/mntes/) before travelling.

## Licence &amp; Attribution

MyTrainLive is a customized fork built by **ROHAN** ([@rohanjsinha](https://x.com/rohanjsinha)), based on the open-source MIT project [TrainRadar](https://github.com/CodeSarthak/trainradar) originally created by **Sarthak Aggarwal** ([@_sarthak4](https://x.com/_sarthak4)).

See [LICENSE](LICENSE) and [NOTICE.md](NOTICE.md) for MIT, OpenStreetMap (ODbL), CC BY, font, and third-party notices.
