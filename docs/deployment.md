# Docker Static Deployment

The app deploys as static files served by Caddy. There is no backend process, database, secret store, or analytics service required for the prototype.

Traefik routes traffic, but does not serve static files itself. The deployment builds a small Caddy image that contains the Vite `dist/` output, with Traefik routing the public hostname to that container.

## Build

```bash
npm run build
```

This writes the static site to `dist/`.

## One-Time Configuration

The included compose file expects the existing homelab Docker network `laptop-network`, matching the current Traefik setup.

Create the deployment environment file:

```bash
cp deploy/.env.example deploy/.env
```

Edit `deploy/.env` if needed:

```bash
GROUND_CONTROL_DOMAIN=ground-control.imri.space
```

## Deploy To Homelab

Build the app image on the homelab Docker host and start Caddy:

```bash
docker --context homelab compose --env-file deploy/.env -f deploy/docker-compose.yml up -d --build
```

That command sends the repository as the Docker build context, runs `npm run build` in the build stage, copies `dist/` into the final Caddy image, and restarts the `ground-control` container.

## Local Image Build

To verify the image locally:

```bash
docker build -t ground-control:local .
```

## Traefik Values To Fill In

- Public reviewer domain, for example `ground-control.imri.space`.
- Traefik router rule for the domain, provided by the compose labels in `deploy/docker-compose.yml`.
- TLS behavior from the existing Traefik entrypoint or certificate setup.
- Any middleware needed by the review environment, such as IP allowlisting or basic auth if access should stay private.

## SPA Refresh Behavior

The Caddy config uses `try_files {path} /index.html`, so browser refreshes on future client-side routes fall back to the app shell when the requested path is not an existing asset.
