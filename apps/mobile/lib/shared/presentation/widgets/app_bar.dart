import 'package:flutter/material.dart';

import '../../../core/theme/app_theme.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_typography.dart';

class AlgoVerseAppBar extends StatelessWidget implements PreferredSizeWidget {
  final String title;
  final bool showBackButton;
  final VoidCallback? onBackPressed;
  final List<Widget>? actions;
  final Widget? leading;
  final PreferredSizeWidget? bottom;
  final Color? backgroundColor;
  final double elevation;

  const AlgoVerseAppBar({
    super.key,
    required this.title,
    this.showBackButton = true,
    this.onBackPressed,
    this.actions,
    this.leading,
    this.bottom,
    this.backgroundColor,
    this.elevation = 0,
  });

  @override
  Widget build(BuildContext context) {
    return AppBar(
      title: Text(title, style: AppTypography.headlineSmall.copyWith(fontWeight: FontWeight.w600)),
      centerTitle: false,
      elevation: elevation,
      scrolledUnderElevation: 1,
      backgroundColor: backgroundColor ?? context.colors.surface,
      surfaceTintColor: context.colors.surfaceTint,
      leading: showBackButton
          ? leading ??
              IconButton(
                icon: const Icon(Icons.arrow_back_ios_new),
                onPressed: onBackPressed ?? () => Navigator.of(context).maybePop(),
              )
          : leading,
      actions: actions,
      bottom: bottom,
    );
  }

  @override
  Size get preferredSize => Size.fromHeight(kToolbarHeight + (bottom?.preferredSize.height ?? 0));
}

class AlgoVerseSliverAppBar extends StatelessWidget {
  final String title;
  final Widget? flexibleSpace;
  final List<Widget>? actions;
  final double expandedHeight;
  final bool floating;
  final bool pinned;

  const AlgoVerseSliverAppBar({
    super.key,
    required this.title,
    this.flexibleSpace,
    this.actions,
    this.expandedHeight = 200,
    this.floating = false,
    this.pinned = true,
  });

  @override
  Widget build(BuildContext context) {
    return SliverAppBar(
      title: Text(title, style: AppTypography.headlineSmall.copyWith(fontWeight: FontWeight.w600)),
      centerTitle: false,
      expandedHeight: expandedHeight,
      floating: floating,
      pinned: pinned,
      flexibleSpace: flexibleSpace,
      actions: actions,
      backgroundColor: context.colors.surface,
      surfaceTintColor: context.colors.surfaceTint,
    );
  }
}

