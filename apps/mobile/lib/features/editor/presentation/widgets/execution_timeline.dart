import 'package:flutter/material.dart';

import '../../../../core/theme/app_theme.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/theme/app_typography.dart';
import '../../../../models/execution.dart';

class ExecutionTimeline extends StatelessWidget {
  final Trace? trace;
  final void Function(int step) onSeek;
  final VoidCallback onPlay;
  final VoidCallback onPause;

  const ExecutionTimeline({
    super.key,
    this.trace,
    required this.onSeek,
    required this.onPlay,
    required this.onPause,
  });

  @override
  Widget build(BuildContext context) {
    if (trace == null || trace!.frames.isEmpty) {
      return _emptyState(context);
    }

    return Column(
      children: [
        // Timeline Scrubber
        Container(
          padding: const EdgeInsets.all(16),
          child: Column(
            children: [
              SliderTheme(
                data: SliderTheme.of(context).copyWith(
                  trackHeight: 4,
                  thumbShape: const RoundSliderThumbShape(enabledThumbRadius: 10),
                  overlayShape: const RoundSliderOverlayShape(overlayRadius: 20),
                  activeTrackColor: AppColors.primary,
                  inactiveTrackColor: context.colors.outlineVariant,
                  thumbColor: AppColors.primary,
                  valueIndicatorColor: AppColors.primary,
                  valueIndicatorTextStyle: AppTypography.labelSmall.copyWith(color: Colors.white),
                ),
                child: Slider(
                  value: _currentStep.toDouble(),
                  min: 0,
                  max: (trace!.frames.length - 1).toDouble(),
                  divisions: trace!.frames.length > 1 ? trace!.frames.length - 1 : 1,
                  label: 'Step ${_currentStep + 1}',
                  onChanged: (value) => onSeek(value.toInt()),
                ),
              ),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text('Step ${_currentStep + 1} of ${trace!.frames.length}', style: AppTypography.bodySmall),
                  Text('Total: ${trace!.metadata.totalEvents} events', style: AppTypography.bodySmall),
                ],
              ),
            ],
          ),
        ),
        
        // Playback Controls
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              IconButton(
                icon: const Icon(Icons.replay_10),
                onPressed: () => onSeek(0),
                tooltip: 'Restart',
              ),
              IconButton(
                icon: const Icon(Icons.skip_previous),
                onPressed: _currentStep > 0 ? () => onSeek(_currentStep - 1) : null,
                tooltip: 'Previous Step',
              ),
              IconButton(
                icon: Icon(_isPlaying ? Icons.pause : Icons.play_arrow, size: 32),
                onPressed: _isPlaying ? onPause : onPlay,
                tooltip: _isPlaying ? 'Pause' : 'Play',
                style: IconButton.styleFrom(
                  backgroundColor: AppColors.primary,
                  foregroundColor: Colors.white,
                  fixedSize: const Size(48, 48),
                ),
              ),
              IconButton(
                icon: const Icon(Icons.skip_next),
                onPressed: _currentStep < trace!.frames.length - 1 ? () => onSeek(_currentStep + 1) : null,
                tooltip: 'Next Step',
              ),
              IconButton(
                icon: const Icon(Icons.forward_10),
                onPressed: () => onSeek(trace!.frames.length - 1),
                tooltip: 'Jump to End',
              ),
            ],
          ),
        ),
        
        // Speed Control
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
          child: Row(
            children: [
              Text('Speed:', style: AppTypography.bodySmall),
              const SizedBox(width: 12),
              Expanded(
                child: Slider(
                  value: _playbackSpeed,
                  min: 0.25,
                  max: 4.0,
                  divisions: 15,
                  label: '${_playbackSpeed.toStringAsFixed(1)}x',
                  onChanged: (value) => _onSpeedChanged(value),
                ),
              ),
            ],
          ),
        ),
        
        // Current Frame Details
        if (_currentFrame != null)
          Expanded(
            child: _FrameDetails(frame: _currentFrame!),
          ),
      ],
    );
  }

  int get _currentStep {
    // This would be managed by a provider in a real implementation
    return 0;
  }

  bool get _isPlaying => false;

  double get _playbackSpeed => 1.0;

  void _onSpeedChanged(double value) {
    // TODO: Implement speed change
  }

  TraceFrame? get _currentFrame {
    if (trace == null || trace!.frames.isEmpty) return null;
    if (_currentStep < trace!.frames.length) {
      return trace!.frames[_currentStep];
    }
    return trace!.frames.last;
  }

  Widget _emptyState(BuildContext context) {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(Icons.timeline, size: 48, color: context.colors.onSurfaceVariant.withValues(alpha: 0.5)),
          const SizedBox(height: 16),
          Text('No Trace Data', style: AppTypography.titleMedium.copyWith(color: context.colors.onSurfaceVariant)),
          const SizedBox(height: 4),
          Text('Run code with tracing enabled to see timeline', style: AppTypography.bodyMedium.copyWith(color: context.colors.onSurfaceVariant)),
        ],
      ),
    );
  }
}

class _FrameDetails extends StatelessWidget {
  final TraceFrame frame;

  const _FrameDetails({required this.frame});

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.all(16),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: context.colors.surfaceContainer,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: context.colors.outlineVariant),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Icon(Icons.info_outline, size: 18, color: context.colors.primary),
              const SizedBox(width: 8),
              Text('Step ${frame.step}', style: AppTypography.titleSmall.copyWith(color: context.colors.onSurface)),
              const Spacer(),
              if (frame.lineNumber != null)
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                  decoration: BoxDecoration(
                    color: context.colors.primary.withValues(alpha: 0.1),
                    borderRadius: BorderRadius.circular(4),
                  ),
                  child: Text(
                    'Line ${frame.lineNumber}',
                    style: AppTypography.labelSmall.copyWith(color: context.colors.primary),
                  ),
                ),
            ],
          ),
          if (frame.functionName != null) ...[
            const SizedBox(height: 8),
            Text('Function: ${frame.functionName}', style: AppTypography.bodyMedium.copyWith(color: context.colors.onSurfaceVariant)),
          ],
          if (frame.filePath != null) ...[
            const SizedBox(height: 4),
            Text('File: ${frame.filePath}', style: AppTypography.bodySmall.copyWith(color: context.colors.onSurfaceVariant)),
          ],
        ],
      ),
    );
  }
}

