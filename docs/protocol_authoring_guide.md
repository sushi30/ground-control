# Protocol Authoring Guide For Mental Health Experts

## Purpose

This guide explains how to turn a mental health response protocol into a short app flow.

The app is a deterministic protocol runner. It does not diagnose, interpret free text, or generate advice. It asks one focused question at a time and shows the exact next instruction from the protocol.

## What You Are Writing

You are writing a flow made of small steps. Each step becomes one screen in the app.

There are three step types:

- `question`: asks the helper to choose one answer.
- `action`: tells the helper what to say or do now.
- `terminal`: ends the flow with a final next step.

The ideal MVP flow is short: about 3-5 decision questions before an action or final recommendation.

## Authoring Principles

- Use one question per screen.
- Ask about observable facts, not clinical interpretation.
- Prefer simple language a stressed person can understand quickly.
- Keep answers concrete and mutually distinct.
- Use 2-4 answer options per question.
- Give exact instructions for what to say or do.
- Escalate clearly when immediate danger may exist.
- Avoid diagnostic labels unless the protocol specifically requires them.
- Avoid long educational explanations inside the active flow.

## Good Question Pattern

A good question asks the helper to identify something they can observe or safely ask.

Good:

```text
Is there immediate danger right now?
Examples: weapon, active violence, loss of consciousness, severe breathing difficulty, or a direct immediate suicide threat.
```

Avoid:

```text
Is this person psychotic, suicidal, or having a panic attack?
```

The second version asks the helper to diagnose. The first version asks about visible risk.

## Good Action Pattern

A good action tells the helper exactly what to do next.

Good:

```text
Move other people away if it is safe. Speak slowly. Say: "I am here with you. We are going to get help now." Call emergency services if danger continues.
```

Avoid:

```text
Provide emotional support and assess risk.
```

The second version may be clinically meaningful, but it is not actionable enough for a stressed helper.

## Suggested Workflow

1. Start with the emergency branch.
2. Add the first safety question.
3. Add only the minimum follow-up questions needed for the first review version.
4. Add action screens with exact language.
5. Add terminal screens that explain what to keep doing or when to restart/escalate.
6. Review the flow in the app using reviewer mode and note the protocol ID, node ID, and path.

## YAML Template

Mental health experts should usually edit YAML, not JSON Schema. YAML is easier to read, comment on, and review.

```yaml
id: unknown-crisis-v1
title: "אני לא בטוח/ה מה קורה"
locale: he-IL
startNodeId: immediate-danger

nodes:
  immediate-danger:
    type: question
    title: "האם קיימת סכנה מיידית?"
    body: "לדוגמה: נשק, אלימות פעילה, אובדן הכרה, קושי נשימתי, או איום אובדני מיידי."
    options:
      - label: "כן"
        nextNodeId: emergency-action
      - label: "לא"
        nextNodeId: reduce-stimulation

  emergency-action:
    type: action
    title: "פעל/י עכשיו"
    body: "התקשר/י מיד לשירותי חירום. אל תשאיר/י את האדם לבד אם ניתן להישאר בבטחה."
    priority: critical
    sayThis:
      - "אני נשאר/ת איתך עכשיו. אנחנו מזעיקים עזרה."
    doThis:
      - "התקשר/י לשירותי חירום."
      - "הרחק/י אנשים אחרים אם אפשר לעשות זאת בבטחה."
    avoidThis:
      - "אל תתווכח/י או תאיים/י."
    actions:
      - label: "חייג/י 100"
        href: "tel:100"
      - label: "חייג/י 101"
        href: "tel:101"
    nextNodeId: wait-for-help

  reduce-stimulation:
    type: action
    title: "הפחתת עומס מיידית"
    body: "דבר/י בקול רגוע. הרחיק/י קהל וגירויים. שאל/י שאלה אחת פשוטה בכל פעם."
    priority: normal
    nextNodeId: monitor

  wait-for-help:
    type: terminal
    title: "המשך/י עד לקבלת עזרה"
    body: "המשך/י לעקוב אחרי המצב ופעל/י לפי הנחיות אנשי המקצוע."

  monitor:
    type: terminal
    title: "המשך/י להשגיח"
    body: "אם מופיעה סכנה מיידית, חזור/י לשלב החירום."
```

## Review Checklist

- Does every question ask about something observable or safely askable?
- Is every action specific enough for a non-expert helper?
- Is immediate danger escalated without delay?
- Are there any hidden diagnostic assumptions?
- Are the answer options clear and non-overlapping?
- Is the flow short enough to use during stress?
- Are there phrases the helper can say out loud?
- Are there clear things to avoid saying or doing?
- Can reviewers identify the exact node ID when giving feedback?

## What Not To Put In The Flow

- Long background education.
- Diagnostic scoring.
- Free-text input.
- Ambiguous options like "maybe" unless the next action is explicit.
- Advice generated outside the approved protocol.
- Branches that require the helper to infer clinical meaning.

## How Technical Validation Fits In

The editable protocol is YAML. The app validates it with a strict schema before running it.

The schema catches structural mistakes, such as missing fields or links to nodes that do not exist. It does not decide whether the clinical content is correct. Clinical correctness must come from expert review.
