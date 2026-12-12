import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../core/services/api_service.dart';
import '../core/services/websocket_service.dart';
import '../core/constants/app_constants.dart';
import '../core/errors/app_exceptions.dart';
import '../models/execution.dart';

final executionRepositoryProvider = Provider<ExecutionRepository>((ref) {
  return ExecutionRepository(
    apiService: ref.watch(apiServiceProvider),
    webSocketService: ref.watch(webSocketServiceProvider),
  );
});

class ExecutionRepository {
  final ApiService _apiService;
  final WebSocketService _webSocketService;

  ExecutionRepository({
    required ApiService apiService,
    required WebSocketService webSocketService,
  })  : _apiService = apiService,
        _webSocketService = webSocketService;

  Future<ExecutionRun> executeCode(ExecutionRequest request) async {
    final response = await _apiService.post<Map<String, dynamic>>(
      '/executions',
      data: request.toJson(),
    );
    return ExecutionRun.fromJson(response.data!);
  }

  Future<ExecutionRun> getExecution(String executionId) async {
    final response = await _apiService.get<Map<String, dynamic>>('/executions/$executionId');
    return ExecutionRun.fromJson(response.data!);
  }

  Future<List<ExecutionRun>> getExecutions({
    String? projectId,
    int page = 1,
    int limit = AppConstants.defaultPageSize,
  }) async {
    final queryParams = <String, dynamic>{
      'page': page,
      'limit': limit,
      if (projectId != null) 'projectId': projectId,
    };
    
    final response = await _apiService.get<Map<String, dynamic>>(
      '/executions',
      queryParameters: queryParams,
    );
    
    final data = response.data!['data'] as List;
    return data.map((json) => ExecutionRun.fromJson(json as Map<String, dynamic>)).toList();
  }

  Future<void> cancelExecution(String executionId) async {
    await _apiService.post('/executions/$executionId/cancel');
  }

  Future<Trace> getTrace(String traceId) async {
    final response = await _apiService.get<Map<String, dynamic>>('/traces/$traceId');
    return Trace.fromJson(response.data!);
  }

  Future<Trace> getTraceByExecution(String executionId) async {
    final response = await _apiService.get<Map<String, dynamic>>('/executions/$executionId/trace');
    return Trace.fromJson(response.data!);
  }

  Future<List<TraceEvent>> getTraceEvents(TraceQuery query) async {
    final response = await _apiService.get<Map<String, dynamic>>(
      '/traces/events',
      queryParameters: query.toJson(),
    );
    final data = response.data!['data'] as List;
    return data.map((json) => TraceEvent.fromJson(json as Map<String, dynamic>)).toList();
  }

  Future<List<TraceFrame>> getTraceFrames(String traceId, {
    int? fromStep,
    int? toStep,
    int limit = 100,
    int offset = 0,
  }) async {
    final queryParams = <String, dynamic>{
      'limit': limit,
      'offset': offset,
      if (fromStep != null) 'fromStep': fromStep,
      if (toStep != null) 'toStep': toStep,
    };
    
    final response = await _apiService.get<Map<String, dynamic>>(
      '/traces/$traceId/frames',
      queryParameters: queryParams,
    );
    
    final data = response.data!['data'] as List;
    return data.map((json) => TraceFrame.fromJson(json as Map<String, dynamic>)).toList();
  }

  Stream<TraceEvent> subscribeToTrace(String traceId, String authToken) {
    _webSocketService.connect(traceId, authToken);
    return _webSocketService.events;
  }

  void unsubscribeFromTrace() {
    _webSocketService.dispose();
  }

  void seekToStep(int step) {
    _webSocketService.seekToStep(step);
  }

  void playTrace() {
    _webSocketService.play();
  }

  void pauseTrace() {
    _webSocketService.pause();
  }

  void setTraceSpeed(double speed) {
    _webSocketService.setSpeed(speed);
  }
}

