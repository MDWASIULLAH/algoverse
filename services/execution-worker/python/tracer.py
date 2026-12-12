"""
AlgoVerse Python Execution Worker - Advanced Tracer
Line-level tracing with sys.settrace, variable capture, and ATP v1.0 event generation
"""
import sys
import uuid
import time
import threading
import traceback
import linecache
from datetime import datetime
from typing import Any, Dict, List, Optional, Set, Callable, Tuple
from dataclasses import dataclass, field
from collections import defaultdict
from enum import Enum

from serializer import TraceSerializer, ATPEventSerializer, SerializationConfig
from recognizer import StructureRecognizer, RecursionRecognizer, DynamicProgrammingRecognizer


class TraceEventType(str, Enum):
    FRAME_START = "frame_start"
    FRAME_END = "frame_end"
    STEP = "step"
    JUMP = "jump"
    RETURN = "return"
    YIELD = "yield"
    AWAIT = "await"
    BRANCH_TAKEN = "branch_taken"
    BRANCH_NOT_TAKEN = "branch_not_taken"
    LOOP_ENTER = "loop_enter"
    LOOP_CONTINUE = "loop_continue"
    LOOP_EXIT = "loop_exit"
    FUNCTION_CALL = "function_call"
    FUNCTION_RETURN = "function_return"
    FUNCTION_THROW = "function_throw"
    VARIABLE_DECLARE = "variable_declare"
    VARIABLE_ASSIGN = "variable_assign"
    VARIABLE_READ = "variable_read"
    VARIABLE_DELETE = "variable_delete"
    VARIABLE_SCOPE_ENTER = "variable_scope_enter"
    VARIABLE_SCOPE_EXIT = "variable_scope_exit"
    MEMORY_ALLOC = "memory_alloc"
    MEMORY_FREE = "memory_free"
    MEMORY_READ = "memory_read"
    MEMORY_WRITE = "memory_write"
    GC_START = "gc_start"
    GC_END = "gc_end"
    ARRAY_ACCESS = "array_access"
    ARRAY_MODIFY = "array_modify"
    OBJECT_CREATE = "object_create"
    OBJECT_PROPERTY_GET = "object_property_get"
    OBJECT_PROPERTY_SET = "object_property_set"
    MAP_GET = "map_get"
    MAP_SET = "map_set"
    MAP_DELETE = "map_delete"
    SET_ADD = "set_add"
    SET_DELETE = "set_delete"
    SET_HAS = "set_has"
    HIGHLIGHT_NODE = "highlight_node"
    HIGHLIGHT_EDGE = "highlight_edge"
    HIGHLIGHT_VARIABLE = "highlight_variable"
    HIGHLIGHT_LINE = "highlight_line"
    ANNOTATION = "annotation"
    MILESTONE = "milestone"
    COMPARE = "compare"
    SWAP = "swap"
    PARTITION = "partition"
    MERGE = "merge"
    INPUT_READ = "input_read"
    OUTPUT_WRITE = "output_write"
    ERROR = "error"
    WARNING = "warning"
    LOG = "log"
    CHECKPOINT = "checkpoint"
    CUSTOM = "custom"


@dataclass
class TraceConfig:
    max_steps: int = 100000
    max_time_ms: int = 30000
    max_memory_bytes: int = 512 * 1024 * 1024
    capture_memory: bool = True
    capture_variables: bool = True
    capture_call_stack: bool = True
    sampling_rate: float = 1.0
    visualize_structures: bool = True
    track_data_structures: bool = True
    max_depth: int = 10
    max_items: int = 1000
    max_string_length: int = 10000


@dataclass
class CallFrame:
    frame_id: int
    function_name: str
    filename: str
    lineno: int
    locals: Dict[str, Any] = field(default_factory=dict)
    globals: Dict[str, Any] = field(default_factory=dict)
    args: List[Any] = field(default_factory=list)
    return_value: Any = None
    is_generator: bool = False
    is_async: bool = False
    parent_frame_id: Optional[int] = None


@dataclass
class TraceEvent:
    event_type: TraceEventType
    frame_id: int
    timestamp_ns: int
    wall_time: str
    data: Dict[str, Any] = field(default_factory=dict)
    location: Optional[Dict[str, Any]] = None


@dataclass
class TraceMetadata:
    trace_id: str
    algorithm_name: str
    algorithm_category: str
    language: str
    language_version: str
    source_code: str
    input_data: Any
    config: Dict[str, Any]
    started_at: str
    completed_at: Optional[str] = None
    total_duration_ns: Optional[int] = None
    frame_count: int = 0
    max_call_depth: int = 0
    peak_memory_bytes: Optional[int] = None


class AdvancedTracer:
    def __init__(
        self,
        trace_id: str,
        algorithm_name: str = "unknown",
        algorithm_category: str = "other",
        source_code: str = "",
        input_data: Any = None,
        config: Optional[TraceConfig] = None,
    ):
        self.trace_id = trace_id
        self.algorithm_name = algorithm_name
        self.algorithm_category = algorithm_category
        self.source_code = source_code
        self.input_data = input_data
        self.config = config or TraceConfig()

        self.serializer = TraceSerializer(SerializationConfig(
            max_depth=self.config.max_depth,
            max_items=self.config.max_items,
            max_string_length=self.config.max_string_length,
        ))
        self.atp_serializer = ATPEventSerializer(self.serializer)

        self.events: List[TraceEvent] = []
        self.frames: List[Dict[str, Any]] = []
        self.call_stack: List[CallFrame] = []
        self.frame_counter = 0
        self.step_counter = 0
        self.variable_id_counter = 0
        self.variable_ids: Dict[str, str] = {}
        self.variable_scopes: List[Dict[str, str]] = [{}]

        self.start_time = time.perf_counter_ns()
        self.start_wall_time = datetime.utcnow().isoformat() + "Z"
        self.last_event_time = self.start_time
        self.completed = False
        self.error: Optional[str] = None

        self.structure_recognizer = StructureRecognizer()
        self.recursion_recognizer = RecursionRecognizer()
        self.dp_recognizer = DynamicProgrammingRecognizer()

        self._sampling_counter = 0
        self._last_lineno = -1
        self._last_filename = ""
        self._trace_function: Optional[Callable] = None
        self._original_trace_function: Optional[Callable] = None
        self._thread_id = threading.get_ident()

        self.output_buffer: List[str] = []
        self.error_buffer: List[str] = []

    def _should_sample(self) -> bool:
        if self.config.sampling_rate >= 1.0:
            return True
        self._sampling_counter += 1
        return (self._sampling_counter * self.config.sampling_rate) % 1.0 < self.config.sampling_rate

    def _get_source_location(self, frame) -> Dict[str, Any]:
        filename = frame.f_code.co_filename
        lineno = frame.f_lineno
        function = frame.f_code.co_name

        snippet = None
        try:
            lines = linecache.getlines(filename)
            if 0 < lineno <= len(lines):
                snippet = lines[lineno - 1].strip()
        except Exception:
            pass

        return {
            "file": filename,
            "line": lineno,
            "column": 0,
            "function": function,
            "snippet": snippet,
        }

    def _get_variable_id(self, name: str, scope_level: int) -> str:
        key = f"{name}@{scope_level}"
        if key not in self.variable_ids:
            self.variable_id_counter += 1
            self.variable_ids[key] = f"var_{self.variable_id_counter}"
        return self.variable_ids[key]

    def _enter_scope(self):
        self.variable_scopes.append({})

    def _exit_scope(self):
        if len(self.variable_scopes) > 1:
            self.variable_scopes.pop()

    def _is_new_variable(self, name: str) -> bool:
        for scope in reversed(self.variable_scopes):
            if name in scope:
                return False
        return True

    def _declare_variable(self, name: str, value: Any, is_const: bool = False):
        scope_level = len(self.variable_scopes) - 1
        var_id = self._get_variable_id(name, scope_level)
        self.variable_scopes[-1][name] = var_id

        if self.config.capture_variables:
            event = self.atp_serializer.create_variable_declare_event(
                frame_id=self.frame_counter,
                variable_id=var_id,
                name=name,
                var_type=type(value).__name__,
                value=value,
                scope_level=scope_level,
                location=self._get_current_location(),
                is_const=is_const,
            )
            self._add_event(TraceEventType.VARIABLE_DECLARE, event)

    def _assign_variable(self, name: str, old_value: Any, new_value: Any):
        for scope in reversed(self.variable_scopes):
            if name in scope:
                var_id = scope[name]
                break
        else:
            var_id = self._get_variable_id(name, len(self.variable_scopes) - 1)

        if self.config.capture_variables:
            event = self.atp_serializer.create_variable_assign_event(
                frame_id=self.frame_counter,
                variable_id=var_id,
                name=name,
                previous_value=old_value,
                new_value=new_value,
                location=self._get_current_location(),
            )
            self._add_event(TraceEventType.VARIABLE_ASSIGN, event)

        if self.config.track_data_structures:
            self.structure_recognizer.on_variable_assign(name, new_value)
            self.dp_recognizer.on_variable_assign(name, new_value)

    def _read_variable(self, name: str, value: Any):
        for scope in reversed(self.variable_scopes):
            if name in scope:
                var_id = scope[name]
                break
        else:
            var_id = self._get_variable_id(name, len(self.variable_scopes) - 1)

        if self.config.capture_variables:
            event = self.atp_serializer.create_variable_read_event(
                frame_id=self.frame_counter,
                variable_id=var_id,
                name=name,
                value=value,
                location=self._get_current_location(),
            )
            self._add_event(TraceEventType.VARIABLE_READ, event)

    def _get_current_location(self) -> Dict[str, Any]:
        frame = sys._getframe(2)
        return self._get_source_location(frame)

    def _add_event(self, event_type: TraceEventType, data: Dict[str, Any]):
        if len(self.events) >= self.config.max_steps:
            return

        event = TraceEvent(
            event_type=event_type,
            frame_id=self.frame_counter,
            timestamp_ns=time.perf_counter_ns() - self.start_time,
            wall_time=datetime.utcnow().isoformat() + "Z",
            data=data,
        )
        self.events.append(event)

    def _trace_callback(self, frame, event: str, arg: Any):
        if threading.get_ident() != self._thread_id:
            return self._trace_callback

        if event == "call":
            return self._on_call(frame, arg)
        elif event == "line":
            return self._on_line(frame, arg)
        elif event == "return":
            return self._on_return(frame, arg)
        elif event == "exception":
            return self._on_exception(frame, arg)
        elif event == "c_call":
            return self._on_c_call(frame, arg)
        elif event == "c_return":
            return self._on_c_return(frame, arg)
        elif event == "c_exception":
            return self._on_c_exception(frame, arg)

        return self._trace_callback

    def _on_call(self, frame, arg: Any):
        if not self._should_sample():
            return self._trace_callback

        function_name = frame.f_code.co_name
        filename = frame.f_code.co_filename
        lineno = frame.f_lineno

        parent_frame_id = self.call_stack[-1].frame_id if self.call_stack else None
        frame_id = len(self.call_stack) + 1

        call_frame = CallFrame(
            frame_id=frame_id,
            function_name=function_name,
            filename=filename,
            lineno=lineno,
            locals=dict(frame.f_locals),
            globals=dict(frame.f_globals),
            args=[],
            parent_frame_id=parent_frame_id,
            is_generator=frame.f_code.co_flags & 0x20 != 0,
            is_async=frame.f_code.co_flags & 0x80 != 0,
        )

        if frame.f_code.co_argcount > 0:
            arg_names = frame.f_code.co_varnames[:frame.f_code.co_argcount]
            call_frame.args = [frame.f_locals.get(name) for name in arg_names]

        self.call_stack.append(call_frame)
        self.frame_counter += 1

        location = self._get_source_location(frame)

        frame_start_event = self.atp_serializer.create_frame_start_event(
            frame_id=self.frame_counter,
            location=location,
            call_depth=len(self.call_stack),
        )
        self._add_event(TraceEventType.FRAME_START, frame_start_event)

        func_call_event = self.atp_serializer.create_function_call_event(
            frame_id=self.frame_counter,
            function_name=function_name,
            call_frame_id=frame_id,
            args=call_frame.args,
            call_site=location,
        )
        self._add_event(TraceEventType.FUNCTION_CALL, func_call_event)

        self.recursion_recognizer.on_function_enter(function_name)

        for name, value in frame.f_locals.items():
            if not name.startswith("_"):
                if self._is_new_variable(name):
                    self._declare_variable(name, value)

        return self._trace_callback

    def _on_line(self, frame, arg: Any):
        if not self._should_sample():
            return self._trace_callback

        current_lineno = frame.f_lineno
        current_filename = frame.f_code.co_filename

        if current_lineno == self._last_lineno and current_filename == self._last_filename:
            return self._trace_callback

        self._last_lineno = current_lineno
        self._last_filename = current_filename

        self.step_counter += 1

        location = self._get_source_location(frame)

        if self.call_stack:
            self.call_stack[-1].lineno = current_lineno
            self.call_stack[-1].locals = dict(frame.f_locals)

        step_event = self.atp_serializer.create_step_event(
            frame_id=self.frame_counter,
            location=location,
        )
        self._add_event(TraceEventType.STEP, step_event)

        if self.config.capture_variables:
            for name, value in frame.f_locals.items():
                if not name.startswith("_"):
                    self._read_variable(name, value)

        return self._trace_callback

    def _on_return(self, frame, arg: Any):
        if not self._should_sample():
            return self._trace_callback

        if not self.call_stack:
            return self._trace_callback

        call_frame = self.call_stack.pop()
        call_frame.return_value = arg
        call_frame.locals = dict(frame.f_locals)

        self.recursion_recognizer.on_function_exit(call_frame.function_name)

        location = self._get_source_location(frame)

        func_return_event = self.atp_serializer.create_function_return_event(
            frame_id=self.frame_counter,
            call_frame_id=call_frame.frame_id,
            return_value=arg,
            location=location,
        )
        self._add_event(TraceEventType.FUNCTION_RETURN, func_return_event)

        frame_end_event = self.atp_serializer.create_frame_end_event(
            frame_id=self.frame_counter,
            duration_ns=time.perf_counter_ns() - self.last_event_time,
            completed=True,
        )
        self._add_event(TraceEventType.FRAME_END, frame_end_event)

        self.last_event_time = time.perf_counter_ns()

        if len(self.events) >= self.config.max_steps:
            self.completed = True
            return None

        return self._trace_callback

    def _on_exception(self, frame, arg: Any):
        exc_type, exc_value, exc_tb = arg
        if not self.call_stack:
            return self._trace_callback

        call_frame = self.call_stack[-1]
        location = self._get_source_location(frame)

        error_event = self.atp_serializer.create_error_event(
            frame_id=self.frame_counter,
            message=str(exc_value),
            severity="error",
            location=location,
            code=exc_type.__name__,
            stack="".join(traceback.format_exception(exc_type, exc_value, exc_tb)),
        )
        self._add_event(TraceEventType.ERROR, error_event)

        func_throw_event = self.atp_serializer.create_function_throw_event(
            frame_id=self.frame_counter,
            call_frame_id=call_frame.frame_id,
            exception=exc_value,
            location=location,
        )
        self._add_event(TraceEventType.FUNCTION_THROW, func_throw_event)

        return self._trace_callback

    def _on_c_call(self, frame, arg: Any):
        return self._trace_callback

    def _on_c_return(self, frame, arg: Any):
        return self._trace_callback

    def _on_c_exception(self, frame, arg: Any):
        return self._trace_callback

    def start(self):
        self._original_trace_function = sys.gettrace()
        sys.settrace(self._trace_callback)
        threading.settrace(self._trace_callback)

    def stop(self):
        sys.settrace(self._original_trace_function)
        threading.settrace(self._original_trace_function)
        self.completed = True

    def get_trace_document(self) -> Dict[str, Any]:
        duration_ns = time.perf_counter_ns() - self.start_time

        metadata = TraceMetadata(
            trace_id=self.trace_id,
            algorithm_name=self.algorithm_name,
            algorithm_category=self.algorithm_category,
            language="python",
            language_version=f"{sys.version_info.major}.{sys.version_info.minor}.{sys.version_info.micro}",
            source_code=self.source_code,
            input_data=self.input_data,
            config={
                "max_steps": self.config.max_steps,
                "max_time_ms": self.config.max_time_ms,
                "sampling_rate": self.config.sampling_rate,
            },
            started_at=self.start_wall_time,
            completed_at=datetime.utcnow().isoformat() + "Z",
            total_duration_ns=duration_ns,
            frame_count=self.frame_counter,
            max_call_depth=max((len(self.call_stack),) if self.call_stack else (0,)),
            peak_memory_bytes=None,
        )

        atp_events = []
        for event in self.events:
            atp_event = {
                "type": event.event_type.value,
                "frameId": event.frame_id,
                "timestamp": event.timestamp_ns,
                "wallTime": event.wall_time,
                **event.data,
            }
            atp_events.append(atp_event)

        structure_summary = self.structure_recognizer.get_summary()
        pattern_summary = self.recognize_patterns()

        return {
            "metadata": metadata.__dict__,
            "events": atp_events,
            "frames": self.frames,
            "structures": structure_summary,
            "patterns": pattern_summary,
            "statistics": {
                "total_events": len(self.events),
                "total_frames": self.frame_counter,
                "total_steps": self.step_counter,
                "duration_ns": duration_ns,
                "variables_tracked": len(self.variable_ids),
            },
        }

    def recognize_patterns(self) -> List[Dict[str, Any]]:
        patterns = self.structure_recognizer.recognize_patterns()
        return [
            {
                "type": p.pattern_type,
                "description": p.description,
                "confidence": p.confidence,
                "metadata": p.metadata,
            }
            for p in patterns
        ]


class ExecutionTracer:
    def __init__(self, config: Optional[TraceConfig] = None):
        self.config = config or TraceConfig()
        self.current_tracer: Optional[AdvancedTracer] = None

    def trace_execution(
        self,
        code: str,
        input_data: Any,
        algorithm_name: str = "unknown",
        algorithm_category: str = "other",
    ) -> Dict[str, Any]:
        trace_id = str(uuid.uuid4())

        tracer = AdvancedTracer(
            trace_id=trace_id,
            algorithm_name=algorithm_name,
            algorithm_category=algorithm_category,
            source_code=code,
            input_data=input_data,
            config=self.config,
        )
        self.current_tracer = tracer

        tracer.start()

        try:
            local_vars = {"input_data": input_data}
            exec(code, local_vars, local_vars)
            output = local_vars.get("output", local_vars.get("result", None))
        except Exception as e:
            tracer.error = str(e)
            output = None
        finally:
            tracer.stop()

        return tracer.get_trace_document()


def trace_function(tracer: AdvancedTracer, step_type: str = "function_call", description: Optional[str] = None):
    def decorator(func):
        def wrapper(*args, **kwargs):
            func_name = func.__name__
            desc = description or f"Calling {func_name}"

            tracer._add_event(
                TraceEventType.FUNCTION_CALL,
                {
                    "function": func_name,
                    "args_count": len(args),
                    "description": desc,
                }
            )

            try:
                result = func(*args, **kwargs)

                tracer._add_event(
                    TraceEventType.FUNCTION_RETURN,
                    {
                        "function": func_name,
                        "description": f"Returned from {func_name}",
                        "return_value": tracer.serializer._serialize_value(result),
                    }
                )

                return result
            except Exception as e:
                tracer._add_event(
                    TraceEventType.ERROR,
                    {
                        "message": f"Error in {func_name}: {str(e)}",
                        "severity": "error",
                    }
                )
                raise

        return wrapper
    return decorator


def trace_comparison(tracer: AdvancedTracer, left: Any, right: Any, operator: str, location: Dict[str, Any]) -> bool:
    ops = {
        "<": lambda a, b: a < b,
        "<=": lambda a, b: a <= b,
        ">": lambda a, b: a > b,
        ">=": lambda a, b: a >= b,
        "==": lambda a, b: a == b,
        "!=": lambda a, b: a != b,
        "is": lambda a, b: a is b,
        "in": lambda a, b: a in b,
    }

    if operator not in ops:
        return False

    result = ops[operator](left, right)

    event = tracer.atp_serializer.create_compare_event(
        frame_id=tracer.frame_counter,
        left=left,
        right=right,
        operator=operator,
        result=result,
        location=location,
    )
    tracer._add_event(TraceEventType.COMPARE, event)

    return result


def trace_swap(tracer: AdvancedTracer, array: List, i: int, j: int, location: Dict[str, Any]):
    array[i], array[j] = array[j], array[i]

    event = tracer.atp_serializer.create_swap_event(
        frame_id=tracer.frame_counter,
        first_var_id=f"array[{i}]",
        first_index=i,
        first_value=array[j],
        second_var_id=f"array[{j}]",
        second_index=j,
        second_value=array[i],
        location=location,
    )
    tracer._add_event(TraceEventType.SWAP, event)

    return array[i], array[j]


class TracedList(list):
    def __init__(self, *args, tracer: Optional[AdvancedTracer] = None, array_id: Optional[str] = None, name: str = "array", **kwargs):
        super().__init__(*args, **kwargs)
        self._tracer = tracer
        self._array_id = array_id or str(id(self))
        self._name = name

        if self._tracer:
            self._tracer.structure_recognizer.on_variable_assign(self._array_id, self)

    def _trace_mutation(self, operation: str, **kwargs):
        if self._tracer:
            self._tracer.structure_recognizer.on_method_call(self._array_id, operation)

            if operation in ("append", "pop", "insert", "remove", "__setitem__", "__delitem__"):
                event = self._tracer.atp_serializer.create_array_modify_event(
                    frame_id=self._tracer.frame_counter,
                    array_id=self._array_id,
                    index=kwargs.get("index", -1),
                    previous_value=kwargs.get("old_value"),
                    new_value=kwargs.get("value"),
                    operation=operation,
                )
                self._tracer._add_event(TraceEventType.ARRAY_MODIFY, event)

    def __setitem__(self, key, value):
        old_value = self[key] if 0 <= key < len(self) else None
        super().__setitem__(key, value)
        self._trace_mutation("__setitem__", index=key, old_value=old_value, value=value)

    def __delitem__(self, key):
        old_value = self[key]
        super().__delitem__(key)
        self._trace_mutation("__delitem__", index=key, old_value=old_value)

    def append(self, value):
        super().append(value)
        self._trace_mutation("append", value=value)

    def pop(self, index=-1):
        value = super().pop(index)
        self._trace_mutation("pop", index=index, old_value=value)
        return value

    def insert(self, index, value):
        super().insert(index, value)
        self._trace_mutation("insert", index=index, value=value)

    def remove(self, value):
        index = self.index(value)
        super().remove(value)
        self._trace_mutation("remove", index=index, old_value=value)

    def sort(self, *args, **kwargs):
        super().sort(*args, **kwargs)
        self._trace_mutation("sort")

    def reverse(self):
        super().reverse()
        self._trace_mutation("reverse")


class TraceContext:
    def __init__(self, tracer: AdvancedTracer, block_type: str, description: str):
        self.tracer = tracer
        self.block_type = block_type
        self.description = description

    def __enter__(self):
        self.tracer._add_event(
            TraceEventType.CUSTOM,
            {
                "eventName": f"{self.block_type}_start",
                "payload": {"description": f"Entered {self.description}"},
            }
        )
        return self

    def __exit__(self, exc_type, exc_val, exc_tb):
        self.tracer._add_event(
            TraceEventType.CUSTOM,
            {
                "eventName": f"{self.block_type}_end",
                "payload": {"description": f"Exited {self.description}"},
            }
        )
        return False


def traced_block(tracer: AdvancedTracer, block_type: str, description: str) -> TraceContext:
    return TraceContext(tracer, block_type, description)
