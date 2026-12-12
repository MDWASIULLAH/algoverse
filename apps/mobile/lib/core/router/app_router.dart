import '../../features/mastery/mastery_screen.dart';
import '../../features/auth/providers/auth_provider.dart';
import '../theme/app_colors.dart';
import '../theme/app_typography.dart';
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/constants/app_constants.dart';
import '../../features/auth/presentation/screens/login_screen.dart';
import '../../features/auth/presentation/screens/register_screen.dart';
import '../../features/auth/presentation/screens/onboarding_screen.dart';
import '../../features/dashboard/presentation/screens/dashboard_screen.dart';
import '../../features/editor/presentation/screens/editor_screen.dart';
import '../../features/laboratory/presentation/screens/laboratory_screen.dart';
import '../../features/debugger/presentation/screens/debug_screen.dart';
import '../../features/mentor/presentation/screens/mentor_screen.dart';
import '../../features/practice/presentation/screens/practice_screen.dart';
import '../../features/practice/presentation/screens/problem_detail_screen.dart';
import '../../features/analytics/presentation/screens/analytics_screen.dart';
import '../../features/settings/presentation/screens/settings_screen.dart';
import '../../shared/presentation/widgets/loading.dart';

final appRouterProvider = Provider<GoRouter>((ref) {
  final authState = ref.watch(authProvider);
  
  return GoRouter(
    initialLocation: '/mastery',
    debugLogDiagnostics: true,
    routes: [
      GoRoute(path: '/mastery', builder: (context, state) => const MasteryScreen()),
      GoRoute(
        path: '/',
        name: 'splash',
        builder: (context, state) => const SplashScreen(),
      ),
      GoRoute(
        path: '/onboarding',
        name: 'onboarding',
        builder: (context, state) => const OnboardingScreen(),
      ),
      GoRoute(
        path: '/login',
        name: 'login',
        builder: (context, state) => const LoginScreen(),
      ),
      GoRoute(
        path: '/register',
        name: 'register',
        builder: (context, state) => const RegisterScreen(),
      ),
      GoRoute(
        path: '/dashboard',
        name: 'dashboard',
        builder: (context, state) => const DashboardScreen(),
      ),
      GoRoute(
        path: '/editor/:projectId?',
        name: 'editor',
        builder: (context, state) {
          final projectId = state.pathParameters['projectId'];
          return EditorScreen(projectId: projectId);
        },
      ),
      GoRoute(
        path: '/laboratory/:traceId?',
        name: 'laboratory',
        builder: (context, state) {
          final traceId = state.pathParameters['traceId'];
          return LaboratoryScreen(traceId: traceId);
        },
      ),
      GoRoute(
        path: '/debugger/:sessionId?',
        name: 'debugger',
        builder: (context, state) {
          final sessionId = state.pathParameters['sessionId'];
          return DebugScreen(sessionId: sessionId);
        },
      ),
      GoRoute(
        path: '/mentor',
        name: 'mentor',
        builder: (context, state) => const MentorScreen(),
      ),
      GoRoute(
        path: '/practice',
        name: 'practice',
        builder: (context, state) => const PracticeScreen(),
      ),
      GoRoute(
        path: '/problem/:problemId',
        name: 'problem-detail',
        builder: (context, state) {
          final problemId = state.pathParameters['problemId']!;
          return ProblemDetailScreen(problemId: problemId);
        },
      ),
      GoRoute(
        path: '/analytics',
        name: 'analytics',
        builder: (context, state) => const AnalyticsScreen(),
      ),
      GoRoute(
        path: '/settings',
        name: 'settings',
        builder: (context, state) => const SettingsScreen(),
      ),
    ],
    redirect: (context, state) {
      final isLoggedIn = authState.isAuthenticated;
      final isOnboardingComplete = authState.onboardingComplete;
      final location = state.matchedLocation;
      if (location == '/mastery') return null;

      if (location.startsWith('/login') || location.startsWith('/register')) {
        if (isLoggedIn) return '/dashboard';
        return null;
      }

      if (location == '/onboarding') {
        if (isLoggedIn && isOnboardingComplete) return '/dashboard';
        return null;
      }

      if (isLoggedIn && !isOnboardingComplete && location != '/onboarding') {
        return '/onboarding';
      }

      if (!isLoggedIn && location != '/login' && location != '/register' && location != '/') {
        return '/login';
      }

      return null;
    },
    errorBuilder: (context, state) => const ErrorScreen(),
  );
});

class SplashScreen extends ConsumerWidget {
  const SplashScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return Scaffold(
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Container(
              width: 120,
              height: 120,
              decoration: BoxDecoration(
                gradient: AppColors.primaryGradient,
                borderRadius: BorderRadius.circular(28),
              ),
              child: const Icon(
                Icons.bolt,
                color: Colors.white,
                size: 60,
              ),
            ),
            const SizedBox(height: 24),
            Text(
              AppConstants.appName,
              style: AppTypography.displayMedium.copyWith(
                color: Theme.of(context).colorScheme.onSurface,
              ),
            ),
            const SizedBox(height: 8),
            Text(
              'Interactive Algorithm Visualization',
              style: AppTypography.bodyMedium.copyWith(
                color: Theme.of(context).colorScheme.onSurfaceVariant,
              ),
            ),
            const SizedBox(height: 48),
            const CircularProgressIndicator(),
          ],
        ),
      ),
    );
  }
}

class ErrorScreen extends StatelessWidget {
  const ErrorScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Center(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(
                Icons.error_outline,
                size: 64,
                color: Theme.of(context).colorScheme.error,
              ),
              const SizedBox(height: 16),
              Text(
                'Page Not Found',
                style: AppTypography.headlineMedium.copyWith(
                  color: Theme.of(context).colorScheme.onSurface,
                ),
              ),
              const SizedBox(height: 8),
              Text(
                'The page you\'re looking for doesn\'t exist or has been moved.',
                style: AppTypography.bodyMedium.copyWith(
                  color: Theme.of(context).colorScheme.onSurfaceVariant,
                ),
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: 24),
              FilledButton(
                onPressed: () => context.go('/dashboard'),
                child: const Text('Go to Dashboard'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

