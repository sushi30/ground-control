---
dependencies:
  - 001-bootstrap-vite-rtl-shell
status: todo
tags:
  - deployment
  - docker
  - static-hosting
  - homelab
  - vite
effort: medium
---

# Task 001b: Deployment Skeleton

## Goal

Prepare static hosting infrastructure as soon as the Vite app exists so deployment does not become a blocker when the first protocol runner is ready.

## Scope

- Add a production build path for the Vite app.
- Add a multi-stage Dockerfile that builds the app and serves `dist/` from a static web server.
- Add static server config for SPA-safe refresh behavior.
- Add a minimal `docker-compose.yml` or deployment compose file suitable for the homelab host.
- Document required domain, port, and reverse-proxy values that must be filled in for the actual environment.
- Verify the container serves the built app locally.

## Out Of Scope

- Final domain choice.
- Public DNS changes.
- Secret management.
- Analytics, auth, or backend services.
- Production hardening beyond a review prototype.

## Suggested Files

- `Dockerfile`
- `nginx.conf` or `Caddyfile`
- `docker-compose.yml`
- `docs/deployment.md`

## Acceptance Criteria

- `npm run build` produces `dist/`.
- `docker build` succeeds.
- The built container serves the app locally.
- Browser refresh works for any client-side route used by the app.
- Deployment instructions identify the exact remaining homelab values needed.
- The static server does not require a backend app process.

## Notes

This should happen immediately after the Vite shell exists. It does not need to wait for protocol schema or reviewer mode.
