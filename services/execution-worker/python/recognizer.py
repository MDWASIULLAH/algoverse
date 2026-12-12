"""
AlgoVerse Python Execution Adapter - Structure Recognizer
Detects common data structures and patterns in Python code execution
"""
import sys
import ast
import inspect
from typing import Any, Dict, List, Optional, Set, Tuple, Type
from dataclasses import dataclass, field
from enum import Enum
from collections import defaultdict
import networkx as nx


class StructureType(str, Enum):
    STACK = "stack"
    QUEUE = "queue"
    DEQUE = "deque"
    LINKED_LIST = "linked_list"
    DOUBLY_LINKED_LIST = "doubly_linked_list"
    BINARY_TREE = "binary_tree"
    BST = "bst"
    HEAP = "heap"
    GRAPH_ADJACENCY_LIST = "graph_adjacency_list"
    GRAPH_ADJACENCY_MATRIX = "graph_adjacency_matrix"
    GRAPH_NETWORKX = "graph_networkx"
    TRIE = "trie"
    UNION_FIND = "union_find"
    SEGMENT_TREE = "segment_tree"
    FENWICK_TREE = "fenwick_tree"
    RECURSION = "recursion"
    DYNAMIC_PROGRAMMING = "dynamic_programming"
    MEMOIZATION = "memoization"
    UNKNOWN = "unknown"


class OperationType(str, Enum):
    PUSH = "push"
    POP = "pop"
    PEEK = "peek"
    ENQUEUE = "enqueue"
    DEQUEUE = "dequeue"
    APPEND = "append"
    APPENDLEFT = "appendleft"
    POPLEFT = "popleft"
    INSERT = "insert"
    DELETE = "delete"
    GET = "get"
    SET = "set"
    TRAVERSE = "traverse"
    RECURSIVE_CALL = "recursive_call"
    MEMOIZE = "memoize"
    RELAX = "relax"
    UNION = "union"
    FIND = "find"


@dataclass
class StructureSignature:
    structure_type: StructureType
    confidence: float
    evidence: List[str]
    variable_names: List[str]
    key_methods: List[str]
    key_attributes: List[str]


@dataclass
class PatternMatch:
    pattern_type: str
    description: str
    confidence: float
    locations: List[Dict[str, Any]]
    metadata: Dict[str, Any] = field(default_factory=dict)


class StackRecognizer:
    STACK_METHODS = {"push", "pop", "peek", "top", "append", "pop"}
    STACK_PATTERNS = [
        ({"append", "pop"}, 0.9),
        ({"push", "pop"}, 0.95),
        ({"append", "pop", "peek"}, 0.95),
    ]

    @classmethod
    def recognize(cls, obj: Any, variable_name: str, method_calls: Set[str]) -> Optional[StructureSignature]:
        if not hasattr(obj, "__len__") or not hasattr(obj, "__getitem__"):
            return None

        matched_methods = method_calls & cls.STACK_METHODS
        if not matched_methods:
            return None

        best_confidence = 0.0
        for pattern_methods, confidence in cls.STACK_PATTERNS:
            if pattern_methods.issubset(matched_methods):
                best_confidence = max(best_confidence, confidence)

        if best_confidence > 0:
            return StructureSignature(
                structure_type=StructureType.STACK,
                confidence=best_confidence,
                evidence=[f"Methods: {', '.join(matched_methods)}"],
                variable_names=[variable_name],
                key_methods=list(matched_methods),
                key_attributes=["__len__", "__getitem__"],
            )
        return None


class QueueRecognizer:
    QUEUE_METHODS = {"enqueue", "dequeue", "put", "get", "append", "popleft", "pop"}
    QUEUE_PATTERNS = [
        ({"append", "popleft"}, 0.95),
        ({"put", "get"}, 0.9),
        ({"enqueue", "dequeue"}, 0.95),
        ({"append", "pop"}, 0.7),  # Could be stack or queue
    ]

    @classmethod
    def recognize(cls, obj: Any, variable_name: str, method_calls: Set[str]) -> Optional[StructureSignature]:
        if not hasattr(obj, "__len__") or not hasattr(obj, "__getitem__"):
            return None

        matched_methods = method_calls & cls.QUEUE_METHODS
        if not matched_methods:
            return None

        best_confidence = 0.0
        for pattern_methods, confidence in cls.QUEUE_PATTERNS:
            if pattern_methods.issubset(matched_methods):
                best_confidence = max(best_confidence, confidence)

        if best_confidence > 0:
            structure_type = StructureType.QUEUE
            if "popleft" in matched_methods or "deque" in str(type(obj)).lower():
                structure_type = StructureType.DEQUE

            return StructureSignature(
                structure_type=structure_type,
                confidence=best_confidence,
                evidence=[f"Methods: {', '.join(matched_methods)}"],
                variable_names=[variable_name],
                key_methods=list(matched_methods),
                key_attributes=["__len__", "__getitem__"],
            )
        return None


class LinkedListRecognizer:
    NODE_ATTRIBUTES = {"next", "prev", "data", "value", "val", "key"}
    NODE_PATTERNS = [
        ({"next"}, StructureType.LINKED_LIST, 0.8),
        ({"next", "prev"}, StructureType.DOUBLY_LINKED_LIST, 0.9),
    ]

    @classmethod
    def recognize(cls, obj: Any, variable_name: str, method_calls: Set[str]) -> Optional[StructureSignature]:
        if not hasattr(obj, "__dict__"):
            return None

        attrs = set(obj.__dict__.keys())
        matched_attrs = attrs & cls.NODE_ATTRIBUTES

        for pattern_attrs, struct_type, confidence in cls.NODE_PATTERNS:
            if pattern_attrs.issubset(matched_attrs):
                return StructureSignature(
                    structure_type=struct_type,
                    confidence=confidence,
                    evidence=[f"Node attributes: {', '.join(matched_attrs)}"],
                    variable_names=[variable_name],
                    key_methods=[],
                    key_attributes=list(matched_attrs),
                )
        return None


class TreeRecognizer:
    TREE_NODE_ATTRS = {"left", "right", "children", "child", "parent", "value", "val", "data", "key"}
    TREE_PATTERNS = [
        ({"left", "right"}, StructureType.BINARY_TREE, 0.9),
        ({"children"}, StructureType.BINARY_TREE, 0.7),
        ({"left", "right", "parent"}, StructureType.BINARY_TREE, 0.95),
    ]

    @classmethod
    def recognize(cls, obj: Any, variable_name: str, method_calls: Set[str]) -> Optional[StructureSignature]:
        if not hasattr(obj, "__dict__"):
            return None

        attrs = set(obj.__dict__.keys())
        matched_attrs = attrs & cls.TREE_NODE_ATTRS

        for pattern_attrs, struct_type, confidence in cls.TREE_PATTERNS:
            if pattern_attrs.issubset(matched_attrs):
                return StructureSignature(
                    structure_type=struct_type,
                    confidence=confidence,
                    evidence=[f"Tree node attributes: {', '.join(matched_attrs)}"],
                    variable_names=[variable_name],
                    key_methods=[],
                    key_attributes=list(matched_attrs),
                )
        return None


class GraphRecognizer:
    GRAPH_ATTRS = {"adj", "adjacency", "edges", "neighbors", "graph", "nodes", "vertices"}
    NETWORKX_TYPES = {"Graph", "DiGraph", "MultiGraph", "MultiDiGraph"}

    @classmethod
    def recognize(cls, obj: Any, variable_name: str, method_calls: Set[str]) -> Optional[StructureSignature]:
        type_name = type(obj).__name__
        module_name = type(obj).__module__

        if "networkx" in module_name:
            if type_name in cls.NETWORKX_TYPES:
                return StructureSignature(
                    structure_type=StructureType.GRAPH_NETWORKX,
                    confidence=0.99,
                    evidence=[f"NetworkX {type_name}"],
                    variable_names=[variable_name],
                    key_methods=list(method_calls),
                    key_attributes=["nodes", "edges"],
                )

        if hasattr(obj, "__dict__"):
            attrs = set(obj.__dict__.keys())
            matched = attrs & cls.GRAPH_ATTRS
            if matched:
                struct_type = StructureType.GRAPH_ADJACENCY_LIST
                if "matrix" in str(attrs).lower() or "adjacency_matrix" in attrs:
                    struct_type = StructureType.GRAPH_ADJACENCY_MATRIX

                return StructureSignature(
                    structure_type=struct_type,
                    confidence=0.8,
                    evidence=[f"Graph attributes: {', '.join(matched)}"],
                    variable_names=[variable_name],
                    key_methods=list(method_calls),
                    key_attributes=list(matched),
                )
        return None


class HeapRecognizer:
    HEAP_METHODS = {"heappush", "heappop", "heapify", "heapreplace", "heappushpop", "nlargest", "nsmallest"}

    @classmethod
    def recognize(cls, obj: Any, variable_name: str, method_calls: Set[str]) -> Optional[StructureSignature]:
        if not isinstance(obj, list):
            return None

        matched = method_calls & cls.HEAP_METHODS
        if matched:
            return StructureSignature(
                structure_type=StructureType.HEAP,
                confidence=0.9,
                evidence=[f"heapq methods: {', '.join(matched)}"],
                variable_names=[variable_name],
                key_methods=list(matched),
                key_attributes=["__len__", "__getitem__"],
            )
        return None


class RecursionRecognizer:
    def __init__(self):
        self.call_stack: List[str] = []
        self.recursive_functions: Dict[str, int] = defaultdict(int)
        self.max_depth: Dict[str, int] = defaultdict(int)

    def on_function_enter(self, function_name: str):
        self.call_stack.append(function_name)
        count = self.call_stack.count(function_name)
        self.recursive_functions[function_name] = max(self.recursive_functions[function_name], count)
        self.max_depth[function_name] = max(self.max_depth[function_name], len(self.call_stack))

    def on_function_exit(self, function_name: str):
        if self.call_stack and self.call_stack[-1] == function_name:
            self.call_stack.pop()

    def get_recursive_functions(self) -> Dict[str, Dict[str, Any]]:
        result = {}
        for func, count in self.recursive_functions.items():
            if count > 1:
                result[func] = {
                    "max_recursion_depth": count,
                    "max_call_stack_depth": self.max_depth[func],
                    "is_recursive": True,
                }
        return result

    def recognize_pattern(self) -> Optional[PatternMatch]:
        recursive = self.get_recursive_functions()
        if not recursive:
            return None

        patterns = []
        for func, info in recursive.items():
            if info["max_recursion_depth"] > 10:
                patterns.append("deep_recursion")
            if info["max_recursion_depth"] == 2:
                patterns.append("divide_and_conquer")
            if "fib" in func.lower() or "factorial" in func.lower():
                patterns.append("mathematical_recursion")
            if "dfs" in func.lower() or "traverse" in func.lower():
                patterns.append("tree_graph_traversal")
            if "backtrack" in func.lower() or "solve" in func.lower():
                patterns.append("backtracking")

        return PatternMatch(
            pattern_type="recursion",
            description=f"Recursive functions detected: {', '.join(recursive.keys())}",
            confidence=0.9,
            locations=[{"function": f, **info} for f, info in recursive.items()],
            metadata={"patterns": patterns, "functions": recursive},
        )


class DynamicProgrammingRecognizer:
    def __init__(self):
        self.memo_tables: Dict[str, Any] = {}
        self.dp_patterns: List[str] = []

    def on_variable_assign(self, name: str, value: Any):
        if isinstance(value, (dict, list)):
            if "memo" in name.lower() or "dp" in name.lower() or "cache" in name.lower():
                self.memo_tables[name] = value
            elif isinstance(value, dict) and len(value) > 5:
                keys = list(value.keys())[:10]
                if all(isinstance(k, (int, tuple)) for k in keys):
                    self.memo_tables[name] = value

    def on_function_call(self, func_name: str, args: Tuple, kwargs: Dict, result: Any):
        if "fib" in func_name.lower() or "lcs" in func_name.lower() or "knapsack" in func_name.lower():
            self.dp_patterns.append(func_name)

    def recognize_pattern(self) -> Optional[PatternMatch]:
        if not self.memo_tables and not self.dp_patterns:
            return None

        patterns = []
        if self.memo_tables:
            patterns.append("memoization")
        if any("bottom_up" in p or "tabulation" in p for p in self.dp_patterns):
            patterns.append("tabulation")

        return PatternMatch(
            pattern_type="dynamic_programming",
            description=f"DP patterns: {', '.join(self.dp_patterns)}; Memo tables: {', '.join(self.memo_tables.keys())}",
            confidence=0.85 if self.memo_tables else 0.7,
            locations=[{"name": k, "type": type(v).__name__, "size": len(v) if hasattr(v, "__len__") else 0} for k, v in self.memo_tables.items()],
            metadata={"memo_tables": list(self.memo_tables.keys()), "dp_functions": self.dp_patterns, "patterns": patterns},
        )


class StructureRecognizer:
    def __init__(self):
        self.recognizers = [
            StackRecognizer(),
            QueueRecognizer(),
            LinkedListRecognizer(),
            TreeRecognizer(),
            GraphRecognizer(),
            HeapRecognizer(),
        ]
        self.recursion_recognizer = RecursionRecognizer()
        self.dp_recognizer = DynamicProgrammingRecognizer()
        self.method_calls: Dict[str, Set[str]] = defaultdict(set)
        self.variable_objects: Dict[str, Any] = {}

    def on_method_call(self, variable_name: str, method_name: str):
        self.method_calls[variable_name].add(method_name)

    def on_variable_assign(self, variable_name: str, value: Any):
        self.variable_objects[variable_name] = value

    def on_function_enter(self, function_name: str):
        self.recursion_recognizer.on_function_enter(function_name)

    def on_function_exit(self, function_name: str):
        self.recursion_recognizer.on_function_exit(function_name)

    def on_dp_assignment(self, name: str, value: Any):
        self.dp_recognizer.on_variable_assign(name, value)

    def on_dp_function_call(self, func_name: str, args: Tuple, kwargs: Dict, result: Any):
        self.dp_recognizer.on_function_call(func_name, args, kwargs, result)

    def recognize_all(self) -> List[StructureSignature]:
        signatures = []
        for var_name, obj in self.variable_objects.items():
            method_calls = self.method_calls.get(var_name, set())
            for recognizer in self.recognizers:
                sig = recognizer.recognize(obj, var_name, method_calls)
                if sig:
                    signatures.append(sig)
        return signatures

    def recognize_patterns(self) -> List[PatternMatch]:
        patterns = []
        recursion_pattern = self.recursion_recognizer.recognize_pattern()
        if recursion_pattern:
            patterns.append(recursion_pattern)

        dp_pattern = self.dp_recognizer.recognize_pattern()
        if dp_pattern:
            patterns.append(dp_pattern)

        return patterns

    def get_summary(self) -> Dict[str, Any]:
        signatures = self.recognize_all()
        patterns = self.recognize_patterns()

        return {
            "structures": [
                {
                    "type": sig.structure_type.value,
                    "confidence": sig.confidence,
                    "variables": sig.variable_names,
                    "methods": sig.key_methods,
                    "attributes": sig.key_attributes,
                    "evidence": sig.evidence,
                }
                for sig in signatures
            ],
            "patterns": [
                {
                    "type": p.pattern_type,
                    "description": p.description,
                    "confidence": p.confidence,
                    "metadata": p.metadata,
                }
                for p in patterns
            ],
        }


def recognize_from_ast(source_code: str) -> Dict[str, Any]:
    tree = ast.parse(source_code)
    recognizer = StructureRecognizer()

    class Visitor(ast.NodeVisitor):
        def visit_Call(self, node: ast.Call):
            if isinstance(node.func, ast.Attribute):
                method_name = node.func.attr
                if isinstance(node.func.value, ast.Name):
                    var_name = node.func.value.id
                    recognizer.on_method_call(var_name, method_name)
            elif isinstance(node.func, ast.Name):
                func_name = node.func.id
                if func_name in {"heappush", "heappop", "heapify", "append", "pop", "popleft", "push", "pop"}:
                    pass
            self.generic_visit(node)

        def visit_Assign(self, node: ast.Assign):
            for target in node.targets:
                if isinstance(target, ast.Name):
                    recognizer.on_variable_assign(target.id, None)
            self.generic_visit(node)

        def visit_FunctionDef(self, node: ast.FunctionDef):
            recognizer.on_function_enter(node.name)
            self.generic_visit(node)
            recognizer.on_function_exit(node.name)

    Visitor().visit(tree)
    return recognizer.get_summary()
