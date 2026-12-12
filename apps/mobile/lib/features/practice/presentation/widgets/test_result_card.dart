import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';

import '../../../../core/theme/app_theme.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/theme/app_typography.dart';
import '../../../../models/problem.dart'

class TestResultCard extends StatelessWidget {
  final TestCaseResult result;
  final int index;

  const TestResultCard({
    super.key,
    required this.result,
    required this.index,
  });

  @override
  Widget build(BuildContext context) {
    final isPassed = result.status == TestCaseStatus.passed;
    final statusColor = isPassed ? AppColors.success : AppColors.error;
    final statusIcon = isPassed ? Icons.check_circle : Icons.cancel;

    return Card(
      margin: const EdgeInsets.only(bottom: 8),
      child: ExpansionTile(
        leading: CircleAvatar(
          radius: 14,
          backgroundColor: statusColor.withValues(alpha: 0.1),
          child: Icon(statusIcon, size: 16, color: statusColor),
        ),
        title: Text(
          'Test Case ${index + 1}',
          style: AppTypography.titleSmall.copyWith(
            color: context.colors.onSurface,
            fontWeight: FontWeight.w600,
          ),
        ),
        subtitle: Text(
          isPassed ? 'Passed' : 'Failed',
          style: AppTypography.bodySmall.copyWith(color: statusColor),
        ),
        trailing: result.executionTime != null
            ? Text(
                '${result.executionTime!.inMilliseconds} ms',
                style: AppTypography.monoSmall.copyWith(color: context.colors.onSurfaceVariant),
              )
            : null,
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                if (result.input != null) ...[
                  _Section(label: 'Input', content: result.input!, isCode: true),
                  const SizedBox(height: 12),
                ],
                _Section(
                  label: 'Expected Output',
                  content: result.expectedOutput ?? 'N/A',
                  isCode: true,
                ),
                const SizedBox(height: 12),
                _Section(
                  label: 'Your Output',
                  content: result.actualOutput ?? 'N/A',
                  isCode: true,
                  color: isPassed ? AppColors.success : AppColors.error,
                ),
                if (result.error != null) ...[
                  const SizedBox(height: 12),
                  _Section(
                    label: 'Error',
                    content: result.error!,
                    isCode: false,
                    color: AppColors.error,
                  ),
                ],
                if (result.stdout != null && result.stdout!.isNotEmpty) ...[
                  const SizedBox(height: 12),
                  _Section(
                    label: 'Stdout',
                    content: result.stdout!,
                    isCode: true,
                    color: context.colors.onSurfaceVariant,
                  ),
                ],
                if (result.stderr != null && result.stderr!.isNotEmpty) ...[
                  const SizedBox(height: 12),
                  _Section(
                    label: 'Stderr',
                    content: result.stderr!,
                    isCode: true,
                    color: AppColors.error,
                  ),
                ],
              ],
            ),
          ),
        ],
      ),
    ).animate().fadeIn(duration: 300.ms, delay: Duration(milliseconds: index * 50)).slideY(begin: 0.1, end: 0);
  }
}

class _Section extends StatelessWidget {
  final String label;
  final String content;
  final bool isCode;
  final Color? color;

  const _Section({
    required this.label,
    required this.content,
    required this.isCode,
    this.color,
  });

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(label, style: AppTypography.labelSmall.copyWith(color: color ?? context.colors.onSurfaceVariant)),
        const SizedBox(height: 4),
        Container(
          width: double.infinity,
          padding: const EdgeInsets.all(12),
          decoration: BoxDecoration(
            color: context.colors.surfaceContainer,
            borderRadius: BorderRadius.circular(8),
            border: Border.all(color: (color ?? context.colors.outlineVariant).withValues(alpha: 0.3)),
          ),
          child: SelectableText(
            content,
            style: isCode
                ? AppTypography.monoSmall.copyWith(color: color ?? context.colors.onSurface)
                : AppTypography.bodySmall.copyWith(color: color ?? context.colors.onSurface),
          ),
        ),
      ],
    );
  }
}

