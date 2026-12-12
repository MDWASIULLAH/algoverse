import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../core/services/api_service.dart';
import '../core/constants/app_constants.dart';
import '../core/errors/app_exceptions.dart';
import '../models/learning.dart';

final learningRepositoryProvider = Provider<LearningRepository>((ref) {
  return LearningRepository(apiService: ref.watch(apiServiceProvider));
});

class LearningRepository {
  final ApiService _apiService;

  LearningRepository({required ApiService apiService}) : _apiService = apiService;

  Future<LearningProgress> getProgress() async {
    final response = await _apiService.get<Map<String, dynamic>>('/learning/progress');
    return LearningProgress.fromJson(response.data!);
  }

  Future<TopicMastery> getTopicMastery(String topicId) async {
    final response = await _apiService.get<Map<String, dynamic>>('/learning/topics/$topicId/mastery');
    return TopicMastery.fromJson(response.data!);
  }

  Future<List<TopicMastery>> getAllTopicMasteries() async {
    final response = await _apiService.get<Map<String, dynamic>>('/learning/topics/masteries');
    final data = response.data!['data'] as List;
    return data.map((json) => TopicMastery.fromJson(json as Map<String, dynamic>)).toList();
  }

  Future<PredictionAttempt> recordPrediction(PredictionAttempt attempt) async {
    final response = await _apiService.post<Map<String, dynamic>>(
      '/learning/predictions',
      data: attempt.toJson(),
    );
    return PredictionAttempt.fromJson(response.data!);
  }

  Future<List<PredictionAttempt>> getPredictionHistory({
    String? topicId,
    int page = 1,
    int limit = 20,
  }) async {
    final queryParams = <String, dynamic>{
      'page': page,
      'limit': limit,
      if (topicId != null) 'topicId': topicId,
    };
    
    final response = await _apiService.get<Map<String, dynamic>>(
      '/learning/predictions',
      queryParameters: queryParams,
    );
    
    final data = response.data!['data'] as List;
    return data.map((json) => PredictionAttempt.fromJson(json as Map<String, dynamic>)).toList();
  }

  Future<LearningPath> getLearningPath(String pathId) async {
    final response = await _apiService.get<Map<String, dynamic>>('/learning/paths/$pathId');
    return LearningPath.fromJson(response.data!);
  }

  Future<List<LearningPath>> getLearningPaths() async {
    final response = await _apiService.get<Map<String, dynamic>>('/learning/paths');
    final data = response.data!['data'] as List;
    return data.map((json) => LearningPath.fromJson(json as Map<String, dynamic>)).toList();
  }

  Future<LearningPath> startLearningPath(String pathId) async {
    final response = await _apiService.post<Map<String, dynamic>>('/learning/paths/$pathId/start');
    return LearningPath.fromJson(response.data!);
  }

  Future<LearningPath> updateLearningPathProgress(String pathId, int topicIndex) async {
    final response = await _apiService.patch<Map<String, dynamic>>(
      '/learning/paths/$pathId/progress',
      data: {'currentTopicIndex': topicIndex},
    );
    return LearningPath.fromJson(response.data!);
  }

  Future<List<Topic>> getTopics({String? category}) async {
    final queryParams = category != null ? {'category': category} : null;
    final response = await _apiService.get<Map<String, dynamic>>(
      '/learning/topics',
      queryParameters: queryParams,
    );
    final data = response.data!['data'] as List;
    return data.map((json) => Topic.fromJson(json as Map<String, dynamic>)).toList();
  }

  Future<List<LearningRecommendation>> getRecommendations({int limit = 10}) async {
    final response = await _apiService.get<Map<String, dynamic>>(
      '/learning/recommendations',
      queryParameters: {'limit': limit},
    );
    final data = response.data!['data'] as List;
    return data.map((json) => LearningRecommendation.fromJson(json as Map<String, dynamic>)).toList();
  }

  Future<LearningStats> getStats() async {
    final response = await _apiService.get<Map<String, dynamic>>('/learning/stats');
    return LearningStats.fromJson(response.data!);
  }

  Future<void> updateTopicMastery(String topicId, double proficiencyDelta) async {
    await _apiService.patch('/learning/topics/$topicId/mastery', data: {
      'proficiencyDelta': proficiencyDelta,
    });
  }

  Future<Map<String, dynamic>> getAnalytics({
    String? period,
    DateTime? from,
    DateTime? to,
  }) async {
    final queryParams = <String, dynamic>{
      if (period != null) 'period': period,
      if (from != null) 'from': from.toIso8601String(),
      if (to != null) 'to': to.toIso8601String(),
    };
    
    final response = await _apiService.get<Map<String, dynamic>>(
      '/learning/analytics',
      queryParameters: queryParams,
    );
    return response.data!;
  }
}

