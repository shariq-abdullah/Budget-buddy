# Budget Buddy

[Open Budget Buddy on GitHub Pages](https://shariq-abdullah.github.io/Budget-buddy/)

The GitHub Pages build is a React demo. It stores sample records and your changes in this browser only. Clearing site data removes them. No backend, AI account or API key is needed. The GitHub workflow tests local storage and reports before publishing the build.

For a local Pages build, set `REACT_APP_STORAGE_MODE=local` and `PUBLIC_URL=/Budget-buddy`. Run `npm ci`, `npm test -- --watchAll=false --runInBand`, then `npm run build`. Serve the build under `/Budget-buddy/`.

## Optional Express and SQLite server

For local development, run `npm ci`, `npm run server` and `npm start` in separate terminals. Open http://localhost:3000.

For hosted deployment, build with `npm ci --include=dev && npm run build`, start with `npm run server`, and set `NODE_ENV=production` and `NODE_VERSION=22`.

This is a shared demonstration without user authentication. Use fictional data only. Free hosting uses an ephemeral filesystem; SQLite data may reset on restart or redeployment.
