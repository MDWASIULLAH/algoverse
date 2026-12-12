import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/providers/app_providers.dart';
import '../../../repositories/auth_repository.dart';
import '../../../models/user.dart';

final authProvider = StateNotifierProvider<AuthNotifier, AuthState>((ref) {
  return AuthNotifier(
    authRepository: ref.watch(authRepositoryProvider),
    storageService: ref.watch(storageServiceProvider),
  );
});

class AuthState {
  final User? user;
  final bool isAuthenticated;
  final bool isLoading;
  final bool onboardingComplete;
  final String? error;
  final AuthStatus status;

  const AuthState({
    this.user,
    this.isAuthenticated = false,
    this.isLoading = false,
    this.onboardingComplete = false,
    this.error,
    this.status = AuthStatus.unauthenticated,
  });

  AuthState copyWith({
    User? user,
    bool? isAuthenticated,
    bool? isLoading,
    bool? onboardingComplete,
    String? error,
    AuthStatus? status,
  }) {
    return AuthState(
      user: user ?? this.user,
      isAuthenticated: isAuthenticated ?? this.isAuthenticated,
      isLoading: isLoading ?? this.isLoading,
      onboardingComplete: onboardingComplete ?? this.onboardingComplete,
      error: error ?? this.error,
      status: status ?? this.status,
    );
  }
}

enum AuthStatus {
  unauthenticated,
  authenticated,
  authenticating,
  onboarding,
  error,
}

class AuthNotifier extends StateNotifier<AuthState> {
  final AuthRepository _authRepository;
  final StorageService _storageService;

  AuthNotifier({
    required AuthRepository authRepository,
    required StorageService storageService,
  })  : _authRepository = authRepository,
        _storageService = storageService,
        super(const AuthState()) {
    _initialize();
  }

  Future<void> _initialize() async {
    state = state.copyWith(isLoading: true);
    try {
      final token = await _storageService.getAuthToken();
      if (token != null) {
        final user = await _authRepository.getCurrentUser();
        final onboardingComplete = await _authRepository.isOnboardingComplete();
        state = state.copyWith(
          user: user,
          isAuthenticated: true,
          onboardingComplete: onboardingComplete,
          status: onboardingComplete ? AuthStatus.authenticated : AuthStatus.onboarding,
          isLoading: false,
        );
      } else {
        state = state.copyWith(
          isLoading: false,
          status: AuthStatus.unauthenticated,
        );
      }
    } catch (e) {
      await _storageService.clearTokens();
      state = state.copyWith(
        isLoading: false,
        status: AuthStatus.unauthenticated,
      );
    }
  }

  Future<void> login(LoginRequest request) async {
    state = state.copyWith(isLoading: true, error: null, status: AuthStatus.authenticating);
    try {
      final tokens = await _authRepository.login(request);
      final user = await _authRepository.getCurrentUser();
      final onboardingComplete = await _authRepository.isOnboardingComplete();
      state = state.copyWith(
        user: user,
        isAuthenticated: true,
        onboardingComplete: onboardingComplete,
        status: onboardingComplete ? AuthStatus.authenticated : AuthStatus.onboarding,
        isLoading: false,
      );
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
        status: AuthStatus.error,
      );
      rethrow;
    }
  }

  Future<void> register(RegisterRequest request) async {
    state = state.copyWith(isLoading: true, error: null, status: AuthStatus.authenticating);
    try {
      final tokens = await _authRepository.register(request);
      final user = await _authRepository.getCurrentUser();
      state = state.copyWith(
        user: user,
        isAuthenticated: true,
        onboardingComplete: false,
        status: AuthStatus.onboarding,
        isLoading: false,
      );
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
        status: AuthStatus.error,
      );
      rethrow;
    }
  }

  Future<void> logout() async {
    state = state.copyWith(isLoading: true);
    try {
      await _authRepository.logout();
      state = const AuthState(
        isLoading: false,
        status: AuthStatus.unauthenticated,
      );
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
        status: AuthStatus.error,
      );
      rethrow;
    }
  }

  Future<void> updateProfile(Map<String, dynamic> updates) async {
    if (state.user == null) return;
    try {
      final user = await _authRepository.updateProfile(updates);
      state = state.copyWith(user: user);
    } catch (e) {
      state = state.copyWith(error: e.toString());
      rethrow;
    }
  }

  Future<void> completeOnboarding() async {
    await _authRepository.setOnboardingComplete(true);
    state = state.copyWith(
      onboardingComplete: true,
      status: AuthStatus.authenticated,
    );
  }

  void clearError() {
    state = state.copyWith(error: null);
  }
}

