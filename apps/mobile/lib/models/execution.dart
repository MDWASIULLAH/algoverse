import 'package:freezed_annotation/freezed_annotation.dart';

part 'execution.freezed.dart';
part 'execution.g.dart';

@freezed
class ExecutionRun with _$ExecutionRun {
  const factory ExecutionRun({
    required String id,
    required String projectId,
    required String fileId,
    required String userId,
    required ExecutionStatus status,
    required String language,
    required String code,
    String? input,
    ExecutionResult? result,
    Trace? trace,
    required DateTime startedAt,
    DateTime? completedAt,
    Duration? executionTime,
    Map<String, dynamic>? metadata,
    List<DiagnosticMessage>? diagnostics,
  }) = _ExecutionRun;

  factory ExecutionRun.fromJson(Map<String, dynamic> json) => _$ExecutionRunFromJson(json);
}

@freezed
class ExecutionResult with _$ExecutionResult {
  const factory ExecutionResult({
    required bool success,
    required String stdout,
    String? stderr,
    required int exitCode,
    required Duration executionTime,
    required int memoryUsed,
    Map<String, dynamic>? metrics,
  }) = _ExecutionResult;

  factory ExecutionResult.fromJson(Map<String, dynamic> json) => _$ExecutionResultFromJson(json);
}

@freezed
class Trace with _$Trace {
  const factory Trace({
    required String id,
    required String executionId,
    required String projectId,
    required String fileId,
    required String language,
    required TraceMetadata metadata,
    required List<TraceEvent> events,
    required List<TraceFrame> frames,
    required DateTime createdAt,
    int? totalSteps,
    Duration? totalDuration,
  }) = _Trace;

  factory Trace.fromJson(Map<String, dynamic> json) => _$TraceFromJson(json);
}

@freezed
class TraceMetadata with _$TraceMetadata {
  const factory TraceMetadata({
    required String version,
    required String language,
    required String runtime,
    required Map<String, dynamic> config,
    required int totalEvents,
    required int totalFrames,
    required Duration recordingDuration,
    Map<String, dynamic>? custom,
  }) = _TraceMetadata;

  factory TraceMetadata.fromJson(Map<String, dynamic> json) => _$TraceMetadataFromJson(json);
}

@freezed
class TraceEvent with _$TraceEvent {
  const factory TraceEvent({
    required int step,
    required TraceEventType type,
    required DateTime timestamp,
    required Map<String, dynamic> data,
    String? functionName,
    int? lineNumber,
    String? filePath,
    int? threadId,
    Map<String, dynamic>? metadata,
  }) = _TraceEvent;

  factory TraceEvent.fromJson(Map<String, dynamic> json) => _$TraceEventFromJson(json);
}

@freezed
class TraceFrame with _$TraceFrame {
  const factory TraceFrame({
    required int step,
    required Map<String, dynamic> state,
    required List<String> callStack,
    required Map<String, dynamic> variables,
    required Map<String, dynamic> scopeVariables,
    int? lineNumber,
    String? functionName,
    String? filePath,
    Map<String, dynamic>? metadata,
  }) = _TraceFrame;

  factory TraceFrame.fromJson(Map<String, dynamic> json) => _$TraceFrameFromJson(json);
}

enum ExecutionStatus {
  @JsonValue('pending')
  pending,
  @JsonValue('queued')
  queued,
  @JsonValue('running')
  running,
  @JsonValue('completed')
  completed,
  @JsonValue('failed')
  failed,
  @JsonValue('cancelled')
  cancelled,
  @JsonValue('timeout')
  timeout,
}

enum TraceEventType {
  @JsonValue('function_enter')
  functionEnter,
  @JsonValue('function_exit')
  functionExit,
  @JsonValue('line')
  line,
  @JsonValue('variable_change')
  variableChange,
  @JsonValue('variable_declare')
  variableDeclare,
  @JsonValue('variable_assign')
  variableAssign,
  @JsonValue('loop_enter')
  loopEnter,
  @JsonValue('loop_exit')
  loopExit,
  @JsonValue('condition')
  condition,
  @JsonValue('return')
  return_,
  @JsonValue('throw')
  throw_,
  @JsonValue('catch')
  catch_,
  @JsonValue('memory_alloc')
  memoryAlloc,
  @JsonValue('memory_free')
  memoryFree,
  @JsonValue('custom')
  custom,
}

@freezed
class ExecutionRequest with _$ExecutionRequest {
  const factory ExecutionRequest({
    required String projectId,
    required String fileId,
    required String code,
    required String language,
    String? input,
    ExecutionOptions? options,
  }) = _ExecutionRequest;

  factory ExecutionRequest.fromJson(Map<String, dynamic> json) => _$ExecutionRequestFromJson(json);
}

@freezed
class ExecutionOptions with _$ExecutionOptions {
  const factory ExecutionOptions({
    required int timeout,
    required int memoryLimit,
    required bool traceEnabled,
    required bool debugMode,
    Map<String, String>? environmentVariables,
    List<String>? args,
  }) = _ExecutionOptions;

  factory ExecutionOptions.fromJson(Map<String, dynamic> json) => _$ExecutionOptionsFromJson(json);
}

@freezed
class TraceQuery with _$TraceQuery {
  const factory TraceQuery({
    String? traceId,
    String? executionId,
    int? fromStep,
    int? toStep,
    List<TraceEventType>? eventTypes,
    String? functionName,
    int? lineNumber,
    int limit,
    int offset,
  }) = _TraceQuery;

  factory TraceQuery.fromJson(Map<String, dynamic> json) => _$TraceQueryFromJson(json);
}

