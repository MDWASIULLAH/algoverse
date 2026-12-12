import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/providers/app_providers.dart';
import '../../../repositories/project_repository.dart';
import '../../../repositories/learning_repository.dart';
import '../../../models/project.dart';
import '../../../models/learning.dart';

final dashboardProvider = StateNotifierProvider<DashboardNotifier, DashboardState>((ref) {
  return DashboardNotifier(
    projectRepository: ref.watch(projectRepositoryProvider),
    learningRepository: ref.watch(learningRepositoryProvider),
  );
});

class DashboardState {
  final List<Project> recentProjects;
  final List<Project> starredProjects;
  final LearningStats? learningStats;
  final Map<String, dynamic>? analytics;
  final bool isLoading;
  final String? error;

  const DashboardState({
    this.recentProjects = const [],
    this.starredProjects = const [],
    this.learningStats,
    this.analytics,
    this.isLoading = false,
    this.error,
  });

  DashboardState copyWith({
    List<Project>? recentProjects,
    List<Project>? starredProjects,
    LearningStats? learningStats,
    Map<String, dynamic>? analytics,
    bool? isLoading,
    String? error,
  }) {
    return DashboardState(
      recentProjects: recentProjects ?? this.recentProjects,
      starredProjects: starredProjects ?? this.starredProjects,
      learningStats: learningStats ?? this.learningStats,
      analytics: analytics ?? this.analytics,
      isLoading: isLoading ?? this.isLoading,
      error: error ?? this.error,
    );
  }
}

class DashboardNotifier extends StateNotifier<DashboardState> {
  final ProjectRepository _projectRepository;
  final LearningRepository _learningRepository;

  DashboardNotifier({
    required ProjectRepository projectRepository,
    required LearningRepository learningRepository,
  })  : _projectRepository = projectRepository,
        _learningRepository = learningRepository,
        super(const DashboardState()) {
    loadDashboard();
  }

  Future<void> loadDashboard() async {
    state = state.copyWith(isLoading: true, error: null);
    try {
      final results = await Future.wait([
        _projectRepository.getProjects(limit: 5, status: ProjectStatus.active),
        _projectRepository.getProjects(limit: 3, status: ProjectStatus.active), // starred would be filtered
        _learningRepository.getStats(),
        _learningRepository.getAnalytics(period: 'week'),
      ]);
      
      state = state.copyWith(
        recentProjects: results[0] as List<Project>,
        starredProjects: results[1] as List<Project>,
        learningStats: results[2] as LearningStats,
        analytics: results[3] as Map<String, dynamic>,
        isLoading: false,
      );
    } catch (e) {
      state = state.copyWith(isLoading: false, error: e.toString());
    }
  }

  Future<void> refresh() async {
    await loadDashboard();
  }
}

