import 'package:flutter/material.dart';
import 'package:webview_flutter/webview_flutter.dart';
import 'dart:convert';

import '../../../../models/execution.dart';

class RendererBridge {
  final WebViewController _controller;
  bool _isInitialized = false;

  RendererBridge(this._controller) {
    _setupJavaScriptChannels();
  }

  void _setupJavaScriptChannels() {
    _controller.addJavaScriptChannel(
      'RendererBridge',
      onMessageReceived: (message) {
        _handleMessage(message.message);
      },
    );
  }

  void _handleMessage(String message) {
    try {
      final data = jsonDecode(message);
      final type = data['type'] as String;
      
      switch (type) {
        case 'rendererReady':
          _isInitialized = true;
          break;
        case 'stepChanged':
          // Handle step change
          break;
        case 'nodeSelected':
          // Handle node selection
          break;
        case 'renderingError':
          // Handle rendering error
          break;
        case 'playbackCompleted':
          // Handle playback completion
          break;
      }
    } catch (_) {
      // Ignore parsing errors
    }
  }

  void _sendMessage(String type, Map<String, dynamic> data) {
    if (!_isInitialized && type != 'initializeScene') return;
    
    final message = jsonEncode({
      'type': type,
      'data': data,
      'timestamp': DateTime.now().millisecondsSinceEpoch,
    });
    
    _controller.runJavaScript('window.receiveMessage($message)');
  }

  // Bridge Messages (matching exactly the specification)
  void initializeScene() {
    _sendMessage('initializeScene', {
      'theme': 'dark',
      'quality': 2,
    });
  }

  void loadTrace(Trace trace) {
    _sendMessage('loadTrace', {
      'trace': trace.toJson(),
    });
  }

  void seekToStep(int step) {
    _sendMessage('seekToStep', {'step': step});
  }

  void play() {
    _sendMessage('play', {});
  }

  void pause() {
    _sendMessage('pause', {});
  }

  void resetCamera() {
    _sendMessage('resetCamera', {});
  }

  void setAnimationSpeed(double speed) {
    _sendMessage('setAnimationSpeed', {'speed': speed});
  }

  void setTheme(String theme) {
    _sendMessage('setTheme', {'theme': theme});
  }

  void setQuality(int quality) {
    _sendMessage('setQuality', {'quality': quality});
  }

  void disposeScene() {
    _sendMessage('disposeScene', {});
  }
}

