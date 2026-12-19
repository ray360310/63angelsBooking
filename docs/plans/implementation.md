# Implementation plan

1. Establish Next.js static export, TypeScript and test tooling.
2. Write failing tests then implement Japan date helpers, pricing, seat geometry and data validation.
3. Add fixture-tested official HTML adapters and snapshot synchronization with per-venue failure preservation.
4. Add reviewed schedule imports with provenance and precedence.
5. Build responsive dashboard, calendar, profiles, seat explorer and booking planner with a lazy loaded 3D view.
6. Configure daily GitHub Actions synchronization and Pages deployment.
7. Document setup and limitations. Verify tests, typecheck, export and browser flows.

Each behavioral change follows red, green and refactor.
