import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../../core/theme/app_theme.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/theme/app_typography.dart';
import '../../../../shared/presentation/widgets/app_bar.dart';
import '../../../../shared/presentation/widgets/bottom_nav.dart';
import '../../providers/debug_provider.dart';

class DebugScreen extends ConsumerWidget {
  final String? sessionId;

  const DebugScreen({super.key, this.sessionId});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final state = ref.watch(debugProvider);

    return Scaffold(
      appBar: AlgoVerseAppBar(
        title: 'Debugger',
        showBackButton: true,
        onBackPressed: () => context.go('/dashboard'),
        actions: [
          IconButton(
            icon: Icon(state.isPaused ? Icons.play_arrow : Icons.pause),
            onPressed: state.isPaused
                ? () => ref.read(debugProvider.notifier).resume()
                : () => ref.read(debugProvider.notifier).pause(),
          ),
          IconButton(
            icon: const Icon(Icons.skip_next),
            onPressed: () => ref.read(debugProvider.notifier).stepOver(),
            tooltip: 'Step Over',
          ),
          IconButton(
            icon: const Icon(Icons.login),
            onPressed: () => ref.read(debugProvider.notifier).stepInto(),
            tooltip: 'Step Into',
          ),
          IconButton(
            icon: const Icon(Icons.logout),
            onPressed: () => ref.read(debugProvider.notifier).stepOut(),
            tooltip: 'Step Out',
          ),
        ],
      ),
      body: Row(
        children: [
          // Main Debug Area
          Expanded(
            flex: 2,
            child: Column(
              children: [
                // Breakpoints Bar
                _BreakpointsBar(
                  breakpoints: state.breakpoints,
                  onToggle: (file, line) => ref.read(debugProvider.notifier).toggleBreakpoint(file, line),
                ),
                
                // Code View (placeholder)
                Expanded(
                  child: Center(
                    child: Text(
                      'Debug Session: ${sessionId ?? "None"}',
                      style: AppTypography.bodyMedium,
                    ),
                  ),
                ),
              ],
            ),
          ),
          
          // Debug Panels
          Container(
            width: 350,
            decoration: BoxDecoration(
              color: context.colors.surfaceContainer,
              border: Border(left: BorderSide(color: context.colors.outlineVariant)),
            ),
            child: DefaultTabController(
              length: 3,
              child: Column(
                children: [
                  TabBar(
                    tabs: const [
                      Tab(text: 'Variables'),
                      Tab(text: 'Watch'),
                      Tab(text: 'Call Stack'),
                    ],
                  ),
                  Expanded(
                    child: TabBarView(
                      children: [
                        _VariablesPanel(variables: state.variables),
                        _WatchPanel(
                          expressions: state.watchExpressions,
                          onAdd: (expr) => ref.read(debugProvider.notifier).addWatchExpression(expr),
                          onRemove: (expr) => ref.read(debugProvider.notifier).removeWatchExpression(expr),
                        ),
                        _CallStackPanel(callStack: state.callStack),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
      bottomNavigationBar: const AlgoVerseBottomNav(currentIndex: 3),
    );
  }
}

class _BreakpointsBar extends StatelessWidget {
  final Map<String, bool> breakpoints;
  final void Function(String file, int line) onToggle;

  const _BreakpointsBar({required this.breakpoints, required this.onToggle});

  @override
  Widget build(BuildContext context) {
    return Container(
      height: 50,
      padding: const EdgeInsets.symmetric(horizontal: 16),
      decoration: BoxDecoration(
        color: context.colors.surfaceContainer,
        border: Border(bottom: BorderSide(color: context.colors.outlineVariant)),
      ),
      child: Row(
        children: [
          Text('Breakpoints', style: AppTypography.titleSmall),
          const SizedBox(width: 16),
          Expanded(
            child: Wrap(
              spacing: 8,
              children: breakpoints.entries.map((entry) {
                if (!entry.value) return const SizedBox.shrink();
                final parts = entry.key.split(':');
                return Chip(
                  label: Text('${parts[0]}:${parts[1]}'),
                  onDeleted: () => onToggle(parts[0], int.parse(parts[1])),
                  deleteIcon: const Icon(Icons.close, size: 16),
                );
              }).toList(),
            ),
          ),
        ],
      ),
    );
  }
}

class _VariablesPanel extends StatelessWidget {
  final Map<String, dynamic> variables;

  const _VariablesPanel({required this.variables});

  @override
  Widget build(BuildContext context) {
    if (variables.isEmpty) {
      return Center(
        child: Text('No variables', style: AppTypography.bodyMedium.copyWith(color: context.colors.onSurfaceVariant)),
      );
    }

    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: variables.length,
      itemBuilder: (context, index) {
        final key = variables.keys.elementAt(index);
        return _VariableRow(name: key, value: variables[key]);
      },
    );
  }
}

class _VariableRow extends StatelessWidget {
  final String name;
  final dynamic value;

  const _VariableRow({required this.name, required this.value});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Expanded(
            flex: 2,
            child: Text(name, style: AppTypography.monoSmall.copyWith(fontWeight: FontWeight.w500)),
          ),
          const SizedBox(width: 12),
          Expanded(
            flex: 3,
            child: Text(
              value?.toString() ?? 'null',
              style: AppTypography.monoSmall.copyWith(color: context.colors.onSurfaceVariant),
            ),
          ),
        ],
      ),
    );
  }
}

class _WatchPanel extends StatelessWidget {
  final List<String> expressions;
  final void Function(String) onAdd;
  final void Function(String) onRemove;

  const _WatchPanel({
    required this.expressions,
    required this.onAdd,
    required this.onRemove,
  });

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        if (expressions.isEmpty)
          Expanded(
            child: Center(
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Text('No watch expressions', style: AppTypography.bodyMedium.copyWith(color: context.colors.onSurfaceVariant)),
                  const SizedBox(height: 16),
                  OutlinedButton.icon(
                    onPressed: _showAddDialog,
                    icon: const Icon(Icons.add),
                    label: Text('Add Expression', style: AppTypography.labelLarge),
                  ),
                ],
              ),
            )
          )
        else
          ListView.builder(
            padding: const EdgeInsets.all(16),
            itemCount: expressions.length,
            itemBuilder: (context, index) {
              final expr = expressions[index];
              return _WatchRow(expression: expr, onRemove: () => onRemove(expr));
            },
          ),
      ],
    );
  }

  void _showAddDialog() {
    // TODO: Implement add watch dialog
  }
}

class _WatchRow extends StatelessWidget {
  final String expression;
  final VoidCallback onRemove;

  const _WatchRow({required this.expression, required this.onRemove});

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.only(bottom: 8),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: context.colors.surfaceContainer,
        borderRadius: BorderRadius.circular(8),
        border: Border.all(color: context.colors.outlineVariant),
      ),
      child: Row(
        children: [
          Expanded(child: Text(expression, style: AppTypography.monoSmall)),
          IconButton(
            icon: Icon(Icons.close, size: 18, color: context.colors.onSurfaceVariant),
            onPressed: onRemove,
          ),
        ],
      ),
    );
  }
}

class _CallStackPanel extends StatelessWidget {
  final List<String> callStack;

  const _CallStackPanel({required this.callStack});

  @override
  Widget build(BuildContext context) {
    if (callStack.isEmpty) {
      return Center(
        child: Text('Call stack empty', style: AppTypography.bodyMedium.copyWith(color: context.colors.onSurfaceVariant)),
      );
    }

    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: callStack.length,
      itemBuilder: (context, index) {
        return _CallStackFrame(frame: callStack[index], index: index);
      },
    );
  }
}

class _CallStackFrame extends StatelessWidget {
  final String frame;
  final int index;

  const _CallStackFrame({required this.frame, required this.index});

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.only(bottom: 8),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: context.colors.surfaceContainer,
        borderRadius: BorderRadius.circular(8),
        border: Border.all(color: context.colors.outlineVariant),
      ),
      child: Row(
        children: [
          Container(
            width: 24,
            height: 24,
            alignment: Alignment.center,
            decoration: BoxDecoration(
              color: index == 0 ? AppColors.primary.withValues(alpha: 0.2) : context.colors.surfaceContainerHighest,
              borderRadius: BorderRadius.circular(6),
            ),
            child: Text(
              '${index + 1}',
              style: AppTypography.labelSmall.copyWith(
                color: index == 0 ? AppColors.primary : context.colors.onSurfaceVariant,
              ),
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Text(frame, style: AppTypography.monoSmall, overflow: TextOverflow.ellipsis),
          ),
        ],
      ),
    );
  }
}

