import '\''package:flutter_test/flutter_test.dart'\'';
import '\''package:flutter_riverpod/flutter_riverpod.dart'\'';

import '\''package:algoverse_mobile/main.dart'\'';

void main() {
  testWidgets('AlgoVerse app loads correctly', (WidgetTester tester) async {
    await tester.pumpWidget(const ProviderScope(child: AlgoVerseApp()));
    
    // Verify the app renders without crashing
    expect(find.byType(MaterialApp), findsOneWidget);
  });

  testWidgets('Splash screen shows on initial load', (WidgetTester tester) async {
    await tester.pumpWidget(const ProviderScope(child: AlgoVerseApp()));
    await tester.pumpAndSettle();
    
    // Should show splash screen initially
    expect(find.text('AlgoVerse'), findsOneWidget);
    expect(find.text('Interactive Algorithm Visualization'), findsOneWidget);
  });
}

void main() {
  group('AppConstants', () {
    test('should have correct API endpoints', () {
      expect(AppConstants.apiBaseUrl, 'https://api.algoverse.dev/v1');
      expect(AppConstants.wsBaseUrl, 'wss://api.algoverse.dev/v1/ws');
    });

    test('should have supported languages', () {
      expect(AppConstants.supportedLanguages, contains('python'));
      expect(AppConstants.supportedLanguages, contains('javascript'));
      expect(AppConstants.supportedLanguages, contains('typescript'));
    });

    test('should have language extensions', () {
      expect(AppConstants.languageExtensions['python'], '.py');
      expect(AppConstants.languageExtensions['javascript'], '.js');
      expect(AppConstants.languageExtensions['typescript'], '.ts');
    });
  });

  group('StringExtensions', () {
    test('capitalize should work correctly', () {
      expect('hello'.capitalize(), 'Hello');
      expect('WORLD'.capitalize(), 'World');
      expect(''.capitalize(), '');
    });

    test('isValidEmail should validate emails', () {
      expect('test@example.com'.isValidEmail(), true);
      expect('invalid.email'.isValidEmail(), false);
      expect('@example.com'.isValidEmail(), false);
    });

    test('isStrongPassword should validate password strength', () {
      expect('StrongPass1!'.isStrongPassword(), true);
      expect('weak'.isStrongPassword(), false);
      expect('NoNumbers!'.isStrongPassword(), false);
      expect('nonumbers1!'.isStrongPassword(), false);
    });
  });

  group('DateTimeExtensions', () {
    test('relativeTime should format correctly', () {
      final now = DateTime.now();
      final minuteAgo = now.subtract(const Duration(minutes: 1));
      final hourAgo = now.subtract(const Duration(hours: 1));
      final dayAgo = now.subtract(const Duration(days: 1));
      final weekAgo = now.subtract(const Duration(days: 7));

      expect(minuteAgo.relativeTime(from: now), '1m ago');
      expect(hourAgo.relativeTime(from: now), '1h ago');
      expect(dayAgo.relativeTime(from: now), '1d ago');
      expect(weekAgo.relativeTime(from: now), '1w ago');
    });

    test('startOfDay and endOfDay should work', () {
      final dt = DateTime(2024, 1, 15, 14, 30, 45);
      expect(dt.startOfDay, DateTime(2024, 1, 15));
      expect(dt.endOfDay.hour, 23);
      expect(dt.endOfDay.minute, 59);
    });
  });

  group('Validators', () {
    test('validateEmail should work', () {
      expect(Validators.validateEmail('test@example.com'), null);
      expect(Validators.validateEmail('invalid'), 'Enter a valid email address');
      expect(Validators.validateEmail(null), 'Email is required');
    });

    test('validatePassword should work', () {
      expect(Validators.validatePassword('StrongPass1!'), null);
      expect(Validators.validatePassword('weak'), 'Password must be at least 8 characters');
      expect(Validators.validatePassword('NoNumbers!'), 'Password must contain at least one number');
      expect(Validators.validatePassword('nonumbers1!'), 'Password must contain at least one uppercase letter');
    });

    test('validateUsername should work', () {
      expect(Validators.validateUsername('valid_user'), null);
      expect(Validators.validateUsername('ab'), 'Username must be at least 3 characters');
      expect(Validators.validateUsername('invalid-user'), 'Username can only contain letters, numbers, and underscores');
    });
  });
}
