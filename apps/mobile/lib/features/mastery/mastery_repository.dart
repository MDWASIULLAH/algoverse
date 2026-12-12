import 'package:dio/dio.dart';
import '../../core/constants/app_constants.dart';

/// The server owns all scoring, graph traversal and recommendation logic.
class MasteryRepository {
  MasteryRepository(this.profile, {String? token}) : _dio = Dio(BaseOptions(
    baseUrl: AppConstants.apiBaseUrl,
    connectTimeout: const Duration(seconds: 10),
    receiveTimeout: const Duration(seconds: 20),
    headers: {'X-Demo-Profile': profile, if (token != null) 'Authorization': 'Bearer $token'},
  ));
  final String profile;
  final Dio _dio;
  Future<dynamic> get(String path) async => (await _dio.get(path)).data;
  Future<dynamic> post(String path, Map<String, dynamic> data) async => (await _dio.post(path, data: data)).data;
  void dispose() => _dio.close();
}
