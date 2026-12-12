import "package:flutter/material.dart";
import "package:flutter_riverpod/flutter_riverpod.dart";
import "package:flutter_localizations/flutter_localizations.dart";
import "package:go_router/go_router.dart";
import "package:firebase_core/firebase_core.dart";
import "package:flutter_animate/flutter_animate.dart";

import "core/theme/app_theme.dart";
import "core/router/app_router.dart";
import "core/providers/app_providers.dart";
import "features/auth/presentation/screens/login_screen.dart";
import "features/auth/presentation/screens/register_screen.dart";
import "features/auth/presentation/screens/onboarding_screen.dart";
import "features/dashboard/presentation/screens/dashboard_screen.dart";
import "features/editor/presentation/screens/editor_screen.dart";
import "features/laboratory/presentation/screens/laboratory_screen.dart";
import "features/debugger/presentation/screens/debug_screen.dart";
import "features/mentor/presentation/screens/mentor_screen.dart";
import "features/practice/presentation/screens/practice_screen.dart";
import "features/practice/presentation/screens/problem_detail_screen.dart";
import "features/analytics/presentation/screens/analytics_screen.dart";
import "features/settings/presentation/screens/settings_screen.dart";
import "shared/presentation/widgets/loading.dart";

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();

  // Initialize Firebase
  if (const bool.fromEnvironment('ENABLE_FIREBASE', defaultValue: false)) {
    await Firebase.initializeApp();
  }

  // Initialize app providers
  await AppProviders.initialize();

  runApp(
    const ProviderScope(
      child: AlgoVerseApp(),
    ),
  );
}

class AlgoVerseApp extends ConsumerWidget {
  const AlgoVerseApp({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final router = ref.watch(appRouterProvider);

    return MaterialApp.router(
      title: "AlgoVerse",
      debugShowCheckedModeBanner: false,
      theme: AppTheme.lightTheme,
      darkTheme: AppTheme.darkTheme,
      themeMode: ThemeMode.system,
      routerConfig: router,
      localizationsDelegates: const [
        GlobalMaterialLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
      ],
      supportedLocales: const [
        Locale("en"),
        Locale("es"),
        Locale("fr"),
        Locale("de"),
        Locale("ja"),
        Locale("ko"),
        Locale("zh"),
      ],
      builder: (context, child) {
        return MediaQuery(
          data: MediaQuery.of(context).copyWith(
            textScaler: TextScaler.linear(
              MediaQuery.of(context).textScaler.scale(1.0).clamp(0.8, 1.3),
            ),
          ),
          child: child!,
        );
      },
    );
  }
}

