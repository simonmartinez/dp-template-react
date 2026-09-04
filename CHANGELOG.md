# Changelog

## 1.1.1

- fix: the archive no longer carries local build output or environment overrides. `.zipignore` was missing `dist/*` and `public/environments-vars.json`; measured on this template, the archive drops from **904K to 132K** and stops shipping `dist/environments-vars-override.json` (API_URL, DATAPLANT_ID, PROJECT_ID, ORGANIZATION_ID…).
- chore: `npm run zip` now builds its exclusions from `.zipignore` instead of a hardcoded list that had drifted from it, so an archive built here and one built by the store packaging exclude exactly the same paths. It refuses to run when `.zipignore` is missing or empty rather than silently packaging `node_modules`. `dpf_store/` (store metadata, pushed separately) and `forepaas/` were being packaged.

## 1.1.0

- fix: alert destructive variant now uses visible colors (text-destructive instead of text-destructive-foreground)
- chore: update modules rts-architect 0.0.2, rts-edition 0.0.2, ts-sdk 0.0.2

## 1.0.0

- Initial release
- React 19 template with Shadcn, Tailwind, and Vite
- Architect visual editor integration
- Modules: rts-architect, rts-authentication, rts-charts, rts-edition, ts-sdk
