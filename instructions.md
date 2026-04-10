# SmartOrg Labs Engineering Instructions

## 1. Purpose

`labs.smartorg.com` must be implemented as a **schema-driven documentation system** for SmartOrg templates.

The product model is:

- Swagger / OpenAPI documentation
- API reference documentation
- JSON schema documentation

The difference is that Labs documents **SmartOrg template schema**, not HTTP endpoints.

Labs must document:

- widgets as documentation objects
- keys as fields
- values as constraints, enums, and configuration rules

Labs must document these concepts across:

- `data-structure.json`
- `app-structure.json`
- `portfolio-structure.json`

The system is not a marketing site. It is not a narrative docs site. It is not a raw JSON browser.

It is a structured reference system for SmartOrg template schema.

---

## 2. Required Source Of Truth

Documentation must live **only** in these JSON files:

- `data-structure-docs.json`
- `app-structure-docs.json`
- `portfolio-structure-docs.json`

These files are the only documentation source of truth for Labs.

Rules:

- Developers update documentation by editing these JSON files.
- The frontend reads these JSON files and renders the documentation UI.
- No documentation text may be hardcoded in React components, templates, or page files.
- If information is displayed in the UI, it must come from the documentation JSON.

The raw structure files:

- `data-structure.json`
- `app-structure.json`
- `portfolio-structure.json`

are source schema inputs, but they are **not** the documentation layer. The docs JSON files are the documentation layer.

---

## 3. System Contract

The system contract is mandatory:

1. Backend or schema changes happen.
2. Developers update the appropriate docs JSON file.
3. Frontend automatically renders the updated documentation.
4. No additional manual UI copy changes are required for documentation content.

This contract must always hold.

If a widget, field, value, or behavior exists in the template system, it must be represented in the docs JSON.

If a widget, field, value, or behavior is not represented in the docs JSON, it must not be treated as documented.

---

## 4. Documentation Model

Labs must document:

- widgets
- fields
- values

### 4.1 Widgets

A widget is a documented object.

Examples:

- `INPUT_SCREEN`
- `IMPACT_MAPPING`
- `TEXT`
- `ADD_TABLES`

Each widget must include:

- `name`
- `identifier`
- `description`
- `layer`
- `fields`

### 4.2 Fields

A field is a documented property on a widget or schema object.

Each field must include:

- `name`
- `path`
- `type`
- `required`
- `default`
- `allowedValues`
- `description`
- `example`
- `notes`
- `introducedIn`
- `status`

Optional field:

- `changeNote`

`path` must use dot notation.

Example:

- `Parameters.showRange`
- `Parameters.maxPopupLineCount`

### 4.3 Values

Values define allowed configuration states, constraints, enum choices, or behavior-specific rules.

Examples:

- boolean values: `true`, `false`
- enum values
- bounded numbers
- mode-specific behavior constraints

If a field has allowed values or constrained behavior, it must be documented in `allowedValues` and described clearly.

---

## 5. Required JSON Schema Shape

Each documentation JSON file must use a consistent shape that an AI agent and frontend can rely on.

Minimum required structure:

```json
{
  "layer": "app-structure",
  "title": "App Structure JSON",
  "description": "Documentation for widgets defined in app structure.",
  "widgets": [
    {
      "name": "Input Screen",
      "identifier": "INPUT_SCREEN",
      "description": "Renders an input collection screen for template input fields.",
      "layer": "app-structure",
      "fields": [
        {
          "name": "showRange",
          "path": "Parameters.showRange",
          "type": "boolean",
          "required": false,
          "default": false,
          "allowedValues": [true, false],
          "description": "Controls whether the range helper is shown in the widget.",
          "example": false,
          "notes": "Use only when range visualization is supported by the widget.",
          "introducedIn": "v1",
          "status": "stable"
        }
      ]
    }
  ]
}
```

### 5.1 Required Top-Level Properties

Each docs JSON file must include:

- `layer`
- `title`
- `description`
- `widgets`

### 5.2 Required Widget Properties

Each widget object must include:

- `name`
- `identifier`
- `description`
- `layer`
- `fields`

### 5.3 Required Field Properties

Each field object must include:

- `name`
- `path`
- `type`
- `required`
- `default`
- `allowedValues`
- `description`
- `example`
- `notes`
- `introducedIn`
- `status`

### 5.4 Optional Field Properties

Each field object may include:

- `changeNote`

### 5.5 Status Values

`status` must use one of these exact values:

- `new`
- `updated`
- `deprecated`
- `stable`

No other status values are allowed.

---

## 6. Layer Responsibilities

The three documentation JSON files must map to the SmartOrg schema layers exactly.

### 6.1 `data-structure-docs.json`

This file documents schema elements from data structure.

It must document:

- keys
- raw field definitions
- value constraints
- enums
- defaults
- input/output semantics where applicable

### 6.2 `app-structure-docs.json`

This file documents widgets and fields defined in app structure.

It must document:

- widget commands
- widget parameters
- widget configuration fields
- field defaults
- field behaviors

### 6.3 `portfolio-structure-docs.json`

This file documents widgets and fields defined in portfolio structure.

It must document:

- portfolio-level widgets
- roll-up and comparison configuration fields
- portfolio parameter behavior
- field defaults
- constraints and allowed values

---

## 7. Schema Evolution Tracking

Labs must explicitly support schema evolution tracking.

This is not optional.

Every documented field must include:

- `introducedIn`
- `status`

When a field changes meaning or behavior, `changeNote` must be added.

Rules:

- New fields use `status: "new"`.
- Existing fields with changed behavior use `status: "updated"`.
- Fields that should no longer be used use `status: "deprecated"`.
- Mature unchanged fields use `status: "stable"`.

The UI must expose these states visually so users can identify:

- newly introduced fields
- modified fields
- deprecated fields
- stable fields

The docs system must treat schema evolution as first-class metadata, not optional commentary.

---

## 8. Frontend Requirements

The frontend must render the docs JSON into a structured documentation experience.

Minimum required UI features:

- widget list
- widget detail page
- fields table
- layer navigation

### 8.1 Widget List

The frontend must provide a widget list view.

This view must:

- list documented widgets for the selected layer
- show widget name
- show widget identifier
- show widget description
- allow navigation to widget detail pages

### 8.2 Widget Detail Page

Each widget must have a detail page.

This page must:

- show widget metadata
- show widget description
- show layer
- render a fields table

### 8.3 Fields Table

The fields table is the core UI.

It must behave like API documentation tables.

It must display:

- field name
- path
- type
- required
- default
- allowed values
- description
- example
- notes
- introducedIn
- status
- changeNote when present

### 8.4 UI Constraints

The UI must be:

- clean
- structured
- reference-oriented
- easy to scan

The UI must not:

- dump raw JSON as the primary documentation experience
- rely on long narrative paragraphs instead of structured tables
- hardcode documentation strings into components

---

## 9. Developer Workflow

The required developer workflow is:

1. A backend, schema, or widget behavior changes.
2. The developer updates the correct docs JSON file.
3. The frontend automatically reflects the updated documentation.

This workflow must be preserved in implementation.

Required engineering rule:

- backend change -> update docs JSON -> UI updates automatically

Any implementation that requires manual page copy updates is incorrect.

---

## 10. Implementation Rules

These rules are mandatory.

### 10.1 No Hardcoded Documentation

Do not hardcode:

- widget descriptions
- field descriptions
- field defaults
- allowed values
- examples
- status labels for specific fields

Generic UI labels are allowed.

Documentation content is not allowed outside docs JSON.

### 10.2 Stable Rendering Contract

Frontend components must be generic renderers over the docs JSON shape.

This means:

- page templates read the docs JSON
- tables render field objects generically
- widget detail pages render widget objects generically

Do not build one-off components for individual widgets unless the component is purely presentational and still renders from JSON data.

### 10.3 Path Format

All field paths must use consistent dot notation.

Examples:

- `Parameters.showRange`
- `Parameters.maxPopupLineCount`
- `Parameters.layout.mode`

Path notation must be predictable and machine-readable.

---

## 11. Required Examples

The following examples must appear in the documentation model and be treated as canonical examples for implementation.

### 11.1 Example: `INPUT_SCREEN`

```json
{
  "name": "Input Screen",
  "identifier": "INPUT_SCREEN",
  "description": "Renders a screen for configuring and entering SmartOrg input values.",
  "layer": "app-structure",
  "fields": [
    {
      "name": "showRange",
      "path": "Parameters.showRange",
      "type": "boolean",
      "required": false,
      "default": false,
      "allowedValues": [true, false],
      "description": "Controls whether the widget displays range guidance to the user.",
      "example": false,
      "notes": "Leave false unless the widget configuration explicitly requires range visibility.",
      "introducedIn": "v1",
      "status": "stable"
    }
  ]
}
```

### 11.2 Example: `IMPACT_MAPPING`

```json
{
  "name": "Impact Mapping",
  "identifier": "IMPACT_MAPPING",
  "description": "Displays mapping content with popup behavior and Post-It mode layout rules.",
  "layer": "app-structure",
  "fields": [
    {
      "name": "maxPopupLineCount",
      "path": "Parameters.maxPopupLineCount",
      "type": "number",
      "required": false,
      "default": 3,
      "allowedValues": [1, 2, 3, 4, 5],
      "description": "Defines the maximum number of popup lines shown before truncation is applied.",
      "example": 3,
      "notes": "In Post-It mode, content exceeding the configured line count must be truncated and display ellipses behavior.",
      "introducedIn": "v1",
      "status": "stable"
    }
  ]
}
```

These examples are not optional illustrations. They define the expected documentation style and field completeness level.

---

## 12. AI Agent Execution Requirements

An AI agent implementing Labs must do the following:

1. Read the three docs JSON files.
2. Treat them as the only documentation source of truth.
3. Build generic UI renderers for widget lists, widget detail pages, and field tables.
4. Preserve layer separation.
5. Preserve schema evolution metadata.
6. Avoid hardcoded documentation content.

An AI agent must not:

- invent undocumented field descriptions in component code
- place documentation into MDX, JSX, or component constants instead of JSON
- treat raw schema files as the final documentation layer

---

## 13. Final Principle

**If documentation is not in JSON, it does not exist.**
