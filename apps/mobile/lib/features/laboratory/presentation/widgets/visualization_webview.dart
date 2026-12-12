import 'package:flutter/material.dart';
import 'package:webview_flutter/webview_flutter.dart';

import '../../../../core/theme/app_theme.dart';
import '../../../../core/theme/app_colors.dart';

class VisualizationWebView extends StatelessWidget {
  final WebViewController controller;
  final VoidCallback onWebViewReady;

  const VisualizationWebView({
    super.key,
    required this.controller,
    required this.onWebViewReady,
  });

  @override
  Widget build(BuildContext context) {
    return WebViewWidget(
      controller: controller,
    );
  }
}

