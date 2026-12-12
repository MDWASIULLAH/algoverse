// User Models for AlgoVerse API

import 'package:freezed_annotation/freezed_annotation.dart';

part 'user.freezed.dart';
part 'user.g.dart';

@freezed
class User with _$User {
  const factory User({
    required String id,
    required String email,
    required String name,
    String? avatarUrl,
    required UserRole role,
    required bool isEmailVerified,
    required bool isActive,
    required String createdAt,
    required String updatedAt,
    String? lastLoginAt,
    required UserPreferences preferences,
    required UserStats stats,
  }) = _User;

  factory User.fromJson(Map<String, dynamic> json) => _$UserFromJson(json);
}

@freezed
class UserPreferences with _$UserPreferences {
  const factory UserPreferences({
    required ThemeMode theme,
    required String language,
    required String timezone,
    required bool emailNotifications,
    required bool pushNotifications,
    required double defaultExecutionSpeed,
    required int autoSaveInterval,
    required bool showHints,
    required bool enableAnimations,
    required bool reducedMotion,
    required double codeFontSize,
    required EditorTheme editorTheme,
  }) = _UserPreferences;

  factory UserPreferences.fromJson(Map<String, dynamic> json) => _$UserPreferencesFromJson(json);
}

@freezed
class UserStats with _$UserStats {
  const factory UserStats({
    required int totalTraces,
    required int completedTraces,
    required int totalStepsExecuted,
    required int totalTimeSpentMs,
    required List<String> algorithmsCompleted,
    required int currentStreakDays,
    required int longestStreakDays,
    required int xp,
    required int level,
    required List<Badge> badges,
  }) = _UserStats;

  factory UserStats.fromJson(Map<String, dynamic> json) => _$UserStatsFromJson(json);
}

@freezed
class Badge with _$Badge {
  const factory Badge({
    required String id,
    required String name,
    required String description,
    required String icon,
    required String earnedAt,
    required BadgeRarity rarity,
  }) = _Badge;

  factory Badge.fromJson(Map<String, dynamic> json) => _$BadgeFromJson(json);
}

enum UserRole { user, admin, instructor }
enum ThemeMode { light, dark, system }
enum EditorTheme { vsLight, vsDark, hcLight, hcDark }
enum BadgeRarity { common, rare, epic, legendary }

extension UserRoleExtension on UserRole {
  String get value => name;
  static UserRole fromString(String value) => UserRole.values.firstWhere((e) => e.name == value);
}

extension ThemeModeExtension on ThemeMode {
  String get value => name;
  static ThemeMode fromString(String value) => ThemeMode.values.firstWhere((e) => e.name == value);
}

extension EditorThemeExtension on EditorTheme {
  String get value => name;
  static EditorTheme fromString(String value) => EditorTheme.values.firstWhere((e) => e.name == value);
}

extension BadgeRarityExtension on BadgeRarity {
  String get value => name;
  static BadgeRarity fromString(String value) => BadgeRarity.values.firstWhere((e) => e.name == value);
}
