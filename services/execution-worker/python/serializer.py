"""
AlgoVerse Python Execution Adapter - Trace Serializer
Converts Python objects to ATP v1.0 trace events
"""
import sys
import json
import uuid
import math
from datetime import datetime
from typing import Any, Dict, List, Optional, Set, Union
from dataclasses import dataclass, field
from enum import Enum
from collections.abc import Mapping, Sequence
import traceback


class VariableType(str, Enum):
    UNDEFINED = "undefined"
    NULL = "null"
    BOOLEAN = "boolean"
    NUMBER = "number"
    BIGINT = "bigint"
    STRING = "string"
    SYMBOL = "symbol"
    FUNCTION = "function"
    ARRAY = "array"
    OBJECT = "object"
    MAP = "map"
    SET = "set"
    WEAKMAP = "weakmap"
    WEAKSET = "weakset"
    DATE = "date"
    REGEXP = "regexp"
    ERROR = "error"
    PROMISE = "promise"
    GENERATOR = "generator"
    ITERATOR = "iterator"
    TYPEDARRAY = "typedarray"
    ARRAYBUFFER = "arraybuffer"
    DATAVIEW = "dataview"
    CLASS = "class"
    MODULE = "module"
    CUSTOM = "custom"


@dataclass
class SerializationConfig:
    max_depth: int = 10
    max_items: int = 1000
    max_string_length: int = 10000
    max_object_properties: int = 100
    include_private: bool = False
    include_functions: bool = False
    include_non_enumerable: bool = False
    circular_ref_handling: str = "ref"  # "ref", "omit", "error"
    track_object_ids: bool = True


@dataclass
class SerializedValue:
    type: VariableType
    value: Any = None
    ref_id: Optional[str] = None
    length: Optional[int] = None
    type_name: Optional[str] = None
    display: Optional[str] = None
    address: Optional[str] = None
    size: Optional[int] = None
    properties: Optional[List[Dict[str, Any]]] = None
    prototype: Optional[str] = None
    extensible: bool = True


class ObjectTracker:
    def __init__(self):
        self._objects: Dict[int, str] = {}
        self._ref_counter = 0

    def get_ref_id(self, obj: Any) -> str:
        obj_id = id(obj)
        if obj_id not in self._objects:
            self._ref_counter += 1
            self._objects[obj_id] = f"obj_{self._ref_counter}"
        return self._objects[obj_id]

    def has_ref(self, obj: Any) -> bool:
        return id(obj) in self._objects

    def clear(self):
        self._objects.clear()
        self._ref_counter = 0


class TraceSerializer:
    def __init__(self, config: Optional[SerializationConfig] = None):
        self.config = config or SerializationConfig()
        self.object_tracker = ObjectTracker()
        self._seen_objects: Set[int] = set()
        self._current_depth = 0
        self._total_items = 0

    def serialize(self, value: Any, name: Optional[str] = None) -> SerializedValue:
        self._seen_objects.clear()
        self._current_depth = 0
        self._total_items = 0
        return self._serialize_value(value, name)

    def _serialize_value(self, value: Any, name: Optional[str] = None) -> SerializedValue:
        if self._total_items >= self.config.max_items:
            return self._create_truncated_value("max_items_exceeded")

        if self._current_depth >= self.config.max_depth:
            return self._create_truncated_value("max_depth_exceeded")

        self._total_items += 1

        if value is None:
            return SerializedValue(type=VariableType.NULL, value=None, display="null")

        if isinstance(value, bool):
            return SerializedValue(
                type=VariableType.BOOLEAN,
                value=value,
                display=str(value).lower(),
            )

        if isinstance(value, int):
            if abs(value) > 2**53 - 1:
                return SerializedValue(
                    type=VariableType.BIGINT,
                    value=str(value),
                    display=str(value),
                )
            return SerializedValue(
                type=VariableType.NUMBER,
                value=value,
                display=str(value),
            )

        if isinstance(value, float):
            if math.isnan(value):
                return SerializedValue(type=VariableType.NUMBER, value="NaN", display="NaN")
            if math.isinf(value):
                return SerializedValue(
                    type=VariableType.NUMBER,
                    value="Infinity" if value > 0 else "-Infinity",
                    display="Infinity" if value > 0 else "-Infinity",
                )
            return SerializedValue(
                type=VariableType.NUMBER,
                value=value,
                display=str(value),
            )

        if isinstance(value, str):
            display = value
            if len(value) > self.config.max_string_length:
                display = value[: self.config.max_string_length] + "..."
            return SerializedValue(
                type=VariableType.STRING,
                value=value,
                display=display,
                length=len(value),
            )

        if isinstance(value, (bytes, bytearray)):
            return SerializedValue(
                type=VariableType.ARRAYBUFFER,
                value=list(value) if len(value) <= 100 else list(value[:100]) + ["..."],
                display=f"<Bytes length={len(value)}>",
                length=len(value),
            )

        if isinstance(value, complex):
            return SerializedValue(
                type=VariableType.CUSTOM,
                type_name="complex",
                value={"real": value.real, "imag": value.imag},
                display=f"({value.real}{'+' if value.imag >= 0 else ''}{value.imag}j)",
            )

        if isinstance(value, type):
            return SerializedValue(
                type=VariableType.CLASS,
                type_name=value.__name__,
                display=f"<class '{value.__module__}.{value.__qualname__}'>",
                address=hex(id(value)),
            )

        if callable(value):
            if not self.config.include_functions:
                return SerializedValue(
                    type=VariableType.FUNCTION,
                    type_name=getattr(value, "__name__", "function"),
                    display=f"<function {getattr(value, '__name__', 'anonymous')}>",
                    address=hex(id(value)),
                )
            return self._serialize_function(value)

        obj_id = id(value)
        if self.config.track_object_ids and obj_id in self._seen_objects:
            ref_id = self.object_tracker.get_ref_id(value)
            return SerializedValue(
                type=VariableType.OBJECT,
                ref_id=ref_id,
                display=f"<circular ref #{ref_id}>",
                address=hex(obj_id),
            )

        if self.config.track_object_ids:
            self._seen_objects.add(obj_id)

        self._current_depth += 1
        try:
            if isinstance(value, (list, tuple)):
                return self._serialize_sequence(value)
            if isinstance(value, dict):
                return self._serialize_mapping(value)
            if isinstance(value, set):
                return self._serialize_set(value)
            if hasattr(value, "__dict__"):
                return self._serialize_object(value)
            return self._serialize_custom(value)
        finally:
            self._current_depth -= 1

    def _serialize_sequence(self, value: Sequence) -> SerializedValue:
        length = len(value)
        max_items = min(length, self.config.max_items - self._total_items)
        items = []
        for i, item in enumerate(value):
            if i >= max_items:
                break
            items.append(self._serialize_value(item))

        display = f"[{', '.join(item.display or '?' for item in items[:5])}"
        if length > 5:
            display += f", ... ({length} items)"
        display += "]"

        return SerializedValue(
            type=VariableType.ARRAY,
            value=items,
            length=length,
            display=display,
            address=hex(id(value)),
        )

    def _serialize_mapping(self, value: Mapping) -> SerializedValue:
        length = len(value)
        max_items = min(length, self.config.max_items - self._total_items)
        properties = []
        count = 0
        for key, val in value.items():
            if count >= max_items:
                break
            if not self.config.include_private and isinstance(key, str) and key.startswith("_"):
                continue
            key_str = str(key)
            if len(key_str) > 100:
                key_str = key_str[:100] + "..."
            properties.append(
                {
                    "key": key_str,
                    "value": self._serialize_value(val),
                    "writable": True,
                    "enumerable": True,
                    "configurable": True,
                    "is_accessor": False,
                }
            )
            count += 1

        display = "{"
        if properties:
            display += ", ".join(f"{p['key']}: {p['value'].display or '?'}" for p in properties[:5])
            if length > 5:
                display += f", ... ({length} properties)"
        display += "}"

        return SerializedValue(
            type=VariableType.OBJECT if not isinstance(value, dict) else VariableType.MAP,
            type_name=type(value).__name__,
            value=properties,
            length=length,
            display=display,
            address=hex(id(value)),
        )

    def _serialize_set(self, value: set) -> SerializedValue:
        length = len(value)
        max_items = min(length, self.config.max_items - self._total_items)
        items = []
        for i, item in enumerate(value):
            if i >= max_items:
                break
            items.append(self._serialize_value(item))

        display = f"Set({length}) {{"
        if items:
            display += ", ".join(item.display or "?" for item in items[:5])
            if length > 5:
                display += f", ... ({length} items)"
        display += "}"

        return SerializedValue(
            type=VariableType.SET,
            value=items,
            length=length,
            display=display,
            address=hex(id(value)),
        )

    def _serialize_object(self, value: object) -> SerializedValue:
        cls = type(value)
        type_name = f"{cls.__module__}.{cls.__qualname__}"
        obj_id = id(value)
        ref_id = self.object_tracker.get_ref_id(value) if self.config.track_object_ids else None

        properties = []
        if hasattr(value, "__dict__"):
            for key, val in value.__dict__.items():
                if not self.config.include_private and key.startswith("_"):
                    continue
                if len(properties) >= self.config.max_object_properties:
                    break
                properties.append(
                    {
                        "key": key,
                        "value": self._serialize_value(val),
                        "writable": True,
                        "enumerable": True,
                        "configurable": True,
                        "is_accessor": False,
                    }
                )

        prototype = None
        if hasattr(cls, "__bases__") and cls.__bases__:
            prototype = f"{cls.__bases__[0].__module__}.{cls.__bases__[0].__qualname__}"

        display = f"<{type_name} object at {hex(obj_id)}>"

        return SerializedValue(
            type=VariableType.OBJECT,
            type_name=type_name,
            ref_id=ref_id,
            value=properties,
            display=display,
            address=hex(obj_id),
            prototype=prototype,
            extensible=True,
        )

    def _serialize_function(self, value: callable) -> SerializedValue:
        name = getattr(value, "__name__", "anonymous")
        module = getattr(value, "__module__", "builtins")
        qualname = getattr(value, "__qualname__", name)
        obj_id = id(value)
        ref_id = self.object_tracker.get_ref_id(value) if self.config.track_object_ids else None

        return SerializedValue(
            type=VariableType.FUNCTION,
            type_name=f"{module}.{qualname}",
            ref_id=ref_id,
            display=f"<function {qualname} at {hex(obj_id)}>",
            address=hex(obj_id),
        )

    def _serialize_custom(self, value: Any) -> SerializedValue:
        type_name = f"{type(value).__module__}.{type(value).__qualname__}"
        obj_id = id(value)
        ref_id = self.object_tracker.get_ref_id(value) if self.config.track_object_ids else None

        display = str(value)
        if len(display) > 200:
            display = display[:200] + "..."

        return SerializedValue(
            type=VariableType.CUSTOM,
            type_name=type_name,
            ref_id=ref_id,
            value=str(value),
            display=display,
            address=hex(obj_id),
        )

    def _create_truncated_value(self, reason: str) -> SerializedValue:
        return SerializedValue(
            type=VariableType.CUSTOM,
            type_name="truncated",
            value={"reason": reason},
            display=f"<truncated: {reason}>",
        )

    def serialize_variables(self, variables: Dict[str, Any]) -> Dict[str, SerializedValue]:
        result = {}
        for name, value in variables.items():
            if not self.config.include_private and name.startswith("_"):
                continue
            try:
                result[name] = self._serialize_value(value)
            except Exception as e:
                result[name] = SerializedValue(
                    type=VariableType.ERROR,
                    type_name="SerializationError",
                    value={"error": str(e)},
                    display=f"<serialization error: {e}>",
                )
        return result

    def serialize_call_frame(
        self,
        frame_id: int,
        function_name: str,
        filename: str,
        lineno: int,
        locals_dict: Dict[str, Any],
        globals_dict: Dict[str, Any],
        args: List[Any],
    ) -> Dict[str, Any]:
        return {
            "id": frame_id,
            "function": function_name,
            "location": {
                "file": filename,
                "line": lineno,
                "column": 0,
                "function": function_name,
            },
            "locals": self.serialize_variables(locals_dict),
            "args": [self._serialize_value(arg) for arg in args],
            "this_arg": None,
        }


class ATPEventSerializer:
    def __init__(self, trace_serializer: Optional[TraceSerializer] = None):
        self.trace_serializer = trace_serializer or TraceSerializer()
        self.frame_counter = 0

    def create_frame_start_event(
        self,
        frame_id: int,
        location: Dict[str, Any],
        call_depth: int,
    ) -> Dict[str, Any]:
        return {
            "type": "frame_start",
            "frameId": frame_id,
            "timestamp": self._get_relative_time(),
            "wallTime": datetime.utcnow().isoformat() + "Z",
            "location": location,
            "callDepth": call_depth,
        }

    def create_frame_end_event(
        self,
        frame_id: int,
        duration_ns: int,
        completed: bool,
    ) -> Dict[str, Any]:
        return {
            "type": "frame_end",
            "frameId": frame_id,
            "timestamp": self._get_relative_time(),
            "wallTime": datetime.utcnow().isoformat() + "Z",
            "durationNs": duration_ns,
            "completed": completed,
        }

    def create_step_event(
        self,
        frame_id: int,
        location: Dict[str, Any],
        description: Optional[str] = None,
    ) -> Dict[str, Any]:
        return {
            "type": "step",
            "frameId": frame_id,
            "timestamp": self._get_relative_time(),
            "wallTime": datetime.utcnow().isoformat() + "Z",
            "location": location,
            "description": description,
        }

    def create_jump_event(
        self,
        frame_id: int,
        target_location: Dict[str, Any],
        condition: Optional[str],
        taken: bool,
    ) -> Dict[str, Any]:
        return {
            "type": "jump",
            "frameId": frame_id,
            "timestamp": self._get_relative_time(),
            "wallTime": datetime.utcnow().isoformat() + "Z",
            "target": target_location,
            "condition": condition,
            "taken": taken,
        }

    def create_function_call_event(
        self,
        frame_id: int,
        function_name: str,
        call_frame_id: int,
        args: List[Any],
        call_site: Dict[str, Any],
        definition: Optional[Dict[str, Any]] = None,
    ) -> Dict[str, Any]:
        return {
            "type": "function_call",
            "frameId": frame_id,
            "timestamp": self._get_relative_time(),
            "wallTime": datetime.utcnow().isoformat() + "Z",
            "function": function_name,
            "callFrameId": call_frame_id,
            "args": [self.trace_serializer._serialize_value(arg) for arg in args],
            "callSite": call_site,
            "definition": definition,
        }

    def create_function_return_event(
        self,
        frame_id: int,
        call_frame_id: int,
        return_value: Any,
        location: Dict[str, Any],
    ) -> Dict[str, Any]:
        return {
            "type": "function_return",
            "frameId": frame_id,
            "timestamp": self._get_relative_time(),
            "wallTime": datetime.utcnow().isoformat() + "Z",
            "callFrameId": call_frame_id,
            "returnValue": self.trace_serializer._serialize_value(return_value) if return_value is not None else None,
            "location": location,
        }

    def create_variable_declare_event(
        self,
        frame_id: int,
        variable_id: str,
        name: str,
        var_type: str,
        value: Any,
        scope_level: int,
        location: Dict[str, Any],
        is_const: bool = False,
    ) -> Dict[str, Any]:
        return {
            "type": "variable_declare",
            "frameId": frame_id,
            "timestamp": self._get_relative_time(),
            "wallTime": datetime.utcnow().isoformat() + "Z",
            "variableId": variable_id,
            "name": name,
            "type": var_type,
            "value": self.trace_serializer._serialize_value(value) if value is not None else None,
            "scopeLevel": scope_level,
            "location": location,
            "isConst": is_const,
        }

    def create_variable_assign_event(
        self,
        frame_id: int,
        variable_id: str,
        name: str,
        previous_value: Any,
        new_value: Any,
        location: Dict[str, Any],
    ) -> Dict[str, Any]:
        return {
            "type": "variable_assign",
            "frameId": frame_id,
            "timestamp": self._get_relative_time(),
            "wallTime": datetime.utcnow().isoformat() + "Z",
            "variableId": variable_id,
            "name": name,
            "previousValue": self.trace_serializer._serialize_value(previous_value) if previous_value is not None else None,
            "value": self.trace_serializer._serialize_value(new_value),
            "location": location,
        }

    def create_variable_read_event(
        self,
        frame_id: int,
        variable_id: str,
        name: str,
        value: Any,
        location: Dict[str, Any],
    ) -> Dict[str, Any]:
        return {
            "type": "variable_read",
            "frameId": frame_id,
            "timestamp": self._get_relative_time(),
            "wallTime": datetime.utcnow().isoformat() + "Z",
            "variableId": variable_id,
            "name": name,
            "value": self.trace_serializer._serialize_value(value),
            "location": location,
        }

    def create_array_access_event(
        self,
        frame_id: int,
        array_id: str,
        index: int,
        value: Any,
        operation: str,
    ) -> Dict[str, Any]:
        return {
            "type": "array_access",
            "frameId": frame_id,
            "timestamp": self._get_relative_time(),
            "wallTime": datetime.utcnow().isoformat() + "Z",
            "arrayId": array_id,
            "index": index,
            "value": self.trace_serializer._serialize_value(value),
            "operation": operation,
        }

    def create_array_modify_event(
        self,
        frame_id: int,
        array_id: str,
        index: int,
        previous_value: Any,
        new_value: Any,
        operation: str,
    ) -> Dict[str, Any]:
        return {
            "type": "array_modify",
            "frameId": frame_id,
            "timestamp": self._get_relative_time(),
            "wallTime": datetime.utcnow().isoformat() + "Z",
            "arrayId": array_id,
            "index": index,
            "previousValue": self.trace_serializer._serialize_value(previous_value),
            "newValue": self.trace_serializer._serialize_value(new_value),
            "operation": operation,
        }

    def create_highlight_node_event(
        self,
        frame_id: int,
        node_id: str,
        highlight_type: str,
        color: Optional[str] = None,
        duration: Optional[int] = None,
    ) -> Dict[str, Any]:
        return {
            "type": "highlight_node",
            "frameId": frame_id,
            "timestamp": self._get_relative_time(),
            "wallTime": datetime.utcnow().isoformat() + "Z",
            "nodeId": node_id,
            "highlightType": highlight_type,
            "color": color,
            "duration": duration,
        }

    def create_highlight_edge_event(
        self,
        frame_id: int,
        source_id: str,
        target_id: str,
        highlight_type: str,
        color: Optional[str] = None,
        duration: Optional[int] = None,
    ) -> Dict[str, Any]:
        return {
            "type": "highlight_edge",
            "frameId": frame_id,
            "timestamp": self._get_relative_time(),
            "wallTime": datetime.utcnow().isoformat() + "Z",
            "sourceId": source_id,
            "targetId": target_id,
            "highlightType": highlight_type,
            "color": color,
            "duration": duration,
        }

    def create_compare_event(
        self,
        frame_id: int,
        left: Any,
        right: Any,
        operator: str,
        result: bool,
        location: Dict[str, Any],
    ) -> Dict[str, Any]:
        return {
            "type": "compare",
            "frameId": frame_id,
            "timestamp": self._get_relative_time(),
            "wallTime": datetime.utcnow().isoformat() + "Z",
            "left": self.trace_serializer._serialize_value(left),
            "right": self.trace_serializer._serialize_value(right),
            "operator": operator,
            "result": result,
            "location": location,
        }

    def create_swap_event(
        self,
        frame_id: int,
        first_var_id: str,
        first_index: Optional[int],
        first_value: Any,
        second_var_id: str,
        second_index: Optional[int],
        second_value: Any,
        location: Dict[str, Any],
    ) -> Dict[str, Any]:
        return {
            "type": "swap",
            "frameId": frame_id,
            "timestamp": self._get_relative_time(),
            "wallTime": datetime.utcnow().isoformat() + "Z",
            "first": {
                "variableId": first_var_id,
                "index": first_index,
                "value": self.trace_serializer._serialize_value(first_value),
            },
            "second": {
                "variableId": second_var_id,
                "index": second_index,
                "value": self.trace_serializer._serialize_value(second_value),
            },
            "location": location,
        }

    def create_error_event(
        self,
        frame_id: int,
        message: str,
        severity: str,
        location: Optional[Dict[str, Any]] = None,
        code: Optional[str] = None,
        stack: Optional[str] = None,
    ) -> Dict[str, Any]:
        return {
            "type": "error",
            "frameId": frame_id,
            "timestamp": self._get_relative_time(),
            "wallTime": datetime.utcnow().isoformat() + "Z",
            "message": message,
            "code": code,
            "stack": stack,
            "severity": severity,
            "location": location,
        }

    def create_log_event(
        self,
        frame_id: int,
        level: str,
        message: str,
        data: Optional[Dict[str, Any]] = None,
    ) -> Dict[str, Any]:
        return {
            "type": "log",
            "frameId": frame_id,
            "timestamp": self._get_relative_time(),
            "wallTime": datetime.utcnow().isoformat() + "Z",
            "level": level,
            "message": message,
            "data": data,
        }

    def create_annotation_event(
        self,
        frame_id: int,
        text: str,
        annotation_type: str,
        variable_ids: Optional[List[str]] = None,
        node_ids: Optional[List[str]] = None,
        duration: Optional[int] = None,
    ) -> Dict[str, Any]:
        return {
            "type": "annotation",
            "frameId": frame_id,
            "timestamp": self._get_relative_time(),
            "wallTime": datetime.utcnow().isoformat() + "Z",
            "text": text,
            "annotationType": annotation_type,
            "variableIds": variable_ids,
            "nodeIds": node_ids,
            "duration": duration,
        }

    def _get_relative_time(self) -> int:
        return int((datetime.utcnow().timestamp() * 1_000_000_000) % 1_000_000_000_000)


def validate_trace_event(event: Dict[str, Any]) -> List[str]:
    errors = []
    required_fields = ["type", "frameId", "timestamp", "wallTime"]
    for field in required_fields:
        if field not in event:
            errors.append(f"Missing required field: {field}")

    if "type" in event:
        valid_types = {
            "frame_start", "frame_end", "step", "jump", "return", "yield", "await",
            "branch_taken", "branch_not_taken", "loop_enter", "loop_continue", "loop_exit",
            "function_call", "function_return", "function_throw",
            "variable_declare", "variable_assign", "variable_read", "variable_delete",
            "variable_scope_enter", "variable_scope_exit",
            "memory_alloc", "memory_free", "memory_read", "memory_write", "gc_start", "gc_end",
            "array_access", "array_modify", "object_create", "object_property_get", "object_property_set",
            "map_get", "map_set", "map_delete", "set_add", "set_delete", "set_has",
            "highlight_node", "highlight_edge", "highlight_variable", "highlight_line",
            "annotation", "milestone", "compare", "swap", "partition", "merge",
            "input_read", "output_write", "error", "warning", "log", "checkpoint", "custom",
        }
        if event["type"] not in valid_types:
            errors.append(f"Invalid event type: {event['type']}")

    return errors


def serialize_trace_document(
    metadata: Dict[str, Any],
    events: List[Dict[str, Any]],
    frames: Optional[List[Dict[str, Any]]] = None,
    call_stacks: Optional[List[Dict[str, Any]]] = None,
    objects: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    return {
        "metadata": metadata,
        "events": events,
        "frames": frames,
        "callStacks": call_stacks,
        "objects": objects,
    }
