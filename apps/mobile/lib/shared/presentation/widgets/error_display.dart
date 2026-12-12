import 'package:flutter/material.dart';

import '../../../core/theme/app_theme.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_typography.dart';
import '../../../core/errors/app_exceptions.dart';

class ErrorDisplay extends StatelessWidget {
  final String? message;
  final String? title;
  final IconData? icon;
  final VoidCallback? onRetry;
  final String? retryLabel;
  final EdgeInsetsGeometry? padding;

  const ErrorDisplay({
    super.key,
    this.message,
    this.title,
    this.icon,
    this.onRetry,
    this.retryLabel,
    this.padding,
  });

  factory ErrorDisplay.fromException(AppException exception, {VoidCallback? onRetry}) {
    return ErrorDisplay(
      message: exception.userFriendlyMessage,
      title: _getTitleForException(exception),
      icon: _getIconForException(exception),
      onRetry: exception.isRetryable ? onRetry : null,
      retryLabel: 'Try Again',
    );
  }

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: padding ?? const EdgeInsets.all(24),
      child: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Container(
              width: 80,
              height: 80,
              decoration: BoxDecoration(
                color: (icon != null ? _getColorForIcon(icon!) : AppColors.error).withValues(alpha: 0.1),
                borderRadius: BorderRadius.circular(20),
              ),
              child: Icon(
                icon ?? Icons.error_outline,
                size: 40,
                color: _getColorForIcon(icon ?? Icons.error_outline),
              ),
            ),
            const SizedBox(height: 16),
            if (title != null)
              Text(
                title!,
                style: AppTypography.titleLarge.copyWith(color: context.colors.onSurface),
                textAlign: TextAlign.center,
              ),
            if (message != null) ...[
              const SizedBox(height: 8),
              Text(
                message!,
                style: AppTypography.bodyMedium.copyWith(color: context.colors.onSurfaceVariant),
                textAlign: TextAlign.center,
              ),
            ],
            if (onRetry != null) ...[
              const SizedBox(height: 24),
              FilledButton.icon(
                onPressed: onRetry,
                icon: const Icon(Icons.refresh),
                label: Text(retryLabel ?? 'Retry', style: AppTypography.labelLarge),
              ),
            ],
          ],
        ),
      ),
    );
  }

  static String? _getTitleForException(AppException exception) {
    if (exception is NetworkException) return 'Connection Error';
    if (exception is UnauthorizedException) return 'Session Expired';
    if (exception is ForbiddenException) return 'Access Denied';
    if (exception is NotFoundException) return 'Not Found';
    if (exception is ValidationException) return 'Validation Error';
    if (exception is ServerException) return 'Server Error';
    if (exception is ExecutionException) return 'Execution Failed';
    if (exception is CompilationException) return 'Compilation Error';
    return 'Error';
  }

  static IconData _getIconForException(AppException exception) {
    if (exception is NetworkException) return Icons.wifi_off;
    if (exception is UnauthorizedException) return Icons.lock_outline;
    if (exception is ForbiddenException) return Icons.block;
    if (exception is NotFoundException) return Icons.search_off;
    if (exception is ValidationException) return Icons.warning;
    if (exception is ServerException) return Icons.cloud_off;
    if (exception is ExecutionException) return Icons.bug_report;
    if (exception is CompilationException) return Icons.code_off;
    return Icons.error_outline;
  }

  static Color _getColorForIcon(IconData icon) {
    if (icon == Icons.wifi_off) return AppColors.error;
    if (icon == Icons.lock_outline) return AppColors.warning;
    if (icon == Icons.block) return AppColors.error;
    if (icon == Icons.search_off) return AppColors.warning;
    if (icon == Icons.warning) return AppColors.warning;
    if (icon == Icons.cloud_off) return AppColors.error;
    if (icon == Icons.bug_report) return AppColors.error;
    if (icon == Icons.code_off) return AppColors.error;
    return AppColors.error;
  }
}

class InlineError extends StatelessWidget {
  final String message;
  final IconData? icon;

  const InlineError({
    super.key,
    required this.message,
    this.icon,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: AppColors.error.withValues(alpha: 0.1),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: AppColors.error.withValues(alpha: 0.3)),
      ),
      child: Row(
        children: [
          Icon(icon ?? Icons.error_outline, size: 20, color: AppColors.error),
          const SizedBox(width: 12),
          Expanded(
            child: Text(
              message,
              style: AppTypography.bodyMedium.copyWith(color: AppColors.error),
            ),
          ),
        ],
      ),
    );
  }
}

class EmptyState extends StatelessWidget {
  final String title;
  final String message;
  final IconData icon;
  final Widget? action;
  final Color? iconColor;

  const EmptyState({
    super.key,
    required this.title,
    required this.message,
    required this.icon,
    this.action,
    this.iconColor,
  });

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(32),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Container(
              width: 80,
              height: 80,
              decoration: BoxDecoration(
                color: (iconColor ?? context.colors.primary).withValues(alpha: 0.1),
                borderRadius: BorderRadius.circular(20),
              ),
              child: Icon(icon, size: 40, color: iconColor ?? context.colors.primary),
            ),
            const SizedBox(height: 16),
            Text(title, style: AppTypography.titleLarge.copyWith(color: context.colors.onSurface)),
            const SizedBox(height: 8),
            Text(
              message,
              style: AppTypography.bodyMedium.copyWith(color: context.colors.onSurfaceVariant),
              textAlign: TextAlign.center,
            ),
            if (action != null) ...[
              const SizedBox(height: 24),
              action!,
            ],
          ],
        ),
      ),
    );
  }
}

class OfflineBanner extends StatelessWidget {
  final VoidCallback? onRetry;

  const OfflineBanner({super.key, this.onRetry});

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
      color: AppColors.warning.withValues(alpha: 0.1),
      child: Row(
        children: [
          Icon(Icons.wifi_off, color: AppColors.warning, size: 20),
          const SizedBox(width: 12),
          Expanded(
            child: Text(
              'You\'re offline. Changes will sync when you\'re back online.',
              style: AppTypography.bodyMedium.copyWith(color: AppColors.warning),
            ),
          ),
          if (onRetry != null)
            TextButton(
              onPressed: onRetry,
              child: Text('Retry', style: AppTypography.labelLarge.copyWith(color: AppColors.warning)),
            ),
        ],
      ),
    );
  }
}

