abstract class AppException implements Exception {
  final String message;
  final String? code;
  final dynamic details;
  final DateTime timestamp;
  final StackTrace? stackTrace;

  const AppException(
    this.message, {
    this.code,
    this.details,
    this.timestamp,
    this.stackTrace,
  }) : timestamp = timestamp ?? DateTime.now();

  @override
  String toString() => '$runtimeType: $message${code != null ? ' (code: $code)' : ''}';
}

class ApiException extends AppException {
  final int? statusCode;

  const ApiException(
    String message, {
    this.statusCode,
    String? code,
    dynamic details,
    DateTime? timestamp,
    StackTrace? stackTrace,
  }) : super(message, code: code, details: details, timestamp: timestamp, stackTrace: stackTrace);

  factory ApiException.fromDioError(DioException error) {
    return ApiException(
      error.message ?? 'An error occurred',
      statusCode: error.response?.statusCode,
      code: 'API_ERROR',
      details: error.response?.data,
      stackTrace: error.stackTrace,
    );
  }
}

class NetworkException extends AppException {
  const NetworkException(
    String message, {
    String? code,
    dynamic details,
    DateTime? timestamp,
    StackTrace? stackTrace,
  }) : super(message, code: code ?? 'NETWORK_ERROR', details: details, timestamp: timestamp, stackTrace: stackTrace);
}

class TimeoutException extends AppException {
  const TimeoutException(
    String message, {
    String? code,
    dynamic details,
    DateTime? timestamp,
    StackTrace? stackTrace,
  }) : super(message, code: code ?? 'TIMEOUT_ERROR', details: details, timestamp: timestamp, stackTrace: stackTrace);
}

class UnauthorizedException extends AppException {
  const UnauthorizedException(
    String message, {
    String? code,
    dynamic details,
    DateTime? timestamp,
    StackTrace? stackTrace,
  }) : super(message, code: code ?? 'UNAUTHORIZED', details: details, timestamp: timestamp, stackTrace: stackTrace);
}

class ForbiddenException extends AppException {
  const ForbiddenException(
    String message, {
    String? code,
    dynamic details,
    DateTime? timestamp,
    StackTrace? stackTrace,
  }) : super(message, code: code ?? 'FORBIDDEN', details: details, timestamp: timestamp, stackTrace: stackTrace);
}

class NotFoundException extends AppException {
  const NotFoundException(
    String message, {
    String? code,
    dynamic details,
    DateTime? timestamp,
    StackTrace? stackTrace,
  }) : super(message, code: code ?? 'NOT_FOUND', details: details, timestamp: timestamp, stackTrace: stackTrace);
}

class BadRequestException extends AppException {
  const BadRequestException(
    String message, {
    String? code,
    dynamic details,
    DateTime? timestamp,
    StackTrace? stackTrace,
  }) : super(message, code: code ?? 'BAD_REQUEST', details: details, timestamp: timestamp, stackTrace: stackTrace);
}

class ValidationException extends AppException {
  final Map<String, dynamic>? errors;

  const ValidationException(
    String message, {
    this.errors,
    String? code,
    dynamic details,
    DateTime? timestamp,
    StackTrace? stackTrace,
  }) : super(message, code: code ?? 'VALIDATION_ERROR', details: details ?? errors, timestamp: timestamp, stackTrace: stackTrace);

  String getFieldError(String field) {
    return errors?[field]?.toString() ?? '';
  }
}

class RateLimitException extends AppException {
  final int? retryAfter;

  const RateLimitException(
    String message, {
    this.retryAfter,
    String? code,
    dynamic details,
    DateTime? timestamp,
    StackTrace? stackTrace,
  }) : super(message, code: code ?? 'RATE_LIMITED', details: details, timestamp: timestamp, stackTrace: stackTrace);
}

class ServerException extends AppException {
  const ServerException(
    String message, {
    String? code,
    dynamic details,
    DateTime? timestamp,
    StackTrace? stackTrace,
  }) : super(message, code: code ?? 'SERVER_ERROR', details: details, timestamp: timestamp, stackTrace: stackTrace);
}

class CancelledException extends AppException {
  const CancelledException(
    String message, {
    String? code,
    dynamic details,
    DateTime? timestamp,
    StackTrace? stackTrace,
  }) : super(message, code: code ?? 'CANCELLED', details: details, timestamp: timestamp, stackTrace: stackTrace);
}

class CacheException extends AppException {
  const CacheException(
    String message, {
    String? code,
    dynamic details,
    DateTime? timestamp,
    StackTrace? stackTrace,
  }) : super(message, code: code ?? 'CACHE_ERROR', details: details, timestamp: timestamp, stackTrace: stackTrace);
}

class StorageException extends AppException {
  const StorageException(
    String message, {
    String? code,
    dynamic details,
    DateTime? timestamp,
    StackTrace? stackTrace,
  }) : super(message, code: code ?? 'STORAGE_ERROR', details: details, timestamp: timestamp, stackTrace: stackTrace);
}

class ParsingException extends AppException {
  const ParsingException(
    String message, {
    String? code,
    dynamic details,
    DateTime? timestamp,
    StackTrace? stackTrace,
  }) : super(message, code: code ?? 'PARSING_ERROR', details: details, timestamp: timestamp, stackTrace: stackTrace);
}

class AuthenticationException extends AppException {
  const AuthenticationException(
    String message, {
    String? code,
    dynamic details,
    DateTime? timestamp,
    StackTrace? stackTrace,
  }) : super(message, code: code ?? 'AUTH_ERROR', details: details, timestamp: timestamp, stackTrace: stackTrace);
}

class BiometricException extends AppException {
  const BiometricException(
    String message, {
    String? code,
    dynamic details,
    DateTime? timestamp,
    StackTrace? stackTrace,
  }) : super(message, code: code ?? 'BIOMETRIC_ERROR', details: details, timestamp: timestamp, stackTrace: stackTrace);
}

class PermissionException extends AppException {
  const PermissionException(
    String message, {
    String? code,
    dynamic details,
    DateTime? timestamp,
    StackTrace? stackTrace,
  }) : super(message, code: code ?? 'PERMISSION_ERROR', details: details, timestamp: timestamp, stackTrace: stackTrace);
}

class ExecutionException extends AppException {
  final String? stdout;
  final String? stderr;
  final int? exitCode;

  const ExecutionException(
    String message, {
    this.stdout,
    this.stderr,
    this.exitCode,
    String? code,
    dynamic details,
    DateTime? timestamp,
    StackTrace? stackTrace,
  }) : super(message, code: code ?? 'EXECUTION_ERROR', details: details, timestamp: timestamp, stackTrace: stackTrace);
}

class CompilationException extends AppException {
  final List<DiagnosticMessage> diagnostics;

  const CompilationException(
    String message, {
    required this.diagnostics,
    String? code,
    dynamic details,
    DateTime? timestamp,
    StackTrace? stackTrace,
  }) : super(message, code: code ?? 'COMPILATION_ERROR', details: details, timestamp: timestamp, stackTrace: stackTrace);
}

class DiagnosticMessage {
  final String message;
  final String severity;
  final int? line;
  final int? column;
  final String? file;
  final String? code;

  const DiagnosticMessage({
    required this.message,
    required this.severity,
    this.line,
    this.column,
    this.file,
    this.code,
  });

  factory DiagnosticMessage.fromJson(Map<String, dynamic> json) {
    return DiagnosticMessage(
      message: json['message'] as String,
      severity: json['severity'] as String,
      line: json['line'] as int?,
      column: json['column'] as int?,
      file: json['file'] as String?,
      code: json['code'] as String?,
    );
  }
}

class WebSocketException extends AppException {
  const WebSocketException(
    String message, {
    String? code,
    dynamic details,
    DateTime? timestamp,
    StackTrace? stackTrace,
  }) : super(message, code: code ?? 'WEBSOCKET_ERROR', details: details, timestamp: timestamp, stackTrace: stackTrace);
}

class OfflineException extends AppException {
  const OfflineException(
    String message, {
    String? code,
    dynamic details,
    DateTime? timestamp,
    StackTrace? stackTrace,
  }) : super(message, code: code ?? 'OFFLINE', details: details, timestamp: timestamp, stackTrace: stackTrace);
}

class SyncException extends AppException {
  final List<String> conflicts;

  const SyncException(
    String message, {
    this.conflicts = const [],
    String? code,
    dynamic details,
    DateTime? timestamp,
    StackTrace? stackTrace,
  }) : super(message, code: code ?? 'SYNC_ERROR', details: details, timestamp: timestamp, stackTrace: stackTrace);
}

extension AppExceptionExtensions on AppException {
  bool get isNetworkError => this is NetworkException || this is TimeoutException;
  bool get isAuthError => this is UnauthorizedException || this is ForbiddenException;
  bool get isServerError => this is ServerException;
  bool get isClientError => this is BadRequestException || this is ValidationException || this is NotFoundException;
  bool get isRetryable => isNetworkError || isServerError || this is RateLimitException;
  
  String get userFriendlyMessage {
    switch (runtimeType) {
      case NetworkException:
        return 'No internet connection. Please check your network and try again.';
      case TimeoutException:
        return 'Request timed out. Please try again.';
      case UnauthorizedException:
        return 'Your session has expired. Please log in again.';
      case ForbiddenException:
        return 'You don\'t have permission to perform this action.';
      case NotFoundException:
        return 'The requested resource was not found.';
      case ValidationException:
        return 'Please check your input and try again.';
      case RateLimitException:
        return 'Too many requests. Please wait a moment and try again.';
      case ServerException:
        return 'Something went wrong on our end. Please try again later.';
      case ExecutionException:
        return 'Code execution failed. Check your code for errors.';
      case CompilationException:
        return 'Code compilation failed. Check for syntax errors.';
      case OfflineException:
        return 'You\'re offline. Changes will sync when you\'re back online.';
      case SyncException:
        return 'Sync failed. Some changes may not be saved.';
      default:
        return message;
    }
  }
}

