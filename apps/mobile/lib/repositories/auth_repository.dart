import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:dio/dio.dart';

import '../core/services/api_service.dart';
import '../core/services/storage_service.dart';
import '../core/constants/app_constants.dart';
import '../core/errors/app_exceptions.dart';
import '../models/user.dart';

final authRepositoryProvider = Provider<AuthRepository>((ref) {
  return AuthRepository(
    apiService: ref.watch(apiServiceProvider),
    storageService: ref.watch(storageServiceProvider),
  );
});

class AuthRepository {
  final ApiService _apiService;
  final StorageService _storageService;

  AuthRepository({
    required ApiService apiService,
    required StorageService storageService,
  })  : _apiService = apiService,
        _storageService = storageService;

  Future<AuthTokens> login(LoginRequest request) async {
    final response = await _apiService.post<Map<String, dynamic>>(
      '/auth/login',
      data: request.toJson(),
    );
    final tokens = AuthTokens.fromJson(response.data!);
    await _storageService.setTokens(tokens.accessToken, tokens.refreshToken);
    return tokens;
  }

  Future<AuthTokens> register(RegisterRequest request) async {
    final response = await _apiService.post<Map<String, dynamic>>(
      '/auth/register',
      data: request.toJson(),
    );
    final tokens = AuthTokens.fromJson(response.data!);
    await _storageService.setTokens(tokens.accessToken, tokens.refreshToken);
    return tokens;
  }

  Future<void> logout() async {
    try {
      await _apiService.post('/auth/logout');
    } finally {
      await _storageService.clearTokens();
    }
  }

  Future<AuthTokens> refreshToken() async {
    final refreshToken = await _storageService.getRefreshToken();
    if (refreshToken == null) throw UnauthorizedException('No refresh token');

    final response = await _apiService.post<Map<String, dynamic>>(
      '/auth/refresh',
      data: {'refreshToken': refreshToken},
    );
    final tokens = AuthTokens.fromJson(response.data!);
    await _storageService.setTokens(tokens.accessToken, tokens.refreshToken);
    return tokens;
  }

  Future<User> getCurrentUser() async {
    final response = await _apiService.get<Map<String, dynamic>>('/auth/me');
    return User.fromJson(response.data!);
  }

  Future<User> updateProfile(Map<String, dynamic> updates) async {
    final response = await _apiService.patch<Map<String, dynamic>>(
      '/auth/profile',
      data: updates,
    );
    return User.fromJson(response.data!);
  }

  Future<void> changePassword({
    required String currentPassword,
    required String newPassword,
  }) async {
    await _apiService.post('/auth/password', data: {
      'currentPassword': currentPassword,
      'newPassword': newPassword,
    });
  }

  Future<void> requestPasswordReset(String email) async {
    await _apiService.post('/auth/password/reset', data: {'email': email});
  }

  Future<void> confirmPasswordReset({
    required String token,
    required String newPassword,
  }) async {
    await _apiService.post('/auth/password/reset/confirm', data: {
      'token': token,
      'newPassword': newPassword,
    });
  }

  Future<void> verifyEmail(String token) async {
    await _apiService.post('/auth/email/verify', data: {'token': token});
  }

  Future<void> resendVerificationEmail() async {
    await _apiService.post('/auth/email/verify/resend');
  }

  Future<void> linkGoogleAccount(String idToken) async {
    await _apiService.post('/auth/link/google', data: {'idToken': idToken});
  }

  Future<void> unlinkGoogleAccount() async {
    await _apiService.delete('/auth/link/google');
  }

  Future<bool> isOnboardingComplete() async {
    return _storageService.getOnboardingComplete();
  }

  Future<void> setOnboardingComplete(bool complete) async {
    await _storageService.setOnboardingComplete(complete);
  }

  Future<void> updateBiometricEnabled(bool enabled) async {
    await _storageService.setBiometricEnabled(enabled);
  }

  Future<bool> isBiometricEnabled() async {
    return _storageService.getBiometricEnabled();
  }
}

