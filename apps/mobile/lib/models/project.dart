import 'package:freezed_annotation/freezed_annotation.dart';

part 'project.freezed.dart';
part 'project.g.dart';

@freezed
class Project with _$Project {
  const factory Project({
    required String id,
    required String name,
    required String description,
    required String language,
    required String ownerId,
    required List<String> collaborators,
    required ProjectVisibility visibility,
    required ProjectStatus status,
    required DateTime createdAt,
    required DateTime updatedAt,
    DateTime? lastOpenedAt,
    required List<ProjectFile> files,
    ProjectSettings? settings,
    ProjectMetadata? metadata,
    int? version,
    String? thumbnailUrl,
    List<String>? tags,
  }) = _Project;

  factory Project.fromJson(Map<String, dynamic> json) => _$ProjectFromJson(json);
}

@freezed
class ProjectFile with _$ProjectFile {
  const factory ProjectFile({
    required String id,
    required String projectId,
    required String name,
    required String path,
    required String content,
    required String language,
    required int size,
    required DateTime createdAt,
    required DateTime updatedAt,
    required bool isMain,
    bool isDirty,
    int? cursorPosition,
    Map<String, dynamic>? metadata,
  }) = _ProjectFile;

  factory ProjectFile.fromJson(Map<String, dynamic> json) => _$ProjectFileFromJson(json);
}

@freezed
class ProjectRevision with _$ProjectRevision {
  const factory ProjectRevision({
    required String id,
    required String projectId,
    required int version,
    required String message,
    required String authorId,
    required DateTime createdAt,
    required List<FileChange> changes,
    String? parentRevisionId,
  }) = _ProjectRevision;

  factory ProjectRevision.fromJson(Map<String, dynamic> json) => _$ProjectRevisionFromJson(json);
}

@freezed
class FileChange with _$FileChange {
  const factory FileChange({
    required String fileId,
    required String filePath,
    required ChangeType type,
    String? oldContent,
    String? newContent,
    List<DiffHunk>? hunks,
  }) = _FileChange;

  factory FileChange.fromJson(Map<String, dynamic> json) => _$FileChangeFromJson(json);
}

@freezed
class DiffHunk with _$DiffHunk {
  const factory DiffHunk({
    required int oldStart,
    required int oldLines,
    required int newStart,
    required int newLines,
    required List<DiffLine> lines,
  }) = _DiffHunk;

  factory DiffHunk.fromJson(Map<String, dynamic> json) => _$DiffHunkFromJson(json);
}

@freezed
class DiffLine with _$DiffLine {
  const factory DiffLine({
    required DiffLineType type,
    required String content,
    int? oldLineNumber,
    int? newLineNumber,
  }) = _DiffLine;

  factory DiffLine.fromJson(Map<String, dynamic> json) => _$DiffLineFromJson(json);
}

@freezed
class ProjectSettings with _$ProjectSettings {
  const factory ProjectSettings({
    required String entryPoint,
    required Map<String, String> environmentVariables,
    required List<String> dependencies,
    required Map<String, dynamic> buildConfig,
    required Map<String, dynamic> runConfig,
    required bool autoSave,
    required int autoSaveInterval,
    required String formatter,
    required String linter,
  }) = _ProjectSettings;

  factory ProjectSettings.fromJson(Map<String, dynamic> json) => _$ProjectSettingsFromJson(json);
}

@freezed
class ProjectMetadata with _$ProjectMetadata {
  const factory ProjectMetadata({
    required int totalLines,
    required int totalFiles,
    required Map<String, int> languageBreakdown,
    required int totalExecutions,
    required int successfulExecutions,
    required Duration averageExecutionTime,
    DateTime? lastExecutionAt,
    ExecutionResult? lastExecutionResult,
  }) = _ProjectMetadata;

  factory ProjectMetadata.fromJson(Map<String, dynamic> json) => _$ProjectMetadataFromJson(json);
}

enum ProjectVisibility {
  @JsonValue('private')
  private,
  @JsonValue('public')
  public,
  @JsonValue('unlisted')
  unlisted,
}

enum ProjectStatus {
  @JsonValue('active')
  active,
  @JsonValue('archived')
  archived,
  @JsonValue('draft')
  draft,
  @JsonValue('deleted')
  deleted,
}

enum ChangeType {
  @JsonValue('added')
  added,
  @JsonValue('modified')
  modified,
  @JsonValue('deleted')
  deleted,
  @JsonValue('renamed')
  renamed,
}

enum DiffLineType {
  @JsonValue('context')
  context,
  @JsonValue('added')
  added,
  @JsonValue('removed')
  removed,
}

@freezed
class ExecutionResult with _$ExecutionResult {
  const factory ExecutionResult({
    required bool success,
    required String output,
    String? error,
    required int exitCode,
    required Duration executionTime,
    required int memoryUsed,
    Map<String, dynamic>? metrics,
  }) = _ExecutionResult;

  factory ExecutionResult.fromJson(Map<String, dynamic> json) => _$ExecutionResultFromJson(json);
}

@freezed
class CreateProjectRequest with _$CreateProjectRequest {
  const factory CreateProjectRequest({
    required String name,
    required String description,
    required String language,
    ProjectVisibility visibility,
    ProjectSettings? settings,
    List<String>? tags,
  }) = _CreateProjectRequest;

  factory CreateProjectRequest.fromJson(Map<String, dynamic> json) => _$CreateProjectRequestFromJson(json);
}

@freezed
class UpdateProjectRequest with _$UpdateProjectRequest {
  const factory UpdateProjectRequest({
    String? name,
    String? description,
    ProjectVisibility? visibility,
    ProjectSettings? settings,
    List<String>? tags,
    List<String>? collaborators,
  }) = _UpdateProjectRequest;

  factory UpdateProjectRequest.fromJson(Map<String, dynamic> json) => _$UpdateProjectRequestFromJson(json);
}

