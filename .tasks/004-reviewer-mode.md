---
dependencies:
  - 003-protocol-runner
status: todo
tags:
  - reviewer-mode
  - debug
  - expert-feedback
  - traceability
  - protocol
  - wording-review
effort: medium
---

# Task 004: Reviewer Mode

## Goal

Make mental health expert review easier by exposing protocol metadata and exact path information without changing the protocol flow.

## Scope

- Add an optional reviewer mode flag, such as a query parameter or local UI toggle.
- Show protocol ID.
- Show protocol version if present in the protocol file.
- Show current node ID.
- Show the path taken through the protocol.
- Show validation warnings or errors in reviewer mode.
- Make reviewer information easy for mental health experts to copy or reference during feedback.
- Make exact wording of questions, phrases, and suggestions easy to inspect against node IDs.

## Out Of Scope

- Authentication-gated reviewer access.
- Remote feedback collection.
- Analytics.
- Clinician portal.

## Suggested Files

- `src/components/ReviewerPanel.tsx`
- `src/protocol-engine/types.ts`
- `src/protocol-engine/validateProtocol.ts`

## Acceptance Criteria

- Reviewer mode can be enabled intentionally and is not visually dominant by default.
- A reviewer can identify the current protocol and node ID while navigating.
- A reviewer can see the path taken through the flow.
- A reviewer can tie wording feedback to a specific question or action node.
- Validation warnings remain visible when reviewer mode is active.
- Normal users can still focus on one question/action at a time.

## Notes

Prefer a simple implementation. This is for professional feedback traceability, not a full debug console.
