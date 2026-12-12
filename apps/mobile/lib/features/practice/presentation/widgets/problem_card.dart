import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';

import '../../../../core/theme/app_theme.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/theme/app_typography.dart';
import '../../../../models/problem.dart'

class ProblemCard extends StatelessWidget {
  final Problem problem;
  final VoidCallback? onTap;

  const ProblemCard({
    super.key,
    required this.problem,
    this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final difficultyColor = _getDifficultyColor(problem.difficulty);

    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(16),
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                    decoration: BoxDecoration(
                      color: difficultyColor.withValues(alpha: 0.15),
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: Text(
                      problem.difficulty.name.capitalize(),
                      style: AppTypography.labelSmall.copyWith(
                        color: difficultyColor,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ),
                  const Spacer(),
                  if (problem.acceptanceRate != null)
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                      decoration: BoxDecoration(
                        color: context.colors.primary.withValues(alpha: 0.1),
                        borderRadius: BorderRadius.circular(8),
                      ),
                      child: Text(
                        '${(problem.acceptanceRate! * 100).toStringAsFixed(1)}%',
                        style: AppTypography.labelSmall.copyWith(color: context.colors.primary),
                      ),
                    ),
                ],
              ),
              const SizedBox(height: 12),
              Text(
                problem.title,
                style: AppTypography.titleMedium.copyWith(
                  color: context.colors.onSurface,
                  fontWeight: FontWeight.w600,
                ),
              ),
              const SizedBox(height: 8),
              Text(
                problem.description,
                style: AppTypography.bodyMedium.copyWith(
                  color: context.colors.onSurfaceVariant,
                ),
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
              ),
              const SizedBox(height: 12),
              Wrap(
                spacing: 6,
                runSpacing: 6,
                children: [
                  ...problem.topics.take(3).map((topic) => Chip(
                    label: Text(topic, style: AppTypography.labelSmall),
                    backgroundColor: context.colors.primaryContainer,
                    materialTapTargetSize: MaterialTapTargetSize.shrinkWrap,
                    visualDensity: VisualDensity.compact,
                  )),
                  if (problem.topics.length > 3)
                    Chip(
                      label: Text('+${problem.topics.length - 3}', style: AppTypography.labelSmall),
                      backgroundColor: context.colors.surfaceContainerHighest,
                      materialTapTargetSize: MaterialTapTargetSize.shrinkWrap,
                      visualDensity: VisualDensity.compact,
                    ),
                ],
              ),
              const SizedBox(height: 12),
              Row(
                children: [
                  _StatItem(
                    icon: Icons.assignment_outlined,
                    label: '${problem.totalSubmissions ?? 0}',
                    tooltip: 'Submissions',
                  ),
                  const SizedBox(width: 16),
                  _StatItem(
                    icon: Icons.check_circle_outline,
                    label: '${problem.acceptedSubmissions ?? 0}',
                    tooltip: 'Accepted',
                  ),
                  const Spacer(),
                  _StatItem(
                    icon: Icons.access_time_outlined,
                    label: '${problem.constraints.timeLimit}ms',
                    tooltip: 'Time Limit',
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    ).animate().fadeIn(duration: 300.ms).slideX(begin: 0.1, end: 0);
  }

  Color _getDifficultyColor(ProblemDifficulty difficulty) {
    switch (difficulty) {
      case ProblemDifficulty.beginner:
      case ProblemDifficulty.easy:
        return AppColors.success;
      case ProblemDifficulty.medium:
        return AppColors.warning;
      case ProblemDifficulty.hard:
        return AppColors.error;
      case ProblemDifficulty.expert:
        return AppColors.tertiary;
    }
  }
}

class _StatItem extends StatelessWidget {
  final IconData icon;
  final String label;
  final String tooltip;

  const _StatItem({
    required this.icon,
    required this.label,
    required this.tooltip,
  });

  @override
  Widget build(BuildContext context) {
    return Tooltip(
      message: tooltip,
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(icon, size: 16, color: context.colors.onSurfaceVariant),
          const SizedBox(width: 4),
          Text(label, style: AppTypography.bodySmall.copyWith(color: context.colors.onSurfaceVariant)),
        ],
      ),
    );
  }
}

