import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:flutter_markdown/flutter_markdown.dart';

import '../../../../core/theme/app_theme.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/theme/app_typography.dart';
import '../../../../shared/presentation/widgets/app_bar.dart';
import '../../../../shared/presentation/widgets/loading.dart'
import '../../../../features/editor/presentation/widgets/code_editor.dart'
import '../../../../features/editor/presentation/widgets/coding_toolbar.dart'
import '../../../../features/editor/presentation/widgets/console_panel.dart'
import '../../../../models/problem.dart'

class ProblemDetailScreen extends ConsumerStatefulWidget {
  final String problemId;

  const ProblemDetailScreen({super.key, required this.problemId});

  @override
  ConsumerState<ProblemDetailScreen> createState() => _ProblemDetailScreenState();
}

class _ProblemDetailScreenState extends ConsumerState<ProblemDetailScreen> {
  late DefaultTabController _tabController;
  String _code = '';
  String _language = 'python';

  @override
  void initState() {
    super.initState();
    _tabController = DefaultTabController(length: 3, initialIndex: 0);
    _loadProblem();
  }

  Future<void> _loadProblem() async {
    // TODO: Load problem from repository
    _code = _getStarterCode(_language);
  }

  String _getStarterCode(String language) {
    switch (language) {
      case 'python':
        return 'def solution():\n    # Your code here\n    pass\n\nif __name__ == "__main__":\n    solution()\n';
      case 'javascript':
        return 'function solution() {\n    // Your code here\n}\n\nsolution();\n';
      default:
        return '// Your code here\n';
    }
  }

  @override
  Widget build(BuildContext context) {
    // Placeholder problem data
    final problem = Problem(
      id: widget.problemId,
      title: 'Two Sum',
      description: 'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.',
      difficulty: ProblemDifficulty.easy,
      topics: ['Arrays', 'Hash Table'],
      tags: ['Two Pointers'],
      testCases: [],
      hiddenTestCases: [],
      constraints: ProblemConstraints(timeLimit: 1000, memoryLimit: 256, outputLimit: 1024),
      metadata: ProblemMetadata(authorId: 'system', source: 'LeetCode', license: 'CC', relatedProblems: []),
      supportedLanguages: ['python', 'javascript', 'cpp', 'java'],
      examples: [
        ProblemExample(input: 'nums = [2,7,11,15], target = 9', output: '[0,1]', explanation: 'Because nums[0] + nums[1] == 9, we return [0, 1].'),
      ],
    );

    return Scaffold(
      appBar: AlgoVerseAppBar(
        title: problem.title,
        showBackButton: true,
        onBackPressed: () => context.go('/practice'),
        actions: [
          PopupMenuButton<String>(
            onSelected: (value) => _handleAction(value),
            itemBuilder: (context) => [
              const PopupMenuItem(value: 'submit', child: Text('Submit')),
              const PopupMenuItem(value: 'test', child: Text('Run Tests')),
              const PopupMenuDivider(),
              const PopupMenuItem(value: 'editorial', child: Text('View Editorial')),
              const PopupMenuItem(value: 'hints', child: Text('Show Hints')),
            ],
            child: const Icon(Icons.more_vert),
          ),
        ],
      ),
      body: Column(
        children: [
          // Problem Header
          _buildProblemHeader(context, problem),
          
          // Tab Bar
          TabBar(
            controller: _tabController,
            tabs: const [
              Tab(text: 'Description'),
              Tab(text: 'Editor'),
              Tab(text: 'Submissions'),
            ],
          ),
          
          // Tab Content
          Expanded(
            child: TabBarView(
              controller: _tabController,
              children: [
                _DescriptionTab(problem: problem),
                _EditorTab(
                  problem: problem,
                  initialCode: _code,
                  language: _language,
                  onCodeChanged: (code) => _code = code,
                  onLanguageChanged: (lang) => _language = lang,
                ),
                _SubmissionsTab(problemId: widget.problemId),
              ],
            ),
          ),
        ],
      ),
    );
  }

  void _handleAction(String action) {
    switch (action) {
      case 'submit':
        _submitSolution();
        break;
      case 'test':
        _runTests();
        break;
      case 'editorial':
        // TODO: Show editorial
        break;
      case 'hints':
        // TODO: Show hints
        break;
    }
  }

  void _submitSolution() {
    // TODO: Submit solution
  }

  void _runTests() {
    // TODO: Run tests
  }
}

class _DescriptionTab extends StatelessWidget {
  final Problem problem;

  const _DescriptionTab({required this.problem});

  @override
  Widget build(BuildContext context) {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Difficulty Badge
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
            decoration: BoxDecoration(
              color: _getDifficultyColor(problem.difficulty).withValues(alpha: 0.1),
              borderRadius: BorderRadius.circular(20),
            ),
            child: Text(
              problem.difficulty.name.capitalize(),
              style: AppTypography.labelMedium.copyWith(color: _getDifficultyColor(problem.difficulty)),
            ),
          ),
          const SizedBox(height: 16),
          
          // Description
          Text('Description', style: AppTypography.titleLarge),
          const SizedBox(height: 8),
          MarkdownBody(
            data: problem.description,
            styleSheet: MarkdownStyleSheet(
              p: AppTypography.bodyMedium,
              code: AppTypography.monoSmall.copyWith(
                backgroundColor: context.colors.surfaceContainerHighest,
              ),
              codeblockDecoration: BoxDecoration(
                color: context.colors.surfaceContainerHighest,
                borderRadius: BorderRadius.circular(8),
              ),
            ),
          ),
          
          // Examples
          if (problem.examples != null && problem.examples!.isNotEmpty) ...[
            const SizedBox(height: 24),
            Text('Examples', style: AppTypography.titleLarge),
            const SizedBox(height: 8),
            ...problem.examples!.map((example) => _ExampleCard(example: example)),
          ],
          
          // Constraints
          const SizedBox(height: 24),
          Text('Constraints', style: AppTypography.titleLarge),
          const SizedBox(height: 8),
          _ConstraintsCard(constraints: problem.constraints),
          
          // Topics & Tags
          if (problem.topics.isNotEmpty) ...[
            const SizedBox(height: 24),
            _TagsSection(title: 'Topics', tags: problem.topics),
          ],
          if (problem.tags.isNotEmpty) ...[
            const SizedBox(height: 16),
            _TagsSection(title: 'Tags', tags: problem.tags),
          ],
        ],
      ),
    );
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

class _ExampleCard extends StatelessWidget {
  final ProblemExample example;

  const _ExampleCard({required this.example});

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: context.colors.surfaceContainer,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: context.colors.outlineVariant),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          if (example.explanation != null) ...[
            Text(example.explanation!, style: AppTypography.bodySmall.copyWith(color: context.colors.onSurfaceVariant)),
            const SizedBox(height: 8),
          ],
          Text('Input:', style: AppTypography.labelSmall.copyWith(color: context.colors.primary)),
          Text(example.input, style: AppTypography.monoSmall),
          const SizedBox(height: 8),
          Text('Output:', style: AppTypography.labelSmall.copyWith(color: AppColors.success)),
          Text(example.output, style: AppTypography.monoSmall),
        ],
      ),
    );
  }
}

class _ConstraintsCard extends StatelessWidget {
  final ProblemConstraints constraints;

  const _ConstraintsCard({required this.constraints});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: context.colors.surfaceContainer,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: context.colors.outlineVariant),
      ),
      child: Column(
        children: [
          _ConstraintRow(label: 'Time Limit', value: '${constraints.timeLimit} ms'),
          _ConstraintRow(label: 'Memory Limit', value: '${constraints.memoryLimit} MB'),
          _ConstraintRow(label: 'Output Limit', value: '${constraints.outputLimit} KB'),
        ],
      ),
    );
  }
}

class _ConstraintRow extends StatelessWidget {
  final String label;
  final String value;

  const _ConstraintRow({required this.label, required this.value});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label, style: AppTypography.bodyMedium.copyWith(color: context.colors.onSurfaceVariant)),
          Text(value, style: AppTypography.monoMedium.copyWith(color: context.colors.onSurface)),
        ],
      ),
    );
  }
}

class _TagsSection extends StatelessWidget {
  final String title;
  final List<String> tags;

  const _TagsSection({required this.title, required this.tags});

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(title, style: AppTypography.titleLarge),
        const SizedBox(height: 8),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: tags.map((tag) => Chip(
            label: Text(tag, style: AppTypography.labelSmall),
            backgroundColor: context.colors.primaryContainer,
          )).toList(),
        ),
      ],
    );
  }
}

class _EditorTab extends ConsumerStatefulWidget {
  final Problem problem;
  final String initialCode;
  final String language;
  final void Function(String) onCodeChanged;
  final void Function(String) onLanguageChanged;

  const _EditorTab({
    required this.problem,
    required this.initialCode,
    required this.language,
    required this.onCodeChanged,
    required this.onLanguageChanged,
  });

  @override
  ConsumerState<_EditorTab> createState() => _EditorTabState();
}

class _EditorTabState extends ConsumerState<_EditorTab> {
  late String _code;
  late String _language;
  bool _showConsole = false;

  @override
  void initState() {
    super.initState();
    _code = widget.initialCode;
    _language = widget.language;
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        // Toolbar
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
          decoration: BoxDecoration(
            color: context.colors.surfaceContainer,
            border: Border(bottom: BorderSide(color: context.colors.outlineVariant)),
          ),
          child: Row(
            children: [
              Expanded(
                child: DropdownButton<String>(
                  value: _language,
                  isExpanded: true,
                  underline: const SizedBox(),
                  items: widget.problem.supportedLanguages.map((lang) {
                    return DropdownMenuItem(
                      value: lang,
                      child: Text(lang.capitalize(), style: AppTypography.labelMedium),
                    );
                  }).toList(),
                  onChanged: (value) {
                    if (value != null) {
                      setState(() => _language = value);
                      widget.onLanguageChanged(value);
                    }
                  },
                ),
              ),
              const SizedBox(width: 16),
              OutlinedButton.icon(
                onPressed: () => setState(() => _showConsole = !_showConsole),
                icon: Icon(_showConsole ? Icons.keyboard_arrow_up : Icons.keyboard_arrow_down),
                label: Text(_showConsole ? 'Hide Console' : 'Show Console'),
              ),
              const SizedBox(width: 8),
              FilledButton.icon(
                onPressed: _runTests,
                icon: const Icon(Icons.play_arrow),
                label: Text('Run', style: AppTypography.labelLarge),
              ),
              const SizedBox(width: 8),
              FilledButton.icon(
                onPressed: _submitSolution,
                icon: const Icon(Icons.send),
                label: Text('Submit', style: AppTypography.labelLarge),
                style: FilledButton.styleFrom(backgroundColor: AppColors.success),
              ),
            ],
          ),
        ),
        
        // Editor
        Expanded(
          child: Row(
            children: [
              Expanded(
                flex: 3,
                child: CodeEditor(
                  content: _code,
                  language: _language,
                  cursorPosition: 0,
                  selectionStart: 0,
                  selectionEnd: 0,
                  diagnostics: const [],
                  settings: const EditorSettings(
                    fontSize: 14,
                    theme: 'vs-dark',
                    wordWrap: true,
                    minimap: false,
                    lineNumbers: true,
                    bracketMatching: true,
                    autoIndent: true,
                    formatOnSave: false,
                    tabSize: '2',
                    insertSpaces: true,
                    showWhitespace: false,
                    showInvisibles: false,
                    autoSaveDelay: 30,
                  ),
                  onContentChanged: (code, {int? cursorPosition, int? selectionStart, int? selectionEnd}) {
                    _code = code;
                    widget.onCodeChanged(code);
                  },
                  onCursorPositionChanged: (_) {},
                  onSelectionChanged: (_, __) {},
                ),
              ),
              if (_showConsole)
                Container(
                  width: 350,
                  decoration: BoxDecoration(
                    color: context.colors.surfaceContainer,
                    border: Border(left: BorderSide(color: context.colors.outlineVariant)),
                  ),
                  child: ConsolePanel(
                    execution: null,
                    trace: null,
                    onInputSubmit: (_) {},
                  ),
                ),
            ],
          ),
        ),
        
        // Coding Toolbar
        CodingToolbar(
          onTab: () => _insertText('\t'),
          onIndent: () => _indentSelection(),
          onDedent: () => _dedentSelection(),
          onUndo: () => _undo(),
          onRedo: () => _redo(),
          onRun: _runTests,
          onDebug: () {}, // Debug not available in practice
          onVisualize: null,
        ),
      ],
    );
  }

  void _insertText(String text) {
    // TODO: Implement
  }

  void _indentSelection() {
    // TODO: Implement
  }

  void _dedentSelection() {
    // TODO: Implement
  }

  void _undo() {
    // TODO: Implement
  }

  void _redo() {
    // TODO: Implement
  }

  void _runTests() {
    // TODO: Run tests
  }

  void _submitSolution() {
    // TODO: Submit solution
  }
}

class _SubmissionsTab extends StatelessWidget {
  final String problemId;

  const _SubmissionsTab({required this.problemId});

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(Icons.history, size: 48, color: context.colors.onSurfaceVariant.withValues(alpha: 0.5)),
          const SizedBox(height: 16),
          Text('No submissions yet', style: AppTypography.titleMedium.copyWith(color: context.colors.onSurfaceVariant)),
          const SizedBox(height: 8),
          Text('Your submissions will appear here', style: AppTypography.bodyMedium.copyWith(color: context.colors.onSurfaceVariant)),
        ],
      ),
    );
  }
}

