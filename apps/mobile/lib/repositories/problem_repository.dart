import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../core/services/api_service.dart';
import '../core/constants/app_constants.dart';
import '../core/errors/app_exceptions.dart';
import '../models/problem.dart';

final problemRepositoryProvider = Provider<ProblemRepository>((ref) {
  return ProblemRepository(apiService: ref.watch(apiServiceProvider));
});

class ProblemRepository {
  final ApiService _apiService;

  ProblemRepository({required ApiService apiService}) : _apiService = apiService;

  Future<List<Problem>> getProblems(ProblemFilter filter) async {
    final response = await _apiService.get<Map<String, dynamic>>(
      '/problems',
      queryParameters: filter.toJson(),
    );
    final data = response.data!['data'] as List;
    return data.map((json) => Problem.fromJson(json as Map<String, dynamic>)).toList();
  }

  Future<Problem> getProblem(String problemId) async {
    final response = await _apiService.get<Map<String, dynamic>>('/problems/$problemId');
    return Problem.fromJson(response.data!);
  }

  Future<Problem> getProblemWithStarterCode(String problemId) async {
    final response = await _apiService.get<Map<String, dynamic>>('/problems/$problemId?includeStarter=true');
    return Problem.fromJson(response.data!);
  }

  Future<Submission> submitCode({
    required String problemId,
    required String code,
    required String language,
  }) async {
    final response = await _apiService.post<Map<String, dynamic>>(
      '/problems/$problemId/submit',
      data: {'code': code, 'language': language},
    );
    return Submission.fromJson(response.data!);
  }

  Future<Submission> getSubmission(String submissionId) async {
    final response = await _apiService.get<Map<String, dynamic>>('/submissions/$submissionId');
    return Submission.fromJson(response.data!);
  }

  Future<List<Submission>> getSubmissions({
    String? problemId,
    int page = 1,
    int limit = AppConstants.defaultPageSize,
  }) async {
    final queryParams = <String, dynamic>{
      'page': page,
      'limit': limit,
      if (problemId != null) 'problemId': problemId,
    };
    
    final response = await _apiService.get<Map<String, dynamic>>(
      '/submissions',
      queryParameters: queryParams,
    );
    
    final data = response.data!['data'] as List;
    return data.map((json) => Submission.fromJson(json as Map<String, dynamic>)).toList();
  }

  Future<ProblemStats> getProblemStats(String problemId) async {
    final response = await _apiService.get<Map<String, dynamic>>('/problems/$problemId/stats');
    return ProblemStats.fromJson(response.data!);
  }

  Future<List<String>> getTopics() async {
    final response = await _apiService.get<Map<String, dynamic>>('/problems/topics');
    return (response.data!['data'] as List).cast<String>();
  }

  Future<List<String>> getTags() async {
    final response = await _apiService.get<Map<String, dynamic>>('/problems/tags');
    return (response.data!['data'] as List).cast<String>();
  }

  Future<List<Problem>> getRecommendedProblems({
    int limit = 10,
    List<String>? topics,
  }) async {
    final queryParams = <String, dynamic>{
      'limit': limit,
      if (topics != null) 'topics': topics.join(','),
    };
    
    final response = await _apiService.get<Map<String, dynamic>>(
      '/problems/recommended',
      queryParameters: queryParams,
    );
    
    final data = response.data!['data'] as List;
    return data.map((json) => Problem.fromJson(json as Map<String, dynamic>)).toList();
  }

  Future<List<Problem>> getDailyChallenges({int limit = 5}) async {
    final response = await _apiService.get<Map<String, dynamic>>(
      '/problems/daily',
      queryParameters: {'limit': limit},
    );
    final data = response.data!['data'] as List;
    return data.map((json) => Problem.fromJson(json as Map<String, dynamic>)).toList();
  }
}

