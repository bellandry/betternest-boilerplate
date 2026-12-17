# First successful project path validation

This document records how BetterNest validates the first successful project path. It separates repository evidence from human onboarding evidence so that support claims remain honest and reproducible.

## Canonical journey

The reference journey is `create-betternest-app` with Prisma + PostgreSQL for production, and Prisma + SQLite for the fastest local run. A participant starts from the public README, generates a project, installs dependencies, configures `.env`, initializes the database, starts the workspace, and verifies both health endpoints.

The success signal is:

```text
GET /api/health    -> HTTP 200
GET /api/health/db -> HTTP 200
```

A participant must use only the public README and the generated README. Maintainer intervention, undocumented commands, or manual source edits are recorded as onboarding failures rather than silently repaired.

## What is automated today

The repository provides evidence for the generated-project contract through:

- generator unit tests for all six database variants;
- packaged CLI tests that install the real tarball and compare its output with `examples/mvp`;
- generated-project CI checks for build, lint, migrations, admin seed idempotence, and health endpoints;
- the deployment contract test, which checks the golden-path manifest, migration command, health checks, environment variables, and Vercel, Railway, Render, and Fly.io configuration artifacts.

These checks validate repeatability and documentation consistency. They do not substitute for a human onboarding study or a live deployment on every provider.

## Five-user study protocol

Recruit five developers who did not implement the current onboarding changes. Use a clean machine or isolated temporary directory for each participant and record the exact CLI/package version. Give each participant only the repository README and ask them to complete the SQLite local path first; offer the PostgreSQL deployment path as the follow-up when Docker and a hosting account are available.

Record these timestamps in UTC:

| Participant | Generation start | Project generated | First local page | First health response | First authenticated request | First deployment | Maintainer interventions | Notes |
| ----------- | ---------------- | ----------------- | ---------------- | --------------------- | --------------------------- | ---------------- | ------------------------ | ----- |
| P1          |                  |                   |                  |                       |                             |                  |                          |       |
| P2          |                  |                   |                  |                       |                             |                  |                          |       |
| P3          |                  |                   |                  |                       |                             |                  |                          |       |
| P4          |                  |                   |                  |                       |                             |                  |                          |       |
| P5          |                  |                   |                  |                       |                             |                  |                          |       |

Calculate:

- time to generation = project generated − generation start;
- time to first local run = first local page − generation start;
- time to health = first health response − generation start;
- time to first authenticated request = first authenticated request − generation start;
- time to deployment = first deployment − generation start;
- intervention rate = participants requiring maintainer intervention / participants.

## Decision rule

The onboarding issue can be closed only when at least three of five participants complete the local path without maintainer intervention, every required variable is introduced before it is used, and the recorded friction points are converted into documentation or product issues. Deployment results must state which provider was tested; an untested provider remains documented guidance, not runtime evidence.

This file is intentionally a measurement template until the study has been run. It must not be filled with invented timings.
