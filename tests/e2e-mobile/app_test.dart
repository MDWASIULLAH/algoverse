import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:algoverse_mobile/main.dart';

void main() {
  IntegrationTestWidgetsFlutterBinding.ensureInitialized();

  group('Mobile App Integration Tests', () {
    testWidgets('Login flow', (WidgetTester tester) async {
      await tester.pumpWidget(const ProviderScope(child: AlgoVerseApp()));
      await tester.pumpAndSettle(const Duration(seconds: 3));

      // Should start at splash screen
      expect(find.text('AlgoVerse'), findsOneWidget);

      // Wait for navigation to login
      await tester.pumpAndSettle(const Duration(seconds: 2));

      // Should be on login screen
      expect(find.text('Welcome Back'), findsOneWidget);
      expect(find.text('Sign in to continue your algorithm journey'), findsOneWidget);

      // Fill login form
      await tester.enterText(find.byKey(const Key('email_field')), 'test@example.com');
      await tester.enterText(find.byKey(const Key('password_field')), 'TestPass123!');

      // Tap login button
      await tester.tap(find.byKey(const Key('login_button')));
      await tester.pumpAndSettle(const Duration(seconds: 5));

      // Should navigate to dashboard
      expect(find.text('Dashboard'), findsOneWidget);
    });

    testWidgets('Editor typing', (WidgetTester tester) async {
      await tester.pumpWidget(const ProviderScope(child: AlgoVerseApp()));
      await tester.pumpAndSettle(const Duration(seconds: 5));

      // Login first (if needed)
      if (find.text('Welcome Back').evaluate().isNotEmpty) {
        await tester.enterText(find.byKey(const Key('email_field')), 'test@example.com');
        await tester.enterText(find.byKey(const Key('password_field')), 'TestPass123!');
        await tester.tap(find.byKey(const Key('login_button')));
        await tester.pumpAndSettle(const Duration(seconds: 5));
      }

      // Navigate to editor
      await tester.tap(find.byIcon(Icons.code_outlined));
      await tester.pumpAndSettle();

      // Should be on editor screen
      expect(find.byType(TextField), findsWidgets);

      // Enter code
      const code = '''def quicksort(arr):
    if len(arr) <= 1:
        return arr
    pivot = arr[len(arr) // 2]
    left = [x for x in arr if x < pivot]
    middle = [x for x in arr if x == pivot]
    right = [x for x in arr if x > pivot]
    return quicksort(left) + middle + quicksort(right)

print(quicksort([3, 6, 8, 10, 1, 2, 1]))''';

      await tester.enterText(find.byType(TextField).first, code);
      await tester.pumpAndSettle();

      // Verify code entered
      expect(find.textContaining('quicksort'), findsOneWidget);
      expect(find.textContaining('pivot'), findsOneWidget);
    });

    testWidgets('Run code', (WidgetTester tester) async {
      await tester.pumpWidget(const ProviderScope(child: AlgoVerseApp()));
      await tester.pumpAndSettle(const Duration(seconds: 5));

      // Login if needed
      if (find.text('Welcome Back').evaluate().isNotEmpty) {
        await tester.enterText(find.byKey(const Key('email_field')), 'test@example.com');
        await tester.enterText(find.byKey(const Key('password_field')), 'TestPass123!');
        await tester.tap(find.byKey(const Key('login_button')));
        await tester.pumpAndSettle(const Duration(seconds: 5));
      }

      // Navigate to editor
      await tester.tap(find.byIcon(Icons.code_outlined));
      await tester.pumpAndSettle();

      // Enter simple code
      await tester.enterText(find.byType(TextField).first, 'print(\"Hello, AlgoVerse!\")');

      // Run code
      await tester.tap(find.byIcon(Icons.play_arrow));
      await tester.pumpAndSettle(const Duration(seconds: 10));

      // Should show execution result
      expect(find.textContaining('Hello, AlgoVerse!'), findsOneWidget);
      expect(find.text('Completed'), findsOneWidget);
    });

    testWidgets('Visualization WebView', (WidgetTester tester) async {
      await tester.pumpWidget(const ProviderScope(child: AlgoVerseApp()));
      await tester.pumpAndSettle(const Duration(seconds: 5));

      // Login if needed
      if (find.text('Welcome Back').evaluate().isNotEmpty) {
        await tester.enterText(find.byKey(const Key('email_field')), 'test@example.com');
        await tester.enterText(find.byKey(const Key('password_field')), 'TestPass123!');
        await tester.tap(find.byKey(const Key('login_button')));
        await tester.pumpAndSettle(const Duration(seconds: 5));
      }

      // Navigate to laboratory
      await tester.tap(find.byIcon(Icons.science_outlined));
      await tester.pumpAndSettle();

      // Should show laboratory screen
      expect(find.text('Laboratory'), findsOneWidget);

      // WebView should load
      expect(find.byType(WebViewWidget), findsOneWidget);

      // Run a trace to visualize
      await tester.tap(find.byIcon(Icons.play_arrow));
      await tester.pumpAndSettle(const Duration(seconds: 10));

      // WebView should show visualization
      expect(find.byType(WebViewWidget), findsOneWidget);
    });

    testWidgets('Step through timeline', (WidgetTester tester) async {
      await tester.pumpWidget(const ProviderScope(child: AlgoVerseApp()));
      await tester.pumpAndSettle(const Duration(seconds: 5));

      // Login if needed
      if (find.text('Welcome Back').evaluate().isNotEmpty) {
        await tester.enterText(find.byKey(const Key('email_field')), 'test@example.com');
        await tester.enterText(find.byKey(const Key('password_field')), 'TestPass123!');
        await tester.tap(find.byKey(const Key('login_button')));
        await tester.pumpAndSettle(const Duration(seconds: 5));
      }

      // Navigate to laboratory
      await tester.tap(find.byIcon(Icons.science_outlined));
      await tester.pumpAndSettle();

      // Run code to generate trace
      await tester.tap(find.byIcon(Icons.play_arrow));
      await tester.pumpAndSettle(const Duration(seconds: 10));

      // Step forward
      await tester.tap(find.byIcon(Icons.skip_next));
      await tester.pumpAndSettle();

      // Step backward
      await tester.tap(find.byIcon(Icons.skip_previous));
      await tester.pumpAndSettle();

      // Seek to frame
      await tester.tap(find.byIcon(Icons.timeline));
      await tester.pumpAndSettle();
      await tester.enterText(find.byType(TextField).first, '5');
      await tester.tap(find.text('Go'));
      await tester.pumpAndSettle();
    });

    testWidgets('AI Mentor interaction', (WidgetTester tester) async {
      await tester.pumpWidget(const ProviderScope(child: AlgoVerseApp()));
      await tester.pumpAndSettle(const Duration(seconds: 5));

      // Login if needed
      if (find.text('Welcome Back').evaluate().isNotEmpty) {
        await tester.enterText(find.byKey(const Key('email_field')), 'test@example.com');
        await tester.enterText(find.byKey(const Key('password_field')), 'TestPass123!');
        await tester.tap(find.byKey(const Key('login_button')));
        await tester.pumpAndSettle(const Duration(seconds: 5));
      }

      // Navigate to mentor
      await tester.tap(find.byIcon(Icons.chat_bubble_outline));
      await tester.pumpAndSettle();

      // Should show mentor screen
      expect(find.text('AI Mentor'), findsOneWidget);

      // Send message
      await tester.enterText(find.byType(TextField), 'How does binary search work?');
      await tester.tap(find.byIcon(Icons.send));
      await tester.pumpAndSettle(const Duration(seconds: 10));

      // Should show response
      expect(find.textContaining('binary search'), findsOneWidget);
    });

    testWidgets('Practice problem flow', (WidgetTester tester) async {
      await tester.pumpWidget(const ProviderScope(child: AlgoVerseApp()));
      await tester.pumpAndSettle(const Duration(seconds: 5));

      // Login if needed
      if (find.text('Welcome Back').evaluate().isNotEmpty) {
        await tester.enterText(find.byKey(const Key('email_field')), 'test@example.com');
        await tester.enterText(find.byKey(const Key('password_field')), 'TestPass123!');
        await tester.tap(find.byKey(const Key('login_button')));
        await tester.pumpAndSettle(const Duration(seconds: 5));
      }

      // Navigate to practice
      await tester.tap(find.byIcon(Icons.psychology_outlined));
      await tester.pumpAndSettle();

      // Should show practice screen
      expect(find.text('Practice'), findsOneWidget);

      // Tap on a problem card
      await tester.tap(find.byType(Card).first);
      await tester.pumpAndSettle();

      // Should show problem detail
      expect(find.text('Two Sum'), findsOneWidget);

      // Switch to editor tab
      await tester.tap(find.text('Editor'));
      await tester.pumpAndSettle();

      // Enter solution
      await tester.enterText(find.byType(TextField).first, '''def two_sum(nums, target):
    seen = {}
    for i, num in enumerate(nums):
        complement = target - num
        if complement in seen:
            return [seen[complement], i]
        seen[num] = i
    return []''');

      // Run tests
      await tester.tap(find.text('Run'));
      await tester.pumpAndSettle(const Duration(seconds: 10));

      // Should show test results
      expect(find.textContaining('passed'), findsOneWidget);
    });

    testWidgets('Offline mode', (WidgetTester tester) async {
      await tester.pumpWidget(const ProviderScope(child: AlgoVerseApp()));
      await tester.pumpAndSettle(const Duration(seconds: 5));

      // Login if needed
      if (find.text('Welcome Back').evaluate().isNotEmpty) {
        await tester.enterText(find.byKey(const Key('email_field')), 'test@example.com');
        await tester.enterText(find.byKey(const Key('password_field')), 'TestPass123!');
        await tester.tap(find.byKey(const Key('login_button')));
        await tester.pumpAndSettle(const Duration(seconds: 5));
      }

      // Simulate offline (would need network mocking in real test)
      // Verify offline indicator
      // expect(find.text('You\'re offline'), findsOneWidget);

      // Should still be able to view cached content
      await tester.tap(find.byIcon(Icons.code_outlined));
      await tester.pumpAndSettle();
      expect(find.byType(TextField), findsWidgets);
    });

    testWidgets('Theme switching', (WidgetTester tester) async {
      await tester.pumpWidget(const ProviderScope(child: AlgoVerseApp()));
      await tester.pumpAndSettle(const Duration(seconds: 5));

      // Navigate to settings
      await tester.tap(find.byIcon(Icons.settings_outlined));
      await tester.pumpAndSettle();

      // Should show settings screen
      expect(find.text('Settings'), findsOneWidget);

      // Change theme
      await tester.tap(find.text('Theme'));
      await tester.pumpAndSettle();

      // Select dark theme
      await tester.tap(find.text('Dark'));
      await tester.pumpAndSettle();

      // Verify theme changed (check a UI element)
      // This would require checking actual theme colors
    });
  });

  group('Performance Tests', () {
    testWidgets('App launches within acceptable time', (WidgetTester tester) async {
      final stopwatch = Stopwatch()..start();

      await tester.pumpWidget(const ProviderScope(child: AlgoVerseApp()));
      await tester.pumpAndSettle();

      stopwatch.stop();

      // App should launch within 3 seconds
      expect(stopwatch.elapsedMilliseconds, lessThan(3000));
    });

    testWidgets('Navigation between tabs is smooth', (WidgetTester tester) async {
      await tester.pumpWidget(const ProviderScope(child: AlgoVerseApp()));
      await tester.pumpAndSettle(const Duration(seconds: 5));

      final tabs = [
        Icons.dashboard_outlined,
        Icons.code_outlined,
        Icons.science_outlined,
        Icons.psychology_outlined,
        Icons.chat_bubble_outline,
      ];

      for (final icon in tabs) {
        final stopwatch = Stopwatch()..start();
        await tester.tap(find.byIcon(icon));
        await tester.pumpAndSettle();
        stopwatch.stop();

        // Each navigation should complete within 500ms
        expect(stopwatch.elapsedMilliseconds, lessThan(500));
      }
    });

    testWidgets('Code execution completes in reasonable time', (WidgetTester tester) async {
      await tester.pumpWidget(const ProviderScope(child: AlgoVerseApp()));
      await tester.pumpAndSettle(const Duration(seconds: 5));

      // Login if needed
      if (find.text('Welcome Back').evaluate().isNotEmpty) {
        await tester.enterText(find.byKey(const Key('email_field')), 'test@example.com');
        await tester.enterText(find.byKey(const Key('password_field')), 'TestPass123!');
        await tester.tap(find.byKey(const Key('login_button')));
        await tester.pumpAndSettle(const Duration(seconds: 5));
      }

      // Navigate to editor
      await tester.tap(find.byIcon(Icons.code_outlined));
      await tester.pumpAndSettle();

      // Enter simple code
      await tester.enterText(find.byType(TextField).first, 'print(\"test\")');

      final stopwatch = Stopwatch()..start();
      await tester.tap(find.byIcon(Icons.play_arrow));
      await tester.pumpAndSettle(const Duration(seconds: 10));
      stopwatch.stop();

      // Execution should complete within 10 seconds
      expect(stopwatch.elapsedMilliseconds, lessThan(10000));
    });
  });
}
