# 63 Angels Booking specification

## Objective
A private-use, Traditional Chinese web app for browsing ROKUSAN ANGEL and SUPER SPARK TOKYO public profiles, published schedules, seats and prices, with a booking planner that links to the official sites.

## Acceptance
- Browse current and next month in Japan time, filter by venue and performer, inspect published dates and sessions with sources.
- Browse profiles and images, select seats on schematic maps and preview an approximate stage view.
- Estimate booking costs and generate Japanese instructions and an official booking link.
- Refresh public sources daily at 06:00 Japan time. Preserve successful data on failure. Mark unknown schedules and stale availability.
- Support review and import of public schedule announcements.

## Architecture
Use Next.js static export, TypeScript and React. GitHub Actions runs a daily source synchronization job and publishes the static output to GitHub Pages. Store versioned JSON snapshots in the repository. No running database or server is needed. Local scripts provide schedule import and review. Booking and seat previews run in the browser.

## Commands
Dev: npm run dev
Test: npm test
Typecheck: npm run typecheck
Build: npm run build
Sync: npm run sync

## Structure
src/app contains pages, src/components contains UI, src/lib contains domain logic, scripts contains synchronization and imports, data contains snapshots, tests contains fixtures and tests.

## Style
Use typed functions and named exports for shared code. Dates use YYYY-MM-DD in Japan time. Keep data transformations pure and preserve provenance.

## Testing
Use Node tests through tsx for domain logic, source parsers, failure handling and imports. Check production export and browser flows.

## Boundaries
Always validate imports and preserve last successful data. Never invent schedules, availability or real photos. Keep credentials out of the repository. Respect source access rules and image rights.

## Assumptions
Private use among friends. Seat views are schematic. Public social posts may require manual review. GitHub Pages requires publicly accessible output. Source images remain linked to official hosts.

## Monthly aggregate synchronization
Poll the public monthly aggregate daily with existing synchronization. Discover spreadsheet links from the public @azarashipuni2 announcement index, validate month and venue tabs, and retain the last successful snapshot on failure. Show third-party provenance, source publication time and last fetch time. Treat unmarked sessions as unknown and explicit 1,2部 as sessions 1 and 2 for that cell. Individual reviewed announcements take precedence. Instagram highlights remain manual follow-up.
