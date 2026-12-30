# Prompt 9 — Commit the project and configure deployment

## User prompt

Push the code to the GitHub repository using eight separate commits with short, natural commit messages. Then explain the Vercel root directory, build settings and environment variables.

## Assistant response

The project history was organised into eight commits:

1. `Add README, spec, and design tokens`
2. `Set up Vite, TypeScript, and Vitest`
3. `Add core types, state codes, and normalizer`
4. `Implement CIN and LLPIN format parsers`
5. `Add fix suggester, validator, and CSV export`
6. `Add unit tests for all 40 spec cases`
7. `Build result cards and character highlights`
8. `Add split layout, line numbers, and pane sync`

For Vercel, the recommended settings were:

| Setting | Value |
|---|---|
| Framework preset | Vite |
| Root directory | `./` (repository root) |
| Build command | `npm run build` |
| Output directory | `dist` |
| Install command | `npm install` |
| Environment variables | None required |

The application is a static client-side app and does not require a backend or environment variables.

The live deployment is:
https://cin-llpin-format-checker.vercel.app/

The repository is:
https://github.com/yash17013366/CIN-LLPIN-Format-Checker
