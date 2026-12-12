import 'package:freezed_annotation/freezed_annotation.dart';

part 'trace_schema.freezed.dart';
part 'trace_schema.g.dart';

@freezed
class ATPTrace with _$ATPTrace {
  const factory ATPTrace({
    required String version,
    required ATPMetadata metadata,
    required ATPProgram program,
    required List<ATPEvent> events,
    List<ATPFrame>? frames,
    Map<String, dynamic>? extensions,
  }) = _ATPTrace;

  factory ATPTrace.fromJson(Map<String, dynamic> json) => _$ATPTraceFromJson(json);
}

@freezed
class ATPMetadata with _$ATPMetadata {
  const factory ATPMetadata({
    required String traceId,
    required String executionId,
    required String language,
    required String languageVersion,
    required String runtime,
    required String runtimeVersion,
    required ATPTimestamp startTime,
    required ATPTimestamp endTime,
    required int totalEvents,
    required int totalFrames,
    required Map<String, dynamic> configuration,
    Map<String, dynamic>? custom,
  }) = _ATPMetadata;

  factory ATPMetadata.fromJson(Map<String, dynamic> json) => _$ATPMetadataFromJson(json);
}

@freezed
class ATPTimestamp with _$ATPTimestamp {
  const factory ATPTimestamp({
    required int seconds,
    required int nanos,
  }) = _ATPTimestamp;

  factory ATPTimestamp.fromJson(Map<String, dynamic> json) => _$ATPTimestampFromJson(json);
  
  DateTime toDateTime() {
    return DateTime.fromMillisecondsSinceEpoch(seconds * 1000 + (nanos / 1000000).round());
  }
}

@freezed
class ATPProgram with _$ATPProgram {
  const factory ATPProgram({
    required String sourceCode,
    required String entryPoint,
    required List<String> args,
    required Map<String, String> environment,
    required String workingDirectory,
    Map<String, dynamic>? metadata,
  }) = _ATPProgram;

  factory ATPProgram.fromJson(Map<String, dynamic> json) => _$ATPProgramFromJson(json);
}

@freezed
class ATPEvent with _$ATPEvent {
  const factory ATPEvent({
    required int step,
    required ATPEventType type,
    required ATPTimestamp timestamp,
    required Map<String, dynamic> data,
    ATPLocation? location,
    int? threadId,
    Map<String, dynamic>? metadata,
  }) = _ATPEvent;

  factory ATPEvent.fromJson(Map<String, dynamic> json) => _$ATPEventFromJson(json);
}

@freezed
class ATPLocation with _$ATPLocation {
  const factory ATPLocation({
    required String filePath,
    required int line,
    required int column,
    String? functionName,
    String? moduleName,
  }) = _ATPLocation;

  factory ATPLocation.fromJson(Map<String, dynamic> json) => _$ATPLocationFromJson(json);
}

@freezed
class ATPFrame with _$ATPFrame {
  const factory ATPFrame({
    required int step,
    required ATPState state,
    required List<ATPCallFrame> callStack,
    required Map<String, ATPVariable> variables,
    Map<String, dynamic>? metadata,
  }) = _ATPFrame;

  factory ATPFrame.fromJson(Map<String, dynamic> json) => _$ATPFrameFromJson(json);
}

@freezed
class ATPState with _$ATPState {
  const factory ATPState({
    required ATPExecutionStatus status,
    String? currentFunction,
    int? currentLine,
    Map<String, dynamic>? custom,
  }) = _ATPState;

  factory ATPState.fromJson(Map<String, dynamic> json) => _$ATPStateFromJson(json);
}

@freezed
class ATPCallFrame with _$ATPCallFrame {
  const factory ATPCallFrame({
    required String functionName,
    required String filePath,
    required int line,
    required int column,
    required Map<String, ATPVariable> locals,
    Map<String, dynamic>? metadata,
  }) = _ATPCallFrame;

  factory ATPCallFrame.fromJson(Map<String, dynamic> json) => _$ATPCallFrameFromJson(json);
}

@freezed
class ATPVariable with _$ATPVariable {
  const factory ATPVariable({
    required String name,
    required ATPValue value,
    required String type,
    ATPVariableAttributes? attributes,
    Map<String, dynamic>? metadata,
  }) = _ATPVariable;

  factory ATPVariable.fromJson(Map<String, dynamic> json) => _$ATPVariableFromJson(json);
}

@freezed
class ATPValue with _$ATPValue {
  const factory ATPValue({
    required ATPValueType type,
    dynamic value,
    String? representation,
    List<ATPValue>? elements,
    Map<String, ATPValue>? fields,
    int? referenceId,
  }) = _ATPValue;

  factory ATPValue.fromJson(Map<String, dynamic> json) => _$ATPValueFromJson(json);
}

@freezed
class ATPVariableAttributes with _$ATPVariableAttributes {
  const factory ATPVariableAttributes({
    required bool isConstant,
    required bool isMutable,
    required bool isReference,
    required bool isGlobal,
    required bool isParameter,
    required ATPVariableScope scope,
    Map<String, dynamic>? custom,
  }) = _ATPVariableAttributes;

  factory ATPVariableAttributes.fromJson(Map<String, dynamic> json) => _$ATPVariableAttributesFromJson(json);
}

enum ATPEventType {
  @JsonValue('function.enter')
  functionEnter,
  @JsonValue('function.exit')
  functionExit,
  @JsonValue('line')
  line,
  @JsonValue('variable.declare')
  variableDeclare,
  @JsonValue('variable.assign')
  variableAssign,
  @JsonValue('variable.change')
  variableChange,
  @JsonValue('loop.enter')
  loopEnter,
  @JsonValue('loop.exit')
  loopExit,
  @JsonValue('loop.iteration')
  loopIteration,
  @JsonValue('condition.eval')
  conditionEval,
  @JsonValue('condition.branch')
  conditionBranch,
  @JsonValue('return')
  return_,
  @JsonValue('throw')
  throw_,
  @JsonValue('catch')
  catch_,
  @JsonValue('memory.alloc')
  memoryAlloc,
  @JsonValue('memory.free')
  memoryFree,
  @JsonValue('memory.access')
  memoryAccess,
  @JsonValue('io.read')
  ioRead,
  @JsonValue('io.write')
  ioWrite,
  @JsonValue('custom')
  custom,
}

enum ATPExecutionStatus {
  @JsonValue('running')
  running,
  @JsonValue('paused')
  paused,
  @JsonValue('completed')
  completed,
  @JsonValue('failed')
  failed,
  @JsonValue('terminated')
  terminated,
}

enum ATPValueType {
  @JsonValue('null')
  null_,
  @JsonValue('boolean')
  boolean,
  @JsonValue('integer')
  integer,
  @JsonValue('float')
  float,
  @JsonValue('string')
  string,
  @JsonValue('array')
  array,
  @JsonValue('object')
  object,
  @JsonValue('function')
  function,
  @JsonValue('reference')
  reference,
  @JsonValue('undefined')
  undefined,
}

enum ATPVariableScope {
  @JsonValue('global')
  global,
  @JsonValue('local')
  local,
  @JsonValue('closure')
  closure,
  @JsonValue('module')
  module,
  @JsonValue('class')
  class_,
  @JsonValue('block')
  block,
}

