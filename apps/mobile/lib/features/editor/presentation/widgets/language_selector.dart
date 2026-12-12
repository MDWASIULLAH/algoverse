import 'package:flutter/material.dart';

import '../../../../core/theme/app_theme.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/theme/app_typography.dart';
import '../../../../core/constants/app_constants.dart';
import '../../../../models/language.dart';

class LanguageSelector extends StatelessWidget {
  final String currentLanguage;
  final void Function(String) onLanguageChanged;

  const LanguageSelector({
    super.key,
    required this.currentLanguage,
    required this.onLanguageChanged,
  });

  @override
  Widget build(BuildContext context) {
    return PopupMenuButton<String>(
      onSelected: onLanguageChanged,
      itemBuilder: (context) => AppConstants.supportedLanguages.map((lang) {
        final capabilities = _getLanguageCapabilities(lang);
        return PopupMenuItem<String>(
          value: lang,
          child: _LanguageMenuItem(
            language: lang,
            isSelected: lang == currentLanguage,
            capabilities: capabilities,
          ),
        );
      }).toList(),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
        decoration: BoxDecoration(
          color: context.colors.surfaceContainerHighest,
          borderRadius: BorderRadius.circular(8),
          border: Border.all(color: context.colors.outlineVariant),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(_getLanguageIcon(currentLanguage), size: 16, color: context.colors.onSurfaceVariant),
            const SizedBox(width: 6),
            Text(
              currentLanguage.toUpperCase(),
              style: AppTypography.labelMedium.copyWith(color: context.colors.onSurface),
            ),
            const SizedBox(width: 4),
            Icon(Icons.keyboard_arrow_down, size: 16, color: context.colors.onSurfaceVariant),
          ],
        ),
      ),
    );
  }

  IconData _getLanguageIcon(String language) {
    switch (language.toLowerCase()) {
      case 'python':
        return Icons.terminal;
      case 'javascript':
      case 'typescript':
        return Icons.web;
      case 'cpp':
      case 'c':
        return Icons.memory;
      case 'rust':
        return Icons.settings;
      case 'go':
        return Icons.speed;
      case 'java':
        return Icons.coffee;
      default:
        return Icons.code;
    }
  }

  LanguageCapabilities _getLanguageCapabilities(String language) {
    // Return capabilities based on language
    return LanguageCapabilities(
      compilation: true,
      execution: true,
      debugging: ['python', 'javascript', 'typescript', 'cpp', 'rust', 'go', 'java', 'c'].contains(language),
      tracing: true,
      visualization: true,
      staticAnalysis: true,
      formatting: true,
      linting: true,
      typeChecking: ['typescript', 'cpp', 'rust', 'go', 'java', 'c'].contains(language),
      codeCompletion: true,
      refactoring: ['python', 'typescript', 'cpp', 'rust', 'java'].contains(language),
      maxExecutionTime: 60,
      maxMemory: 256,
      maxOutputSize: 1024 * 1024,
    );
  }
}

class _LanguageMenuItem extends StatelessWidget {
  final String language;
  final bool isSelected;
  final LanguageCapabilities capabilities;

  const _LanguageMenuItem({
    required this.language,
    required this.isSelected,
    required this.capabilities,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        children: [
          Icon(_getLanguageIcon(language), size: 20, color: context.colors.onSurfaceVariant),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisSize: MainAxisSize.min,
              children: [
                Text(
                  language.capitalize(),
                  style: AppTypography.bodyMedium.copyWith(
                    color: context.colors.onSurface,
                    fontWeight: isSelected ? FontWeight.w600 : FontWeight.w400,
                  ),
                ),
                const SizedBox(height: 2),
                Wrap(
                  spacing: 6,
                  runSpacing: 2,
                  children: _buildCapabilityBadges(context),
                ),
              ],
            ),
          ),
          if (isSelected)
            Icon(Icons.check, size: 20, color: context.colors.primary),
        ],
      ),
    );
  }

  List<Widget> _buildCapabilityBadges(BuildContext context) {
    final badges = <Widget>[];
    
    if (capabilities.debugging) {
      badges.add(_CapabilityBadge(label: 'Debug', color: AppColors.info));
    }
    if (capabilities.visualization) {
      badges.add(_CapabilityBadge(label: 'Visualize', color: AppColors.primary));
    }
    if (capabilities.typeChecking) {
      badges.add(_CapabilityBadge(label: 'Types', color: AppColors.success));
    }
    if (capabilities.refactoring) {
      badges.add(_CapabilityBadge(label: 'Refactor', color: AppColors.tertiary));
    }
    
    return badges;
  }

  IconData _getLanguageIcon(String language) {
    switch (language.toLowerCase()) {
      case 'python':
        return Icons.terminal;
      case 'javascript':
      case 'typescript':
        return Icons.web;
      case 'cpp':
      case 'c':
        return Icons.memory;
      case 'rust':
        return Icons.settings;
      case 'go':
        return Icons.speed;
      case 'java':
        return Icons.coffee;
      default:
        return Icons.code;
    }
  }
}

class _CapabilityBadge extends StatelessWidget {
  final String label;
  final Color color;

  const _CapabilityBadge({required this.label, required this.color});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
      decoration: BoxDecoration(
        color: color.withValues(alpha: 0.1),
        borderRadius: BorderRadius.circular(4),
      ),
      child: Text(
        label,
        style: AppTypography.labelSmall.copyWith(color: color, fontSize: 10),
      ),
    );
  }
}

