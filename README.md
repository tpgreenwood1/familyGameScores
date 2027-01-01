# Family Scorekeeper

Phone-first score keeping for family games. Everything is stored on the phone; there is no server. See [spec.md](spec.md).

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server (no offline support) |
| `npm run build` | Static site in `out/`, including the service worker |
| `npm start` | Serves `out/` at http://localhost:3000 |
| `npm test` | Game logic and storage tests |
| `npm run test:e2e` | Main flows in a browser; needs a build first, and `npx playwright install chromium` once |

To add a game, create `src/games/<id>/` with its rules, round-entry component and tests, then add it to `src/games/registry.ts`.

On Windows, if Vitest fails with “Cannot read properties of undefined (reading 'config')”, the terminal's folder starts with a lowercase `c:`. Run `cd C:\...` with a capital and try again.
