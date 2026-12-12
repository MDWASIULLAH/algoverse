import 'dart:async';
import 'dart:convert';
import 'package:web_socket_channel/web_socket_channel.dart';
import 'package:web_socket_channel/status.dart' as status;
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../constants/app_constants.dart';
import '../errors/app_exceptions.dart';

final webSocketServiceProvider = Provider<WebSocketService>((ref) {
  return WebSocketService();
});

class TraceEvent {
  final String type;
  final Map<String, dynamic> data;
  final int timestamp;
  final int step;

  TraceEvent({
    required this.type,
    required this.data,
    required this.timestamp,
    required this.step,
  });

  factory TraceEvent.fromJson(Map<String, dynamic> json) {
    return TraceEvent(
      type: json['type'] as String,
      data: json['data'] as Map<String, dynamic>,
      timestamp: json['timestamp'] as int,
      step: json['step'] as int,
    );
  }

  Map<String, dynamic> toJson() => {
    'type': type,
    'data': data,
    'timestamp': timestamp,
    'step': step,
  };
}

class TraceFrame {
  final int step;
  final Map<String, dynamic> state;
  final List<String> callStack;
  final Map<String, dynamic> variables;
  final int? lineNumber;
  final String? functionName;

  TraceFrame({
    required this.step,
    required this.state,
    required this.callStack,
    required this.variables,
    this.lineNumber,
    this.functionName,
  });

  factory TraceFrame.fromJson(Map<String, dynamic> json) {
    return TraceFrame(
      step: json['step'] as int,
      state: json['state'] as Map<String, dynamic>,
      callStack: (json['callStack'] as List).cast<String>(),
      variables: json['variables'] as Map<String, dynamic>,
      lineNumber: json['lineNumber'] as int?,
      functionName: json['functionName'] as String?,
    );
  }
}

enum WebSocketConnectionState {
  disconnected,
  connecting,
  connected,
  reconnecting,
  error,
}

class WebSocketService {
  WebSocketChannel? _channel;
  StreamSubscription? _subscription;
  final StreamController<TraceEvent> _eventController = StreamController<TraceEvent>.broadcast();
  final StreamController<WebSocketConnectionState> _stateController = StreamController<WebSocketConnectionState>.broadcast();
  
  String? _traceId;
  String? _authToken;
  int _reconnectAttempts = 0;
  Timer? _reconnectTimer;
  Timer? _heartbeatTimer;
  WebSocketConnectionState _connectionState = WebSocketConnectionState.disconnected;

  Stream<TraceEvent> get events => _eventController.stream;
  Stream<WebSocketConnectionState> get connectionState => _stateController.stream;
  WebSocketConnectionState get currentState => _connectionState;

  Future<void> connect(String traceId, String authToken) async {
    _traceId = traceId;
    _authToken = authToken;
    _reconnectAttempts = 0;
    await _connect();
  }

  Future<void> _connect() async {
    if (_connectionState == WebSocketConnectionState.connected ||
        _connectionState == WebSocketConnectionState.connecting) {
      return;
    }

    _updateState(WebSocketConnectionState.connecting);

    try {
      final wsUrl = '\\/\';
      _channel = WebSocketChannel.connect(
        Uri.parse(wsUrl),
        headers: {
          'Authorization': 'Bearer \',
          'X-Trace-ID': _traceId!,
        },
      );

      _subscription = _channel!.stream.listen(
        _onMessage,
        onError: _onError,
        onDone: _onClose,
      );

      _updateState(WebSocketConnectionState.connected);
      _reconnectAttempts = 0;
      _startHeartbeat();
    } catch (e) {
      _updateState(WebSocketConnectionState.error);
      _scheduleReconnect();
    }
  }

  void _onMessage(dynamic message) {
    try {
      final data = jsonDecode(message as String);
      final event = TraceEvent.fromJson(data);
      _eventController.add(event);
    } catch (e) {
      // Ignore parsing errors
    }
  }

  void _onError(error) {
    _updateState(WebSocketConnectionState.error);
    _stopHeartbeat();
    _scheduleReconnect();
  }

  void _onClose() {
    _updateState(WebSocketConnectionState.disconnected);
    _stopHeartbeat();
    if (_reconnectAttempts < AppConstants.wsMaxReconnectAttempts) {
      _scheduleReconnect();
    }
  }

  void _scheduleReconnect() {
    _reconnectTimer?.cancel();
    _updateState(WebSocketConnectionState.reconnecting);
    _reconnectAttempts++;
    
    final delay = AppConstants.wsReconnectDelay * _reconnectAttempts;
    _reconnectTimer = Timer(delay, () {
      _connect();
    });
  }

  void _startHeartbeat() {
    _heartbeatTimer?.cancel();
    _heartbeatTimer = Timer.periodic(const Duration(seconds: 30), (_) {
      if (_connectionState == WebSocketConnectionState.connected) {
        send({'type': 'ping', 'timestamp': DateTime.now().millisecondsSinceEpoch});
      }
    });
  }

  void _stopHeartbeat() {
    _heartbeatTimer?.cancel();
    _heartbeatTimer = null;
  }

  void _updateState(WebSocketConnectionState state) {
    if (_connectionState != state) {
      _connectionState = state;
      _stateController.add(state);
    }
  }

  void send(Map<String, dynamic> message) {
    if (_channel != null && _connectionState == WebSocketConnectionState.connected) {
      _channel!.sink.add(jsonEncode(message));
    }
  }

  void seekToStep(int step) {
    send({
      'type': 'seek',
      'step': step,
      'timestamp': DateTime.now().millisecondsSinceEpoch,
    });
  }

  void play() {
    send({
      'type': 'play',
      'timestamp': DateTime.now().millisecondsSinceEpoch,
    });
  }

  void pause() {
    send({
      'type': 'pause',
      'timestamp': DateTime.now().millisecondsSinceEpoch,
    });
  }

  void setSpeed(double speed) {
    send({
      'type': 'speed',
      'speed': speed,
      'timestamp': DateTime.now().millisecondsSinceEpoch,
    });
  }

  void dispose() {
    _reconnectTimer?.cancel();
    _stopHeartbeat();
    _subscription?.cancel();
    _channel?.sink.close(status.normalClosure);
    _eventController.close();
    _stateController.close();
    _channel = null;
    _subscription = null;
  }
}

