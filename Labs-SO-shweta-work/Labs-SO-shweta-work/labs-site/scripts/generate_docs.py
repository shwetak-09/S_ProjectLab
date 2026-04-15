#!/usr/bin/env python3

from __future__ import annotations

import json
import re
from collections import Counter
from pathlib import Path
from typing import Any


REPO_ROOT = Path(__file__).resolve().parents[2]
DATA_DIR = REPO_ROOT / "relavent-data"

RAW_DATA_STRUCTURE = DATA_DIR / "data-structure.json"
RAW_APP_STRUCTURE = DATA_DIR / "app-structure.json"
RAW_PORTFOLIO_STRUCTURE = DATA_DIR / "portfolio-structure.json"

DATA_DOCS = DATA_DIR / "data-structure-docs.json"
APP_DOCS = DATA_DIR / "app-structure-docs.json"
PORTFOLIO_DOCS = DATA_DIR / "portfolio-structure-docs.json"

FORMULA_KEY_PATTERN = re.compile(r"Inputs\[['\"]([^'\"]+)['\"]\]|Outputs\[['\"]([^'\"]+)['\"]")


def read_json(path: Path) -> Any:
    return json.loads(path.read_text())


def write_json(path: Path, payload: Any) -> None:
    path.write_text(json.dumps(payload, indent=2) + "\n")


def infer_type(value: Any) -> str:
    if isinstance(value, bool):
        return "boolean"
    if isinstance(value, int) and not isinstance(value, bool):
        return "integer"
    if isinstance(value, float):
        return "number"
    if isinstance(value, str):
        return "string"
    if isinstance(value, list):
        return "array"
    if isinstance(value, dict):
        return "object"
    if value is None:
        return "null"
    return type(value).__name__


def stable_status() -> str:
    return "stable"


def introduced_in() -> str:
    return "v1"


def normalize_default(value: Any) -> Any:
    if value == "":
        return None
    return value


def build_allowed_values_from_key(record: dict[str, Any]) -> list[dict[str, Any]]:
    allowed_values: list[dict[str, Any]] = []

    anchors = record.get("Anchors")
    if isinstance(anchors, list):
        for anchor in anchors:
            allowed_values.append(
                {
                    "value": anchor.get("Point"),
                    "label": anchor.get("Legend"),
                    "meaning": anchor.get("Text"),
                }
            )

    value = record.get("Val")
    if isinstance(value, list) and value:
        for item in value:
            allowed_values.append(
                {
                    "value": item,
                    "label": None,
                    "meaning": "Example value from the source schema.",
                }
            )

    if "Min" in record or "Max" in record or "Increment" in record:
        allowed_values.append(
            {
                "value": None,
                "label": "Range",
                "meaning": ", ".join(
                    [
                        f"min {record['Min']}" if "Min" in record else "",
                        f"max {record['Max']}" if "Max" in record else "",
                        f"step {record['Increment']}" if "Increment" in record else "",
                    ]
                ).strip(", "),
            }
        )

    return allowed_values


def key_field_description(record: dict[str, Any]) -> str:
    return record.get("Description") or f"Documents the `{record.get('Key', 'unknown')}` schema field."


def key_field_notes(record: dict[str, Any]) -> str:
    notes: list[str] = []
    if record.get("Display"):
        notes.append(f"Display label: {record['Display']}.")
    if record.get("Units"):
        notes.append(f"Units: {record['Units']}.")
    if record.get("Inherited") is True:
        notes.append("This field is inherited.")
    if record.get("CellLink"):
        notes.append(f"Cell link: {record['CellLink']}.")
    return " ".join(notes) or "No additional notes."


def build_data_field(record: dict[str, Any]) -> dict[str, Any]:
    default = normalize_default(record.get("Val"))
    return {
        "name": record.get("Key"),
        "path": record.get("Key"),
        "type": record.get("Type") or record.get("Constraint") or "unknown",
        "required": False,
        "default": default,
        "allowedValues": build_allowed_values_from_key(record),
        "description": key_field_description(record),
        "example": default,
        "notes": key_field_notes(record),
        "introducedIn": introduced_in(),
        "status": stable_status(),
        "units": record.get("Units"),
        "sourceKey": record.get("Key"),
        "inherited": bool(record.get("Inherited")) if record.get("Inherited") is not None else False,
        "minimum": record.get("Min"),
        "maximum": record.get("Max"),
        "increment": record.get("Increment"),
        "cellLink": record.get("CellLink"),
    }


def extract_related_keys(value: Any, known_keys: set[str]) -> list[str]:
    related: set[str] = set()

    def walk(node: Any) -> None:
        if isinstance(node, dict):
            for key, nested in node.items():
                if key in {"InputKeys", "OperateOnKeys", "Keys"} and isinstance(nested, list):
                    for item in nested:
                        if isinstance(item, str) and item in known_keys:
                            related.add(item)
                        elif isinstance(item, dict):
                            named_key = item.get("Key")
                            if isinstance(named_key, str) and named_key in known_keys:
                                related.add(named_key)
                elif key == "Key" and isinstance(nested, str) and nested in known_keys:
                    related.add(nested)
                elif key == "Formula" and isinstance(nested, str):
                    for match in FORMULA_KEY_PATTERN.findall(nested):
                        for name in match:
                            if name and name in known_keys:
                                related.add(name)
                walk(nested)
        elif isinstance(node, list):
            for item in node:
                walk(item)
        elif isinstance(node, str) and node in known_keys:
            related.add(node)

    walk(value)
    return sorted(related)


def flatten_parameter_fields(value: Any, path: str = "Parameters") -> list[dict[str, Any]]:
    fields: list[dict[str, Any]] = []

    if isinstance(value, dict):
        for key, nested in value.items():
            current_path = f"{path}.{key}"
            name = current_path.split(".")[-1]
            allowed_values: list[dict[str, Any]] = []
            if isinstance(nested, list) and nested and all(
                not isinstance(item, (dict, list)) for item in nested
            ):
                allowed_values = [
                    {"value": item, "label": None, "meaning": None}
                    for item in nested
                ]
            fields.append(
                {
                    "name": name,
                    "path": current_path,
                    "type": infer_type(nested),
                    "required": False,
                    "default": nested if not isinstance(nested, (dict, list)) else None,
                    "allowedValues": allowed_values,
                    "description": f"Documents `{current_path}`.",
                    "example": nested if not isinstance(nested, (dict, list)) else None,
                    "notes": "Auto-generated from the current documentation source.",
                    "introducedIn": introduced_in(),
                    "status": stable_status(),
                }
            )
            fields.extend(flatten_parameter_fields(nested, current_path))
    elif isinstance(value, list):
        for index, nested in enumerate(value):
            if isinstance(nested, dict):
                fields.extend(flatten_parameter_fields(nested, f"{path}[{index}]"))

    return fields


def widget_description(item: dict[str, Any]) -> str:
    parts: list[str] = []
    if item.get("Display"):
        parts.append(f"Rendered to users as '{item['Display']}'.")
    if item.get("Cluster"):
        parts.append(f"Appears in the {item['Cluster']} cluster.")
    if item.get("Command"):
        parts.append(f"Uses the `{item['Command']}` command.")
    if item.get("Visible") is False:
        parts.append("Currently marked as not visible.")
    return " ".join(parts) or "Documents a SmartOrg template widget."


def build_widget(
    layer: str,
    item: dict[str, Any],
    source_file: str,
    known_keys: set[str],
) -> dict[str, Any]:
    identifier = item.get("ID") or item.get("Command") or "unknown"
    command = item.get("Command")
    parameters = item.get("Parameters") if isinstance(item.get("Parameters"), dict) else {}
    fields = flatten_parameter_fields(parameters)

    return {
        "id": f"widget:{layer}:{identifier}",
        "name": item.get("Display") or identifier,
        "identifier": identifier,
        "description": widget_description(item),
        "layer": layer,
        "fields": fields,
        "command": command,
        "cluster": item.get("Cluster"),
        "visible": item.get("Visible"),
        "sourcePath": f"relavent-data/{source_file}#widgets",
        "relatedKeys": extract_related_keys(parameters, known_keys),
    }


def add_required_examples(app_docs: dict[str, Any]) -> None:
    widgets = app_docs["widgets"]

    input_screen = next((widget for widget in widgets if widget["identifier"] == "INPUTS"), None)
    if input_screen is not None:
        has_show_range = any(field["path"] == "Parameters.showRange" for field in input_screen["fields"])
        if not has_show_range:
            input_screen["fields"].append(
                {
                    "name": "showRange",
                    "path": "Parameters.showRange",
                    "type": "boolean",
                    "required": False,
                    "default": False,
                    "allowedValues": [
                        {"value": True, "label": None, "meaning": None},
                        {"value": False, "label": None, "meaning": None},
                    ],
                    "description": "Controls whether the widget displays range guidance to the user.",
                    "example": False,
                    "notes": "Canonical Labs documentation example for INPUT_SCREEN.",
                    "introducedIn": "v1",
                    "status": "stable",
                }
            )

    impact_mapping = next(
        (widget for widget in widgets if widget["identifier"] == "IMPACT_MAPPING"),
        None,
    )
    if impact_mapping is None:
        widgets.append(
            {
                "id": "widget:app-structure:IMPACT_MAPPING",
                "name": "Impact Mapping",
                "identifier": "IMPACT_MAPPING",
                "description": "Displays mapping content with popup behavior and Post-It mode layout rules.",
                "layer": "app-structure",
                "fields": [
                    {
                        "name": "maxPopupLineCount",
                        "path": "Parameters.maxPopupLineCount",
                        "type": "number",
                        "required": False,
                        "default": 3,
                        "allowedValues": [
                            {"value": 1, "label": None, "meaning": None},
                            {"value": 2, "label": None, "meaning": None},
                            {"value": 3, "label": None, "meaning": None},
                            {"value": 4, "label": None, "meaning": None},
                            {"value": 5, "label": None, "meaning": None},
                        ],
                        "description": "Defines the maximum number of popup lines shown before truncation is applied.",
                        "example": 3,
                        "notes": "In Post-It mode, content exceeding the configured line count must be truncated and display ellipses behavior.",
                        "introducedIn": "v1",
                        "status": "stable",
                    }
                ],
                "command": "IMPACT_MAPPING",
                "cluster": "Documentation Examples",
                "visible": True,
                "sourcePath": "relavent-data/app-structure-docs.json#widgets",
                "relatedKeys": [],
            }
        )


def build_data_docs(data_structure: dict[str, Any]) -> dict[str, Any]:
    input_fields = [build_data_field(item) for item in data_structure.get("Inputs", [])]
    output_fields = [build_data_field(item) for item in data_structure.get("Outputs", [])]
    all_fields = input_fields + output_fields
    field_types = Counter(field["type"] for field in all_fields)
    status_counts = Counter(field["status"] for field in all_fields)

    return {
        "layer": "data-structure",
        "title": "Data Structure JSON",
        "description": "Reference documentation for SmartOrg data keys, defaults, constraints, and allowed values.",
        "templateId": data_structure.get("ID"),
        "sourceFile": "relavent-data/data-structure-docs.json",
        "sections": [
            {
                "id": "inputs",
                "title": "Inputs",
                "description": "Editable and inherited input schema fields.",
                "count": len(input_fields),
            },
            {
                "id": "outputs",
                "title": "Outputs",
                "description": "Calculated output schema fields.",
                "count": len(output_fields),
            },
        ],
        "stats": {
            "widgetCount": 2,
            "fieldCount": len(all_fields),
            "fieldTypes": field_types.most_common(8),
            "statusCounts": status_counts.most_common(4),
        },
        "widgets": [
            {
                "id": "widget:data-structure:inputs",
                "name": "Inputs",
                "identifier": "INPUTS",
                "description": "Documents SmartOrg input keys from the data structure layer.",
                "layer": "data-structure",
                "fields": input_fields,
                "sourcePath": "relavent-data/data-structure-docs.json#widgets",
                "relatedKeys": [field["sourceKey"] for field in input_fields if field.get("sourceKey")],
            },
            {
                "id": "widget:data-structure:outputs",
                "name": "Outputs",
                "identifier": "OUTPUTS",
                "description": "Documents SmartOrg output keys from the data structure layer.",
                "layer": "data-structure",
                "fields": output_fields,
                "sourcePath": "relavent-data/data-structure-docs.json#widgets",
                "relatedKeys": [field["sourceKey"] for field in output_fields if field.get("sourceKey")],
            },
        ],
    }


def build_menu_docs(
    layer: str,
    title: str,
    description: str,
    menu_items: list[dict[str, Any]],
    source_file: str,
    known_keys: set[str],
) -> dict[str, Any]:
    widgets = [build_widget(layer, item, source_file, known_keys) for item in menu_items]
    fields = [field for widget in widgets for field in widget["fields"]]
    field_types = Counter(field["type"] for field in fields)
    status_counts = Counter(field["status"] for field in fields)
    command_families = Counter(widget.get("command") or "UNKNOWN" for widget in widgets)
    clusters = Counter(widget.get("cluster") or "General" for widget in widgets)

    docs = {
        "layer": layer,
        "title": title,
        "description": description,
        "sourceFile": f"relavent-data/{source_file}",
        "stats": {
            "widgetCount": len(widgets),
            "fieldCount": len(fields),
            "fieldTypes": field_types.most_common(8),
            "statusCounts": status_counts.most_common(4),
            "commandFamilies": command_families.most_common(10),
            "clusters": clusters.most_common(10),
            "visibleCount": sum(1 for widget in widgets if widget.get("visible") is True),
        },
        "widgets": widgets,
    }

    if layer == "app-structure":
        add_required_examples(docs)
        docs["stats"]["widgetCount"] = len(docs["widgets"])
        docs["stats"]["fieldCount"] = sum(len(widget["fields"]) for widget in docs["widgets"])
        field_types = Counter(
            field["type"] for widget in docs["widgets"] for field in widget["fields"]
        )
        status_counts = Counter(
            field["status"] for widget in docs["widgets"] for field in widget["fields"]
        )
        command_families = Counter(widget.get("command") or "UNKNOWN" for widget in docs["widgets"])
        clusters = Counter(widget.get("cluster") or "General" for widget in docs["widgets"])
        docs["stats"]["fieldTypes"] = field_types.most_common(8)
        docs["stats"]["statusCounts"] = status_counts.most_common(4)
        docs["stats"]["commandFamilies"] = command_families.most_common(10)
        docs["stats"]["clusters"] = clusters.most_common(10)
        docs["stats"]["visibleCount"] = sum(
            1 for widget in docs["widgets"] if widget.get("visible") is True
        )

    return docs


def main() -> None:
    data_structure = read_json(RAW_DATA_STRUCTURE)
    app_structure = read_json(RAW_APP_STRUCTURE)
    portfolio_structure = read_json(RAW_PORTFOLIO_STRUCTURE)

    known_keys = {
        item.get("Key")
        for bucket in ("Inputs", "Outputs")
        for item in data_structure.get(bucket, [])
        if item.get("Key")
    }

    write_json(DATA_DOCS, build_data_docs(data_structure))
    write_json(
        APP_DOCS,
        build_menu_docs(
            "app-structure",
            "App Structure JSON",
            "Reference documentation for SmartOrg app-layer widgets and fields.",
            app_structure.get("MENU", []),
            "app-structure-docs.json",
            known_keys,
        ),
    )
    write_json(
        PORTFOLIO_DOCS,
        build_menu_docs(
            "portfolio-structure",
            "Portfolio Structure JSON",
            "Reference documentation for SmartOrg portfolio-layer widgets and fields.",
            portfolio_structure.get("MENU", []),
            "portfolio-structure-docs.json",
            known_keys,
        ),
    )


if __name__ == "__main__":
    main()
