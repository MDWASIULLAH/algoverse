import 'package:flutter/material.dart';

import '../../../../core/theme/app_theme.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/theme/app_typography.dart';
import '../../../../models/execution.dart';

class VariableInspector extends StatelessWidget {
  final Trace? trace;
  final int currentStep;

  const VariableInspector({
    super.key,
    this.trace,
    required this.currentStep,
  });

  @override
  Widget build(BuildContext context) {
    if (trace == null || trace!.frames.isEmpty) {
      return _emptyState(context, 'No variables', 'Run code with tracing to inspect variables');
    }

    final frame = _getCurrentFrame();
    if (frame == null) {
      return _emptyState(context, 'No frame at this step', 'Seek to a different step');
    }

    return DefaultTabController(
      length: 3,
      child: Column(
        children: [
          TabBar(
            tabs: const [
              Tab(text: 'Variables'),
              Tab(text: 'Watch'),
              Tab(text: 'Call Stack'),
            ],
            isScrollable: true,
          ),
          Expanded(
            child: TabBarView(
              children: [
                _VariablesTab(variables: frame.variables, scopeVariables: frame.scopeVariables),
                _WatchTab(),
                _CallStackTab(callStack: frame.callStack),
              ],
            ),
          ),
        ],
      ),
    );
  }

  TraceFrame? _getCurrentFrame() {
    if (trace == null) return null;
    try {
      return trace!.frames.firstWhere((f) => f.step == currentStep);
    } catch (_) {
      if (trace!.frames.isNotEmpty) return trace!.frames.last;
      return null;
    }
  }

  Widget _emptyState(BuildContext context, String title, String subtitle) {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(Icons.visibility_off, size: 48, color: context.colors.onSurfaceVariant.withValues(alpha: 0.5)),
          const SizedBox(height: 16),
          Text(title, style: AppTypography.titleMedium.copyWith(color: context.colors.onSurfaceVariant)),
          const SizedBox(height: 4),
          Text(subtitle, style: AppTypography.bodyMedium.copyWith(color: context.colors.onSurfaceVariant)),
        ],
      ),
    );
  }
}

class _VariablesTab extends StatelessWidget {
  final Map<String, dynamic> variables;
  final Map<String, dynamic> scopeVariables;

  const _VariablesTab({required this.variables, required this.scopeVariables});

  @override
  Widget build(BuildContext context) {
    final allVariables = {...scopeVariables, ...variables};
    
    if (allVariables.isEmpty) {
      return _emptyState(context);
    }

    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: allVariables.length,
      itemBuilder: (context, index) {
        final key = allVariables.keys.elementAt(index);
        final value = allVariables[key];
        return _VariableItem(name: key, value: value);
      },
    );
  }

  Widget _emptyState(BuildContext context) {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(Icons.description, size: 48, color: context.colors.onSurfaceVariant.withValues(alpha: 0.5)),
          const SizedBox(height: 16),
          Text('No variables', style: AppTypography.titleMedium.copyWith(color: context.colors.onSurfaceVariant)),
          const SizedBox(height: 4),
          Text('Variables will appear here during execution', style: AppTypography.bodyMedium.copyWith(color: context.colors.onSurfaceVariant)),
        ],
      ),
    );
  }
}

class _VariableItem extends StatelessWidget {
  final String name;
  final dynamic value;

  const _VariableItem({required this.name, required this.value});

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.only(bottom: 8),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: context.colors.surfaceContainer,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: context.colors.outlineVariant),
      ),
      child: Row(
        children: [
          Expanded(
            flex: 2,
            child: Text(
              name,
              style: AppTypography.monoMedium.copyWith(
                color: context.colors.onSurface,
                fontWeight: FontWeight.w500,
              ),
              overflow: TextOverflow.ellipsis,
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            flex: 3,
            child: Text(
              _formatValue(value),
              style: AppTypography.monoSmall.copyWith(
                color: context.colors.onSurfaceVariant,
              ),
              overflow: TextOverflow.ellipsis,
            ),
          ),
          const SizedBox(width: 12),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
            decoration: BoxDecoration(
              color: context.colors.primary.withValues(alpha: 0.1),
              borderRadius: BorderRadius.circular(4),
            ),
            child: Text(
              _getTypeName(value),
              style: AppTypography.labelSmall.copyWith(color: context.colors.primary),
            ),
          ),
        ],
      ),
    );
  }

  String _formatValue(dynamic value) {
    if (value == null) return 'null';
    if (value is String) return '"$value"';
    if (value is Map) return '{...} (${value.length} items)';
    if (value is List) return '[...] (${value.length} items)';
    return value.toString();
  }

  String _getTypeName(dynamic value) {
    if (value == null) return 'null';
    if (value is bool) return 'bool';
    if (value is int) return 'int';
    if (value is double) return 'float';
    if (value is String) return 'str';
    if (value is Map) return 'dict';
    if (value is List) return 'list';
    return value.runtimeType.toString();
  }
}

class _WatchTab extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(Icons.remove_red_eye_outlined, size: 48, color: context.colors.onSurfaceVariant.withValues(alpha: 0.5)),
          const SizedBox(height: 16),
          Text('Watch Expressions', style: AppTypography.titleMedium.copyWith(color: context.colors.onSurfaceVariant)),
          const SizedBox(height: 4),
          Text('Add expressions to watch their values', style: AppTypography.bodyMedium.copyWith(color: context.colors.onSurfaceVariant)),
          const SizedBox(height: 16),
          OutlinedButton.icon(
            onPressed: () {},
            icon: const Icon(Icons.add),
            label: Text('Add Expression', style: AppTypography.labelLarge),
          ),
        ],
      ),
    );
  }
}

class _CallStackTab extends StatelessWidget {
  final List<String> callStack;

  const _CallStackTab({required this.callStack});

  @override
  Widget build(BuildContext context) {
    if (callStack.isEmpty) {
      return Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.call_split, size: 48, color: context.colors.onSurfaceVariant.withValues(alpha: 0.5)),
            const SizedBox(height: 16),
            Text('Call Stack Empty', style: AppTypography.titleMedium.copyWith(color: context.colors.onSurfaceVariant)),
            const SizedBox(height: 4),
            Text('Run code to see call stack', style: AppTypography.bodyMedium.copyWith(color: context.colors.onSurfaceVariant)),
          ],
        ),
      );
    }

    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: callStack.length,
      itemBuilder: (context, index) {
        final frame = callStack[index];
        return Container(
          margin: const EdgeInsets.only(bottom: 8),
          padding: const EdgeInsets.all(12),
          decoration: BoxDecoration(
            color: context.colors.surfaceContainer,
            borderRadius: BorderRadius.circular(12),
            border: Border.all(color: context.colors.outlineVariant),
          ),
          child: Row(
            children: [
              Container(
                width: 28,
                height: 28,
                alignment: Alignment.center,
                decoration: BoxDecoration(
                  color: index == 0 ? AppColors.primary.withValues(alpha: 0.2) : context.colors.surfaceContainerHighest,
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Text(
                  '${index + 1}',
                  style: AppTypography.labelMedium.copyWith(
                    color: index == 0 ? AppColors.primary : context.colors.onSurfaceVariant,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Text(
                  frame,
                  style: AppTypography.monoMedium.copyWith(color: context.colors.onSurface),
                  overflow: TextOverflow.ellipsis,
                ),
              ),
              if (index == 0)
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                  decoration: BoxDecoration(
                    color: AppColors.primary.withValues(alpha: 0.1),
                    borderRadius: BorderRadius.circular(4),
                  ),
                  child: Text('Current', style: AppTypography.labelSmall.copyWith(color: AppColors.primary)),
                ),
            ],
          ),
        );
      },
    );
  }
}

