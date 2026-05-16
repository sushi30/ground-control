---
dependencies:
  - 003-protocol-runner
  - 004-reviewer-mode
status: todo
tags:
  - polish
  - accessibility
  - safety
  - mobile-first
  - expert-review
  - suggestion-cards
effort: medium
---

# Task 005: Review Polish And Safety Pass

## Goal

Make the local prototype credible enough that mental health expert reviewers focus on workflow, wording, and protocol structure rather than rough UI or missing states.

## Scope

- Improve mobile spacing, visual hierarchy, and touch target sizes.
- Add clear critical styling for emergency/critical action nodes.
- Make suggestion sections scannable under stress, especially phrases, questions, actions, and avoid-list items.
- Add usable `tel:` call buttons where configured.
- Add loading and protocol-load failure states.
- Add a basic accessibility pass for buttons, headings, contrast, focus states, and semantic structure.
- Confirm emergency CTA visibility across all screens.
- Test the app in a mobile viewport.
- Confirm no personal data is collected or persisted.

## Out Of Scope

- Homelab deployment.
- Final clinical copy approval.
- Analytics or feedback collection.
- Offline PWA behavior.

## Acceptance Criteria

- `npm run build` succeeds.
- The app feels fast and stable on a mobile viewport.
- Critical actions are visually distinct from normal actions.
- Call buttons work as links with configured `tel:` URLs.
- Protocol load/validation failure is understandable to a developer or reviewer.
- One complete sample protocol can be reviewed end-to-end.
- The prototype feels like a short expert-review triage flow, not a content site or diagnostic questionnaire.

## Notes

This task should not expand scope. Avoid adding infrastructure or product features that are not needed for first expert review.
