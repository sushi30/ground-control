---
dependencies:
  - 001-bootstrap-vite-rtl-shell
status: in-progress
tags:
  - deployment
  - static-hosting
  - homelab
  - vite
effort: medium
---

# Task 001b: Deployment Skeleton

## Goal

Prepare a static-file deployment path as soon as the Vite app exists so deployment does not become a blocker when the first protocol runner is ready.

## Scope

- Confirm the production build path for the Vite app produces static files in `dist/`.
- Add a multi-stage Dockerfile that builds the Vite app and copies `dist/` into a Caddy image.
- Add Caddy static-file serving config and a homelab compose file that sits behind Traefik.
- Document the Traefik/Caddy/static-file hosting assumptions, including SPA-safe refresh behavior.
- Document required domain and Traefik values that must be filled in for the actual environment.
- Verify the static build succeeds locally.

## Out Of Scope

- Final domain choice.
- Public DNS changes.
- Secret management.
- Analytics, auth, or backend services.
- Backend app process.
- Production hardening beyond a review prototype.

## Suggested Files

- `Dockerfile`
- `.dockerignore`
- `deploy/Caddyfile`
- `deploy/docker-compose.yml`
- `deploy/.env.example`
- `docs/deployment.md`

## Acceptance Criteria

- `npm run build` produces `dist/`.
- `docker build` succeeds and produces an image containing the built static files.
- Caddy serves the built static files and provides SPA fallback behavior.
- Traefik can route the public review hostname to Caddy through labels on the shared homelab network.
- Deployment instructions identify the exact remaining homelab and Traefik values needed.
- Browser refresh behavior for future client-side routes is documented for the static serving layer.
- The deployment path does not require a backend app process.

## Notes

This should happen immediately after the Vite shell exists. It does not need to wait for protocol schema or reviewer mode.
