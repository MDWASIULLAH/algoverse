import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../core/services/api_service.dart';
import '../core/services/storage_service.dart';
import '../core/constants/app_constants.dart';
import '../core/errors/app_exceptions.dart';
import '../models/user.dart';

final settingsRepositoryProvider = Provider<SettingsRepository>((ref) {
  return SettingsRepository(
    apiService: ref.watch(apiServiceProvider),
    storageService: ref.watch(storageServiceProvider),
  );
});

class SettingsRepository {
  final ApiService _apiService;
  final StorageService _storageService;

  SettingsRepository({
    required ApiService apiService,
    required StorageService storageService,
  })  : _apiService = apiService,
        _storageService = storageService;

  // Theme
  Future<void> setThemeMode(String themeMode) async {
    await _storageService.setThemeMode(themeMode);
    try {
      await _apiService.patch('/user/settings/theme', data: {'themeMode': themeMode});
    } catch (_) {
      // Ignore sync errors
    }
  }

  String getThemeMode() {
    return _storageService.getThemeMode();
  }

  // Editor Settings
  Future<void> setEditorSettings(Map<String, dynamic> settings) async {
    await _storageService.setEditorSettings(settings);
    try {
      await _apiService.patch('/user/settings/editor', data: settings);
    } catch (_) {
      // Ignore sync errors
    }
  }

  Map<String, dynamic> getEditorSettings() {
    return _storageService.getEditorSettings();
  }

  Future<void> updateEditorSetting(String key, dynamic value) async {
    final settings = getEditorSettings();
    settings[key] = value;
    await setEditorSettings(settings);
  }

  // Account Settings
  Future<UserSettings> getUserSettings() async {
    final response = await _apiService.get<Map<String, dynamic>>('/user/settings');
    return UserSettings.fromJson(response.data!);
  }

  Future<void> updateUserSettings(UserSettings settings) async {
    await _apiService.patch('/user/settings', data: settings.toJson());
  }

  Future<void> updateNotificationSettings({
    bool? enabled,
    bool? email,
    bool? push,
  }) async {
    await _apiService.patch('/user/settings/notifications', data: {
      if (enabled != null) 'enabled': enabled,
      if (email != null) 'email': email,
      if (push != null) 'push': push,
    });
  }

  Future<void> updatePrivacySettings({
    bool? profilePublic,
    bool? showActivity,
    bool? showStats,
  }) async {
    await _apiService.patch('/user/settings/privacy', data: {
      if (profilePublic != null) 'profilePublic': profilePublic,
      if (showActivity != null) 'showActivity': showActivity,
      if (showStats != null) 'showStats': showStats,
    });
  }

  // Sync
  Future<void> syncSettings() async {
    try {
      final serverSettings = await getUserSettings();
      await _storageService.setEditorSettings(serverSettings.toJson());
    } catch (_) {
      // Ignore sync errors
    }
  }

  // Data Export/Import
  Future<String> exportData() async {
    final response = await _apiService.get<Map<String, dynamic>>('/user/data/export');
    return response.data!['downloadUrl'] as String;
  }

  Future<void> importData(String filePath) async {
    // Implementation would upload the file
    await _apiService.post('/user/data/import', data: {'filePath': filePath});
  }

  Future<void> deleteAccount({required String password}) async {
    await _apiService.delete('/user/account', data: {'password': password});
  }

  // Push Token
  Future<void> updatePushToken(String token) async {
    await _storageService.setPushToken(token);
    await _apiService.post('/user/push-token', data: {'token': token});
  }

  // Preferences
  Future<void> setPreference(String key, dynamic value) async {
    final prefs = _storageService.getEditorSettings();
    prefs[key] = value;
    await _storageService.setEditorSettings(prefs);
  }

  dynamic getPreference(String key, {dynamic defaultValue}) {
    final prefs = _storageService.getEditorSettings();
    return prefs[key] ?? defaultValue;
  }
}

