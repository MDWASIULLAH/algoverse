import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:connectivity_plus/connectivity_plus.dart';
import '../services/api_service.dart';
import '../services/websocket_service.dart';
import '../services/storage_service.dart';
import '../services/notification_service.dart';

final connectivityProvider = StreamProvider<ConnectivityResult>((ref) {
  return Connectivity().onConnectivityChanged;
});

final isOnlineProvider = Provider<bool>((ref) {
  final connectivity = ref.watch(connectivityProvider);
  return connectivity.when(
    data: (result) => result != ConnectivityResult.none,
    loading: () => true,
    error: (_, __) => true,
  );
});

final apiServiceProvider = Provider<ApiService>((ref) {
  final service = ApiService();
  service.initialize();
  return service;
});

final webSocketServiceProvider = Provider<WebSocketService>((ref) {
  return WebSocketService();
});

final storageServiceProvider = Provider<StorageService>((ref) {
  final service = StorageService();
  service.initialize();
  return service;
});

final notificationServiceProvider = Provider<NotificationService>((ref) {
  final service = NotificationService();
  service.initialize();
  return service;
});

class AppProviders {
  static Future<void> initialize() async {
    // Initialize all services
    await StorageService().initialize();
    await NotificationService().initialize();
    await ApiService().initialize();
  }
}

