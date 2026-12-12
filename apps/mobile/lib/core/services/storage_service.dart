import 'package:shared_preferences/shared_preferences.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../constants/app_constants.dart';

final storageServiceProvider = Provider<StorageService>((ref) {
  return StorageService();
});

class StorageService {
  late final SharedPreferences _prefs;
  final FlutterSecureStorage _secureStorage = const FlutterSecureStorage(
    aOptions: AndroidOptions(
      encryptedSharedPreferences: true,
    ),
    iOptions: IOSOptions(
      accessibility: KeychainAccessibility.first_unlock_this_device,
    ),
  );
  bool _initialized = false;

  Future<void> initialize() async {
    if (_initialized) return;
    _prefs = await SharedPreferences.getInstance();
    _initialized = true;
  }

  Future<void> ensureInitialized() async {
    if (!_initialized) await initialize();
  }

  // Secure Storage Methods
  Future<void> setSecureString(String key, String value) async {
    await _secureStorage.write(key: key, value: value);
  }

  Future<String?> getSecureString(String key) async {
    return await _secureStorage.read(key: key);
  }

  Future<void> deleteSecureString(String key) async {
    await _secureStorage.delete(key: key);
  }

  Future<void> clearSecureStorage() async {
    await _secureStorage.deleteAll();
  }

  // SharedPreferences Methods
  Future<void> setString(String key, String value) async {
    await ensureInitialized();
    await _prefs.setString(key, value);
  }

  String? getString(String key) {
    if (!_initialized) return null;
    return _prefs.getString(key);
  }

  Future<void> setBool(String key, bool value) async {
    await ensureInitialized();
    await _prefs.setBool(key, value);
  }

  bool getBool(String key, {bool defaultValue = false}) {
    if (!_initialized) return defaultValue;
    return _prefs.getBool(key) ?? defaultValue;
  }

  Future<void> setInt(String key, int value) async {
    await ensureInitialized();
    await _prefs.setInt(key, value);
  }

  int getInt(String key, {int defaultValue = 0}) {
    if (!_initialized) return defaultValue;
    return _prefs.getInt(key) ?? defaultValue;
  }

  Future<void> setDouble(String key, double value) async {
    await ensureInitialized();
    await _prefs.setDouble(key, value);
  }

  double getDouble(String key, {double defaultValue = 0.0}) {
    if (!_initialized) return defaultValue;
    return _prefs.getDouble(key) ?? defaultValue;
  }

  Future<void> setStringList(String key, List<String> value) async {
    await ensureInitialized();
    await _prefs.setStringList(key, value);
  }

  List<String> getStringList(String key, {List<String> defaultValue = const []}) {
    if (!_initialized) return defaultValue;
    return _prefs.getStringList(key) ?? defaultValue;
  }

  Future<void> remove(String key) async {
    await ensureInitialized();
    await _prefs.remove(key);
  }

  Future<void> clear() async {
    await ensureInitialized();
    await _prefs.clear();
  }

  bool containsKey(String key) {
    if (!_initialized) return false;
    return _prefs.containsKey(key);
  }

  Set<String> getKeys() {
    if (!_initialized) return {};
    return _prefs.getKeys();
  }

  // Convenience Methods for App Constants
  Future<void> setAuthToken(String token) async {
    await setSecureString(AppConstants.storageKeyAuthToken, token);
  }

  String? getAuthToken() {
    return getSecureString(AppConstants.storageKeyAuthToken);
  }

  Future<void> setRefreshToken(String token) async {
    await setSecureString(AppConstants.storageKeyRefreshToken, token);
  }

  String? getRefreshToken() {
    return getSecureString(AppConstants.storageKeyRefreshToken);
  }

  Future<void> setThemeMode(String themeMode) async {
    await setString(AppConstants.storageKeyTheme, themeMode);
  }

  String getThemeMode({String defaultValue = 'system'}) {
    return getString(AppConstants.storageKeyTheme, defaultValue: defaultValue);
  }

  Future<void> setOnboardingComplete(bool complete) async {
    await setBool(AppConstants.storageKeyOnboardingComplete, complete);
  }

  bool getOnboardingComplete() {
    return getBool(AppConstants.storageKeyOnboardingComplete);
  }

  Future<void> setBiometricEnabled(bool enabled) async {
    await setBool(AppConstants.storageKeyBiometricEnabled, enabled);
  }

  bool getBiometricEnabled() {
    return getBool(AppConstants.storageKeyBiometricEnabled);
  }

  Future<void> setPushToken(String token) async {
    await setString(AppConstants.storageKeyPushToken, token);
  }

  String? getPushToken() {
    return getString(AppConstants.storageKeyPushToken);
  }

  // Offline Drafts
  Future<void> saveDraft(String projectId, String filePath, String content) async {
    final drafts = getDrafts();
    final key = '\/\';
    drafts[key] = {
      'content': content,
      'timestamp': DateTime.now().millisecondsSinceEpoch,
      'projectId': projectId,
      'filePath': filePath,
    };
    await setString(AppConstants.storageKeyOfflineDrafts, jsonEncode(drafts));
  }

  Map<String, dynamic> getDraft(String projectId, String filePath) {
    final drafts = getDrafts();
    final key = '\/\';
    return drafts[key] ?? {};
  }

  Map<String, dynamic> getDrafts() {
    final draftsJson = getString(AppConstants.storageKeyOfflineDrafts);
    if (draftsJson == null) return {};
    return jsonDecode(draftsJson) as Map<String, dynamic>;
  }

  Future<void> clearDraft(String projectId, String filePath) async {
    final drafts = getDrafts();
    final key = '\/\';
    drafts.remove(key);
    await setString(AppConstants.storageKeyOfflineDrafts, jsonEncode(drafts));
  }

  Future<void> clearAllDrafts() async {
    await remove(AppConstants.storageKeyOfflineDrafts);
  }

  // Recent Projects
  Future<void> addRecentProject(String projectId) async {
    final recent = getRecentProjects();
    recent.remove(projectId);
    recent.insert(0, projectId);
    if (recent.length > 10) recent.removeRange(10, recent.length);
    await setStringList(AppConstants.storageKeyRecentProjects, recent);
  }

  List<String> getRecentProjects() {
    return getStringList(AppConstants.storageKeyRecentProjects);
  }

  Future<void> clearRecentProjects() async {
    await remove(AppConstants.storageKeyRecentProjects);
  }

  // Editor Settings
  Future<void> setEditorSettings(Map<String, dynamic> settings) async {
    await setString(AppConstants.storageKeyEditorSettings, jsonEncode(settings));
  }

  Map<String, dynamic> getEditorSettings() {
    final settingsJson = getString(AppConstants.storageKeyEditorSettings);
    if (settingsJson == null) return {};
    return jsonDecode(settingsJson) as Map<String, dynamic>;
  }
}

import 'dart:convert';

