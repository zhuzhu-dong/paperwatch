"""Conservative, deterministic repairs for model responses.

Only format-level defects are repaired:

* JSON syntax (code fences, duplicated/trailing/missing commas, stray quotes or
  tokens before a closer, trailing data after the root value, unclosed brackets
  when the response was not truncated).
* Schema shape (unknown keys on models that forbid extras, over-length strings
  and lists clamped to their declared ``max_length``).

Types, enums, patterns, minimum lengths and missing required values are never
guessed.  Those failures stay failures and are handled by the caller's retry
policy.  Every repair is reported so it can be audited.
"""
from __future__ import annotations

import json
import re
import types
import typing
from copy import copy

from pydantic import BaseModel, ConfigDict, ValidationError, create_model
from pydantic.fields import FieldInfo

from .domain import Term, TopicDraft

MAX_INPUT = 256_000
MAX_LOGS = 50
MAX_DEPTH = 10
_BACKSLASH = chr(92)
_TRUE = {"true", "false", "null"}


def _note(logs: list[str], entry: str) -> None:
    if len(logs) < MAX_LOGS:
        logs.append(entry)


def _strip_fences(text: str) -> tuple[str, list[str]]:
    text = text.strip()
    logs: list[str] = []
    for marker in ("```", "~~~"):
        first = text.find(marker)
        if first == -1:
            continue
        line_end = text.find("\n", first)
        if line_end == -1:
            continue
        body = text[line_end + 1:]
        closing = body.find(marker)
        text = body[:closing] if closing != -1 else body
        _note(logs, "strip_fence")
        break
    return text, logs


def _candidate_starts(text: str):
    """Yield likely JSON starts, preferring objects over arrays.

    Prose before the payload is common; trying a few starts costs little and
    keeps a ``[1]`` citation from being mistaken for the payload.  Response
    schemas are objects, so ``{`` candidates come first.
    """
    starts = [index for index, char in enumerate(text) if char in "{["]
    starts.sort(key=lambda index: (text[index] != "{", index))
    for index in starts[:8]:
        yield index


def _scan(text: str, allow_close: bool) -> tuple[str | None, list[str]]:
    """Repair commas/quotes/brackets outside strings.

    Returns ``(fixed_text, logs)`` or ``(None, logs)`` when the damage is not a
    shape this function can fix safely.
    """
    out: list[str] = []
    stack: list[str] = []
    logs: list[str] = []
    in_string = False
    escaped = False
    previous: str | None = None
    index = 0
    length = len(text)

    def next_significant(position: int) -> str | None:
        while position < length and text[position].isspace():
            position += 1
        return text[position] if position < length else None

    def object_top() -> bool:
        return bool(stack) and stack[-1] in ("{", "U")

    while index < length:
        char = text[index]
        if in_string:
            out.append(char)
            if escaped:
                escaped = False
            elif char == _BACKSLASH:
                escaped = True
            elif char == '"':
                in_string = False
                previous = '"'
            index += 1
            continue

        if char == '"':
            if stack and object_top() and previous in ("}", "]", '"') \
                    and next_significant(index + 1) in ("}", ",", "]"):
                _note(logs, f"drop:stray_quote@{index}")
                index += 1
                continue
            if stack and previous not in (":", "{", "[", ",", None):
                out.append(",")
                _note(logs, f"comma:missing@{index}")
            out.append(char)
            in_string = True
            previous = None
            index += 1
            continue

        if char.isalpha() and object_top() and previous in ("}", "]", '"'):
            end = index
            while end < length and (text[end].isalnum() or text[end] in "_-"):
                end += 1
            if text[index:end] not in _TRUE:
                position = end
                while position < length and text[position].isspace():
                    position += 1
                if position < length and text[position] == ":":
                    position += 1
                _note(logs, f"drop:stray_token@{end}")
                index = position
                continue

        if char == "{":
            if stack and previous in ("}", "]", '"'):
                out.append(",")
                _note(logs, f"comma:missing@{index}")
            stack.append("{")
            out.append(char)
            previous = "{"
            index += 1
            continue

        if char == "[":
            if stack and previous in ("}", "]", '"'):
                out.append(",")
                _note(logs, f"comma:missing@{index}")
            stack.append("[")
            out.append(char)
            previous = "["
            index += 1
            continue

        if char == "}":
            if not stack:
                _note(logs, f"drop:extra_closing@{index}")
                index += 1
                continue
            if stack[-1] == "U":
                stack.pop()
                previous = "}"
                index += 1
                continue
            if stack[-1] != "{":
                return None, logs
            stack.pop()
            out.append(char)
            previous = "}"
            index += 1
            if not stack:
                _note(logs, "trailing_data") if text[index:].strip() else None
                break
            continue

        if char == "]":
            if not stack:
                _note(logs, f"drop:extra_closing@{index}")
                index += 1
                continue
            if stack[-1] != "[":
                return None, logs
            stack.pop()
            out.append(char)
            previous = "]"
            index += 1
            if not stack:
                _note(logs, "trailing_data") if text[index:].strip() else None
                break
            continue

        if char == ",":
            if previous in (",", "{", "["):
                _note(logs, f"comma:duplicate@{index}")
                index += 1
                continue
            if next_significant(index + 1) in ("}", "]"):
                _note(logs, f"comma:trailing@{index}")
                index += 1
                continue
            out.append(char)
            previous = ","
            index += 1
            continue

        if char.isspace():
            out.append(char)
            index += 1
            continue

        # Numbers and literals. A missing comma before a literal is repaired
        # only when the previous token clearly ended a value.
        if previous in ("}", "]", '"') and stack:
            if char in "-0123456789" or char in "tfn":
                out.append(",")
                _note(logs, f"comma:missing@{index}")
        out.append(char)
        previous = char
        index += 1

    if in_string:
        return None, logs
    if stack:
        if not allow_close:
            return None, logs
        for opener in reversed(stack):
            out.append("}" if opener in ("{", "U") else "]")
            _note(logs, "close:auto")
    return "".join(out), logs


def repair_json(text: str | None, allow_close: bool = True) -> tuple[object | None, list[str]]:
    """Parse model JSON, repairing only syntax-level damage.

    ``allow_close`` should be false when the provider stopped for length: an
    auto-closed truncated object is usually semantically incomplete.
    """
    if not isinstance(text, str) or not text.strip():
        return None, []
    text = text[:MAX_INPUT]
    cleaned, logs = _strip_fences(text)
    for start in _candidate_starts(cleaned):
        candidate = cleaned[start:]
        try:
            return json.loads(candidate), logs
        except (ValueError, TypeError):
            pass
        fixed, scan_logs = _scan(candidate, allow_close)
        combined = [*logs, *scan_logs]
        if fixed is None:
            continue
        try:
            return json.loads(fixed), combined
        except (ValueError, TypeError):
            pass
        try:
            value, _ = json.JSONDecoder().raw_decode(fixed.lstrip())
            return value, [*combined, "prefix:branch"]
        except (ValueError, TypeError):
            continue
    return None, logs


def _max_length(metadata) -> int | None:
    for item in metadata or ():
        if isinstance(item, FieldInfo):
            found = _max_length(item.metadata)
            if found is not None:
                return found
            continue
        value = getattr(item, "max_length", None)
        if value is not None:
            return value
    return None


def _split_annotated(annotation):
    metadata = getattr(annotation, "__metadata__", ())
    if metadata:
        args = typing.get_args(annotation)
        if args:
            return args[0], tuple(metadata)
    return annotation, ()


def _with_metadata(annotation, metadata):
    if metadata:
        return typing.Annotated[tuple([annotation, *metadata])]
    return annotation


def _repair_value(value, annotation, path: str, logs: list[str], depth: int):
    if depth > MAX_DEPTH:
        return value
    base, metadata = _split_annotated(annotation)
    if value is None:
        return None

    origin = typing.get_origin(base)
    if origin in (typing.Union, types.UnionType):
        members = [item for item in typing.get_args(base) if item is not type(None)]
        models = [item for item in members
                  if isinstance(item, type) and issubclass(item, BaseModel)]
        if len(models) == 1 and isinstance(value, dict):
            return _repair_value(value, models[0], path, logs, depth + 1)
        return value

    if isinstance(base, type) and issubclass(base, BaseModel):
        if not isinstance(value, dict):
            return value
        extra = (base.model_config or {}).get("extra")
        repaired: dict = {}
        for key, item in value.items():
            if key in base.model_fields:
                repaired[key] = item
            elif extra == "forbid":
                _note(logs, f"drop:extra@{path}.{key}")
            else:
                repaired[key] = item
        for name, field in base.model_fields.items():
            if name not in repaired:
                continue
            annotation = _with_metadata(field.annotation, field.metadata)
            repaired[name] = _repair_value(repaired[name], annotation,
                                           f"{path}.{name}", logs, depth + 1)
        return repaired

    if origin in (list, tuple):
        limit = _max_length(metadata)
        items = list(value) if isinstance(value, tuple) else value
        if isinstance(items, list) and limit is not None and len(items) > limit:
            _note(logs, f"truncate:list@{path}:{len(items)}->{limit}")
            items = items[:limit]
        args = typing.get_args(base)
        if args:
            items = [_repair_value(item, args[0], f"{path}[{index}]", logs, depth + 1)
                     for index, item in enumerate(items)]
        return tuple(items) if isinstance(value, tuple) else items

    if origin is dict:
        args = typing.get_args(base)
        if not isinstance(value, dict) or len(args) != 2:
            return value
        return {key: _repair_value(item, args[1], f"{path}.{key}", logs, depth + 1)
                for key, item in value.items()}

    if annotation == Term and isinstance(value, str):
        # Search phrases use plain English while prose keeps metric notation.
        phrase = re.sub(r"\b(recall|precision|ndcg|map|mrr|hit rate)@([0-9]+)\b",
                        r"\1 at \2", value, flags=re.IGNORECASE)
        if phrase != value:
            _note(logs, f"normalize:metric@{path}")
            return phrase

    if origin is None and isinstance(value, str):
        limit = _max_length(metadata)
        if limit is not None and len(value) > limit:
            _note(logs, f"truncate:text@{path}:{len(value)}->{limit}")
            return value[:limit]
    return value


def repair_object(value: object, model: type[BaseModel]) -> tuple[object, list[str]]:
    """Drop unknown keys and clamp over-length fields for ``model``."""
    logs: list[str] = []
    fixed = _repair_value(value, model, "$", logs, 0)
    if model is TopicDraft and isinstance(fixed, dict):
        questions = fixed.get("questions")
        contracts = fixed.get("scope_contracts")
        if isinstance(questions, list) and isinstance(contracts, list):
            no_rules = {q["rq_id"] for q in questions if isinstance(q, dict)
                        and isinstance(q.get("rq_id"), str) and q.get("requirements") == []}
            for index, contract in enumerate(contracts):
                if (isinstance(contract, dict) and isinstance(contract.get("rq_id"), str)
                        and contract["rq_id"] in no_rules and isinstance(contract.get("central_rules"), list)
                        and contract["central_rules"]):
                    contract["central_rules"] = []
                    _note(logs, f"drop:unbound_rules@$.scope_contracts[{index}].central_rules")
    return fixed, logs


def validate_or_repair(content: str | None, schema: type[BaseModel],
                       allow_close: bool = True):
    """Return ``(result, draft, logs, error)``.

    ``result`` is set when the response validates, either directly or after a
    deterministic repair.  ``draft`` is the repaired Python object when JSON
    parsed but validation failed (used for field-level retry); it is ``None``
    when the JSON itself could not be recovered.
    """
    if isinstance(content, str):
        try:
            return schema.model_validate_json(content), None, [], None
        except ValidationError:
            pass
        except (ValueError, TypeError):
            pass
    obj, json_logs = repair_json(content, allow_close)
    if obj is None:
        return None, None, json_logs, None
    fixed, schema_logs = repair_object(obj, schema)
    logs = [*json_logs, *schema_logs]
    try:
        result = schema.model_validate_json(json.dumps(fixed, ensure_ascii=False))
    except ValidationError as exc:
        return None, fixed, logs, exc
    except (ValueError, TypeError):
        return None, fixed, logs, None
    return result, None, logs, None


def group_errors(items) -> dict[str, list[dict]]:
    """Group validation error dicts by top-level field name.

    Root/model-validator errors are grouped under ``""``; list-root errors under
    ``"#"``.  Neither can be repaired by re-asking one field.
    """
    grouped: dict[str, list[dict]] = {}
    for item in items or ():
        location = item.get("loc") or ()
        if not location:
            key = ""
        elif isinstance(location[0], str):
            key = location[0]
        else:
            key = "#"
        grouped.setdefault(key, []).append({
            "type": item.get("type"),
            "loc": ".".join(str(part) for part in location),
            "message": str(item.get("msg") or "")[:240],
        })
    return grouped


def top_level_errors(error: ValidationError) -> dict[str, list[dict]]:
    return group_errors(error.errors())


def reduced_schema(model: type[BaseModel], fields: list[str]) -> type[BaseModel]:
    definitions = {}
    for name in fields:
        info = model.model_fields[name]
        definitions[name] = (copy(info).annotation, copy(info))
    config = ConfigDict(**dict(model.model_config or {}))
    return create_model(f"{model.__name__}Remedial", __config__=config, **definitions)


def merge_fields(draft: object, repaired: BaseModel, fields: list[str]) -> object:
    if not isinstance(draft, dict):
        return draft
    merged = dict(draft)
    values = repaired.model_dump()
    for name in fields:
        merged[name] = values[name]
    return merged
