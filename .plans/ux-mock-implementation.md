# Plan: Implement UX Mock In Slices

## Summary

Port the designer mock from `/mnt/c/Users/imri/Downloads/mental_crisis_protocol_mock.html` into the existing Vite React protocol runner incrementally. The goal is to avoid a large coupled rewrite by separating mechanical extraction, visual shell work, protocol screen rendering, action widgets, terminal/resources, and final polish.

The implementation should preserve the repo guardrails: static client only, deterministic YAML-driven protocol behavior, Hebrew RTL, mobile-first layout, and always-visible emergency access.

## Mock Elements To Carry Forward

- Calm mobile-first frame with soft background and minimal branding.
- One decision or action per screen.
- Topbar with back affordance and progress text.
- Large stacked answer buttons with immediate navigation.
- Sticky bottom CTA for primary continuation actions.
- Action widgets for roles such as “do now”, “say”, “ask”, “avoid”, and “important”.
- Critical/warning visual variants that feel urgent without panic-heavy styling.
- Resource links only if approved URLs/copy are available.
- Subtle screen transition behavior with accessibility safeguards.

## Scope

- Implement the user-facing app experience from the mock, not the standalone prototype mechanics.
- Exclude the mock’s desktop side notes, hidden radio-input navigation, and clickable screen-dot prototype controls.
- Keep protocol execution deterministic and driven only by configured `nextNodeId` values.
- Defer schema changes until they are clearly needed by a later slice.

## Slice 1: Component Extraction Only

### Goal

Split the current `App.tsx` monolith into focused components without changing the visible UX.

### Work

- Extract `HomeScreen` from the current home markup.
- Extract `ProtocolRunner` from `App.tsx` while preserving state and navigation behavior.
- Extract node views into `QuestionNodeView`, `ActionNodeView`, and `TerminalNodeView`.
- Keep the current state model: `currentNodeId`, history stack, back, restart, and configured transitions.
- Fix the option-key risk by not using `nextNodeId` alone as a React key, because multiple options may route to the same node.

### Files

- `src/App.tsx`
- `src/components/HomeScreen.tsx`
- `src/components/ProtocolRunner.tsx`
- `src/components/QuestionNodeView.tsx`
- `src/components/ActionNodeView.tsx`
- `src/components/TerminalNodeView.tsx`

### Acceptance Criteria

- App looks and behaves the same as before this slice.
- A user can complete the sample flow.
- Back navigation and restart still work.
- No protocol schema changes are made.
- `npm run lint` and `npm run test` pass.

## Slice 2: Shell And Home Screen

### Goal

Apply the mock’s calm visual frame and landing screen while keeping the protocol runner behavior unchanged.

### Work

- Update `AppShell` to use the mock’s softer background and mobile-centered app frame.
- Restyle `HomeScreen` with minimal branding, calm headline/body, and a prominent start CTA.
- Preserve the existing live/practice mode behavior unless explicitly removed later.
- Reposition or restyle `EmergencyButton` so it remains visible and does not collide with sticky CTAs.
- Avoid adding real resource links unless approved resource URLs/copy are available.

### Files

- `src/components/AppShell.tsx`
- `src/components/EmergencyButton.tsx`
- `src/components/HomeScreen.tsx`
- `src/index.css`, only if global tokens/background/reduced-motion styles are needed

### Acceptance Criteria

- Home screen visually follows the mock’s calm landing direction.
- Emergency CTA remains visible and usable.
- Starting the protocol still works.
- Mobile viewport spacing is acceptable.
- `npm run lint` and `npm run test` pass.

## Slice 3: Question Screens

### Goal

Implement mock-style question screens while continuing to use the existing protocol schema.

### Work

- Add a reusable protocol screen layout with topbar, optional back button, progress text, eyebrow/phase label, title, body/helper area, and content region.
- Render one question per screen.
- Use large stacked answer buttons.
- Continue immediate navigation on answer selection.
- Show derived progress text where practical, without adding authored progress fields yet.
- Add scroll reset and focus management on node changes.

### Files

- `src/components/ProtocolRunner.tsx`
- `src/components/QuestionNodeView.tsx`
- potentially `src/components/ProtocolScreen.tsx`

### Acceptance Criteria

- Question screens resemble the mock’s question pattern.
- Back works from question screens when history exists.
- Option selection follows only configured `nextNodeId` values.
- Duplicate destination nodes do not create React key warnings.
- No schema changes are required.
- `npm run lint` and `npm run test` pass.

## Slice 4: Action Widgets

### Goal

Render action nodes as scannable mock-style widgets using the existing action node fields.

### Field Mapping

- `doThis` renders as “עשו עכשיו”.
- `sayThis` renders as “אמרו”.
- `askThis` renders as “שאלו”.
- `avoidThis` renders as warning “הימנעו”.
- `priority: critical` controls critical action-screen styling.
- `actions` remain real links, including `tel:` links.

### Work

- Replace list-heavy action rendering with card widgets.
- Add normal, warning, primary, and critical visual variants.
- Use sticky continuation CTA when `nextNodeId` exists.
- Preserve configured action links.
- Keep widget labels hardcoded for now because they map directly to existing schema fields.

### Files

- `src/components/ActionNodeView.tsx`
- potentially `src/components/ProtocolScreen.tsx`

### Acceptance Criteria

- Action nodes are scannable under stress.
- Critical action nodes are visually distinct.
- `tel:` links work as links.
- Continue and back still work.
- No clinical interpretation is inferred from previous answers.
- `npm run lint` and `npm run test` pass.

## Slice 5: Terminal And Resources

### Goal

Restyle terminal screens and decide whether resources/terminal actions need protocol support.

### Work

- Restyle terminal screens to match the mock’s closing state.
- Add a clear restart CTA.
- If approved resources exist, decide whether to hardcode temporary links or add protocol-driven support.
- Prefer no schema changes unless terminal links/resources are required for the MVP review.

### Schema Decision Point

Existing schema is enough for core protocol flow, basic body text, action sections, call links, and critical priority. Add schema fields only if needed:

- Add terminal `actions` if terminal CTAs/resources must be protocol-driven.
- Add optional `helperText` only if `body` is insufficient for separate helper boxes.
- Add resource metadata only if resource cards/links are committed scope.
- Prefer derived progress unless exact authored “step X of Y” labels are required.

### Files

- `src/components/TerminalNodeView.tsx`
- `src/protocol-engine/types.ts`, only if schema changes are needed
- `src/protocol-engine/schema.ts`, only if schema changes are needed
- `src/protocol-engine/validateProtocol.ts`, only if new references need validation
- `src/protocol-engine/validateProtocol.test.ts`, only if validation changes are added
- `docs/protocol_format_reference.md`, only if protocol format changes are added

### Acceptance Criteria

- Terminal screen matches the mock’s style direction.
- Restart works.
- No fake or unapproved clinical resources are introduced.
- Any schema additions are typed, validated, tested, and documented.
- `npm run lint` and `npm run test` pass.

## Slice 6: Polish And Verification

### Goal

Make the redesigned flow credible for mental-health-expert review.

### Work

- Add reduced-motion handling for transitions.
- Confirm focus management and scroll reset on node changes.
- Check mobile viewport spacing, sticky CTA spacing, and emergency CTA visibility.
- Confirm Hebrew RTL layout and touch target sizes.
- Confirm no backend calls, persistence, analytics, AI guidance, or runtime clinical interpretation were added.
- Update `src/protocols/unknown-crisis.v1.yaml` only if needed to better demonstrate the mock-inspired flow, keeping triage to roughly 3-5 focused questions.

### Files

- `src/index.css`, if transition or reduced-motion styles are centralized
- `src/protocols/unknown-crisis.v1.yaml`, only if demo content needs adjustment
- Any component files touched by final spacing/accessibility fixes

### Acceptance Criteria

- The app visually follows the UX mock’s mobile-first calm protocol flow.
- A user can complete the sample protocol from home to terminal.
- Question options remain large, clear, and immediately navigable.
- Action nodes render as scannable widgets with normal, warning, and critical variants.
- Emergency call access remains visible and usable throughout the flow.
- No backend, persistence, analytics, AI guidance, or runtime clinical interpretation is added.
- `npm run lint`, `npm run test`, and `npm run build` pass.

## Recommended Delivery Order

1. Slice 1 as a low-risk refactor PR/checkpoint.
2. Slices 2 and 3 together if we want a visible UX preview quickly.
3. Slices 4 and 5 together if schema changes are not needed.
4. Slice 6 as the final review-readiness pass.

## Open Decisions

- Should desktop show only the phone-like app, or retain a wider reviewer-friendly layout later?
- Should progress text stay derived, or become authored per node?
- Are home and terminal resource links in scope now, and what approved URLs/copy should they use?
- Should terminal CTAs/resources be protocol-driven immediately, or deferred until after the first UX pass?
- Should these slices map onto existing Task 003/005 files, or should a new task be added for the UX mock port?

## Risks

- Sticky protocol CTAs can conflict with the always-visible emergency button if spacing is not designed deliberately.
- Branching protocols make exact progress labels ambiguous unless progress is authored or constrained.
- Action widget labels can become misleading if hardcoded beyond the existing schema field meanings.
- Screen transitions require accessibility care: reduced motion, focus management, and scroll reset.
- Clinical copy and resource links still need expert approval; implementation should not imply clinical finality.
