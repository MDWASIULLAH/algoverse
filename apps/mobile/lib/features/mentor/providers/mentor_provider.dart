import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:freezed_annotation/freezed_annotation.dart';

part 'mentor_provider.freezed.dart';
part 'mentor_provider.g.dart';

@freezed
class MentorState with _$MentorState {
  const factory MentorState({
    required List<MentorMessage> messages,
    required bool isLoading,
    required MentorMode mode,
    String? error,
  }) = _MentorState;

  factory MentorState.fromJson(Map<String, dynamic> json) => _$MentorStateFromJson(json);
}

@freezed
class MentorMessage with _$MentorMessage {
  const factory MentorMessage({
    required String id,
    required String content,
    required MessageRole role,
    required DateTime timestamp,
    Map<String, dynamic>? metadata,
  }) = _MentorMessage;

  factory MentorMessage.fromJson(Map<String, dynamic> json) => _$MentorMessageFromJson(json);
}

enum MessageRole {
  @JsonValue('user')
  user,
  @JsonValue('assistant')
  assistant,
  @JsonValue('system')
  system,
}

enum MentorMode {
  @JsonValue('explain')
  explain,
  @JsonValue('debug')
  debug,
  @JsonValue('optimize')
  optimize,
  @JsonValue('teach')
  teach,
  @JsonValue('chat')
  chat,
}

final mentorProvider = StateNotifierProvider<MentorNotifier, MentorState>((ref) {
  return MentorNotifier();
});

class MentorNotifier extends StateNotifier<MentorState> {
  MentorNotifier() : super(MentorState(messages: [], isLoading: false, mode: MentorMode.chat));

  void setMode(MentorMode mode) {
    state = state.copyWith(mode: mode);
  }

  Future<void> sendMessage(String content) async {
    if (content.trim().isEmpty) return;
    
    final userMessage = MentorMessage(
      id: DateTime.now().millisecondsSinceEpoch.toString(),
      content: content,
      role: MessageRole.user,
      timestamp: DateTime.now(),
    );
    
    state = state.copyWith(messages: [...state.messages, userMessage], isLoading: true);
    
    try {
      // TODO: Call AI mentor API
      await Future.delayed(const Duration(seconds: 1));
      
      final assistantMessage = MentorMessage(
        id: DateTime.now().millisecondsSinceEpoch.toString(),
        content: 'This is a placeholder response from the AI mentor. In a real implementation, this would come from the backend.',
        role: MessageRole.assistant,
        timestamp: DateTime.now(),
      );
      
      state = state.copyWith(messages: [...state.messages, assistantMessage], isLoading: false);
    } catch (e) {
      state = state.copyWith(isLoading: false, error: e.toString());
    }
  }

  void clearMessages() {
    state = state.copyWith(messages: []);
  }
}

