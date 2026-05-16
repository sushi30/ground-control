---
dependencies:
  - 001b-deployment-skeleton
  - 003-protocol-runner
status: todo
tags:
  - deployment
  - homelab
  - expert-review
  - https
  - mobile-verification
effort: medium
---

# Task 006: Stakeholder Deployment

## Goal

Deploy the first usable Hebrew RTL protocol runner to the homelab so mental health experts can review it as soon as possible.

## Prerequisites

- Task 001 is complete enough that the app builds.
- Task 001b is complete enough that the app can be served from a static container.
- Task 003 is complete enough that a stakeholder can complete one sample protocol flow.

## Scope

- Choose or confirm the review domain/subdomain.
- Configure reverse proxy routing for the static app container.
- Build the production image.
- Deploy the container to the homelab host.
- Verify HTTPS access from an external network if possible.
- Verify the app works on a mobile browser.
- Verify emergency CTA visibility in the deployed build.
- Verify refresh behavior on all routes if client routing is used.
- Share the review URL and known limitations with the expert reviewers.

## Out Of Scope

- Public launch readiness.
- Uptime guarantees.
- Authentication.
- Feedback collection system.
- Monitoring stack.
- Final clinical copy approval.

## Acceptance Criteria

- The app is reachable from the chosen stakeholder URL.
- The deployed app runs without backend services.
- A mental health expert can complete the sample protocol flow end-to-end.
- The deployed flow is short enough for quick review, targeting 3-5 triage questions before suggested actions.
- The app works on a mobile browser over HTTPS.
- Known limitations are documented before sharing.

## Notes

Do not wait for final protocol correctness or visual polish before expert review. The protocol is expected to be corrected by mental health experts; reviewer mode and polish can follow as incremental deployments.
