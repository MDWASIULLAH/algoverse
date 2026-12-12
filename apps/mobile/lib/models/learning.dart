import 'package:freezed_annotation/freezed_annotation.dart';

part 'learning.freezed.dart';
part 'learning.g.dart';

@freezed
class LearningProgress with _$LearningProgress {
  const factory LearningProgress({
    required String userId,
    required Map<String, TopicMastery> topicMasteries,
    required List<LearningPath> learningPaths,
    required List<PredictionAttempt> predictionHistory,
    required LearningStats stats,
    required DateTime lastUpdated,
  }) = _LearningProgress;

  factory LearningProgress.fromJson(Map<String, dynamic> json) => _$LearningProgressFromJson(json);
}

@freezed
class TopicMastery with _$TopicMastery {
  const factory TopicMastery({
    required String topicId,
    required String topicName,
    required MasteryLevel level,
    required double proficiency,
    required int problemsAttempted,
    required int problemsSolved,
    required int totalTimeSpent,
    required DateTime lastPracticed,
    required List<String> weakAreas,
    required List<String> strongAreas,
    Map<String, dynamic>? metadata,
  }) = _TopicMastery;

  factory TopicMastery.fromJson(Map<String, dynamic> json) => _$TopicMasteryFromJson(json);
}

@freezed
class LearningPath with _$LearningPath {
  const factory LearningPath({
    required String id,
    required String name,
    required String description,
    required List<String> topicIds,
    required int currentTopicIndex,
    required PathStatus status,
    required DateTime startedAt,
    DateTime? completedAt,
    Map<String, dynamic>? progress,
  }) = _LearningPath;

  factory LearningPath.fromJson(Map<String, dynamic> json) => _$LearningPathFromJson(json);
}

@freezed
class PredictionAttempt with _$PredictionAttempt {
  const factory PredictionAttempt({
    required String id,
    required String problemId,
    required String topicId,
    required PredictionType type,
    required String userPrediction,
    required String correctAnswer,
    required bool isCorrect,
    required double confidence,
    required Duration timeTaken,
    required DateTime attemptedAt,
    Map<String, dynamic>? context,
  }) = _PredictionAttempt;

  factory PredictionAttempt.fromJson(Map<String, dynamic> json) => _$PredictionAttemptFromJson(json);
}

@freezed
class LearningStats with _$LearningStats {
  const factory LearningStats({
    required int totalTopics,
    required int masteredTopics,
    required int learningTopics,
    required int totalProblemsSolved,
    required int totalPredictions,
    required int correctPredictions,
    required double predictionAccuracy,
    required int currentStreak,
    required int longestStreak,
    required int totalTimeSpent,
    required Map<String, int> dailyActivity,
    required Map<MasteryLevel, int> masteryDistribution,
  }) = _LearningStats;

  factory LearningStats.fromJson(Map<String, dynamic> json) => _$LearningStatsFromJson(json);
}

@freezed
class Topic with _$Topic {
  const factory Topic({
    required String id,
    required String name,
    required String description,
    required String category,
    required List<String> prerequisites,
    required List<String> subtopics,
    required DifficultyLevel difficulty,
    required int estimatedTime,
    required List<String> relatedProblems,
    Map<String, dynamic>? metadata,
  }) = _Topic;

  factory Topic.fromJson(Map<String, dynamic> json) => _$TopicFromJson(json);
}

enum MasteryLevel {
  @JsonValue('novice')
  novice,
  @JsonValue('beginner')
  beginner,
  @JsonValue('intermediate')
  intermediate,
  @JsonValue('advanced')
  advanced,
  @JsonValue('expert')
  expert,
  @JsonValue('master')
  master,
}

enum PathStatus {
  @JsonValue('not_started')
  notStarted,
  @JsonValue('in_progress')
  inProgress,
  @JsonValue('completed')
  completed,
  @JsonValue('paused')
  paused,
}

enum PredictionType {
  @JsonValue('output')
  output,
  @JsonValue('next_line')
  nextLine,
  @JsonValue('variable_value')
  variableValue,
  @JsonValue('control_flow')
  controlFlow,
  @JsonValue('complexity')
  complexity,
  @JsonValue('bug_location')
  bugLocation,
}

enum DifficultyLevel {
  @JsonValue('introductory')
  introductory,
  @JsonValue('basic')
  basic,
  @JsonValue('intermediate')
  intermediate,
  @JsonValue('advanced')
  advanced,
  @JsonValue('expert')
  expert,
}

@freezed
class LearningRecommendation with _$LearningRecommendation {
  const factory LearningRecommendation({
    required String type,
    required String title,
    required String description,
    required String topicId,
    required String problemId,
    required double relevanceScore,
    required RecommendationReason reason,
    Map<String, dynamic>? metadata,
  }) = _LearningRecommendation;

  factory LearningRecommendation.fromJson(Map<String, dynamic> json) => _$LearningRecommendationFromJson(json);
}

enum RecommendationReason {
  @JsonValue('weak_area')
  weakArea,
  @JsonValue('prerequisite')
  prerequisite,
  @JsonValue('next_logical')
  nextLogical,
  @JsonValue('review')
  review,
  @JsonValue('challenge')
  challenge,
  @JsonValue('trending')
  trending,
}

