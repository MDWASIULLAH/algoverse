class AppConstants {
  static const String appName = 'AlgoVerse';
  static const String appVersion = '1.0.0';
  static const String buildNumber = '1';

  static const String apiBaseUrl = String.fromEnvironment('API_BASE_URL', defaultValue: 'http://10.0.2.2:8000/api/v1');
  static const String wsBaseUrl = String.fromEnvironment('WS_BASE_URL', defaultValue: 'ws://10.0.2.2:8000/ws');
  static const String websocketEndpoint = '/traces';

  static const Duration apiTimeout = Duration(seconds: 30);
  static const Duration wsReconnectDelay = Duration(seconds: 5);
  static const int wsMaxReconnectAttempts = 10;

  static const String storageKeyAuthToken = 'auth_token';
  static const String storageKeyRefreshToken = 'refresh_token';
  static const String storageKeyUser = 'user_data';
  static const String storageKeyTheme = 'theme_mode';
  static const String storageKeyEditorSettings = 'editor_settings';
  static const String storageKeyOfflineDrafts = 'offline_drafts';
  static const String storageKeyRecentProjects = 'recent_projects';
  static const String storageKeyOnboardingComplete = 'onboarding_complete';
  static const String storageKeyBiometricEnabled = 'biometric_enabled';
  static const String storageKeyPushToken = 'push_token';

  static const String secureStorageKeyApiKey = 'api_key';
  static const String secureStorageKeyBiometricKey = 'biometric_key';

  static const int maxProjectFiles = 50;
  static const int maxFileSizeBytes = 10 * 1024 * 1024;
  static const int maxExecutionTimeSeconds = 60;
  static const int maxTraceEvents = 100000;
  static const int defaultPageSize = 20;

  static const List<String> supportedLanguages = [
    'python',
    'javascript',
    'typescript',
    'cpp',
    'rust',
    'go',
    'java',
    'c',
  ];

  static const Map<String, String> languageExtensions = {
    'python': '.py',
    'javascript': '.js',
    'typescript': '.ts',
    'cpp': '.cpp',
    'rust': '.rs',
    'go': '.go',
    'java': '.java',
    'c': '.c',
  };

  static const Map<String, String> languageMimeTypes = {
    'python': 'text/x-python',
    'javascript': 'application/javascript',
    'typescript': 'application/typescript',
    'cpp': 'text/x-c++src',
    'rust': 'text/x-rust',
    'go': 'text/x-go',
    'java': 'text/x-java',
    'c': 'text/x-csrc',
  };

  static const List<String> visualizationThemes = [
    'dark',
    'light',
    'midnight',
    'ocean',
    'forest',
  ];

  static const List<String> editorThemes = [
    'vs-dark',
    'vs-light',
    'github-dark',
    'github-light',
    'monokai',
    'dracula',
    'nord',
    'one-dark',
  ];

  static const int animationSpeedMin = 1;
  static const int animationSpeedMax = 10;
  static const int defaultAnimationSpeed = 5;

  static const List<int> qualityPresets = [1, 2, 3];
  static const int defaultQuality = 2;

  static const String firebaseProjectId = 'algoverse-mobile';
  static const String googleSignInClientId = 'YOUR_GOOGLE_CLIENT_ID';

  static const String privacyPolicyUrl = 'https://algoverse.dev/privacy';
  static const String termsOfServiceUrl = 'https://algoverse.dev/terms';
  static const String supportEmail = 'support@algoverse.dev';
  static const String feedbackEmail = 'feedback@algoverse.dev';

  static const Duration autoSaveInterval = Duration(seconds: 30);
  static const Duration debounceDelay = Duration(milliseconds: 300);
  static const Duration toastDuration = Duration(seconds: 3);

  static const int maxBreakpoints = 50;
  static const int maxWatchExpressions = 20;
  static const int maxCallStackDepth = 100;

  static const String traceFormatVersion = '1.0';
  static const String atpSchemaUrl = 'https://schemas.algoverse.dev/atp/v1.0/schema.json';
}

