import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../../core/theme/app_theme.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/theme/app_typography.dart';
import '../../../../models/project.dart';
import '../../providers/editor_provider.dart';

class FileTabs extends ConsumerWidget {
  final List<ProjectFile> files;
  final ProjectFile? currentFile;
  final void Function(ProjectFile) onTabTap;
  final void Function(String fileId) onTabClose;

  const FileTabs({
    super.key,
    required this.files,
    required this.currentFile,
    required this.onTabTap,
    required this.onTabClose,
  });

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return Container(
      height: 40,
      decoration: BoxDecoration(
        color: context.colors.surfaceContainer,
        border: Border(
          bottom: BorderSide(color: context.colors.outlineVariant),
        ),
      ),
      child: Row(
        children: [
          Expanded(
            child: ListView.builder(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.symmetric(horizontal: 8),
              itemCount: files.length,
              itemBuilder: (context, index) {
                final file = files[index];
                final isActive = currentFile?.id == file.id;
                return _FileTab(
                  file: file,
                  isActive: isActive,
                  onTap: () => onTabTap(file),
                  onClose: () => onTabClose(file.id),
                );
              },
            ),
          ),
          _NewFileButton(onTap: () => _showNewFileDialog(context, ref)),
        ],
      ),
    );
  }

  void _showNewFileDialog(BuildContext context, WidgetRef ref) {
    final nameController = TextEditingController();
    String selectedLanguage = 'python';
    
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: Text('New File', style: AppTypography.titleLarge),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            TextField(
              controller: nameController,
              decoration: InputDecoration(
                labelText: 'File Name',
                hintText: 'main.py',
                border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
              ),
            ),
            const SizedBox(height: 16),
            DropdownButtonFormField<String>(
              value: selectedLanguage,
              decoration: InputDecoration(
                labelText: 'Language',
                border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
              ),
              items: const [
                DropdownMenuItem(value: 'python', child: Text('Python')),
                DropdownMenuItem(value: 'javascript', child: Text('JavaScript')),
                DropdownMenuItem(value: 'typescript', child: Text('TypeScript')),
                DropdownMenuItem(value: 'cpp', child: Text('C++')),
                DropdownMenuItem(value: 'rust', child: Text('Rust')),
                DropdownMenuItem(value: 'go', child: Text('Go')),
                DropdownMenuItem(value: 'java', child: Text('Java')),
                DropdownMenuItem(value: 'c', child: Text('C')),
              ],
              onChanged: (value) => selectedLanguage = value!,
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: Text('Cancel', style: AppTypography.labelLarge),
          ),
          FilledButton(
            onPressed: () async {
              if (nameController.text.isNotEmpty) {
                final notifier = ref.read(editorProvider.notifier);
                final project = notifier.state.project;
                if (project != null) {
                  final newFile = await notifier.openFile(ProjectFile(
                    id: 'temp-${DateTime.now().millisecondsSinceEpoch}',
                    projectId: project.id,
                    name: nameController.text,
                    path: nameController.text,
                    content: '',
                    language: selectedLanguage,
                    size: 0,
                    createdAt: DateTime.now(),
                    updatedAt: DateTime.now(),
                    isMain: false,
                  ));
                }
                Navigator.pop(context);
              }
            },
            child: Text('Create', style: AppTypography.labelLarge),
          ),
        ],
      ),
    );
  }
}

class _FileTab extends StatelessWidget {
  final ProjectFile file;
  final bool isActive;
  final VoidCallback onTap;
  final VoidCallback onClose;

  const _FileTab({
    required this.file,
    required this.isActive,
    required this.onTap,
    required this.onClose,
  });

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 200),
        margin: const EdgeInsets.symmetric(horizontal: 2, vertical: 4),
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
        decoration: BoxDecoration(
          color: isActive ? context.colors.surface : Colors.transparent,
          borderRadius: BorderRadius.circular(8),
          border: Border.all(
            color: isActive ? context.colors.primary : Colors.transparent,
          ),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            if (file.isDirty)
              Container(
                width: 6,
                height: 6,
                margin: const EdgeInsets.only(right: 6),
                decoration: BoxDecoration(
                  color: AppColors.warning,
                  shape: BoxShape.circle,
                ),
              ),
            Icon(
              _getFileIcon(file.language),
              size: 16,
              color: isActive ? context.colors.primary : context.colors.onSurfaceVariant,
            ),
            const SizedBox(width: 6),
            Flexible(
              child: Text(
                file.name,
                style: AppTypography.labelMedium.copyWith(
                  color: isActive ? context.colors.onSurface : context.colors.onSurfaceVariant,
                  fontWeight: isActive ? FontWeight.w600 : FontWeight.w400,
                ),
                overflow: TextOverflow.ellipsis,
              ),
            ),
            if (isActive) ...[
              const SizedBox(width: 6),
              GestureDetector(
                onTap: onClose,
                child: Icon(
                  Icons.close,
                  size: 16,
                  color: context.colors.onSurfaceVariant,
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }

  IconData _getFileIcon(String language) {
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
        return Icons.description;
    }
  }
}

class _NewFileButton extends StatelessWidget {
  final VoidCallback onTap;

  const _NewFileButton({required this.onTap});

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        width: 40,
        margin: const EdgeInsets.only(right: 8),
        alignment: Alignment.center,
        child: Icon(
          Icons.add,
          size: 20,
          color: context.colors.onSurfaceVariant,
        ),
      ),
    );
  }
}

