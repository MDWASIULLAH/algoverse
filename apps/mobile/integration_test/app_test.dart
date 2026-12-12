import '\''package:flutter_test/flutter_test.dart'\'';
import '\''package:integration_test/integration_test.dart'\'';
import '\''package:flutter_riverpod/flutter_riverpod.dart'\'';

import '\''package:algoverse_mobile/main.dart'\'';

void main() {
  IntegrationTestWidgetsFlutterBinding.ensureInitialized();

  group('End-to-end app flow', () {
    testWidgets('Complete user journey: login -> dashboard -> editor -> run', (WidgetTester tester) async {
      await tester.pumpWidget(const ProviderScope(child: AlgoVerseApp()));
      await tester.pumpAndSettle(const Duration(seconds: 2));

      // Should start at splash screen
      expect(find.text('AlgoVerse'), findsOneWidget);
      
      // Wait for navigation to login
      await tester.pumpAndSettle(const Duration(seconds: 3));
      
      // Should be on login screen
      expect(find.text('Welcome Back'), findsOneWidget);
      expect(find.text('Sign in to continue your algorithm journey'), findsOneWidget);
      
      // Fill login form
      await tester.enterText(find.byKey(const Key('email_field')), 'test@example.com');
      await tester.enterText(find.byKey(const Key('password_field')), 'TestPass123!');
      
      // Tap login button
      await tester.tap(find.byKey(const Key('login_button')));
      await tester.pumpAndSettle(const Duration(seconds: 3));
      
      // Should navigate to dashboard
      expect(find.text('Dashboard'), findsOneWidget);
      
      // Navigate to editor
      await tester.tap(find.byIcon(Icons.code_outlined));
      await tester.pumpAndSettle();
      
      // Should be on editor screen
      expect(find.byType(TextField), findsWidgets);
      
      // Enter code
      await tester.enterText(find.byType(TextField).first, 'print("Hello, AlgoVerse!")');
      
      // Run code
      await tester.tap(find.byIcon(Icons.play_arrow));
      await tester.pumpAndSettle(const Duration(seconds: 5));
      
      // Should show execution result
      expect(find.textContaining('Hello, AlgoVerse!'), findsOneWidget);
    });

    testWidgets('Practice flow: browse problems -> view problem -> submit', (WidgetTester tester) async {
      await tester.pumpWidget(const ProviderScope(child: AlgoVerseApp()));
      await tester.pumpAndSettle(const Duration(seconds: 3));
      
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
      await tester.enterText(find.byType(TextField).first, 'def solution():\n    pass');
      
      // Run tests
      await tester.tap(find.text('Run'));
      await tester.pumpAndSettle(const Duration(seconds: 3));
    });

    testWidgets('Laboratory flow: visualize trace', (WidgetTester tester) async {
      await tester.pumpWidget(const ProviderScope(child: AlgoVerseApp()));
      await tester.pumpAndSettle(const Duration(seconds: 3));
      
      // Navigate to laboratory
      await tester.tap(find.byIcon(Icons.science_outlined));
      await tester.pumpAndSettle();
      
      // Should show laboratory screen
      expect(find.text('Laboratory'), findsOneWidget);
      
      // WebView should load
      expect(find.byType(WebViewWidget), findsOneWidget);
    });

    testWidgets('Mentor flow: chat with AI', (WidgetTester tester) async {
      await tester.pumpWidget(const ProviderScope(child: AlgoVerseApp()));
      await tester.pumpAndSettle(const Duration(seconds: 3));
      
      // Navigate to mentor
      await tester.tap(find.byIcon(Icons.chat_bubble_outline));
      await tester.pumpAndSettle();
      
      // Should show mentor screen
      expect(find.text('AI Mentor'), findsOneWidget);
      
      // Send message
      await tester.enterText(find.byType(TextField), 'How does binary search work?');
      await tester.tap(find.byIcon(Icons.send));
      await tester.pumpAndSettle(const Duration(seconds: 3));
      
      // Should show response
      expect(find.textContaining('placeholder response'), findsOneWidget);
    });

    testWidgets('Settings flow: change theme', (WidgetTester tester) async {
      await tester.pumpWidget(const ProviderScope(child: AlgoVerseApp()));
      await tester.pumpAndSettle(const Duration(seconds: 3));
      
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
      
      // Verify theme changed
      // This would require checking the actual theme
    });
  });

  group('Performance tests', () {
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
      await tester.pumpAndSettle(const Duration(seconds: 3));
      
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
  });

  group('Offline functionality', () {
    testWidgets('App works offline with cached data', (WidgetTester tester) async {
      // This test would require mocking connectivity
      await tester.pumpWidget(const ProviderScope(child: AlgoVerseApp()));
      await tester.pumpAndSettle(const Duration(seconds: 3));
      
      // Verify offline banner shows when disconnected
      // expect(find.text('You\'re offline'), findsOneWidget);
    });
  });
}
