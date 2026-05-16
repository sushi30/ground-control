# Protocol Format Reference

## Overview

Protocols are static YAML files executed by the app's client-side protocol runner. The format is intentionally small so the MVP remains a deterministic triage assistant rather than a generic rules engine.

Mental health experts should primarily use `docs/protocol_authoring_guide.md`. This reference defines the exact fields expected by the implementation and validation layer.

## Top-Level Fields

| Field | Required | Type | Description |
| --- | --- | --- | --- |
| `id` | Yes | string | Stable protocol identifier, for example `unknown-crisis-v1`. |
| `title` | Yes | string | Human-readable protocol title shown to reviewers/users. |
| `locale` | Yes | string | Locale tag, initially `he-IL`. |
| `version` | No | string | Optional version label for reviewer traceability. |
| `startNodeId` | Yes | string | ID of the first node to render. Must exist in `nodes`. |
| `nodes` | Yes | object | Map of node IDs to node definitions. |

## Node IDs

Node IDs are internal references used by the runner and reviewer mode.

Recommended style:

- Use lowercase English identifiers.
- Use hyphens between words.
- Keep IDs stable once reviewers have commented on them.
- Prefer meaning-based IDs like `immediate-danger` over numbered IDs like `question-1`.

Example:

```yaml
nodes:
  immediate-danger:
    type: question
```

## Node Types

Supported node types:

- `question`
- `action`
- `terminal`

The runner should not infer behavior from text content. Transitions must be explicit with `nextNodeId` fields.

## Question Node

Question nodes collect one decision from the helper.

Required fields:

| Field | Type | Description |
| --- | --- | --- |
| `type` | `question` | Identifies this as a question node. |
| `title` | string | The question shown prominently. |
| `options` | array | Answer options. Each option must define a `label` and `nextNodeId`. |

Optional fields:

| Field | Type | Description |
| --- | --- | --- |
| `body` | string | Short explanation or examples. |

Example:

```yaml
immediate-danger:
  type: question
  title: "האם קיימת סכנה מיידית?"
  body: "לדוגמה: נשק, אלימות פעילה, אובדן הכרה או קושי נשימתי."
  options:
    - label: "כן"
      nextNodeId: emergency-action
    - label: "לא"
      nextNodeId: reduce-stimulation
```

Validation expectations:

- A question should have 2-4 options.
- Each option must link to an existing node.
- Options should not contain clinical logic beyond their explicit `nextNodeId`.

## Action Node

Action nodes tell the helper what to do now.

Required fields:

| Field | Type | Description |
| --- | --- | --- |
| `type` | `action` | Identifies this as an action node. |
| `title` | string | Short action heading. |
| `body` | string | Main instruction text. |

Optional fields:

| Field | Type | Description |
| --- | --- | --- |
| `priority` | `normal` or `critical` | Visual urgency indicator. |
| `sayThis` | string array | Exact phrases the helper can say. |
| `askThis` | string array | Exact questions the helper can ask. |
| `doThis` | string array | Concrete actions to take. |
| `avoidThis` | string array | Things to avoid saying or doing. |
| `actions` | array | UI actions such as phone links. |
| `nextNodeId` | string | Optional next node. Must exist if present. |

Example:

```yaml
emergency-action:
  type: action
  title: "פעל/י עכשיו"
  body: "התקשר/י מיד לשירותי חירום. אל תשאיר/י את האדם לבד אם ניתן להישאר בבטחה."
  priority: critical
  sayThis:
    - "אני נשאר/ת איתך עכשיו. אנחנו מזעיקים עזרה."
  doThis:
    - "התקשר/י לשירותי חירום."
  avoidThis:
    - "אל תתווכח/י או תאיים/י."
  actions:
    - label: "חייג/י 100"
      href: "tel:100"
  nextNodeId: wait-for-help
```

## Terminal Node

Terminal nodes close the flow with a final recommendation or monitoring instruction.

Required fields:

| Field | Type | Description |
| --- | --- | --- |
| `type` | `terminal` | Identifies this as an end node. |
| `title` | string | Final step heading. |
| `body` | string | Final instruction text. |

Example:

```yaml
monitor:
  type: terminal
  title: "המשך/י להשגיח"
  body: "אם מופיעה סכנה מיידית, חזור/י לשלב החירום."
```

## UI Actions

An action node can include `actions` for direct UI affordances.

| Field | Required | Type | Description |
| --- | --- | --- | --- |
| `label` | Yes | string | Button text. |
| `href` | Yes | string | Link target, usually `tel:` for emergency calling. |

Example:

```yaml
actions:
  - label: "חייג/י 100"
    href: "tel:100"
```

## Validation Rules

The validation layer should reject or warn on these conditions:

- Missing required top-level fields.
- Unknown node type.
- `startNodeId` does not exist.
- Question option `nextNodeId` does not exist.
- Action `nextNodeId` does not exist.
- Question has fewer than 2 or more than 4 options.
- Flow appears deeper than the intended 3-5 question triage depth.
- Required text fields are empty.

The validation layer verifies structure and graph consistency. It does not verify clinical correctness.

## JSON Schema Position

JSON Schema may be generated or added later for editor integration, external tooling, or non-TypeScript consumers.

For the MVP, the source of truth should be:

- YAML files for protocol content.
- TypeScript types for implementation clarity.
- Zod schema for runtime/development validation.
- Documentation for expert authoring and review.

Avoid asking mental health experts to author directly against JSON Schema unless a dedicated editor is built around it.
