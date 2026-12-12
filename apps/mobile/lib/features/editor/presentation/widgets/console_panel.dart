import 'package:flutter/material.dart';

import '../../../../core/theme/app_theme.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/theme/app_typography.dart';
import '../../../../models/execution.dart';

class ConsolePanel extends StatelessWidget {
  final ExecutionRun? execution;
  final Trace? trace;
  final void Function(String input) onInputSubmit;

  const ConsolePanel({
    super.key,
    this.execution,
    this.trace,
    required this.onInputSubmit,
  });

  @override
  Widget build(BuildContext context) {
    return DefaultTabController(
      length: 3,
      child: Column(
        children: [
          TabBar(
            tabs: const [
              Tab(text: 'Output'),
              Tab(text: 'Input'),
              Tab(text: 'Problems'),
            ],
            isScrollable: true,
          ),
          Expanded(
            child: TabBarView(
              children: [
                _OutputTab(execution: execution),
                _InputTab(onInputSubmit: onInputSubmit, execution: execution),
                _ProblemsTab(execution: execution),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _OutputTab extends StatelessWidget {
  final ExecutionRun? execution;

  const _OutputTab({this.execution});

  @override
  Widget build(BuildContext context) {
    if (execution == null) {
      return _emptyState(context, 'No execution yet', 'Run your code to see output');
    }

    final result = execution!.result;
    if (result == null) {
      return _emptyState(context, 'Running...', 'Please wait for execution to complete');
    }

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        if (result.stdout.isNotEmpty) ...[
          _SectionHeader(title: 'Standard Output', icon: Icons.terminal, color: AppColors.success),
          const SizedBox(height: 8),
          _OutputBlock(content: result.stdout, color: AppColors.success),
          const SizedBox(height: 16),
        ],
        if (result.stderr != null && result.stderr!.isNotEmpty) ...[
          _SectionHeader(title: 'Standard Error', icon: Icons.error_outline, color: AppColors.error),
          const SizedBox(height: 8),
          _OutputBlock(content: result.stderr!, color: AppColors.error),
          const SizedBox(height: 16),
        ],
        if (result.error != null) ...[
          _SectionHeader(title: 'Error', icon: Icons.error, color: AppColors.error),
          const SizedBox(height: 8),
          _OutputBlock(content: result.error!, color: AppColors.error),
          const SizedBox(height: 16),
        ],
        _buildMetrics(context, result),
      ],
    );
  }

  Widget _buildMetrics(BuildContext context, ExecutionResult result) {
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: context.colors.surfaceContainer,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: context.colors.outlineVariant),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text('Metrics', style: AppTypography.titleSmall.copyWith(color: context.colors.onSurface)),
          const SizedBox(height: 8),
          Wrap(
            spacing: 16,
            runSpacing: 8,
            children: [
              _MetricItem(label: 'Exit Code', value: result.exitCode.toString()),
              _MetricItem(label: 'Time', value: '${result.executionTime.inMilliseconds} ms'),
              _MetricItem(label: 'Memory', value: '${(result.memoryUsed / 1024).toStringAsFixed(1)} KB'),
            ],
          ),
        ],
      ),
    );
  }

  Widget _emptyState(BuildContext context, String title, String subtitle) {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(Icons.terminal, size: 48, color: context.colors.onSurfaceVariant.withValues(alpha: 0.5)),
          const SizedBox(height: 16),
          Text(title, style: AppTypography.titleMedium.copyWith(color: context.colors.onSurfaceVariant)),
          const SizedBox(height: 4),
          Text(subtitle, style: AppTypography.bodyMedium.copyWith(color: context.colors.onSurfaceVariant)),
        ],
      ),
    );
  }
}

class _InputTab extends StatelessWidget {
  final void Function(String input) onInputSubmit;
  final ExecutionRun? execution;

  const _InputTab({required this.onInputSubmit, this.execution});

  @override
  Widget build(BuildContext context) {
    if (execution == null || execution!.status != ExecutionStatus.running) {
      return _emptyState(context, 'Waiting for input', 'Your program is waiting for input');
    }

    final controller = TextEditingController();
    
    return Padding(
      padding: const EdgeInsets.all(16),
      child: Column(
        children: [
          Text('Program is waiting for input', style: AppTypography.bodyMedium.copyWith(color: context.colors.onSurfaceVariant)),
          const SizedBox(height: 16),
          TextField(
            controller: controller,
            decoration: InputDecoration(
              labelText: 'Input',
              hintText: 'Enter input for your program',
              border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
              prefixIcon: const Icon(Icons.keyboard),
            ),
            onSubmitted: (value) {
              onInputSubmit(value);
              controller.clear();
            },
          ),
        ],
      ),
    );
  }

  Widget _emptyState(BuildContext context, String title, String subtitle) {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(Icons.keyboard, size: 48, color: context.colors.onSurfaceVariant.withValues(alpha: 0.5)),
          const SizedBox(height: 16),
          Text(title, style: AppTypography.titleMedium.copyWith(color: context.colors.onSurfaceVariant)),
          const SizedBox(height: 4),
          Text(subtitle, style: AppTypography.bodyMedium.copyWith(color: context.colors.onSurfaceVariant)),
        ],
      ),
    );
  }
}

class _ProblemsTab extends StatelessWidget {
  final ExecutionRun? execution;

  const _ProblemsTab({this.execution});

  @override
  Widget build(BuildContext context) {
    final diagnostics = execution?.diagnostics ?? [];
    
    if (diagnostics.isEmpty) {
      return _emptyState(context, 'No problems', 'Your code looks good!');
    }

    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: diagnostics.length,
      itemBuilder: (context, index) {
        final diagnostic = diagnostics[index];
        return _DiagnosticItem(diagnostic: diagnostic);
      },
    );
  }

  Widget _emptyState(BuildContext context, String title, String subtitle) {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(Icons.check_circle_outline, size: 48, color: AppColors.success),
          const SizedBox(height: 16),
          Text(title, style: AppTypography.titleMedium.copyWith(color: context.colors.onSurface)),
          const SizedBox(height: 4),
          Text(subtitle, style: AppTypography.bodyMedium.copyWith(color: context.colors.onSurfaceVariant)),
        ],
      ),
    );
  }
}

class _SectionHeader extends StatelessWidget {
  final String title;
  final IconData icon;
  final Color color;

  const _SectionHeader({required this.title, required this.icon, required this.color});

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Icon(icon, size: 18, color: color),
        const SizedBox(width: 8),
        Text(title, style: AppTypography.titleSmall.copyWith(color: color, fontWeight: FontWeight.w600)),
      ],
    );
  }
}

class _OutputBlock extends StatelessWidget {
  final String content;
  final Color color;

  const _OutputBlock({required this.content, required this.color});

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: context.colors.surfaceContainer,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: color.withValues(alpha: 0.3)),
      ),
      child: SelectableText(
        content,
        style: AppTypography.monoSmall.copyWith(
          color: context.colors.onSurface,
          height: 1.5,
        ),
      ),
    );
  }
}

class _MetricItem extends StatelessWidget {
  final String label;
  final String value;

  const _MetricItem({required this.label, required this.value});

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(label, style: AppTypography.bodySmall.copyWith(color: context.colors.onSurfaceVariant)),
        Text(value, style: AppTypography.monoMedium.copyWith(color: context.colors.onSurface)),
      ],
    );
  }
}

class _DiagnosticItem extends StatelessWidget {
  final DiagnosticMessage diagnostic;

  const _DiagnosticItem({required this.diagnostic});

  @override
  Widget build(BuildContext context) {
    final severityColor = _getSeverityColor(diagnostic.severity);
    final severityIcon = _getSeverityIcon(diagnostic.severity);

    return Container(
      margin: const EdgeInsets.only(bottom: 8),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: context.colors.surfaceContainer,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: severityColor.withValues(alpha: 0.3)),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(severityIcon, size: 20, color: severityColor),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  diagnostic.message,
                  style: AppTypography.bodyMedium.copyWith(color: context.colors.onSurface),
                ),
                if (diagnostic.line != null || diagnostic.file != null) ...[
                  const SizedBox(height: 4),
                  Text(
                    '${diagnostic.file ?? ''}${diagnostic.line != null ? ':${diagnostic.line}' : ''}',
                    style: AppTypography.bodySmall.copyWith(color: context.colors.onSurfaceVariant),
                  ),
                ],
              ],
            ),
          ),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
            decoration: BoxDecoration(
              color: severityColor.withValues(alpha: 0.1),
              borderRadius: BorderRadius.circular(4),
            ),
            child: Text(
              diagnostic.severity.toUpperCase(),
              style: AppTypography.labelSmall.copyWith(color: severityColor),
            ),
          ),
        ],
      ),
    );
  }

  Color _getSeverityColor(String severity) {
    switch (severity.toLowerCase()) {
      case 'error':
        return AppColors.error;
      case 'warning':
        return AppColors.warning;
      case 'info':
        return AppColors.info;
      default:
        return AppColors.primary;
    }
  }

  IconData _getSeverityIcon(String severity) {
    switch (severity.toLowerCase()) {
      case 'error':
        return Icons.error;
      case 'warning':
        return Icons.warning;
      case 'info':
        return Icons.info;
      default:
        return Icons.help;
    }
  }
}

