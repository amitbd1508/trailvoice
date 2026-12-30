# Trailvoice

Free audio stories that play as you drive. It works with no signal, and has no account and no ads. The Florida Keys come first, with Yellowstone, Yosemite and Zion included.

An independent project with its own code, design and narration. Not affiliated with any park, agency or other tour app.

## Run it

- `npm ci`, then `npm run dev` for the web app
- `npm test` checks the tour logic, and that every story can be reached from a mapped road
- `npm run mobile` builds and copies the web app into `ios/` and `android/`
- `npm run data` refreshes the maps from OpenStreetMap
- `node scripts/record-voices.mjs` records new or changed stories (setup is at the top of the file)

## Add an area

Add its bounds to `scripts/fetch-parks.mjs`, run `npm run data <id>`, then write its stories in `src/content.ts`.

## Trip planning facts

`src/plan.ts` holds campsite booking links, park maps, hours, fees, phone numbers and hidden gems. Read each fact on its official page before changing it, then update `CHECKED`. The build also turns this file into the pages in `/guide/`, the sitemap and `robots.txt`.

## Release

CI tests every pull request and builds web, Android and iOS. Merging to `main` publishes the web app to GitHub Pages. Store releases need signing with your own Apple Developer and Google Play accounts.

Browsers stop location when a phone locks, so the web version needs the screen on. The phone apps are set up to continue in the background.

## Data

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), under the [ODbL](https://opendatacommons.org/licenses/odbl/). The files in `public/parks` are derived from it and carry the same licence.
