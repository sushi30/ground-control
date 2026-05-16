---
dependencies:
  - 001-bootstrap-vite-rtl-shell
status: todo
tags:
  - protocol
  - schema
  - yaml
  - zod
  - validation
  - typescript
  - expert-review
  - lightweight-framework
effort: medium
---

# Task 002: Protocol Schema And Sample

## Goal

Define the static protocol format and load one sample Hebrew YAML protocol without changing application code for protocol content.

## Scope

- Define TypeScript protocol types for `question`, `action`, and `terminal` nodes.
- Define a Zod schema for protocol validation.
- Keep the schema intentionally small for a 3-5 question triage flow.
- Add YAML parsing support.
- Add the initial `unknown-crisis-v1` sample protocol as YAML.
- Validate required top-level fields: `id`, `title`, `locale`, `startNodeId`, and `nodes`.
- Validate node-specific fields and option/action transition fields.
- Add referenced-node validation for `startNodeId`, question option `nextNodeId`, and action `nextNodeId`.
- Add validation or developer warnings for flows that exceed the intended 3-5 question triage depth.
- Model action content as simple helper suggestions, such as `sayThis`, `askThis`, `doThis`, and `avoidThis`.
- Expose validation errors clearly in development.

## Out Of Scope

- Full protocol runner UI.
- Back navigation and history.
- Reviewer path display.
- Production protocol content beyond the placeholder sample.
- Generic rules engine, graph editor, CMS, or diagnostic taxonomy.

## Suggested Files

- `src/protocol-engine/types.ts`
- `src/protocol-engine/schema.ts`
- `src/protocol-engine/loadProtocol.ts`
- `src/protocol-engine/validateProtocol.ts`
- `src/protocols/unknown-crisis.v1.yaml`

## Acceptance Criteria

- The sample YAML protocol loads successfully.
- Invalid protocol shape fails loudly in development.
- Missing node references are detected and reported.
- Protocol validation does not make network calls.
- The protocol content remains editable without changing React components.
- The schema supports simple phrases, questions, actions, and avoid-list guidance without requiring custom UI per protocol.
- Overly deep flows are flagged for review rather than silently accepted.

## Notes

This task is about the protocol contract, not final clinical correctness. Draft or placeholder protocol text is acceptable because the immediate audience is mental health experts who will review and correct the protocol. Keep the contract constrained so the MVP behaves like a small triage assistant, not a diagnostic or rules-engine platform.
