import 'package:freezed_annotation/freezed_annotation.dart';

part 'language.freezed.dart';
part 'language.g.dart';

@freezed
class ProgrammingLanguage with _$ProgrammingLanguage {
  const factory ProgrammingLanguage({
    required String id,
    required String name,
    required String displayName,
    required String version,
    required String extension,
    required String mimeType,
    required LanguageCapabilities capabilities,
    required LanguageConfig config,
    required bool isActive,
    required int popularity,
    String? description,
    String? documentationUrl,
    String? playgroundUrl,
    Map<String, String>? aliases,
  }) = _ProgrammingLanguage;

  factory ProgrammingLanguage.fromJson(Map<String, dynamic> json) => _$ProgrammingLanguageFromJson(json);
}

@freezed
class LanguageCapabilities with _$LanguageCapabilities {
  const factory LanguageCapabilities({
    required bool compilation,
    required bool execution,
    required bool debugging,
    required bool tracing,
    required bool visualization,
    required bool staticAnalysis,
    required bool formatting,
    required bool linting,
    required bool typeChecking,
    required bool codeCompletion,
    required bool refactoring,
    required int maxExecutionTime,
    required int maxMemory,
    required int maxOutputSize,
  }) = _LanguageCapabilities;

  factory LanguageCapabilities.fromJson(Map<String, dynamic> json) => _$LanguageCapabilitiesFromJson(json);
}

@freezed
class LanguageConfig with _$LanguageConfig {
  const factory LanguageConfig({
    required String compilerCommand,
    required String runnerCommand,
    required String debuggerCommand,
    required List<String> defaultFlags,
    required Map<String, String> environmentVariables,
    required String workingDirectory,
    required Map<String, String> filePatterns,
    Map<String, dynamic>? customConfig,
  }) = _LanguageConfig;

  factory LanguageConfig.fromJson(Map<String, dynamic> json) => _$LanguageConfigFromJson(json);
}

@freezed
class LanguageVersion with _$LanguageVersion {
  const factory LanguageVersion({
    required String version,
    required String displayName,
    required bool isDefault,
    required bool isDeprecated,
    DateTime? releaseDate,
    String? changelogUrl,
  }) = _LanguageVersion;

  factory LanguageVersion.fromJson(Map<String, dynamic> json) => _$LanguageVersionFromJson(json);
}

@freezed
class CodeSnippet with _$CodeSnippet {
  const factory CodeSnippet({
    required String id,
    required String title,
    required String description,
    required String language,
    required String code,
    List<String>? tags,
    String? authorId,
    DateTime? createdAt,
    int? likes,
    bool? isPublic,
  }) = _CodeSnippet;

  factory CodeSnippet.fromJson(Map<String, dynamic> json) => _$CodeSnippetFromJson(json);
}

