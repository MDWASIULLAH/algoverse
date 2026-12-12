import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:flutter_animate/flutter_animate.dart';

import '../../../../core/theme/app_theme.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/theme/app_typography.dart';
import '../../../../shared/presentation/widgets/app_bar.dart';
import '../../../../shared/presentation/widgets/bottom_nav.dart';
import '../../providers/mentor_provider.dart';
import '../widgets/mentor_message.dart';

class MentorScreen extends ConsumerStatefulWidget {
  const MentorScreen({super.key});

  @override
  ConsumerState<MentorScreen> createState() => _MentorScreenState();
}

class _MentorScreenState extends ConsumerState<MentorScreen> {
  final _controller = TextEditingController();
  final _scrollController = ScrollController();

  @override
  void dispose() {
    _controller.dispose();
    _scrollController.dispose();
    super.dispose();
  }

  void _scrollToBottom() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (_scrollController.hasClients) {
        _scrollController.animateTo(
          _scrollController.position.maxScrollExtent,
          duration: const Duration(milliseconds: 300),
          curve: Curves.easeOut,
        );
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    final state = ref.watch(mentorProvider);

    return Scaffold(
      appBar: AlgoVerseAppBar(
        title: 'AI Mentor',
        showBackButton: true,
        onBackPressed: () => context.go('/dashboard'),
        actions: [
          PopupMenuButton<MentorMode>(
            initialValue: state.mode,
            onSelected: (mode) => ref.read(mentorProvider.notifier).setMode(mode),
            itemBuilder: (context) => MentorMode.values.map((mode) {
              return PopupMenuItem(
                value: mode,
                child: Text(mode.name.capitalize()),
              );
            }).toList(),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                Text(state.mode.name.capitalize(), style: AppTypography.labelMedium),
                const SizedBox(width: 4),
                const Icon(Icons.keyboard_arrow_down, size: 20),
              ],
            ),
          ),
          IconButton(
            icon: const Icon(Icons.delete_outline),
            onPressed: () => ref.read(mentorProvider.notifier).clearMessages(),
            tooltip: 'Clear Chat',
          ),
        ],
      ),
      body: Column(
        children: [
          // Mode Description
          Container(
            width: double.infinity,
            padding: const EdgeInsets.all(16),
            color: context.colors.surfaceContainer,
            child: Row(
              children: [
                Icon(_getModeIcon(state.mode), color: AppColors.primary, size: 20),
                const SizedBox(width: 12),
                Expanded(
                  child: Text(
                    _getModeDescription(state.mode),
                    style: AppTypography.bodySmall.copyWith(color: context.colors.onSurfaceVariant),
                  ),
                ),
              ],
            ),
          ),
          
          // Messages
          Expanded(
            child: ListView.builder(
              controller: _scrollController,
              padding: const EdgeInsets.all(16),
              itemCount: state.messages.length + (state.isLoading ? 1 : 0),
              itemBuilder: (context, index) {
                if (index == state.messages.length) {
                  return _TypingIndicator().animate().fadeIn();
                }
                return MentorMessageWidget(message: state.messages[index]).animate().fadeIn(duration: 300.ms).slideY(begin: 0.1, end: 0);
              },
            ),
          ),
          
          // Input Area
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: context.colors.surfaceContainer,
              border: Border(top: BorderSide(color: context.colors.outlineVariant)),
            ),
            child: Row(
              children: [
                Expanded(
                  child: TextField(
                    controller: _controller,
                    maxLines: null,
                    textInputAction: TextInputAction.send,
                    onSubmitted: (_) => _sendMessage(),
                    style: AppTypography.bodyMedium,
                    decoration: InputDecoration(
                      hintText: 'Ask me anything about algorithms...',
                      border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(24),
                        borderSide: BorderSide.none,
                      ),
                      filled: true,
                      fillColor: context.colors.surfaceContainerHighest,
                      contentPadding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
                    ),
                  ),
                ),
                const SizedBox(width: 12),
                Container(
                  decoration: BoxDecoration(
                    gradient: AppColors.primaryGradient,
                    borderRadius: BorderRadius.circular(24),
                  ),
                  child: IconButton(
                    icon: const Icon(Icons.send, color: Colors.white),
                    onPressed: state.isLoading ? null : _sendMessage,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
      bottomNavigationBar: const AlgoVerseBottomNav(currentIndex: 4),
    );
  }

  void _sendMessage() {
    final content = _controller.text.trim();
    if (content.isEmpty) return;
    _controller.clear();
    ref.read(mentorProvider.notifier).sendMessage(content);
    _scrollToBottom();
  }

  IconData _getModeIcon(MentorMode mode) {
    switch (mode) {
      case MentorMode.explain:
        return Icons.lightbulb_outline;
      case MentorMode.debug:
        return Icons.bug_report_outlined;
      case MentorMode.optimize:
        return Icons.speed_outlined;
      case MentorMode.teach:
        return Icons.school_outlined;
      case MentorMode.chat:
        return Icons.chat_outlined;
    }
  }

  String _getModeDescription(MentorMode mode) {
    switch (mode) {
      case MentorMode.explain:
        return 'Ask me to explain any algorithm concept or code snippet';
      case MentorMode.debug:
        return 'Paste your code and I\'ll help you find and fix bugs';
      case MentorMode.optimize:
        return 'Share your solution and I\'ll suggest optimizations';
      case MentorMode.teach:
        return 'I\'ll guide you through learning a new algorithm step by step';
      case MentorMode.chat:
        return 'General conversation about algorithms and programming';
    }
  }
}

class _TypingIndicator extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        CircleAvatar(
          radius: 16,
          backgroundColor: AppColors.primary.withValues(alpha: 0.1),
          child: Icon(Icons.psychology, size: 16, color: AppColors.primary),
        ),
        const SizedBox(width: 12),
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
          decoration: BoxDecoration(
            color: context.colors.surfaceContainer,
            borderRadius: BorderRadius.circular(16).copyWith(bottomLeft: Radius.zero),
          ),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: List.generate(3, (index) {
              return Padding(
                padding: const EdgeInsets.symmetric(horizontal: 2),
                child: _TypingDot(index: index),
              );
            }),
          ),
        ),
      ],
    );
  }
}

class _TypingDot extends StatefulWidget {
  final int index;

  const _TypingDot({required this.index});

  @override
  State<_TypingDot> createState() => _TypingDotState();
}

class _TypingDotState extends State<_TypingDot> with SingleTickerProviderStateMixin {
  late AnimationController _controller;
  late Animation<double> _animation;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      duration: const Duration(milliseconds: 600),
      vsync: this,
    )..repeat(reverse: true);
    _animation = Tween<double>(begin: 0.2, end: 1.0).animate(
      CurvedAnimation(parent: _controller, curve: Curves.easeInOut),
    );
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: _animation,
      builder: (context, child) {
        return Opacity(
          opacity: _animation.value,
          child: Container(
            width: 8,
            height: 8,
            decoration: BoxDecoration(
              color: AppColors.primary,
              shape: BoxShape.circle,
            ),
          ),
        );
      },
    );
  }
}

