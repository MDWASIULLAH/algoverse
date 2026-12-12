import 'package:freezed_annotation/freezed_annotation.dart';

part 'problem.freezed.dart';
part 'problem.g.dart';

@freezed
class Problem with _$Problem {
  const factory Problem({
    required String id,
    required String title,
    required String description,
    required ProblemDifficulty difficulty,
    required List<String> topics,
    required List<String> tags,
    required List<TestCase> testCases,
    required List<TestCase> hiddenTestCases,
    required ProblemConstraints constraints,
    required ProblemMetadata metadata,
    required List<String> supportedLanguages,
    String? starterCode,
    String? solutionCode,
    String? editorial,
    List<String>? hints,
    List<ProblemExample>? examples,
    DateTime? createdAt,
    DateTime? updatedAt,
    int? totalSubmissions,
    int? acceptedSubmissions,
    double? acceptanceRate,
  }) = _Problem;

  factory Problem.fromJson(Map<String, dynamic> json) => _$ProblemFromJson(json);
}

@freezed
class TestCase with _$TestCase {
  const factory TestCase({
    required String id,
    required String input,
    required String expectedOutput,
    String? description,
    int? weight,
    bool isHidden,
    int? timeLimit,
    int? memoryLimit,
  }) = _TestCase;

  factory TestCase.fromJson(Map<String, dynamic> json) => _$TestCaseFromJson(json);
}

@freezed
class ProblemConstraints with _$ProblemConstraints {
  const factory ProblemConstraints({
    required int timeLimit,
    required int memoryLimit,
    required int outputLimit,
    required int stackLimit,
    Map<String, dynamic>? customConstraints,
  }) = _ProblemConstraints;

  factory ProblemConstraints.fromJson(Map<String, dynamic> json) => _$ProblemConstraintsFromJson(json);
}

@freezed
class ProblemMetadata with _$ProblemMetadata {
  const factory ProblemMetadata({
    required String authorId,
    required String source,
    required String license,
    required List<String> relatedProblems,
    Map<String, int>? languageStats,
    Map<String, dynamic>? custom,
  }) = _ProblemMetadata;

  factory ProblemMetadata.fromJson(Map<String, dynamic> json) => _$ProblemMetadataFromJson(json);
}

@freezed
class ProblemExample with _$ProblemExample {
  const factory ProblemExample({
    required String input,
    required String output,
    String? explanation,
  }) = _ProblemExample;

  factory ProblemExample.fromJson(Map<String, dynamic> json) => _$ProblemExampleFromJson(json);
}

@freezed
class Submission with _$Submission {
  const factory Submission({
    required String id,
    required String problemId,
    required String userId,
    required String code,
    required String language,
    required SubmissionStatus status,
    required SubmissionResult? result,
    required DateTime submittedAt,
    DateTime? judgedAt,
    Duration? executionTime,
    int? memoryUsed,
    int? score,
    Map<String, dynamic>? metadata,
  }) = _Submission;

  factory Submission.fromJson(Map<String, dynamic> json) => _$SubmissionFromJson(json);
}

@freezed
class SubmissionResult with _$SubmissionResult {
  const factory SubmissionResult({
    required SubmissionStatus status,
    required List<TestCaseResult> testResults,
    required int passedTests,
    required int totalTests,
    required int score,
    String? errorMessage,
    String? compileError,
    Map<String, dynamic>? metrics,
  }) = _SubmissionResult;

  factory SubmissionResult.fromJson(Map<String, dynamic> json) => _$SubmissionResultFromJson(json);
}

@freezed
class TestCaseResult with _$TestCaseResult {
  const factory TestCaseResult({
    required String testCaseId,
    required TestCaseStatus status,
    String? input,
    String? expectedOutput,
    String? actualOutput,
    String? error,
    Duration? executionTime,
    int? memoryUsed,
    String? stdout,
    String? stderr,
  }) = _TestCaseResult;

  factory TestCaseResult.fromJson(Map<String, dynamic> json) => _$TestCaseResultFromJson(json);
}

enum ProblemDifficulty {
  @JsonValue('beginner')
  beginner,
  @JsonValue('easy')
  easy,
  @JsonValue('medium')
  medium,
  @JsonValue('hard')
  hard,
  @JsonValue('expert')
  expert,
}

enum SubmissionStatus {
  @JsonValue('pending')
  pending,
  @JsonValue('judging')
  judging,
  @JsonValue('accepted')
  accepted,
  @JsonValue('wrong_answer')
  wrongAnswer,
  @JsonValue('time_limit_exceeded')
  timeLimitExceeded,
  @JsonValue('memory_limit_exceeded')
  memoryLimitExceeded,
  @JsonValue('runtime_error')
  runtimeError,
  @JsonValue('compilation_error')
  compilationError,
  @JsonValue('output_limit_exceeded')
  outputLimitExceeded,
  @JsonValue('partial')
  partial,
}

enum TestCaseStatus {
  @JsonValue('passed')
  passed,
  @JsonValue('failed')
  failed,
  @JsonValue('error')
  error,
  @JsonValue('skipped')
  skipped,
}

@freezed
class ProblemFilter with _$ProblemFilter {
  const factory ProblemFilter({
    String? search,
    List<ProblemDifficulty>? difficulties,
    List<String>? topics,
    List<String>? tags,
    List<String>? languages,
    bool? solved,
    bool? attempted,
    String? sortBy,
    bool? ascending,
    int? page,
    int? limit,
  }) = _ProblemFilter;

  factory ProblemFilter.fromJson(Map<String, dynamic> json) => _$ProblemFilterFromJson(json);
}

@freezed
class ProblemStats with _$ProblemStats {
  const factory ProblemStats({
    required String problemId,
    required int totalSubmissions,
    required int acceptedSubmissions,
    required double acceptanceRate,
    required Map<String, int> languageDistribution,
    required Map<SubmissionStatus, int> statusDistribution,
    required Duration averageExecutionTime,
    required int averageMemoryUsed,
  }) = _ProblemStats;

  factory ProblemStats.fromJson(Map<String, dynamic> json) => _$ProblemStatsFromJson(json);
}

