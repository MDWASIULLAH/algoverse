import 'package:flutter/material.dart';

import '../../../../core/theme/app_theme.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/theme/app_typography.dart';

class SettingTile extends StatelessWidget {
  final String title;
  final String? subtitle;
  final IconData? leading;
  final Widget? trailing;
  final VoidCallback? onTap;
  final bool isDestructive;

  const SettingTile({
    super.key,
    required this.title,
    this.subtitle,
    this.leading,
    this.trailing,
    this.onTap,
    this.isDestructive = false,
  });

  factory SettingTile.switchTile({
    required String title,
    String? subtitle,
    IconData? leading,
    required bool value,
    required ValueChanged<bool> onChanged,
    bool isDestructive = false,
  }) {
    return SettingTile(
      title: title,
      subtitle: subtitle,
      leading: leading,
      trailing: Switch(
        value: value,
        onChanged: onChanged,
        activeColor: isDestructive ? AppColors.error : null,
      ),
      isDestructive: isDestructive,
    );
  }

  factory SettingTile.destructive({
    required String title,
    String? subtitle,
    IconData? leading,
    VoidCallback? onTap,
  }) {
    return SettingTile(
      title: title,
      subtitle: subtitle,
      leading: leading,
      onTap: onTap,
      isDestructive: true,
    );
  }

  @override
  Widget build(BuildContext context) {
    final titleColor = isDestructive ? AppColors.error : context.colors.onSurface;
    final subtitleColor = isDestructive ? AppColors.error.withValues(alpha: 0.7) : context.colors.onSurfaceVariant;

    return Card(
      margin: const EdgeInsets.only(bottom: 8),
      child: ListTile(
        leading: leading != null
            ? Icon(
                leading,
                color: isDestructive ? AppColors.error : context.colors.onSurfaceVariant,
              )
            : null,
        title: Text(title, style: AppTypography.bodyMedium.copyWith(color: titleColor, fontWeight: FontWeight.w500)),
        subtitle: subtitle != null
            ? Text(subtitle!, style: AppTypography.bodySmall.copyWith(color: subtitleColor))
            : null,
        trailing: trailing ??
            (onTap != null
                ? Icon(Icons.chevron_right, color: isDestructive ? AppColors.error : context.colors.onSurfaceVariant)
                : null),
        onTap: onTap,
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
      ),
    );
  }
}

