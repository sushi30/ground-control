# UX Designer Brief: Ground Control

## Project Context

Ground Control is a Hebrew-first, right-to-left web app for helping a person stay calm while supporting someone else in a stressful or urgent situation. The current product is a static mobile-first prototype with no login, no data collection, and no server calls.

The app currently includes:

- Home screen with two entry actions: live support and practice/review.
- Protocol start screen with short calming guidance.
- Persistent emergency call button linking to `tel:100`.
- RTL Hebrew layout and mobile-first responsive behavior.

## Design Goal

Create a calm, trustworthy, accessible interface that helps users make quick decisions under stress. The design should reduce cognitive load, avoid alarmist visuals except for true emergency actions, and make the next step obvious at all times.

## Designer Inputs Needed

Please provide design direction or decisions for the following areas.

### Layout

- Mobile-first screen structure for home, protocol start, and future step-by-step protocol screens.
- Desktop/tablet behavior: centered mobile card, wider adaptive layout, or separate desktop composition.
- Header treatment: app identity, subtitle, logo/mark, and whether it should remain visible during protocol flow.
- Safe placement for the persistent emergency CTA so it is always reachable without blocking primary content.
- Vertical rhythm, spacing scale, container widths, card radii, and shadow/elevation rules.
- RTL-specific layout guidance, including button ordering, icon direction, and reading flow.

### Widgets And Components

- Primary and secondary button styles, including disabled, pressed, loading, hover, and focus states.
- Emergency call button style and interaction states.
- Step/protocol card design for short instructions.
- Progress indicator for future multi-step protocols.
- Mode indicator for live mode vs practice mode.
- Back/navigation control style.
- Optional widgets: reassurance banner, safety check card, timer/breathing prompt, expandable help text, or confirmation dialog before leaving a live protocol.

### Color

- Primary brand palette for calm guidance.
- Emergency/action color palette that is clearly distinct from normal guidance.
- Background, card, border, and muted text colors.
- Color usage rules for live mode, practice mode, success, warning, danger, and neutral states.
- Accessibility requirements for contrast on text, buttons, and focus indicators.

### Typography

- Hebrew-friendly typeface recommendation for web use.
- Fallback font stack.
- Type scale for page titles, section labels, body text, button labels, and protocol instructions.
- Font weights and line-height guidance for short, high-stress reading.
- Rules for uppercase/Latin labels such as `Ground Control` inside an RTL interface.

### Interaction And States

- Tap target minimum sizes for mobile.
- Focus states for keyboard accessibility.
- Error, warning, and confirmation patterns.
- Whether live mode should include additional friction before exiting or switching screens.
- Motion/animation guidance, if any, with reduced-motion alternatives.

### Content And Tone

- Hebrew microcopy style: formal/informal, gender-neutral phrasing, and tone under stress.
- Length limits for protocol steps and button labels.
- Guidance for distinguishing live emergency language from practice/review language.
- Any sensitive wording to avoid.

### Accessibility

- WCAG target level.
- Contrast minimums.
- Screen-reader label guidance for emergency and protocol actions.
- Reduced motion requirements.
- Support for browser zoom and large text.
- Any trauma-informed UX considerations.

### Deliverables

Please provide:

- Figma file or equivalent source design.
- Mobile designs for current screens.
- Responsive rules for tablet and desktop.
- Component specs with states.
- Color tokens.
- Typography tokens.
- Spacing/radius/elevation tokens.
- Notes for RTL behavior.
- Exportable logo/icon assets if applicable.

## Open Product Questions

- Should the product feel more like a calm companion, an emergency protocol tool, or a professional command center?
- Should practice mode look visually different from live mode?
- Should the emergency CTA always be fixed, or only visible on protocol screens?
- Should future protocol steps be linear, checklist-based, or conversational?
- Are there legal, safety, or clinical disclaimers that must appear in the UI?
