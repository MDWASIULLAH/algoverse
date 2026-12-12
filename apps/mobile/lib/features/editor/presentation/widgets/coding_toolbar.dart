import 'package:flutter/material.dart';

import '../../../../core/theme/app_theme.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/theme/app_typography.dart';

class CodingToolbar extends StatelessWidget {
  final VoidCallback onTab;
  final VoidCallback onIndent;
  final VoidCallback onDedent;
  final VoidCallback onUndo;
  final VoidCallback onRedo;
  final VoidCallback onRun;
  final VoidCallback onDebug;
  final VoidCallback? onVisualize;

  const CodingToolbar({
    super.key,
    required this.onTab,
    required this.onIndent,
    required this.onDedent,
    required this.onUndo,
    required this.onRedo,
    required this.onRun,
    required this.onDebug,
    this.onVisualize,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      height: 56,
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
      decoration: BoxDecoration(
        color: context.colors.surfaceContainer,
        border: Border(
          top: BorderSide(color: context.colors.outlineVariant),
        ),
      ),
      child: Row(
        children: [
          // Navigation Group
          _ToolbarGroup(children: [
            _ToolbarButton(icon: Icons.keyboard_arrow_left, onPressed: onTab, tooltip: 'Tab'),
            _ToolbarButton(icon: Icons.keyboard_arrow_up, onPressed: () {}, tooltip: 'Up'),
            _ToolbarButton(icon: Icons.keyboard_arrow_down, onPressed: () {}, tooltip: 'Down'),
            _ToolbarButton(icon: Icons.keyboard_arrow_right, onPressed: () {}, tooltip: 'Right'),
          ]),
          
          const VerticalDivider(indent: 8, endIndent: 8),
          
          // Brackets Group
          _ToolbarGroup(children: [
            _ToolbarButton(text: '{}', onPressed: () => _insertPair('{}'), tooltip: 'Curly Braces'),
            _ToolbarButton(text: '[]', onPressed: () => _insertPair('[]'), tooltip: 'Square Brackets'),
            _ToolbarButton(text: '()', onPressed: () => _insertPair('()'), tooltip: 'Parentheses'),
            _ToolbarButton(text: '<>', onPressed: () => _insertPair('<>'), tooltip: 'Angle Brackets'),
          ]),
          
          const VerticalDivider(indent: 8, endIndent: 8),
          
          // Symbols Group
          _ToolbarGroup(children: [
            _ToolbarButton(text: ';', onPressed: () => _insertChar(';'), tooltip: 'Semicolon'),
            _ToolbarButton(text: ':', onPressed: () => _insertChar(':'), tooltip: 'Colon'),
            _ToolbarButton(text: '"', onPressed: () => _insertPair('""'), tooltip: 'Quotes'),
            _ToolbarButton(text: ', onPressed: () => _insertPair('\'), tooltip: 'Single Quotes'),
            _ToolbarButton(text: '=', onPressed: () => _insertChar('='), tooltip: 'Equals'),
          ]),
          
          const VerticalDivider(indent: 8, endIndent: 8),
          
          // Operators Group
          _ToolbarGroup(children: [
            _ToolbarButton(text: '+', onPressed: () => _insertChar('+'), tooltip: 'Plus'),
            _ToolbarButton(text: '-', onPressed: () => _insertChar('-'), tooltip: 'Minus'),
            _ToolbarButton(text: '*', onPressed: () => _insertChar('*'), tooltip: 'Multiply'),
            _ToolbarButton(text: '/', onPressed: () => _insertChar('/'), tooltip: 'Divide'),
            _ToolbarButton(text: '%', onPressed: () => _insertChar('%'), tooltip: 'Modulo'),
          ]),
          
          const Spacer(),
          
          // Indent/Dedent Group
          _ToolbarGroup(children: [
            _ToolbarButton(icon: Icons.format_indent_decrease, onPressed: onDedent, tooltip: 'Dedent'),
            _ToolbarButton(icon: Icons.format_indent_increase, onPressed: onIndent, tooltip: 'Indent'),
          ]),
          
          const VerticalDivider(indent: 8, endIndent: 8),
          
          // Undo/Redo Group
          _ToolbarGroup(children: [
            _ToolbarButton(icon: Icons.undo, onPressed: onUndo, tooltip: 'Undo'),
            _ToolbarButton(icon: Icons.redo, onPressed: onRedo, tooltip: 'Redo'),
          ]),
          
          const VerticalDivider(indent: 8, endIndent: 8),
          
          // Action Buttons
          _ToolbarGroup(children: [
            _ToolbarActionButton(
              icon: Icons.play_arrow,
              label: 'Run',
              color: AppColors.success,
              onPressed: onRun,
            ),
            _ToolbarActionButton(
              icon: Icons.bug_report,
              label: 'Debug',
              color: AppColors.info,
              onPressed: onDebug,
            ),
            if (onVisualize != null)
              _ToolbarActionButton(
                icon: Icons.visibility,
                label: 'Visualize',
                color: AppColors.primary,
                onPressed: onVisualize!,
              ),
          ]),
        ],
      ),
    );
  }

  void _insertPair(String pair) {
    // This would be handled by the parent widget
  }

  void _insertChar(String char) {
    // This would be handled by the parent widget
  }
}

class _ToolbarGroup extends StatelessWidget {
  final List<Widget> children;

  const _ToolbarGroup({required this.children});

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: children,
    );
  }
}

class _ToolbarButton extends StatelessWidget {
  final IconData? icon;
  final String? text;
  final VoidCallback onPressed;
  final String? tooltip;

  const _ToolbarButton({
    this.icon,
    this.text,
    required this.onPressed,
    this.tooltip,
  });

  @override
  Widget build(BuildContext context) {
    final child = icon != null
        ? Icon(icon, size: 20, color: context.colors.onSurfaceVariant)
        : Text(text!, style: AppTypography.monoMedium.copyWith(
            color: context.colors.onSurfaceVariant,
            fontSize: 14,
          ));

    return Tooltip(
      message: tooltip,
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          onTap: onPressed,
          borderRadius: BorderRadius.circular(8),
          child: Container(
            width: 36,
            height: 36,
            alignment: Alignment.center,
            child: child,
          ),
        ),
      ),
    );
  }
}

class _ToolbarActionButton extends StatelessWidget {
  final IconData icon;
  final String label;
  final Color color;
  final VoidCallback onPressed;

  const _ToolbarActionButton({
    required this.icon,
    required this.label,
    required this.color,
    required this.onPressed,
  });

  @override
  Widget build(BuildContext context) {
    return Tooltip(
      message: label,
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          onTap: onPressed,
          borderRadius: BorderRadius.circular(8),
          child: Container(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
            decoration: BoxDecoration(
              color: color.withValues(alpha: 0.1),
              borderRadius: BorderRadius.circular(8),
              border: Border.all(color: color.withValues(alpha: 0.3)),
            ),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                Icon(icon, size: 18, color: color),
                const SizedBox(width: 6),
                Text(label, style: AppTypography.labelMedium.copyWith(color: color, fontWeight: FontWeight.w600)),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

