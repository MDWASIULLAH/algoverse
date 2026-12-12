import 'package:flutter/material.dart';
import 'package:flutter_markdown/flutter_markdown.dart';

import '../../../../core/theme/app_theme.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/theme/app_typography.dart';
import '../../providers/mentor_provider.dart';

class MentorMessageWidget extends StatelessWidget {
  final MentorMessage message;

  const MentorMessageWidget({super.key, required this.message});

  @override
  Widget build(BuildContext context) {
    final isUser = message.role == MessageRole.user;
    
    return Padding(
      padding: const EdgeInsets.only(bottom: 16),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisAlignment: isUser ? MainAxisAlignment.end : MainAxisAlignment.start,
        children: [
          if (!isUser) _buildAvatar(context),
          if (!isUser) const SizedBox(width: 12),
          Flexible(
            child: Container(
              constraints: BoxConstraints(maxWidth: MediaQuery.of(context).size.width * 0.75),
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
              decoration: BoxDecoration(
                color: isUser ? AppColors.primary : context.colors.surfaceContainer,
                borderRadius: BorderRadius.circular(16).copyWith(
                  bottomRight: isUser ? Radius.zero : Radius.circular(16),
                  bottomLeft: isUser ? Radius.circular(16) : Radius.zero,
                ),
                border: isUser ? null : Border.all(color: context.colors.outlineVariant),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  if (message.role == MessageRole.system)
                    Text(
                      'System',
                      style: AppTypography.labelSmall.copyWith(color: AppColors.warning),
                    ),
                  MarkdownBody(
                    data: message.content,
                    styleSheet: MarkdownStyleSheet(
                      p: AppTypography.bodyMedium.copyWith(
                        color: isUser ? Colors.white : context.colors.onSurface,
                      ),
                      code: AppTypography.monoSmall.copyWith(
                        color: isUser ? Colors.white70 : AppColors.primary,
                        backgroundColor: isUser ? Colors.white.withValues(alpha: 0.1) : context.colors.surfaceContainerHighest,
                      ),
                      codeblockDecoration: BoxDecoration(
                        color: context.colors.surfaceContainerHighest,
                        borderRadius: BorderRadius.circular(8),
                      ),
                      blockquote: AppTypography.bodyMedium.copyWith(
                        color: isUser ? Colors.white70 : context.colors.onSurfaceVariant,
                        fontStyle: FontStyle.italic,
                      ),
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    _formatTime(message.timestamp),
                    style: AppTypography.labelSmall.copyWith(
                      color: isUser ? Colors.white70 : context.colors.onSurfaceVariant,
                    ),
                  ),
                ],
              ),
            ),
          ),
          if (isUser) const SizedBox(width: 12),
          if (isUser) _buildAvatar(context),
        ],
      ),
    );
  }

  Widget _buildAvatar(BuildContext context) {
    return CircleAvatar(
      radius: 16,
      backgroundColor: message.role == MessageRole.user
          ? context.colors.primaryContainer
          : AppColors.primary.withValues(alpha: 0.1),
      child: Icon(
        message.role == MessageRole.user ? Icons.person : Icons.psychology,
        size: 16,
        color: message.role == MessageRole.user
            ? context.colors.onPrimaryContainer
            : AppColors.primary,
      ),
    );
  }

  String _formatTime(DateTime time) {
    final now = DateTime.now();
    final diff = now.difference(time);
    if (diff.inMinutes < 1) return 'Just now';
    if (diff.inHours < 1) return '${diff.inMinutes}m ago';
    if (diff.inDays < 1) return '${diff.inHours}h ago';
    return '${time.day}/${time.month}/${time.year}';
  }
}

