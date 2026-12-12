import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../models/execution.dart';
import '../../../repositories/execution_repository.dart';

final visualizationProvider = StateNotifierProvider<VisualizationNotifier, VisualizationState>((ref) {
  return VisualizationNotifier(
    executionRepository: ref.watch(executionRepositoryProvider),
  );
});

class VisualizationState {
  final Trace? trace;
  final bool isLoading;
  final String? error;
  final VisualizationSettings settings;
  final int currentStep;
  final bool isPlaying;
  final double playbackSpeed;

  const VisualizationState({
    this.trace,
    this.isLoading = false,
    this.error,
    this.settings = const VisualizationSettings(),
    this.currentStep = 0,
    this.isPlaying = false,
    this.playbackSpeed = 1.0,
  });

  VisualizationState copyWith({
    Trace? trace,
    bool? isLoading,
    String? error,
    VisualizationSettings? settings,
    int? currentStep,
    bool? isPlaying,
    double? playbackSpeed,
  }) {
    return VisualizationState(
      trace: trace ?? this.trace,
      isLoading: isLoading ?? this.isLoading,
      error: error ?? this.error,
      settings: settings ?? this.settings,
      currentStep: currentStep ?? this.currentStep,
      isPlaying: isPlaying ?? this.isPlaying,
      playbackSpeed: playbackSpeed ?? this.playbackSpeed,
    );
  }
}

@freezed
class VisualizationSettings with _$VisualizationSettings {
  const factory VisualizationSettings({
    required String theme,
    required int quality,
    required bool showGrid,
    required bool showAxes,
    required bool autoRotate,
    required double cameraDistance,
  }) = _VisualizationSettings;

  factory VisualizationSettings.fromJson(Map<String, dynamic> json) => _$VisualizationSettingsFromJson(json);
}

class VisualizationNotifier extends StateNotifier<VisualizationState> {
  final ExecutionRepository _executionRepository;

  VisualizationNotifier({required ExecutionRepository executionRepository})
      : _executionRepository = executionRepository,
        super(const VisualizationState());

  Future<void> loadTrace(String traceId) async {
    state = state.copyWith(isLoading: true, error: null);
    try {
      final trace = await _executionRepository.getTrace(traceId);
      state = state.copyWith(trace: trace, isLoading: false, currentStep: 0);
    } catch (e) {
      state = state.copyWith(isLoading: false, error: e.toString());
    }
  }

  void seekToStep(int step) {
    if (state.trace == null) return;
    final clampedStep = step.clamp(0, state.trace!.frames.length - 1);
    state = state.copyWith(currentStep: clampedStep);
  }

  void play() {
    state = state.copyWith(isPlaying: true);
    _startPlayback();
  }

  void pause() {
    state = state.copyWith(isPlaying: false);
  }

  void _startPlayback() {
    // Playback logic would be implemented here
  }

  void setPlaybackSpeed(double speed) {
    state = state.copyWith(playbackSpeed: speed.clamp(0.25, 4.0));
  }

  void updateSettings(VisualizationSettings settings) {
    state = state.copyWith(settings: settings);
  }

  void resetCamera() {
    // Camera reset logic
  }

  void dispose() {
    pause();
  }
}

