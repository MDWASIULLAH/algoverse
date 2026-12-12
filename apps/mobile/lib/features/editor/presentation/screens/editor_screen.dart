import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:flutter_hooks/flutter_hooks.dart';
import 'package:flutter_animate/flutter_animate.dart';

import '../../../../core/theme/app_theme.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/theme/app_typography.dart';
import '../../../../core/constants/app_constants.dart';
import '../../../../core/utils/extensions.dart';
import '../../../../shared/presentation/widgets/app_bar.dart';
import '../../../../shared/presentation/widgets/bottom_nav.dart'
import '../../providers/editor_provider.dart';
import '../widgets/code_editor.dart'
import '../widgets/coding_toolbar.dart'
import '../widgets/file_tabs.dart'
import '../widgets/language_selector.dart'
import '../widgets/console_panel.dart'
import '../widgets/variable_inspector.dart'
import '../widgets/execution_timeline.dart'

class EditorScreen extends ConsumerWidget {
  final String? projectId;

  const EditorScreen({super.key, this.projectId});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final state = ref.watch(editorProvider);
    final notifier = ref.read(editorProvider.notifier);

    useEffect(() {
      if (projectId != null) {
        notifier.loadProject(projectId!);
      } else if (state.project == null) {
        notifier.createNewProject('Untitled Project', 'python');
      }
      return null;
    }, [projectId]);

    return Scaffold(
      appBar: AlgoVerseAppBar(
        title: state.project?.name ?? 'Editor',
        showBackButton: true,
        onBackPressed: () => context.go('/dashboard'),
        actions: [
          if (state.project != null)
            LanguageSelector(
              currentLanguage: state.language,
              onLanguageChanged: notifier.setLanguage,
            ),
          IconButton(
            icon: Icon(state.isRunning ? Icons.stop : Icons.play_arrow),
            onPressed: state.isRunning ? notifier.cancelExecution : () => notifier.runCode(),
            tooltip: state.isRunning ? 'Stop' : 'Run',
          ),
          IconButton(
            icon: const Icon(Icons.bug_report_outlined),
            onPressed: () => notifier.runCode(debug: true),
            tooltip: 'Debug',
          ),
          IconButton(
            icon: const Icon(Icons.visibility_outlined),
            onPressed: () {
              if (state.currentTrace != null) {
                context.push('/laboratory/${state.currentTrace!.id}');
              }
            },
            tooltip: 'Visualize',
          ),
          PopupMenuButton<String>(
            onSelected: (value) => _handleMenuAction(value, context, notifier),
            itemBuilder: (context) => [
              const PopupMenuItem(value: 'save', child: Text('Save')),
              const PopupMenuItem(value: 'format', child: Text('Format Code')),
              const PopupMenuDivider(),
              const PopupMenuItem(value: 'settings', child: Text('Editor Settings')),
            ],
            child: const Icon(Icons.more_vert),
          ),
        ],
      ),
      body: Column(
        children: [
          // File Tabs
          if (state.openFiles.isNotEmpty)
            FileTabs(
              files: state.openFiles,
              currentFile: state.currentFile,
              onTabTap: notifier.openFile,
              onTabClose: notifier.closeFile,
            ),
          
          // Main Editor Area
          Expanded(
            child: Row(
              children: [
                // Editor Panel
                Expanded(
                  flex: 3,
                  child: Column(
                    children: [
                      // Code Editor
                      Expanded(
                        child: CodeEditor(
                          content: state.content,
                          language: state.language,
                          cursorPosition: state.cursorPosition,
                          selectionStart: state.selectionStart,
                          selectionEnd: state.selectionEnd,
                          diagnostics: state.diagnostics,
                          settings: state.settings,
                          onContentChanged: notifier.updateContent,
                          onCursorPositionChanged: notifier.updateCursorPosition,
                          onSelectionChanged: notifier.updateSelection,
                        ),
                      ),
                      
                      // Coding Toolbar
                      CodingToolbar(
                        onTab: () => _insertText(notifier, '\t'),
                        onIndent: () => _indentSelection(notifier),
                        onDedent: () => _dedentSelection(notifier),
                        onUndo: () => _undo(notifier),
                        onRedo: () => _redo(notifier),
                        onRun: () => notifier.runCode(),
                        onDebug: () => notifier.runCode(debug: true),
                        onVisualize: state.currentTrace != null 
                            ? () => context.push('/laboratory/${state.currentTrace!.id}')
                            : null,
                      ),
                    ],
                  ),
                ),
                
                // Right Panel (Console / Variables / Timeline)
                Container(
                  width: 320,
                  decoration: BoxDecoration(
                    color: context.colors.surfaceContainer,
                    border: Border(
                      left: BorderSide(color: context.colors.outlineVariant),
                    ),
                  ),
                  child: DefaultTabController(
                    length: 3,
                    child: Column(
                      children: [
                        TabBar(
                          tabs: const [
                            Tab(text: 'Console'),
                            Tab(text: 'Variables'),
                            Tab(text: 'Timeline'),
                          ],
                        ),
                        Expanded(
                          child: TabBarView(
                            children: [
                              ConsolePanel(
                                execution: state.currentExecution,
                                trace: state.currentTrace,
                                onInputSubmit: (input) => notifier.runCode(input: input),
                              ),
                              VariableInspector(
                                trace: state.currentTrace,
                                currentStep: state.currentExecution?.result?.executionTime.inMilliseconds ?? 0,
                              ),
                              ExecutionTimeline(
                                trace: state.currentTrace,
                                onSeek: (step) => _seekTrace(notifier, step),
                                onPlay: () => _playTrace(notifier),
                                onPause: () => _pauseTrace(notifier),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
      bottomNavigationBar: const AlgoVerseBottomNav(currentIndex: 1),
    );
  }

  void _handleMenuAction(String action, BuildContext context, EditorNotifier notifier) {
    switch (action) {
      case 'save':
        _saveFile(notifier);
        break;
      case 'format':
        // TODO: Format code
        break;
      case 'settings':
        // TODO: Open editor settings
        break;
    }
  }

  void _insertText(EditorNotifier notifier, String text) {
    final content = notifier.state.content;
    final cursor = notifier.state.cursorPosition;
    final newContent = content.substring(0, cursor) + text + content.substring(cursor);
    notifier.updateContent(newContent, cursorPosition: cursor + text.length);
  }

  void _indentSelection(EditorNotifier notifier) {
    // TODO: Implement indentation
  }

  void _dedentSelection(EditorNotifier notifier) {
    // TODO: Implement dedentation
  }

  void _undo(EditorNotifier notifier) {
    // TODO: Implement undo
  }

  void _redo(EditorNotifier notifier) {
    // TODO: Implement redo
  }

  void _saveFile(EditorNotifier notifier) {
    if (notifier.state.project != null && notifier.state.currentFile != null) {
      notifier._autoSave();
    }
  }

  void _seekTrace(EditorNotifier notifier, int step) {
    // TODO: Implement trace seeking
  }

  void _playTrace(EditorNotifier notifier) {
    // TODO: Implement trace playback
  }

  void _pauseTrace(EditorNotifier notifier) {
    // TODO: Implement trace pause
  }
}

