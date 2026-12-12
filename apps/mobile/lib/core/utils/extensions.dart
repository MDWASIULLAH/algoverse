import 'package:flutter/material.dart';
import 'package:intl/intl.dart';

extension BuildContextExtensions on BuildContext {
  ThemeData get theme => Theme.of(this);
  ColorScheme get colors => theme.colorScheme;
  TextTheme get textTheme => theme.textTheme;
  MediaQueryData get mediaQuery => MediaQuery.of(this);
  Size get screenSize => mediaQuery.size;
  double get screenWidth => screenSize.width;
  double get screenHeight => screenSize.height;
  double get statusBarHeight => mediaQuery.padding.top;
  double get bottomPadding => mediaQuery.padding.bottom;
  bool get isDarkMode => theme.brightness == Brightness.dark;
  bool get isLandscape => mediaQuery.orientation == Orientation.landscape;
  bool get isTablet => screenWidth >= 600;
  bool get isDesktop => screenWidth >= 900;
  NavigatorState get navigator => Navigator.of(this);
  ScaffoldMessengerState get scaffoldMessenger => ScaffoldMessenger.of(this);
  
  void showSnackBar(String message, {Color? backgroundColor, Duration? duration}) {
    scaffoldMessenger.showSnackBar(
      SnackBar(
        content: Text(message),
        backgroundColor: backgroundColor,
        duration: duration ?? const Duration(seconds: 3),
        behavior: SnackBarBehavior.floating,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      ),
    );
  }
  
  void showErrorSnackBar(String message) {
    showSnackBar(message, backgroundColor: colors.error);
  }
  
  void showSuccessSnackBar(String message) {
    showSnackBar(message, backgroundColor: colors.primary);
  }
  
  Future<T?> pushNamed<T>(String routeName, {Object? arguments}) {
    return navigator.pushNamed<T>(routeName, arguments: arguments);
  }
  
  Future<T?> pushReplacementNamed<T>(String routeName, {Object? arguments}) {
    return navigator.pushReplacementNamed<T>(routeName, arguments: arguments);
  }
  
  void pop<T>([T? result]) {
    navigator.pop(result);
  }
  
  bool canPop() => navigator.canPop();
}

extension StringExtensions on String {
  bool get isNotBlank => trim().isNotEmpty;
  bool get isBlank => trim().isEmpty;
  
  String capitalize() {
    if (isEmpty) return this;
    return '${this[0].toUpperCase()}${substring(1).toLowerCase()}';
  }
  
  String capitalizeWords() {
    return split(' ').map((word) => word.capitalize()).join(' ');
  }
  
  String toCamelCase() {
    final words = split(RegExp(r'[_\-\s]+'));
    if (words.isEmpty) return this;
    return words.first.toLowerCase() + 
           words.skip(1).map((w) => w.capitalize()).join();
  }
  
  String toPascalCase() {
    return split(RegExp(r'[_\-\s]+')).map((w) => w.capitalize()).join();
  }
  
  String toSnakeCase() {
    return replaceAllMapped(RegExp(r'([A-Z])'), (match) => '_${match.group(1)!.toLowerCase()}')
        .replaceAll(RegExp(r'[-\s]+'), '_')
        .toLowerCase();
  }
  
  String truncate(int length, {String suffix = '...'}) {
    if (length <= 0) return '';
    if (this.length <= length) return this;
    return '${substring(0, length - suffix.length)}$suffix';
  }
  
  bool isValidEmail() {
    final emailRegex = RegExp(r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$');
    return emailRegex.hasMatch(this);
  }
  
  bool isValidUrl() {
    final urlRegex = RegExp(
      r'^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$',
      caseSensitive: false,
    );
    return urlRegex.hasMatch(this);
  }
  
  bool isValidUsername() {
    final usernameRegex = RegExp(r'^[a-zA-Z0-9_]{3,20}$');
    return usernameRegex.hasMatch(this);
  }
  
  bool isStrongPassword() {
    if (length < 8) return false;
    if (!RegExp(r'[A-Z]').hasMatch(this)) return false;
    if (!RegExp(r'[a-z]').hasMatch(this)) return false;
    if (!RegExp(r'[0-9]').hasMatch(this)) return false;
    if (!RegExp(r'[!@#$%^&*(),.?":{}|<>]').hasMatch(this)) return false;
    return true;
  }
  
  String removeHtmlTags() {
    return replaceAll(RegExp(r'<[^>]*>'), '');
  }
  
  List<String> splitLines() {
    return split(RegExp(r'\r?\n'));
  }
  
  String indent(int spaces) {
    final indentStr = ' ' * spaces;
    return splitLines().map((line) => '$indentStr$line').join('\n');
  }
}

extension DateTimeExtensions on DateTime {
  String format({String pattern = 'MMM d, yyyy'}) {
    return DateFormat(pattern).format(this);
  }
  
  String formatTime({String pattern = 'h:mm a'}) {
    return DateFormat(pattern).format(this);
  }
  
  String formatDateTime({String pattern = 'MMM d, yyyy h:mm a'}) {
    return DateFormat(pattern).format(this);
  }
  
  String relativeTime({DateTime? from}) {
    final now = from ?? DateTime.now();
    final difference = now.difference(this);
    
    if (difference.inSeconds < 60) {
      return 'just now';
    } else if (difference.inMinutes < 60) {
      return '${difference.inMinutes}m ago';
    } else if (difference.inHours < 24) {
      return '${difference.inHours}h ago';
    } else if (difference.inDays < 7) {
      return '${difference.inDays}d ago';
    } else if (difference.inDays < 30) {
      return '${(difference.inDays / 7).floor()}w ago';
    } else if (difference.inDays < 365) {
      return '${(difference.inDays / 30).floor()}mo ago';
    } else {
      return '${(difference.inDays / 365).floor()}y ago';
    }
  }
  
  DateTime get startOfDay => DateTime(year, month, day);
  DateTime get endOfDay => DateTime(year, month, day, 23, 59, 59, 999);
  DateTime get startOfWeek => subtract(Duration(days: weekday - 1));
  DateTime get endOfWeek => startOfWeek.add(const Duration(days: 6));
  DateTime get startOfMonth => DateTime(year, month, 1);
  DateTime get endOfMonth => DateTime(year, month + 1, 0, 23, 59, 59, 999);
  
  bool isToday() {
    final now = DateTime.now();
    return year == now.year && month == now.month && day == now.day;
  }
  
  bool isYesterday() {
    final yesterday = DateTime.now().subtract(const Duration(days: 1));
    return year == yesterday.year && month == yesterday.month && day == yesterday.day;
  }
  
  bool isThisWeek() {
    final now = DateTime.now();
    final startOfThisWeek = now.startOfWeek;
    final endOfThisWeek = now.endOfWeek;
    return isAfter(startOfThisWeek) && isBefore(endOfThisWeek);
  }
  
  Duration timeAgo({DateTime? from}) {
    return (from ?? DateTime.now()).difference(this);
  }
}

extension IterableExtensions<T> on Iterable<T> {
  T? get firstOrNull => isEmpty ? null : first;
  T? get lastOrNull => isEmpty ? null : last;
  
  List<T> distinctBy<K>(K Function(T) key) {
    final seen = <K>{};
    return where((element) => seen.add(key(element))).toList();
  }
  
  Map<K, List<T>> groupBy<K>(K Function(T) key) {
    final map = <K, List<T>>{};
    for (final element in this) {
      final k = key(element);
      map.putIfAbsent(k, () => []).add(element);
    }
    return map;
  }
  
  Map<K, T> toMapBy<K>(K Function(T) key) {
    return {for (final element in this) key(element): element};
  }
}

extension MapExtensions<K, V> on Map<K, V> {
  V? getOrElse(K key, V Function() defaultValue) {
    return containsKey(key) ? this[key]! : defaultValue();
  }
  
  Map<K, V> mapValues<V2>(V2 Function(V) transform) {
    return Map.fromEntries(entries.map((e) => MapEntry(e.key, transform(e.value))));
  }
  
  Map<K, V> filter(bool Function(K, V) test) {
    return Map.fromEntries(entries.where((e) => test(e.key, e.value)));
  }
}

extension NumExtensions on num {
  String formatCompact({int fractionDigits = 1}) {
    if (this >= 1000000) {
      return '${(this / 1000000).toStringAsFixed(fractionDigits)}M';
    } else if (this >= 1000) {
      return '${(this / 1000).toStringAsFixed(fractionDigits)}K';
    }
    return toString();
  }
  
  String formatDuration() {
    final seconds = (this / 1000).floor();
    if (seconds < 60) return '${seconds}s';
    final minutes = seconds ~/ 60;
    if (minutes < 60) return '${minutes}m ${seconds % 60}s';
    final hours = minutes ~/ 60;
    return '${hours}h ${minutes % 60}m';
  }
  
  double clamp(double min, double max) {
    if (this < min) return min;
    if (this > max) return max;
    return toDouble();
  }
}

extension ColorExtensions on Color {
  Color lighten(double amount) {
    assert(amount >= 0 && amount <= 1);
    final hsl = HSLColor.fromColor(this);
    return hsl.withLightness((hsl.lightness + amount).clamp(0.0, 1.0)).toColor();
  }
  
  Color darken(double amount) {
    assert(amount >= 0 && amount <= 1);
    final hsl = HSLColor.fromColor(this);
    return hsl.withLightness((hsl.lightness - amount).clamp(0.0, 1.0)).toColor();
  }
  
  Color withAlpha(int alpha) {
    return withValues(alpha: alpha / 255);
  }
}

extension WidgetExtensions on Widget {
  Widget paddingAll(double value) => Padding(padding: EdgeInsets.all(value), child: this);
  Widget paddingSymmetric({double horizontal = 0, double vertical = 0}) => 
      Padding(padding: EdgeInsets.symmetric(horizontal: horizontal, vertical: vertical), child: this);
  Widget paddingOnly({double left = 0, double top = 0, double right = 0, double bottom = 0}) =>
      Padding(padding: EdgeInsets.only(left: left, top: top, right: right, bottom: bottom), child: this);
  
  Widget centered() => Center(child: this);
  Widget expanded({int flex = 1}) => Expanded(flex: flex, child: this);
  Widget flexible({int flex = 1, FlexFit fit = FlexFit.loose}) => Flexible(flex: flex, fit: fit, child: this);
  
  Widget constrained({double? minWidth, double? maxWidth, double? minHeight, double? maxHeight}) =>
      ConstrainedBox(
        constraints: BoxConstraints(
          minWidth: minWidth ?? 0,
          maxWidth: maxWidth ?? double.infinity,
          minHeight: minHeight ?? 0,
          maxHeight: maxHeight ?? double.infinity,
        ),
        child: this,
      );
  
  Widget visible(bool visible) => visible ? this : const SizedBox.shrink();
  
  Widget onTap(VoidCallback onTap) => GestureDetector(onTap: onTap, child: this);
  Widget onLongPress(VoidCallback onLongPress) => GestureDetector(onLongPress: onLongPress, child: this);
  
  Widget animated({
    Duration duration = const Duration(milliseconds: 200),
    Curve curve = Curves.easeInOut,
  }) => AnimatedSwitcher(duration: duration, switchInCurve: curve, switchOutCurve: curve, child: this);
}

