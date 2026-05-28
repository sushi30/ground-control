---
dependencies: []
status: active
tags:
  - planning
  - task-index
  - mvp
effort: none
---

# Mental Crisis Protocol App Tasks

Initial implementation tasks for `docs/mental_crisis_protocol_app_plan.md`.

Work in order for app behavior, but treat deployment as an early parallel track. The first target is a mental-health-expert-visible Hebrew RTL prototype with one deterministic sample protocol, deployed as soon as the shell and runner are stable enough to review.

## Task Order

1. `001-bootstrap-vite-rtl-shell.md` - create the app foundation and static shell.
2. `001b-deployment-skeleton.md` - prepare container/static hosting immediately after the app exists.
3. `002-protocol-schema-and-sample.md` - define the protocol contract and sample YAML.
4. `003-protocol-runner.md` - execute the sample protocol locally.
5. `006-stakeholder-deployment.md` - deploy the first usable runner for stakeholder review.
6. `004-reviewer-mode.md` - expose IDs, path, version, and validation state for reviewers.
7. `005-review-polish-and-safety.md` - make the prototype more credible for professional feedback.
8. `010-point-based-diagnosis-scoring.md` - replace linear flow with score-based diagnosis thresholds.

## ASAP Deployment Path

- After Task 001: the static app can be built and served in a container.
- After Task 003: the first meaningful expert-review demo can be deployed.
- After Task 004: mental health experts can give node-specific protocol feedback from the deployed app.
- After Task 005: the deployed prototype should be suitable for a more serious professional review session.

## MVP Guardrails

- No backend, accounts, database, analytics, or personal data collection.
- No AI-generated guidance or dynamic clinical interpretation.
- Protocol behavior must be deterministic and driven by static configuration.
- Protocol content may be draft or incomplete while access is limited to mental health expert review.
- Initial triage should stay small: roughly 3-5 focused questions before suggested next actions.
- Instructions should be simple helper suggestions, such as phrases to say, questions to ask, actions to take, and things to avoid.
- Do not build a broad rules engine, diagnostic framework, CMS, or graph editor for the MVP.
- Hebrew RTL and mobile-first layout are required from the first task.
- Emergency action must remain visible throughout the flow.
