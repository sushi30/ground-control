---
dependencies:
  - 002-protocol-schema-and-sample
status: in-progress
tags:
  - protocol-runner
  - deterministic-flow
  - client-state
  - react
  - safety
  - lightweight-framework
effort: large
---

# Task 003: Protocol Runner

## Goal

Render and execute the sample protocol locally using deterministic client-side state.

## Scope

- Add current-node state initialized from `startNodeId`.
- Render question nodes with one question per screen and 2-4 large answer buttons.
- Keep the main triage path oriented around roughly 3-5 focused questions.
- Render action nodes as simple suggestion cards with clear sections for phrases to say, questions to ask, actions to take, and things to avoid.
- Render call actions when configured.
- Render terminal nodes with next-step text and restart behavior.
- Implement option transitions from question nodes.
- Implement continue transitions from action nodes.
- Implement local history stack and back navigation.
- Implement restart to return to the protocol start.
- Handle missing current node errors safely.

## Out Of Scope

- Reviewer/debug panel.
- Persisting session state across reloads.
- Multi-protocol selection.
- Backend sync or analytics.
- Complex scoring, weighted rules, diagnosis, or inferred clinical classification.

## Suggested Files

- `src/components/ProtocolRunner.tsx`
- `src/components/QuestionNode.tsx`
- `src/components/ActionNode.tsx`
- `src/components/TerminalNode.tsx`
- `src/protocol-engine/runner.ts`

## Acceptance Criteria

- A user can complete the sample flow from start to terminal.
- The yes/immediate-danger path reaches the emergency action path.
- The no/immediate-danger path reaches the de-escalation path.
- Back navigation returns to the previous node without losing the earlier path.
- Restart clears history and returns to the start.
- No server calls are made during protocol execution.
- The runner follows configured transitions only and does not infer advice from previous answers.
- Action screens display simple helper suggestions without requiring custom component code for each protocol node.

## Notes

Keep branching explicit. The runner should only follow configured `nextNodeId` values and should not infer clinical meaning. If the protocol begins to require scoring, diagnosis, or long branching flows, capture that as a future product decision rather than expanding the MVP runner.
