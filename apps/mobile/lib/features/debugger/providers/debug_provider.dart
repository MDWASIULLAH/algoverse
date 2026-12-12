import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../models/execution.dart';

final debugProvider = StateNotifierProvider<DebugNotifier, DebugState>((ref) {
  return DebugNotifier();
});

class DebugState {
  final ExecutionRun? currentSession;
  final Map<String, bool> breakpoints;
  final List<String> watchExpressions;
  final List<String> callStack;
  final Map<String, dynamic> variables;
  final bool isPaused;
  final int currentLine;

  const DebugState({
    this.currentSession,
    this.breakpoints = const {},
    this.watchExpressions = const [],
    this.callStack = const [],
    this.variables = const {},
    this.isPaused = false,
    this.currentLine = 0,
  });

  DebugState copyWith({
    ExecutionRun? currentSession,
    Map<String, bool>? breakpoints,
    List<String>? watchExpressions,
    List<String>? callStack,
    Map<String, dynamic>? variables,
    bool? isPaused,
    int? currentLine,
  }) {
    return DebugState(
      currentSession: currentSession ?? this.currentSession,
      breakpoints: breakpoints ?? this.breakpoints,
      watchExpressions: watchExpressions ?? this.watchExpressions,
      callStack: callStack ?? this.callStack,
      variables: variables ?? this.variables,
      isPaused: isPaused ?? this.isPaused,
      currentLine: currentLine ?? this.currentLine,
    );
  }
}

class DebugNotifier extends StateNotifier<DebugState> {
  DebugNotifier() : super(const DebugState());

  void setSession(ExecutionRun session) {
    state = state.copyWith(currentSession: session);
  }

  void toggleBreakpoint(String filePath, int line) {
    final key = '$filePath:$line';
    final newBreakpoints = Map<String, bool>.from(state.breakpoints);
    newBreakpoints[key] = !newBreakpoints[key];
    state = state.copyWith(breakpoints: newBreakpoints);
  }

  void addWatchExpression(String expression) {
    if (!state.watchExpressions.contains(expression)) {
      state = state.copyWith(watchExpressions: [...state.watchExpressions, expression]);
    }
  }

  void removeWatchExpression(String expression) {
    state = state.copyWith(
      watchExpressions: state.watchExpressions.where((e) => e != expression).toList(),
    );
  }

  void updateVariables(Map<String, dynamic> variables) {
    state = state.copyWith(variables: variables);
  }

  void updateCallStack(List<String> callStack) {
    state = state.copyWith(callStack: callStack);
  }

  void pause() {
    state = state.copyWith(isPaused: true);
  }

  void resume() {
    state = state.copyWith(isPaused: false);
  }

  void stepOver() {
    // TODO: Implement step over
  }

  void stepInto() {
    // TODO: Implement step into
  }

  void stepOut() {
    // TODO: Implement step out
  }

  void setCurrentLine(int line) {
    state = state.copyWith(currentLine: line);
  }

  void clear() {
    state = const DebugState();
  }
}

