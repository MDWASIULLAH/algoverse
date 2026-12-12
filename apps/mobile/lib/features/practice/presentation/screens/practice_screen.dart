import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:flutter_animate/flutter_animate.dart';

import '../../../../core/theme/app_theme.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/theme/app_typography.dart';
import '../../../../core/constants/app_constants.dart';
import '../../../../shared/presentation/widgets/app_bar.dart';
import '../../../../shared/presentation/widgets/bottom_nav.dart'
import '../../../../shared/presentation/widgets/loading.dart'
import '../../providers/practice_provider.dart'
import '../widgets/problem_card.dart'
import '../widgets/test_result_card.dart'
import '../../../../models/problem.dart'

class PracticeScreen extends ConsumerStatefulWidget {
  const PracticeScreen({super.key});

  @override
  ConsumerState<PracticeScreen> createState() => _PracticeScreenState();
}

class _PracticeScreenState extends ConsumerState<PracticeScreen> {
  final _scrollController = ScrollController();

  @override
  void initState() {
    super.initState();
    _scrollController.addListener(_onScroll);
  }

  @override
  void dispose() {
    _scrollController.dispose();
    super.dispose();
  }

  void _onScroll() {
    if (_scrollController.position.pixels >= _scrollController.position.maxScrollExtent - 200) {
      ref.read(practiceProvider.notifier).loadMore();
    }
  }

  @override
  Widget build(BuildContext context) {
    final state = ref.watch(practiceProvider);

    return Scaffold(
      appBar: AlgoVerseAppBar(
        title: 'Practice',
        showBackButton: false,
        actions: [
          IconButton(
            icon: const Icon(Icons.filter_list_outlined),
            onPressed: _showFilterDialog,
          ),
          IconButton(
            icon: const Icon(Icons.search),
            onPressed: _showSearchDialog,
          ),
        ],
      ),
      body: Column(
        children: [
          // Filter Chips
          _buildFilterChips(context, state),
          
          // Problems List
          Expanded(
            child: state.isLoading && state.problems.isEmpty
                ? const Center(child: LoadingIndicator())
                : RefreshIndicator(
                    onRefresh: () => ref.read(practiceProvider.notifier).refresh(),
                    child: ListView.builder(
                      controller: _scrollController,
                      padding: const EdgeInsets.all(16),
                      itemCount: state.problems.length + (state.isLoadingMore ? 1 : 0),
                      itemBuilder: (context, index) {
                        if (index == state.problems.length) {
                          return const Center(
                            child: Padding(
                              padding: EdgeInsets.all(16),
                              child: LoadingIndicator(),
                            ),
                          );
                        }
                        return ProblemCard(
                          problem: state.problems[index],
                          onTap: () => context.push('/problem/${state.problems[index].id}'),
                        ).animate().fadeIn(duration: 300.ms).slideX(begin: 0.1, end: 0);
                      },
                    ),
                  ),
          ),
        ],
      ),
      bottomNavigationBar: const AlgoVerseBottomNav(currentIndex: 3),
    );
  }

  Widget _buildFilterChips(BuildContext context, PracticeState state) {
    final difficulties = ProblemDifficulty.values;
    
    return Container(
      height: 50,
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      child: ListView(
        scrollDirection: Axis.horizontal,
        children: [
          _FilterChip(
            label: 'All',
            isSelected: state.filter.difficulties == null || state.filter.difficulties!.isEmpty,
            onTap: () => ref.read(practiceProvider.notifier).updateFilter(
              state.filter.copyWith(difficulties: null),
            ),
          ),
          ...difficulties.map((difficulty) => _FilterChip(
            label: difficulty.name.capitalize(),
            isSelected: state.filter.difficulties?.contains(difficulty) ?? false,
            onTap: () {
              final current = state.filter.difficulties ?? [];
              final updated = current.contains(difficulty)
                  ? current.where((d) => d != difficulty).toList()
                  : [...current, difficulty];
              ref.read(practiceProvider.notifier).updateFilter(
                state.filter.copyWith(difficulties: updated),
              );
            },
          )),
          const SizedBox(width: 16),
          _FilterChip(
            label: 'Solved',
            isSelected: state.filter.solved == true,
            onTap: () => ref.read(practiceProvider.notifier).updateFilter(
              state.filter.copyWith(solved: state.filter.solved != true ? true : null),
            ),
          ),
          _FilterChip(
            label: 'Attempted',
            isSelected: state.filter.attempted == true,
            onTap: () => ref.read(practiceProvider.notifier).updateFilter(
              state.filter.copyWith(attempted: state.filter.attempted != true ? true : null),
            ),
          ),
        ],
      ),
    );
  }

  void _showFilterDialog() {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      builder: (context) => _FilterBottomSheet(
        currentFilter: ref.read(practiceProvider).filter,
        onApply: (filter) => ref.read(practiceProvider.notifier).updateFilter(filter),
      ),
    );
  }

  void _showSearchDialog() {
    final controller = TextEditingController();
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: Text('Search Problems', style: AppTypography.titleLarge),
        content: TextField(
          controller: controller,
          decoration: InputDecoration(
            labelText: 'Search',
            hintText: 'Enter keywords...',
            border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
            prefixIcon: const Icon(Icons.search),
          ),
          onSubmitted: (value) {
            Navigator.pop(context);
            ref.read(practiceProvider.notifier).updateFilter(
              ref.read(practiceProvider).filter.copyWith(search: value),
            );
          },
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: Text('Cancel', style: AppTypography.labelLarge),
          ),
          FilledButton(
            onPressed: () {
              Navigator.pop(context);
              ref.read(practiceProvider.notifier).updateFilter(
                ref.read(practiceProvider).filter.copyWith(search: controller.text),
              );
            },
            child: Text('Search', style: AppTypography.labelLarge),
          ),
        ],
      ),
    );
  }
}

class _FilterChip extends StatelessWidget {
  final String label;
  final bool isSelected;
  final VoidCallback onTap;

  const _FilterChip({
    required this.label,
    required this.isSelected,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(right: 8),
      child: FilterChip(
        label: Text(label, style: AppTypography.labelMedium),
        selected: isSelected,
        onSelected: (_) => onTap(),
        selectedColor: context.colors.primaryContainer,
        checkmarkColor: context.colors.onPrimaryContainer,
        labelStyle: AppTypography.labelMedium.copyWith(
          color: isSelected ? context.colors.onPrimaryContainer : context.colors.onSurfaceVariant,
        ),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(20),
          side: BorderSide(color: isSelected ? context.colors.primary : context.colors.outlineVariant),
        ),
      ),
    );
  }
}

class _FilterBottomSheet extends ConsumerStatefulWidget {
  final ProblemFilter currentFilter;
  final void Function(ProblemFilter) onApply;

  const _FilterBottomSheet({
    required this.currentFilter,
    required this.onApply,
  });

  @override
  ConsumerState<_FilterBottomSheet> createState() => _FilterBottomSheetState();
}

class _FilterBottomSheetState extends ConsumerState<_FilterBottomSheet> {
  late ProblemFilter _filter;

  @override
  void initState() {
    super.initState();
    _filter = widget.currentFilter;
  }

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: EdgeInsets.only(
        bottom: MediaQuery.of(context).viewInsets.bottom,
        left: 16,
        right: 16,
        top: 16,
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text('Filters', style: AppTypography.titleLarge),
              TextButton(
                onPressed: () {
                  _filter = const ProblemFilter();
                  setState(() {});
                },
                child: Text('Clear All', style: AppTypography.labelMedium),
              ),
            ],
          ),
          const SizedBox(height: 16),
          Text('Difficulty', style: AppTypography.titleMedium),
          const SizedBox(height: 8),
          Wrap(
            spacing: 8,
            children: ProblemDifficulty.values.map((difficulty) {
              return FilterChip(
                label: Text(difficulty.name.capitalize()),
                selected: _filter.difficulties?.contains(difficulty) ?? false,
                onSelected: (selected) {
                  setState(() {
                    final current = _filter.difficulties ?? [];
                    _filter = _filter.copyWith(
                      difficulties: selected
                          ? [...current, difficulty]
                          : current.where((d) => d != difficulty).toList(),
                    );
                  });
                },
              );
            }).toList(),
          ),
          const SizedBox(height: 16),
          Text('Topics', style: AppTypography.titleMedium),
          const SizedBox(height: 8),
          Wrap(
            spacing: 8,
            children: const [
              FilterChip(label: Text('Arrays'), selected: false, onSelected: null),
              FilterChip(label: Text('Strings'), selected: false, onSelected: null),
              FilterChip(label: Text('Trees'), selected: false, onSelected: null),
              FilterChip(label: Text('Graphs'), selected: false, onSelected: null),
              FilterChip(label: Text('DP'), selected: false, onSelected: null),
              FilterChip(label: Text('Sorting'), selected: false, onSelected: null),
            ],
          ),
          const SizedBox(height: 24),
          SizedBox(
            width: double.infinity,
            child: FilledButton(
              onPressed: () {
                widget.onApply(_filter);
                Navigator.pop(context);
              },
              child: Text('Apply Filters', style: AppTypography.buttonLarge),
            ),
          ),
          const SizedBox(height: 16),
        ],
      ),
    );
  }
}

