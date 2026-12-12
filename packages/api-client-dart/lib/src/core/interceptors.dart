import 'package:dio/dio.dart';

class RetryInterceptor extends Interceptor {
  final int maxRetries;
  final Duration baseDelay;
  
  RetryInterceptor({
    this.maxRetries = 3,
    this.baseDelay = const Duration(milliseconds: 1000),
  });
  
  @override
  void onError(DioError err, ErrorInterceptorHandler handler) async {
    final requestOptions = err.requestOptions;
    final retryCount = requestOptions.extra['retry_count'] ?? 0;
    
    // Only retry on GET/HEAD requests and retryable errors
    final isRetryableMethod = ['GET', 'HEAD'].contains(requestOptions.method);
    final isRetryableError = _isRetryableError(err);
    
    if (isRetryableMethod && isRetryableError && retryCount < maxRetries) {
      requestOptions.extra['retry_count'] = retryCount + 1;
      
      // Exponential backoff with jitter
      final delay = baseDelay * (1 << retryCount) + 
          Duration(milliseconds: DateTime.now().millisecond % 1000);
      
      await Future.delayed(delay);
      
      try {
        final response = await Dio().fetch(requestOptions);
        return handler.resolve(response);
      } catch (e) {
        return handler.next(err);
      }
    }
    
    return handler.next(err);
  }
  
  bool _isRetryableError(DioError error) {
    if (error.response != null) {
      final statusCode = error.response!.statusCode ?? 0;
      return statusCode >= 500 || statusCode == 429;
    }
    // Network errors are retryable
    return error.type == DioErrorType.connectionError ||
           error.type == DioErrorType.connectionTimeout;
  }
}

class CacheInterceptor extends Interceptor {
  final Map<String, CacheEntry> _cache = {};
  final Duration maxAge;
  
  CacheInterceptor({this.maxAge = const Duration(minutes: 5)});
  
  @override
  void onRequest(RequestOptions options, RequestInterceptorHandler handler) {
    if (options.method != 'GET') {
      return handler.next(options);
    }
    
    final cacheKey = _getCacheKey(options);
    final entry = _cache[cacheKey];
    
    if (entry != null && !entry.isExpired) {
      // Return cached response
      return handler.resolve(entry.response);
    }
    
    // Add cache key to request for later storage
    options.extra['cache_key'] = cacheKey;
    return handler.next(options);
  }
  
  @override
  void onResponse(Response response, ResponseInterceptorHandler handler) {
    final cacheKey = response.requestOptions.extra['cache_key'] as String?;
    if (cacheKey != null && response.requestOptions.method == 'GET') {
      _cache[cacheKey] = CacheEntry(
        response: response,
        timestamp: DateTime.now(),
        maxAge: maxAge,
      );
      
      // Clean expired entries periodically
      if (_cache.length > 100) {
        _cleanExpired();
      }
    }
    return handler.next(response);
  }
  
  String _getCacheKey(RequestOptions options) {
    final queryString = options.queryParameters.entries
        .map((e) => '${e.key}=${e.value}')
        .join('&');
    return '${options.method}:${options.path}?$queryString';
  }
  
  void _cleanExpired() {
    _cache.removeWhere((key, entry) => entry.isExpired);
  }
  
  void clear() => _cache.clear();
}

class CacheEntry {
  final Response response;
  final DateTime timestamp;
  final Duration maxAge;
  
  CacheEntry({
    required this.response,
    required this.timestamp,
    required this.maxAge,
  });
  
  bool get isExpired => DateTime.now().difference(timestamp) > maxAge;
}
