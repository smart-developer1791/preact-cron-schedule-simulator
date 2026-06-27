<div align="center">

# ✦ Preact Cron Schedule Simulator

**A cron schedule simulator for validating expressions, next runs, timezones, and cadence risk.**

![Preact](https://img.shields.io/badge/Preact-10-673ab8?style=for-the-badge&logo=preact&logoColor=ffffff)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178c6?style=for-the-badge&logo=typescript&logoColor=ffffff)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=ffffff)
![Cron](https://img.shields.io/badge/Cron-parser-4f46e5?style=for-the-badge)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=ffffff)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

</div>

---

## Highlights

- **Real Cron Parsing:** Uses `cron-parser` to compute upcoming runs.
- **Timezone Controls:** Compare schedules across UTC, New York, Berlin, and Tokyo.
- **Preset Schedules:** Includes common operational cron presets.
- **Forecast Window:** Switch between 8, 12, and 24 upcoming runs.
- **Cadence Hints:** Flags high-frequency schedules and interval ranges.
- **Quiet-Hour Hints:** Calls out runs that land late at night or early morning.
- **Weekday Distribution:** Shows how upcoming runs spread across weekdays.
- **Responsive Layout:** Useful on mobile, denser on desktop.

## Project Structure

```text
src/
|-- main.tsx
|-- app.tsx           # Cron parser, timezone controls, next runs, cadence hints
`-- index.css
```

## Tech Stack

- Preact 10, TypeScript 6, Vite 8
- Tailwind CSS 4
- `cron-parser`
- `date-fns`
- `lucide-preact`

## Included Sample Data

- `public/sample-cron.txt` contains a weekday morning schedule.

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

## Extension Notes & Nuances

- Next-run calculation uses a fixed demo base date for deterministic testing.
- Timezone handling is delegated to `cron-parser`.
- Add calendar export if schedules need to be shared outside the simulator.

## Build & Checks

```bash
npm run build
npm run preview
```

## Vercel Deployment

The repository includes a Vite-ready `vercel.json` with SPA rewrites.

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "framework": "vite",
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

## License

MIT License. See [LICENSE](./LICENSE).
