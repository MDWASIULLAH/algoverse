import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:webview_flutter/webview_flutter.dart';
import 'package:go_router/go_router.dart';
import 'package:flutter_animate/flutter_animate.dart';

import '../../../../core/theme/app_theme.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/theme/app_typography.dart';
import '../../../../shared/presentation/widgets/app_bar.dart';
import '../../../../shared/presentation/widgets/bottom_nav.dart';
import '../../../../shared/presentation/widgets/loading.dart';
import '../../providers/visualization_provider.dart';
import '../widgets/visualization_webview.dart';
import '../widgets/renderer_bridge.dart';

class LaboratoryScreen extends ConsumerStatefulWidget {
  final String? traceId;

  const LaboratoryScreen({super.key, this.traceId});

  @override
  ConsumerState<LaboratoryScreen> createState() => _LaboratoryScreenState();
}

class _LaboratoryScreenState extends ConsumerState<LaboratoryScreen> {
  late WebViewController _webViewController;
  RendererBridge? _rendererBridge;
  bool _isWebViewReady = false;

  @override
  void initState() {
    super.initState();
    _initializeWebView();
    
    if (widget.traceId != null) {
      WidgetsBinding.instance.addPostFrameCallback((_) {
        ref.read(visualizationProvider.notifier).loadTrace(widget.traceId!);
      });
    }
  }

  void _initializeWebView() {
    _webViewController = WebViewController()
      ..setJavaScriptMode(JavaScriptMode.unrestricted)
      ..setNavigationDelegate(NavigationDelegate(
        onPageFinished: (url) {
          _injectRendererBridge();
        },
        onNavigationRequest: (request) {
          // Restrict navigation to only our assets
          if (request.url.startsWith('file://') || request.url.startsWith('https://algoverse.dev')) {
            return NavigationDecision.navigate;
          }
          return NavigationDecision.prevent;
        },
      ))
      ..loadFile('assets/renderer/index.html');
  }

  void _injectRendererBridge() {
    _rendererBridge = RendererBridge(_webViewController);
    _isWebViewReady = true;
    
    // Initialize the scene once the bridge is ready
    _rendererBridge!.initializeScene();
  }

  @override
  Widget build(BuildContext context) {
    final state = ref.watch(visualizationProvider);

    return Scaffold(
      appBar: AlgoVerseAppBar(
        title: 'Laboratory',
        showBackButton: true,
        onBackPressed: () => context.go('/dashboard'),
        actions: [
          PopupMenuButton<String>(
            onSelected: (value) => _handleMenuAction(value),
            itemBuilder: (context) => [
              const PopupMenuItem(value: 'theme', child: Text('Change Theme')),
              const PopupMenuItem(value: 'quality', child: Text('Quality Settings')),
              const PopupMenuItem(value: 'reset_camera', child: Text('Reset Camera')),
              const PopupMenuItem(value: 'fullscreen', child: Text('Fullscreen')),
            ],
            child: const Icon(Icons.more_vert),
          ),
        ],
      ),
      body: Stack(
        children: [
          // WebView for Three.js Visualization
          VisualizationWebView(
            controller: _webViewController,
            onWebViewReady: () => _onWebViewReady(state),
          ),
          
          // Controls Overlay
          if (state.trace != null)
            _buildControlsOverlay(context, state),
        ],
      ),
      bottomNavigationBar: const AlgoVerseBottomNav(currentIndex: 2),
    );
  }

  void _onWebViewReady(VisualizationState state) {
    if (state.trace != null && _rendererBridge != null) {
      _rendererBridge!.loadTrace(state.trace!);
    }
  }

  Widget _buildControlsOverlay(BuildContext context, VisualizationState state) {
    return Positioned(
      bottom: 100,
      left: 16,
      right: 16,
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: context.colors.surfaceContainer.withValues(alpha: 0.95),
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: context.colors.outlineVariant),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withValues(alpha: 0.2),
              blurRadius: 20,
              offset: const Offset(0, -4),
            ),
          ],
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            // Step Info
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  'Step ${state.currentStep + 1} of ${state.trace!.frames.length}',
                  style: AppTypography.titleMedium.copyWith(color: context.colors.onSurface),
                ),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
                  decoration: BoxDecoration(
                    color: state.isPlaying ? AppColors.success.withValues(alpha: 0.1) : context.colors.primary.withValues(alpha: 0.1),
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: Text(
                    state.isPlaying ? 'Playing' : 'Paused',
                    style: AppTypography.labelMedium.copyWith(
                      color: state.isPlaying ? AppColors.success : context.colors.primary,
                    ),
                  ),
                ),
              ],
            ),
            
            const SizedBox(height: 16),
            
            // Playback Controls
            Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                IconButton(
                  icon: const Icon(Icons.replay_10),
                  onPressed: () => _rendererBridge?.seekToStep(0),
                  tooltip: 'Restart',
                ),
                IconButton(
                  icon: const Icon(Icons.skip_previous),
                  onPressed: state.currentStep > 0
                      ? () => _rendererBridge?.seekToStep(state.currentStep - 1)
                      : null,
                  tooltip: 'Previous',
                ),
                IconButton(
                  icon: Icon(state.isPlaying ? Icons.pause : Icons.play_arrow, size: 32),
                  onPressed: state.isPlaying
                      ? () => _rendererBridge?.pause()
                      : () => _rendererBridge?.play(),
                  style: IconButton.styleFrom(
                    backgroundColor: AppColors.primary,
                    foregroundColor: Colors.white,
                    fixedSize: const Size(48, 48),
                  ),
                  tooltip: state.isPlaying ? 'Pause' : 'Play',
                ),
                IconButton(
                  icon: const Icon(Icons.skip_next),
                  onPressed: state.currentStep < state.trace!.frames.length - 1
                      ? () => _rendererBridge?.seekToStep(state.currentStep + 1)
                      : null,
                  tooltip: 'Next',
                ),
                IconButton(
                  icon: const Icon(Icons.forward_10),
                  onPressed: () => _rendererBridge?.seekToStep(state.trace!.frames.length - 1),
                  tooltip: 'Jump to End',
                ),
              ],
            ),
            
            const SizedBox(height: 8),
            
            // Speed Control
            Row(
              children: [
                Text('Speed:', style: AppTypography.bodySmall),
                const SizedBox(width: 12),
                Expanded(
                  child: Slider(
                    value: state.playbackSpeed,
                    min: 0.25,
                    max: 4.0,
                    divisions: 15,
                    label: '${state.playbackSpeed.toStringAsFixed(1)}x',
                    onChanged: (value) {
                      ref.read(visualizationProvider.notifier).setPlaybackSpeed(value);
                      _rendererBridge?.setAnimationSpeed(value);
                    },
                  ),
                ),
              ],
            ),
            
            const SizedBox(height: 8),
            
            // Scrubber
            Slider(
              value: state.currentStep.toDouble(),
              min: 0,
              max: (state.trace!.frames.length - 1).toDouble(),
              divisions: state.trace!.frames.length > 1 ? state.trace!.frames.length - 1 : 1,
              label: 'Step ${state.currentStep + 1}',
              onChanged: (value) {
                ref.read(visualizationProvider.notifier).seekToStep(value.toInt());
                _rendererBridge?.seekToStep(value.toInt());
              },
            ),
          ],
        ),
      ),
    );
  }

  void _handleMenuAction(String action) {
    switch (action) {
      case 'theme':
        _showThemeDialog();
        break;
      case 'quality':
        _showQualityDialog();
        break;
      case 'reset_camera':
        _rendererBridge?.resetCamera();
        break;
      case 'fullscreen':
        // TODO: Implement fullscreen
        break;
    }
  }

  void _showThemeDialog() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: Text('Visualization Theme', style: AppTypography.titleLarge),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: AppConstants.visualizationThemes.map((theme) {
            return ListTile(
              title: Text(theme.capitalize()),
              onTap: () {
                _rendererBridge?.setTheme(theme);
                Navigator.pop(context);
              },
            );
          }).toList(),
        ),
      ),
    );
  }

  void _showQualityDialog() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: Text('Quality Settings', style: AppTypography.titleLarge),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: AppConstants.qualityPresets.map((quality) {
            return ListTile(
              title: Text('Quality $quality'),
              onTap: () {
                _rendererBridge?.setQuality(quality);
                Navigator.pop(context);
              },
            );
          }).toList(),
        ),
      ),
    );
  }
}

