import 'package:flutter_local_notifications/flutter_local_notifications.dart';
import 'package:timezone/timezone.dart' as tz;
import 'package:timezone/data/latest.dart' as tz;
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:permission_handler/permission_handler.dart';

final notificationServiceProvider = Provider<NotificationService>((ref) {
  return NotificationService();
});

class NotificationService {
  final FlutterLocalNotificationsPlugin _notifications = FlutterLocalNotificationsPlugin();
  bool _initialized = false;

  Future<void> initialize() async {
    if (_initialized) return;

    tz.initializeTimeZones();

    const AndroidInitializationSettings androidSettings = AndroidInitializationSettings('@mipmap/ic_launcher');
    const DarwinInitializationSettings iosSettings = DarwinInitializationSettings(
      requestAlertPermission: true,
      requestBadgePermission: true,
      requestSoundPermission: true,
    );

    const InitializationSettings settings = InitializationSettings(
      android: androidSettings,
      iOS: iosSettings,
    );

    await _notifications.initialize(
      settings,
      onDidReceiveNotificationResponse: _onNotificationTap,
    );

    await _requestPermissions();
    _initialized = true;
  }

  Future<void> _requestPermissions() async {
    final status = await Permission.notification.request();
    if (status.isDenied || status.isPermanentlyDenied) {
      // Handle permission denied
    }
  }

  void _onNotificationTap(NotificationResponse response) {
    // Handle notification tap
  }

  Future<void> showNotification({
    required int id,
    required String title,
    required String body,
    String? payload,
    NotificationPriority priority = NotificationPriority.high,
    NotificationCategory? category,
  }) async {
    await ensureInitialized();

    const AndroidNotificationDetails androidDetails = AndroidNotificationDetails(
      'algoverse_default',
      'AlgoVerse Notifications',
      channelDescription: 'Default notification channel for AlgoVerse',
      importance: Importance.high,
      priority: Priority.high,
      showWhen: true,
      enableVibration: true,
      playSound: true,
    );

    const DarwinNotificationDetails iosDetails = DarwinNotificationDetails(
      presentAlert: true,
      presentBadge: true,
      presentSound: true,
    );

    const NotificationDetails details = NotificationDetails(
      android: androidDetails,
      iOS: iosDetails,
    );

    await _notifications.show(id, title, body, details, payload: payload);
  }

  Future<void> scheduleNotification({
    required int id,
    required String title,
    required String body,
    required DateTime scheduledDate,
    String? payload,
    bool recurring = false,
  }) async {
    await ensureInitialized();

    const AndroidNotificationDetails androidDetails = AndroidNotificationDetails(
      'algoverse_scheduled',
      'Scheduled Notifications',
      channelDescription: 'Scheduled notifications for AlgoVerse',
      importance: Importance.high,
      priority: Priority.high,
    );

    const DarwinNotificationDetails iosDetails = DarwinNotificationDetails();

    const NotificationDetails details = NotificationDetails(
      android: androidDetails,
      iOS: iosDetails,
    );

    await _notifications.zonedSchedule(
      id,
      title,
      body,
      tz.TZDateTime.from(scheduledDate, tz.local),
      details,
      androidScheduleMode: AndroidScheduleMode.exactAllowWhileIdle,
      uiLocalNotificationDateInterpretation: UILocalNotificationDateInterpretation.absoluteTime,
      payload: payload,
      matchDateTimeComponents: recurring ? DateTimeComponents.time : null,
    );
  }

  Future<void> cancelNotification(int id) async {
    await _notifications.cancel(id);
  }

  Future<void> cancelAllNotifications() async {
    await _notifications.cancelAll();
  }

  Future<List<PendingNotificationRequest>> getPendingNotifications() async {
    return await _notifications.pendingNotificationRequests();
  }

  Future<void> showExecutionComplete({
    required String projectName,
    required bool success,
  }) async {
    await showNotification(
      id: DateTime.now().millisecondsSinceEpoch ~/ 1000,
      title: success ? 'Execution Complete' : 'Execution Failed',
      body: 'Your code in $projectName has ${success ? 'completed successfully' : 'failed'}.',
      payload: 'execution_complete',
    );
  }

  Future<void> showDebugBreakpoint({
    required String fileName,
    required int lineNumber,
  }) async {
    await showNotification(
      id: DateTime.now().millisecondsSinceEpoch ~/ 1000,
      title: 'Breakpoint Hit',
      body: 'Debugger paused at $fileName:$lineNumber',
      payload: 'debug_breakpoint',
    );
  }

  Future<void> showStreakReminder(int streakDays) async {
    await showNotification(
      id: 1001,
      title: 'Keep Your Streak!',
      body: 'You\\'re on a $streakDays-day streak. Complete a challenge today to keep it going!',
      payload: 'streak_reminder',
    );
  }

  Future<void> scheduleDailyReminder({int hour = 19, int minute = 0}) async {
    final now = DateTime.now();
    var scheduledDate = DateTime(now.year, now.month, now.day, hour, minute);
    if (scheduledDate.isBefore(now)) {
      scheduledDate = scheduledDate.add(const Duration(days: 1));
    }

    await scheduleNotification(
      id: 1002,
      title: 'Daily Coding Challenge',
      body: 'New algorithm challenges are waiting for you!',
      scheduledDate: scheduledDate,
      recurring: true,
      payload: 'daily_challenge',
    );
  }

  Future<void> ensureInitialized() async {
    if (!_initialized) await initialize();
  }
}

