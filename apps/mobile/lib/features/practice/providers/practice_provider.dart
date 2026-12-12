import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../models/problem.dart';
import '../../../repositories/problem_repository.dart';

final practiceProvider = StateNotifierProvider<PracticeNotifier, PracticeState>((ref) {
  return PracticeNotifier(
    problemRepository: ref.watch(problemRepositoryProvider),
  );
});

class PracticeState {
  final List<Problem> problems;
  final ProblemFilter filter;
  final bool isLoading;
  final bool isLoadingMore;
  final String? error;
  final int currentPage;
  final bool hasMore;

  const PracticeState({
    this.problems = const [],
    this.filter = const ProblemFilter(),
    this.isLoading = false,
    this.isLoadingMore = false,
    this.error,
    this.currentPage = 1,
    this.hasMore = true,
  });

  PracticeState copyWith({
    List<Problem>? problems,
    ProblemFilter? filter,
    bool? isLoading,
    bool? isLoadingMore,
    String? error,
    int? currentPage,
    bool? hasMore,
  }) {
    return PracticeState(
      problems: problems ?? this.problems,
      filter: filter ?? this.filter,
      isLoading: isLoading ?? this.isLoading,
      isLoadingMore: isLoadingMore ?? this.isLoadingMore,
      error: error ?? this.error,
      currentPage: currentPage ?? this.currentPage,
      hasMore: hasMore ?? this.hasMore,
    );
  }
}

class PracticeNotifier extends StateNotifier<PracticeState> {
  final ProblemRepository _problemRepository;

  PracticeNotifier({required ProblemRepository problemRepository})
      : _problemRepository = problemRepository,
        super(const PracticeState()) {
    loadProblems();
  }

  Future<void> loadProblems({bool refresh = false}) async {
    if (refresh) {
      state = state.copyWith(
        isLoading: true,
        currentPage: 1,
        hasMore: true,
        error: null,
      );
    } else {
      state = state.copyWith(isLoadingMore: true, error: null);
    }

    try {
      final filter = state.filter.copyWith(page: state.currentPage, limit: 20);
      final problems = await _problemRepository.getProblems(filter);
      
      if (refresh) {
        state = state.copyWith(
          problems: problems,
          isLoading: false,
          isLoadingMore: false,
          hasMore: problems.length >= 20,
        );
      } else {
        state = state.copyWith(
          problems: [...state.problems, ...problems],
          isLoading: false,
          isLoadingMore: false,
          hasMore: problems.length >= 20,
        );
      }
    } catch (e) {
      state = state.copyWith(isLoading: false, isLoadingMore: false, error: e.toString());
    }
  }

  Future<void> loadMore() async {
    if (!state.hasMore || state.isLoadingMore) return;
    state = state.copyWith(currentPage: state.currentPage + 1);
    await loadProblems();
  }

  void updateFilter(ProblemFilter filter) {
    state = state.copyWith(filter: filter, currentPage: 1);
    loadProblems(refresh: true);
  }

  Future<void> refresh() async {
    await loadProblems(refresh: true);
  }
}

