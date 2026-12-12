import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../core/services/api_service.dart';
import '../core/services/storage_service.dart';
import '../core/constants/app_constants.dart';
import '../core/errors/app_exceptions.dart';
import '../models/project.dart';

final projectRepositoryProvider = Provider<ProjectRepository>((ref) {
  return ProjectRepository(
    apiService: ref.watch(apiServiceProvider),
    storageService: ref.watch(storageServiceProvider),
  );
});

class ProjectRepository {
  final ApiService _apiService;
  final StorageService _storageService;

  ProjectRepository({
    required ApiService apiService,
    required StorageService storageService,
  })  : _apiService = apiService,
        _storageService = storageService;

  Future<List<Project>> getProjects({
    int page = 1,
    int limit = AppConstants.defaultPageSize,
    String? search,
    ProjectStatus? status,
    ProjectVisibility? visibility,
  }) async {
    final queryParams = <String, dynamic>{
      'page': page,
      'limit': limit,
      if (search != null) 'search': search,
      if (status != null) 'status': status.name,
      if (visibility != null) 'visibility': visibility.name,
    };
    
    final response = await _apiService.get<Map<String, dynamic>>(
      '/projects',
      queryParameters: queryParams,
    );
    
    final data = response.data!['data'] as List;
    return data.map((json) => Project.fromJson(json as Map<String, dynamic>)).toList();
  }

  Future<Project> getProject(String projectId) async {
    final response = await _apiService.get<Map<String, dynamic>>('/projects/$projectId');
    return Project.fromJson(response.data!);
  }

  Future<Project> createProject(CreateProjectRequest request) async {
    final response = await _apiService.post<Map<String, dynamic>>(
      '/projects',
      data: request.toJson(),
    );
    return Project.fromJson(response.data!);
  }

  Future<Project> updateProject(String projectId, UpdateProjectRequest request) async {
    final response = await _apiService.patch<Map<String, dynamic>>(
      '/projects/$projectId',
      data: request.toJson(),
    );
    return Project.fromJson(response.data!);
  }

  Future<void> deleteProject(String projectId) async {
    await _apiService.delete('/projects/$projectId');
  }

  Future<ProjectFile> getFile(String projectId, String fileId) async {
    final response = await _apiService.get<Map<String, dynamic>>(
      '/projects/$projectId/files/$fileId',
    );
    return ProjectFile.fromJson(response.data!);
  }

  Future<ProjectFile> createFile(String projectId, {
    required String name,
    required String path,
    required String content,
    required String language,
    bool isMain = false,
  }) async {
    final response = await _apiService.post<Map<String, dynamic>>(
      '/projects/$projectId/files',
      data: {
        'name': name,
        'path': path,
        'content': content,
        'language': language,
        'isMain': isMain,
      },
    );
    return ProjectFile.fromJson(response.data!);
  }

  Future<ProjectFile> updateFile(String projectId, String fileId, {
    String? name,
    String? path,
    String? content,
    String? language,
    bool? isMain,
  }) async {
    final response = await _apiService.patch<Map<String, dynamic>>(
      '/projects/$projectId/files/$fileId',
      data: {
        if (name != null) 'name': name,
        if (path != null) 'path': path,
        if (content != null) 'content': content,
        if (language != null) 'language': language,
        if (isMain != null) 'isMain': isMain,
      },
    );
    return ProjectFile.fromJson(response.data!);
  }

  Future<void> deleteFile(String projectId, String fileId) async {
    await _apiService.delete('/projects/$projectId/files/$fileId');
  }

  Future<List<ProjectRevision>> getRevisions(String projectId, {
    int page = 1,
    int limit = 20,
  }) async {
    final response = await _apiService.get<Map<String, dynamic>>(
      '/projects/$projectId/revisions',
      queryParameters: {'page': page, 'limit': limit},
    );
    final data = response.data!['data'] as List;
    return data.map((json) => ProjectRevision.fromJson(json as Map<String, dynamic>)).toList();
  }

  Future<ProjectRevision> getRevision(String projectId, String revisionId) async {
    final response = await _apiService.get<Map<String, dynamic>>(
      '/projects/$projectId/revisions/$revisionId',
    );
    return ProjectRevision.fromJson(response.data!);
  }

  Future<Project> restoreRevision(String projectId, String revisionId) async {
    final response = await _apiService.post<Map<String, dynamic>>(
      '/projects/$projectId/revisions/$revisionId/restore',
    );
    return Project.fromJson(response.data!);
  }

  Future<void> addCollaborator(String projectId, String userId) async {
    await _apiService.post('/projects/$projectId/collaborators', data: {'userId': userId});
  }

  Future<void> removeCollaborator(String projectId, String userId) async {
    await _apiService.delete('/projects/$projectId/collaborators/$userId');
  }

  Future<List<String>> getCollaborators(String projectId) async {
    final response = await _apiService.get<Map<String, dynamic>>(
      '/projects/$projectId/collaborators',
    );
    return (response.data!['data'] as List).cast<String>();
  }

  // Offline Drafts
  Future<void> saveDraft(String projectId, String filePath, String content) async {
    await _storageService.saveDraft(projectId, filePath, content);
  }

  Map<String, dynamic> getDraft(String projectId, String filePath) {
    return _storageService.getDraft(projectId, filePath);
  }

  Future<void> clearDraft(String projectId, String filePath) async {
    await _storageService.clearDraft(projectId, filePath);
  }

  Future<void> syncOfflineChanges(String projectId) async {
    final drafts = _storageService.getDrafts();
    final projectDrafts = drafts.entries
        .where((entry) => entry.value['projectId'] == projectId)
        .toList();
    
    for (final entry in projectDrafts) {
      final draft = entry.value;
      await updateFile(
        projectId,
        draft['fileId'] ?? '',
        content: draft['content'],
      );
      await _storageService.clearDraft(projectId, draft['filePath']);
    }
  }

  Future<void> addRecentProject(String projectId) async {
    await _storageService.addRecentProject(projectId);
  }

  List<String> getRecentProjects() {
    return _storageService.getRecentProjects();
  }
}

