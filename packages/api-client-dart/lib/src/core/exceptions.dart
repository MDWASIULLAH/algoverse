class ApiException implements Exception {
  final String code;
  final String message;
  final int statusCode;
  final Map<String, dynamic>? details;
  final String? requestId;

  const ApiException({
    required this.code,
    required this.message,
    required this.statusCode,
    this.details,
    this.requestId,
  });

  factory ApiException.fromDioError(DioError error) {
    if (error.response != null) {
      final data = error.response!.data;
      return ApiException(
        code: data['error']?['code'] ?? 'UNKNOWN_ERROR',
        message: data['error']?['message'] ?? error.message,
        statusCode: error.response!.statusCode ?? 0,
        details: data['error']?['details'],
        requestId: error.response!.headers.value('x-request-id'),
      );
    }
    
    if (error.type == DioErrorType.connectionTimeout ||
        error.type == DioErrorType.receiveTimeout ||
        error.type == DioErrorType.sendTimeout) {
      return ApiException(
        code: 'TIMEOUT',
        message: 'Request timeout',
        statusCode: 408,
      );
    }
    
    if (error.type == DioErrorType.connectionError) {
      return ApiException(
        code: 'NETWORK_ERROR',
        message: 'Network error - please check your connection',
        statusCode: 0,
      );
    }
    
    return ApiException(
      code: 'UNKNOWN_ERROR',
      message: error.message,
      statusCode: 0,
    );
  }

  bool get isAuthError => statusCode == 401 || code == 'UNAUTHORIZED';
  bool get isForbidden => statusCode == 403 || code == 'FORBIDDEN';
  bool get isNotFound => statusCode == 404 || code == 'NOT_FOUND';
  bool get isRateLimited => statusCode == 429 || code == 'RATE_LIMITED';
  bool get isServerError => statusCode >= 500;

  @override
  String toString() => 'ApiException($code): $message';
}

class ValidationException extends ApiException {
  final Map<String, List<String>> errors;

  ValidationException({
    required this.errors,
    required String message,
  }) : super(
    code: 'VALIDATION_ERROR',
    message: message,
    statusCode: 422,
  );

  factory ValidationException.fromDioError(DioError error) {
    final data = error.response?.data;
    final errors = <String, List<String>>{};
    
    if (data['error']?['details']?['errors'] != null) {
      final errorDetails = data['error']['details']['errors'] as Map<String, dynamic>;
      errorDetails.forEach((key, value) {
        if (value is List) {
          errors[key] = value.cast<String>();
        } else {
          errors[key] = [value.toString()];
        }
      });
    }
    
    return ValidationException(
      errors: errors,
      message: data['error']?['message'] ?? 'Validation failed',
    );
  }
}

class NetworkException extends ApiException {
  NetworkException({String message = 'Network error'})
    : super(
        code: 'NETWORK_ERROR',
        message: message,
        statusCode: 0,
      );
}

class TimeoutException extends ApiException {
  TimeoutException({String message = 'Request timeout'})
    : super(
        code: 'TIMEOUT',
        message: message,
        statusCode: 408,
      );
}
