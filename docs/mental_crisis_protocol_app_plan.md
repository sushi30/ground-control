# Mental Crisis Protocol App — MVP Plan

## 1. Objective

Build a mobile-first Hebrew web application that helps a person respond to an unclear mental crisis situation involving another person.

The application should guide the helper through a deterministic protocol flow:

1. Identify immediate danger
2. Ask one focused question at a time
3. Provide exact next actions
4. Support de-escalation
5. Escalate to emergency response when required

This is not an educational content site, chatbot, or diagnostic tool. It is a protocol execution interface.

---

## 2. Product Framing

### Primary user for MVP

A person helping another person who appears to be in mental distress or crisis.

The first version is aimed at supervised review with social workers / mental health professionals, not broad public launch.

### First launch goal

Put a working prototype in front of a social worker and professional reviewers so they can comment on:

- protocol structure
- interaction model
- wording
- escalation rules
- missing safety considerations
- practical usability in a stressful moment

### Product type

A configuration-driven protocol runner.

The app executes predefined protocols. It does not generate advice dynamically.

---

## 3. Current Assumptions

- The app will be in Hebrew.
- The UI should be mobile-first and RTL from day one.
- The initial user is helping another person, not themselves.
- The starting scenario is: “I am not sure what is happening.”
- The product should be strict and protocol-driven.
- Protocol content will be provided separately.
- Expert review will come from a social worker and a team of psychiatrists / mental health professionals.
- The first version is for professional review, not public distribution.
- No backend is needed for the initial version.
- No user accounts are needed.
- No personal data should be collected.
- No AI should be involved in crisis decision-making.
- The app should be fast, local, deterministic, and resilient.

---

## 4. Non-Goals for MVP

Do not build these yet:

- login / authentication
- user profiles
- backend API
- database
- CMS
- protocol editor UI
- analytics dashboard
- AI chat
- LLM-generated responses
- diagnosis logic
- app store native mobile app
- multi-language support
- clinician portal
- public launch infrastructure

These can be revisited after professional feedback.

---

## 5. Core UX

The UX should feel like:

> “I am helping someone. The app asks me one thing at a time and tells me exactly what to do next.”

### Key principles

- One question per screen
- Large touch targets
- Minimal reading under stress
- Emergency action always visible
- No complex navigation
- No free-text input initially
- Clear back navigation
- Clear current step
- Exact language for what to say / do
- Avoid medical jargon unless protocol requires it

### Initial screen flow

1. Home screen
2. Protocol start screen
3. Question screen
4. Action screen
5. Terminal / summary screen

---

## 6. Screens

### 6.1 Home Screen

Purpose: start the protocol quickly.

Elements:

- App title
- Short explanation
- Primary CTA: “אני עוזר/ת למישהו עכשיו”
- Secondary CTA: “צפייה / תרגול פרוטוקול”
- Emergency call button visible but not intrusive

### 6.2 Protocol Start Screen

Purpose: orient the helper before entering the flow.

Elements:

- Protocol title
- Short disclaimer
- What this protocol helps with
- Start button
- Emergency button

### 6.3 Question Screen

Purpose: collect one decision point.

Elements:

- Question title
- Short explanatory body
- 2–4 large answer buttons
- Back button
- Emergency button
- Optional current node ID in reviewer mode

### 6.4 Action Screen

Purpose: tell the helper what to do now.

Elements:

- Action title
- Clear instruction body
- Priority indicator
- Optional “say this” script
- Optional “avoid this” section
- Call buttons if relevant
- Continue button
- Back button

### 6.5 Terminal Screen

Purpose: close the flow with next steps.

Elements:

- Summary title
- Recommended next step
- Restart protocol button
- Optional path summary for reviewer mode

---

## 7. Protocol Architecture

### Design goal

Protocols should be editable as YAML or JSON files without changing application code.

For the MVP, YAML is preferred because it is easier for humans to read and edit.

### Node types

Start with three node types:

```ts
type ProtocolNodeType = "question" | "action" | "terminal";
```

### Protocol shape

```yaml
id: unknown-crisis-v1
title: "אני לא בטוח/ה מה קורה"
locale: he-IL
startNodeId: immediate-danger

nodes:
  immediate-danger:
    type: question
    title: "האם קיימת סכנה מיידית?"
    body: "לדוגמה: נשק, איום אובדני מיידי, אלימות פעילה, אובדן הכרה או קושי נשימתי."
    options:
      - label: "כן"
        nextNodeId: emergency-action
      - label: "לא"
        nextNodeId: calm-action

  emergency-action:
    type: action
    title: "פעל/י עכשיו"
    body: "התקשר/י מיד לשירותי חירום. אל תשאיר/י את האדם לבד אם ניתן להישאר בבטחה."
    priority: critical
    actions:
      - label: "חייג/י 100"
        href: "tel:100"
      - label: "חייג/י 101"
        href: "tel:101"
    nextNodeId: terminal-safety

  calm-action:
    type: action
    title: "הפחתת עומס מיידית"
    body: "דבר/י בקול רגוע. הרחיק/י קהל וגירויים. שאל/י שאלה אחת פשוטה בכל פעם."
    priority: normal
    nextNodeId: terminal-monitor

  terminal-safety:
    type: terminal
    title: "המשך עד לקבלת עזרה"
    body: "המשך/י לעקוב אחרי המצב ופעל/י לפי הנחיות אנשי המקצוע."

  terminal-monitor:
    type: terminal
    title: "המשך/י להשגיח"
    body: "אם מופיעה סכנה מיידית, חזור/י לשלב החירום."
```

---

## 8. Client-Side Engine

### Runtime behavior

The app should:

1. Load protocol configuration
2. Validate the protocol
3. Read `startNodeId`
4. Render the current node
5. Move to the next node on user selection
6. Maintain a local history stack
7. Support back navigation
8. Show validation errors in development / reviewer mode

### Engine responsibilities

- protocol loading
- schema validation
- current node resolution
- transition handling
- missing node detection
- history tracking
- restart behavior

### Engine should not do

- medical interpretation
- dynamic advice generation
- fuzzy matching
- natural language processing
- remote calls
- hidden decision-making

---

## 9. Technical Recommendation

### Application stack

Recommended:

- Vite
- React
- TypeScript
- Tailwind CSS
- YAML protocol files
- Zod for schema validation
- Static build
- Client-side routing only if needed

Vite is preferred over Next.js for this MVP because:

- the app is static
- no server-side rendering is needed
- no backend routes are needed
- build/deploy is simpler
- the interaction model is SPA-like

### Suggested structure

```text
/src
  /components
    AppShell.tsx
    EmergencyButton.tsx
    ProtocolRunner.tsx
    QuestionNode.tsx
    ActionNode.tsx
    TerminalNode.tsx
    ReviewerPanel.tsx

  /protocol-engine
    types.ts
    schema.ts
    loadProtocol.ts
    validateProtocol.ts
    runner.ts

  /protocols
    unknown-crisis.v1.yaml

  /styles
    globals.css
```

---

## 10. Deployment

### MVP deployment target

Use the existing homelab server.

Assumed infrastructure:

- domain already available
- load balancer / reverse proxy already available
- Docker host available
- static app can be served behind the existing routing layer

### Deployment shape

```text
Internet
→ domain / DNS
→ existing load balancer or reverse proxy
→ static website container
→ built React app
```

### Static serving options

Use one of:

- nginx container
- caddy container
- static file server container

No app server is required.

### Build output

```text
npm run build
```

Produces:

```text
dist/
  index.html
  assets/*
```

The container only serves the `dist` directory.

### Docker approach

Use a multi-stage Dockerfile:

1. build the Vite app
2. copy `dist` into nginx/caddy
3. serve static files

### Future alternative

Cloudflare Pages is a strong candidate once the app needs easier external sharing, preview deployments, or better availability.

For now:

- homelab is fine for professional review
- Cloudflare Pages is better for public or semi-public distribution

---

## 11. Safety and Trust Considerations

This product operates in a high-risk domain.

MVP safety rules:

- No AI-generated crisis guidance
- No ambiguous recommendations
- No hidden branching logic
- No personal data collection
- No diagnosis language unless approved
- Emergency escalation must remain visible
- Professional review is required before wider distribution
- Protocol version should be visible in reviewer mode

The app should make it clear that it supports protocol execution, not clinical diagnosis.

---

## 12. Initial MVP Slice

### Slice 1 — Static Shell

Goal: prove mobile Hebrew RTL app shell.

Tasks:

- Create Vite React TypeScript project
- Add Tailwind
- Configure RTL layout
- Build mobile-first app shell
- Add home screen
- Add emergency CTA component
- Add static routing between home and protocol start

Acceptance:

- app opens on mobile
- Hebrew text aligns correctly RTL
- primary CTA is obvious
- emergency action is visible

---

### Slice 2 — Protocol Schema

Goal: define configuration-driven protocol format.

Tasks:

- Define TypeScript protocol types
- Define Zod schema
- Add sample YAML protocol
- Parse YAML at build/runtime
- Validate required fields
- Validate referenced node IDs

Acceptance:

- invalid protocol fails loudly in development
- missing `nextNodeId` is detected
- sample protocol loads successfully

---

### Slice 3 — Protocol Runner

Goal: execute one protocol locally.

Tasks:

- Implement current node state
- Render question node
- Render action node
- Render terminal node
- Implement option transitions
- Implement action continue transitions
- Implement back navigation
- Implement restart

Acceptance:

- user can complete the sample flow
- history works
- no server calls are needed

---

### Slice 4 — Reviewer Mode

Goal: make professional feedback easier.

Tasks:

- Add optional reviewer/debug panel
- Show protocol ID
- Show current node ID
- Show path taken
- Show protocol version
- Show validation warnings

Acceptance:

- reviewer can reference exact nodes when giving feedback
- developer can map feedback back to YAML

---

### Slice 5 — Polish for Review

Goal: make the prototype believable enough for serious feedback.

Tasks:

- Improve spacing and touch targets
- Add priority styling for critical action nodes
- Add call buttons
- Add loading/error state for protocol load failure
- Add simple accessibility pass
- Test on mobile viewport

Acceptance:

- app feels fast
- professionals react to the workflow, not roughness
- one complete protocol can be reviewed end-to-end

---

### Slice 6 — Homelab Deployment

Goal: deploy static app publicly or semi-publicly.

Tasks:

- Add Dockerfile
- Add nginx/caddy static server config
- Add docker-compose service
- Add reverse proxy labels / routing
- Build and deploy to homelab
- Verify HTTPS route

Acceptance:

- app is reachable from the chosen domain
- refresh works on all routes if client routing is used
- app works on mobile browser

---

## 13. Suggested First Implementation Milestone

Milestone: working Hebrew RTL protocol runner with one sample protocol deployed to homelab.

Includes:

- Vite React app
- static protocol YAML
- Zod validation
- deterministic protocol engine
- mobile-first UI
- emergency CTA
- reviewer mode
- Dockerized static deployment

Excludes:

- backend
- auth
- CMS
- analytics
- real protocol content beyond placeholder sample
- public launch readiness

---

## 14. Open Decisions

These do not block the first implementation:

1. Final product name
2. Exact emergency numbers and escalation language
3. Whether the pilot is professional-only or shared with families
4. Whether protocol content should eventually move to a CMS
5. Whether to deploy public version on Cloudflare Pages later
6. Whether to support offline PWA install in v1 or v2
7. Whether to track anonymous usage during pilot

---

## 15. Immediate Next Step

Start implementation with a single sample protocol:

```text
Unknown crisis
→ immediate danger?
→ yes: emergency action
→ no: de-escalation action
→ terminal next step
```

This is enough to validate the architecture, interaction model, RTL layout, and professional review workflow.

