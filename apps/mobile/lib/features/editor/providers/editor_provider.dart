import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/providers/app_providers.dart';
import '../../../repositories/project_repository.dart';
import '../../../repositories/execution_repository.dart';
import '../../../models/project.dart';
import '../../../models/execution.dart';
import '../../../models/language.dart';

final editorProvider = StateNotifierProvider<EditorNotifier, EditorState>((ref) {
  return EditorNotifier(
    projectRepository: ref.watch(projectRepositoryProvider),
    executionRepository: ref.watch(executionRepositoryProvider),
  );
});

class EditorState {
  final Project? project;
  final ProjectFile? currentFile;
  final List<ProjectFile> openFiles;
  final String content;
  final int cursorPosition;
  final int selectionStart;
  final int selectionEnd;
  final String language;
  final List<DiagnosticMessage> diagnostics;
  final ExecutionRun? currentExecution;
  final Trace? currentTrace;
  final bool isRunning;
  final bool isDirty;
  final bool autoSaveEnabled;
  final EditorSettings settings;
  final String? error;

  const EditorState({
    this.project,
    this.currentFile,
    this.openFiles = const [],
    this.content = '',
    this.cursorPosition = 0,
    this.selectionStart = 0,
    this.selectionEnd = 0,
    this.language = 'python',
    this.diagnostics = const [],
    this.currentExecution,
    this.currentTrace,
    this.isRunning = false,
    this.isDirty = false,
    this.autoSaveEnabled = true,
    this.settings = const EditorSettings(),
    this.error,
  });

  EditorState copyWith({
    Project? project,
    ProjectFile? currentFile,
    List<ProjectFile>? openFiles,
    String? content,
    int? cursorPosition,
    int? selectionStart,
    int? selectionEnd,
    String? language,
    List<DiagnosticMessage>? diagnostics,
    ExecutionRun? currentExecution,
    Trace? currentTrace,
    bool? isRunning,
    bool? isDirty,
    bool? autoSaveEnabled,
    EditorSettings? settings,
    String? error,
  }) {
    return EditorState(
      project: project ?? this.project,
      currentFile: currentFile ?? this.currentFile,
      openFiles: openFiles ?? this.openFiles,
      content: content ?? this.content,
      cursorPosition: cursorPosition ?? this.cursorPosition,
      selectionStart: selectionStart ?? this.selectionStart,
      selectionEnd: selectionEnd ?? this.selectionEnd,
      language: language ?? this.language,
      diagnostics: diagnostics ?? this.diagnostics,
      currentExecution: currentExecution ?? this.currentExecution,
      currentTrace: currentTrace ?? this.currentTrace,
      isRunning: isRunning ?? this.isRunning,
      isDirty: isDirty ?? this.isDirty,
      autoSaveEnabled: autoSaveEnabled ?? this.autoSaveEnabled,
      settings: settings ?? this.settings,
      error: error ?? this.error,
    );
  }
}

@freezed
class EditorSettings with _$EditorSettings {
  const factory EditorSettings({
    required int fontSize,
    required String theme,
    required bool wordWrap,
    required bool minimap,
    required bool lineNumbers,
    required bool bracketMatching,
    required bool autoIndent,
    required bool formatOnSave,
    required String tabSize,
    required bool insertSpaces,
    required bool showWhitespace,
    required bool showInvisibles,
    required int autoSaveDelay,
  }) = _EditorSettings;

  factory EditorSettings.fromJson(Map<String, dynamic> json) => _$EditorSettingsFromJson(json);
}

class EditorNotifier extends StateNotifier<EditorState> {
  final ProjectRepository _projectRepository;
  final ExecutionRepository _executionRepository;
  Timer? _autoSaveTimer;

  EditorNotifier({
    required ProjectRepository projectRepository,
    required ExecutionRepository executionRepository,
  })  : _projectRepository = projectRepository,
        _executionRepository = executionRepository,
        super(const EditorState()) {
    _loadSettings();
  }

  Future<void> _loadSettings() async {
    final settings = await _getStoredSettings();
    state = state.copyWith(settings: settings);
  }

  Future<EditorSettings> _getStoredSettings() async {
    // TODO: Load from storage service
    return const EditorSettings(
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
    );
  }

  Future<void> loadProject(String projectId) async {
    state = state.copyWith(error: null);
    try {
      final project = await _projectRepository.getProject(projectId);
      final mainFile = project.files.firstWhere(
        (f) => f.isMain,
        orElse: () => project.files.first,
      );
      
      state = state.copyWith(
        project: project,
        currentFile: mainFile,
        openFiles: [mainFile],
        content: mainFile.content,
        language: mainFile.language,
        cursorPosition: mainFile.cursorPosition ?? 0,
        isDirty: false,
      );
      
      _startAutoSave();
    } catch (e) {
      state = state.copyWith(error: e.toString());
    }
  }

  Future<void> createNewProject(String name, String language) async {
    try {
      final project = await _projectRepository.createProject(CreateProjectRequest(
        name: name,
        description: '',
        language: language,
      ));
      
      final mainFile = await _projectRepository.createFile(
        project.id,
        name: 'main.${AppConstants.languageExtensions[language] ?? ".txt"}',
        path: 'main.${AppConstants.languageExtensions[language] ?? ".txt"}',
        content: _getStarterCode(language),
        language: language,
        isMain: true,
      );
      
      state = state.copyWith(
        project: project.copyWith(files: [mainFile]),
        currentFile: mainFile,
        openFiles: [mainFile],
        content: mainFile.content,
        language: language,
        cursorPosition: 0,
        isDirty: false,
      );
      
      _startAutoSave();
    } catch (e) {
      state = state.copyWith(error: e.toString());
    }
  }

  String _getStarterCode(String language) {
    switch (language) {
      case 'python':
        return 'def main():\n    print("Hello, AlgoVerse!")\n\nif __name__ == "__main__":\n    main()\n';
      case 'javascript':
        return 'function main() {\n    console.log("Hello, AlgoVerse!");\n}\n\nmain();\n';
      case 'typescript':
        return 'function main(): void {\n    console.log("Hello, AlgoVerse!");\n}\n\nmain();\n';
      case 'cpp':
        return '#include <iostream>\n\nint main() {\n    std::cout << "Hello, AlgoVerse!" << std::endl;\n    return 0;\n}\n';
      case 'rust':
        return 'fn main() {\n    println!("Hello, AlgoVerse!");\n}\n';
      case 'go':
        return 'package main\n\nimport "fmt"\n\nfunc main() {\n    fmt.Println("Hello, AlgoVerse!")\n}\n';
      case 'java':
        return 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, AlgoVerse!");\n    }\n}\n';
      case 'c':
        return '#include <stdio.h>\n\nint main() {\n    printf("Hello, AlgoVerse!\\n");\n    return 0;\n}\n';
      default:
        return '// Start coding here\n';
    }
  }

  void _startAutoSave() {
    _autoSaveTimer?.cancel();
    if (state.autoSaveEnabled && state.project != null && state.currentFile != null) {
      _autoSaveTimer = Timer.periodic(
        Duration(seconds: state.settings.autoSaveDelay),
        (_) => _autoSave(),
      );
    }
  }

  Future<void> _autoSave() async {
    if (!state.isDirty || state.project == null || state.currentFile == null) return;
    
    try {
      await _projectRepository.updateFile(
        state.project!.id,
        state.currentFile!.id,
        content: state.content,
      );
      state = state.copyWith(isDirty: false);
    } catch (_) {
      // Ignore auto-save errors
    }
  }

  void updateContent(String content, {int? cursorPosition, int? selectionStart, int? selectionEnd}) {
    state = state.copyWith(
      content: content,
      cursorPosition: cursorPosition ?? state.cursorPosition,
      selectionStart: selectionStart ?? state.selectionStart,
      selectionEnd: selectionEnd ?? state.selectionEnd,
      isDirty: true,
    );
  }

  void updateCursorPosition(int position) {
    state = state.copyWith(cursorPosition: position);
  }

  void updateSelection(int start, int end) {
    state = state.copyWith(selectionStart: start, selectionEnd: end);
  }

  void setLanguage(String language) {
    state = state.copyWith(language: language);
  }

  Future<void> openFile(ProjectFile file) async {
    if (state.openFiles.any((f) => f.id == file.id)) {
      state = state.copyWith(currentFile: file, content: file.content, language: file.language);
      return;
    }
    
    final newOpenFiles = [...state.openFiles, file];
    state = state.copyWith(
      openFiles: newOpenFiles,
      currentFile: file,
      content: file.content,
      language: file.language,
      cursorPosition: file.cursorPosition ?? 0,
    );
  }

  Future<void> closeFile(String fileId) async {
    final newOpenFiles = state.openFiles.where((f) => f.id != fileId).toList();
    ProjectFile? newCurrentFile = state.currentFile;
    
    if (state.currentFile?.id == fileId) {
      newCurrentFile = newOpenFiles.isNotEmpty ? newOpenFiles.last : null;
    }
    
    state = state.copyWith(
      openFiles: newOpenFiles,
      currentFile: newCurrentFile,
      content: newCurrentFile?.content ?? '',
      language: newCurrentFile?.language ?? 'python',
    );
  }

  Future<void> runCode({String? input, bool debug = false}) async {
    if (state.project == null || state.currentFile == null) return;
    
    state = state.copyWith(isRunning: true, error: null);
    
    try {
      final execution = await _executionRepository.executeCode(ExecutionRequest(
        projectId: state.project!.id,
        fileId: state.currentFile!.id,
        code: state.content,
        language: state.language,
        input: input,
        options: ExecutionOptions(
          timeout: 30,
          memoryLimit: 256,
          traceEnabled: true,
          debugMode: debug,
        ),
      ));
      
      state = state.copyWith(
        currentExecution: execution,
        isRunning: false,
      );
      
      if (execution.trace != null) {
        state = state.copyWith(currentTrace: execution.trace);
      }
    } catch (e) {
      state = state.copyWith(isRunning: false, error: e.toString());
    }
  }

  void cancelExecution() {
    if (state.currentExecution != null) {
      _executionRepository.cancelExecution(state.currentExecution!.id);
      state = state.copyWith(isRunning: false);
    }
  }

  void updateSettings(EditorSettings settings) {
    state = state.copyWith(settings: settings);
    _saveSettings(settings);
    _startAutoSave();
  }

  Future<void> _saveSettings(EditorSettings settings) async {
    // TODO: Save to storage service
  }

  void clearError() {
    state = state.copyWith(error: null);
  }

  @override
  void dispose() {
    _autoSaveTimer?.cancel();
    super.dispose();
  }
}

