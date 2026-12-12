import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:highlight/highlight.dart';
import 'package:flutter_hooks/flutter_hooks.dart';

import '../../../../core/theme/app_theme.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/theme/app_typography.dart';
import '../../../../models/execution.dart';
import '../../providers/editor_provider.dart';

class CodeEditor extends HookConsumerWidget {
  final String content;
  final String language;
  final int cursorPosition;
  final int selectionStart;
  final int selectionEnd;
  final List<DiagnosticMessage> diagnostics;
  final EditorSettings settings;
  final void Function(String content, {int? cursorPosition, int? selectionStart, int? selectionEnd}) onContentChanged;
  final void Function(int position) onCursorPositionChanged;
  final void Function(int start, int end) onSelectionChanged;

  const CodeEditor({
    super.key,
    required this.content,
    required this.language,
    required this.cursorPosition,
    required this.selectionStart,
    required this.selectionEnd,
    required this.diagnostics,
    required this.settings,
    required this.onContentChanged,
    required this.onCursorPositionChanged,
    required this.onSelectionChanged,
  });

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final textController = useTextEditingController(text: content);
    final focusNode = useFocusNode();
    final showLineNumbers = useState(settings.lineNumbers);
    
    useEffect(() {
      textController.text = content;
      return null;
    }, [content]);

    final highlightedText = useMemoized(() {
      return _highlightCode(content, language);
    }, [content, language]);

    return Container(
      color: context.colors.surface,
      child: Stack(
        children: [
          // Line Numbers
          if (showLineNumbers.value)
            Positioned.fill(
              left: 0,
              child: _LineNumbers(
                lineCount: content.split('\n').length,
                currentLine: _getLineFromPosition(content, cursorPosition),
                textStyle: AppTypography.monoMedium.copyWith(
                  fontSize: settings.fontSize.toDouble(),
                  color: context.colors.onSurfaceVariant.withValues(alpha: 0.5),
                ),
                highlightStyle: AppTypography.monoMedium.copyWith(
                  fontSize: settings.fontSize.toDouble(),
                  color: context.colors.primary,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ),
          
          // Code Editor
          Padding(
            padding: EdgeInsets.only(left: showLineNumbers.value ? 60 : 16),
            child: TextField(
              controller: textController,
              focusNode: focusNode,
              maxLines: null,
              expands: true,
              style: AppTypography.monoMedium.copyWith(
                fontSize: settings.fontSize.toDouble(),
                color: context.colors.onSurface,
                height: 1.6,
              ),
              decoration: InputDecoration(
                border: InputBorder.none,
                filled: true,
                fillColor: context.colors.surface,
                contentPadding: const EdgeInsets.all(16),
                hintText: 'Start coding...',
                hintStyle: AppTypography.monoMedium.copyWith(
                  fontSize: settings.fontSize.toDouble(),
                  color: context.colors.onSurfaceDisabled,
                ),
              ),
              onChanged: (value) {
                onContentChanged(value);
              },
              onSelectionChanged: () {
                final selection = textController.selection;
                onCursorPositionChanged(selection.baseOffset);
                onSelectionChanged(selection.start, selection.end);
              },
              keyboardType: TextInputType.multiline,
              textInputAction: TextInputAction.newline,
              enableSuggestions: false,
              autocorrect: false,
              cursorColor: context.colors.primary,
              cursorWidth: 2,
              cursorHeight: settings.fontSize.toDouble() * 1.6,
            ),
          ),
          
          // Diagnostics Overlay
          if (diagnostics.isNotEmpty)
            _DiagnosticsOverlay(
              diagnostics: diagnostics,
              content: content,
              settings: settings,
            ),
        ],
      ),
    );
  }

  String _highlightCode(String code, String language) {
    // Simple syntax highlighting using highlight.js
    // In a real implementation, this would use a proper highlighter
    return code;
  }

  int _getLineFromPosition(String content, int position) {
    return content.substring(0, position).split('\n').length;
  }
}

class _LineNumbers extends StatelessWidget {
  final int lineCount;
  final int currentLine;
  final TextStyle textStyle;
  final TextStyle highlightStyle;

  const _LineNumbers({
    required this.lineCount,
    required this.currentLine,
    required this.textStyle,
    required this.highlightStyle,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      width: 50,
      color: context.colors.surfaceContainer,
      child: Column(
        children: List.generate(lineCount, (index) {
          final lineNumber = index + 1;
          return Container(
            height: 24, // fontSize * 1.6
            alignment: Alignment.centerRight,
            padding: const EdgeInsets.only(right: 8),
            child: Text(
              lineNumber.toString(),
              style: lineNumber == currentLine ? highlightStyle : textStyle,
            ),
          );
        }),
      ),
    );
  }
}

class _DiagnosticsOverlay extends StatelessWidget {
  final List<DiagnosticMessage> diagnostics;
  final String content;
  final EditorSettings settings;

  const _DiagnosticsOverlay({
    required this.diagnostics,
    required this.content,
    required this.settings,
  });

  @override
  Widget build(BuildContext context) {
    return Stack(
      children: diagnostics.map((diagnostic) {
        if (diagnostic.line == null) return const SizedBox.shrink();
        final line = diagnostic.line!;
        final lines = content.split('\n');
        if (line > lines.length) return const SizedBox.shrink();
        
        return Positioned(
          top: (line - 1) * 24.0, // fontSize * 1.6
          right: 16,
          child: Container(
            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
            decoration: BoxDecoration(
              color: _getDiagnosticColor(diagnostic.severity),
              borderRadius: BorderRadius.circular(4),
            ),
            child: Text(
              diagnostic.message,
              style: AppTypography.labelSmall.copyWith(color: Colors.white),
            ),
          ),
        );
      }).toList(),
    );
  }

  Color _getDiagnosticColor(String severity) {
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
}

