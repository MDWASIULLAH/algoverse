import 'package:freezed_annotation/freezed_annotation.dart';

part 'user.freezed.dart';
part 'user.g.dart';

@freezed
class User with _$User {
  const factory User({
    required String id,
    required String email,
    required String username,
    required String displayName,
    String? avatarUrl,
    required String role,
    required bool emailVerified,
    required bool onboardingComplete,
    required DateTime createdAt,
    required DateTime updatedAt,
    DateTime? lastLoginAt,
    Profile? profile,
    UserSettings? settings,
    UserStats? stats,
  }) = _User;

  factory User.fromJson(Map<String, dynamic> json) => _$UserFromJson(json);
}

@freezed
class Profile with _$Profile {
  const factory Profile({
    String? bio,
    String? location,
    String? website,
    String? githubUrl,
    String? linkedinUrl,
    String? twitterUrl,
    List<String>? skills,
    List<String>? interests,
    Map<String, dynamic>? preferences,
  }) = _Profile;

  factory Profile.fromJson(Map<String, dynamic> json) => _$ProfileFromJson(json);
}

@freezed
class UserSettings with _$UserSettings {
  const factory UserSettings({
    required String themeMode,
    required String editorTheme,
    required int fontSize,
    required bool wordWrap,
    required bool minimap,
    required bool lineNumbers,
    required bool bracketMatching,
    required bool autoIndent,
    required bool formatOnSave,
    required String tabSize,
    required bool insertSpaces,
    required bool showWhitespace,
    required bool showInvisibles,
    required bool autoSave,
    required int autoSaveDelay,
    required String language,
    required bool notificationsEnabled,
    required bool emailNotifications,
    required bool pushNotifications,
    required bool biometricEnabled,
    Map<String, dynamic>? customSettings,
  }) = _UserSettings;

  factory UserSettings.fromJson(Map<String, dynamic> json) => _$UserSettingsFromJson(json);
}

@freezed
class UserStats with _$UserStats {
  const factory UserStats({
    required int totalProjects,
    required int totalExecutions,
    required int totalLinesOfCode,
    required int currentStreak,
    required int longestStreak,
    required int problemsSolved,
    required int totalSubmissions,
    required int acceptedSubmissions,
    required Map<String, int> languageStats,
    required Map<String, int> topicMastery,
    required int xp,
    required int level,
    required List<Achievement> achievements,
  }) = _UserStats;

  factory UserStats.fromJson(Map<String, dynamic> json) => _$UserStatsFromJson(json);
}

@freezed
class Achievement with _$Achievement {
  const factory Achievement({
    required String id,
    required String name,
    required String description,
    required String icon,
    required String category,
    required int xpReward,
    required DateTime unlockedAt,
    bool isSecret,
  }) = _Achievement;

  factory Achievement.fromJson(Map<String, dynamic> json) => _$AchievementFromJson(json);
}

@freezed
class AuthTokens with _$AuthTokens {
  const factory AuthTokens({
    required String accessToken,
    required String refreshToken,
    required int expiresIn,
    required String tokenType,
  }) = _AuthTokens;

  factory AuthTokens.fromJson(Map<String, dynamic> json) => _$AuthTokensFromJson(json);
}

@freezed
class LoginRequest with _$LoginRequest {
  const factory LoginRequest({
    required String email,
    required String password,
    bool rememberMe,
    String? deviceId,
  }) = _LoginRequest;

  factory LoginRequest.fromJson(Map<String, dynamic> json) => _$LoginRequestFromJson(json);
}

@freezed
class RegisterRequest with _$RegisterRequest {
  const factory RegisterRequest({
    required String email,
    required String username,
    required String password,
    required String displayName,
    String? referralCode,
  }) = _RegisterRequest;

  factory RegisterRequest.fromJson(Map<String, dynamic> json) => _$RegisterRequestFromJson(json);
}

@freezed
class RefreshTokenRequest with _$RefreshTokenRequest {
  const factory RefreshTokenRequest({
    required String refreshToken,
  }) = _RefreshTokenRequest;

  factory RefreshTokenRequest.fromJson(Map<String, dynamic> json) => _$RefreshTokenRequestFromJson(json);
}

