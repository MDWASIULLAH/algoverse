import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:fl_chart/fl_chart.dart';

import '../../../../core/theme/app_theme.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/theme/app_typography.dart';
import '../../../../core/constants/app_constants.dart';
import '../../../../core/utils/extensions.dart';
import '../../../../shared/presentation/widgets/loading.dart';
import '../../../../shared/presentation/widgets/app_bar.dart';
import '../../../../shared/presentation/widgets/bottom_nav.dart';
import '../widgets/stat_card.dart';
import '../widgets/project_card.dart';
import '../widgets/quick_action_card.dart';
import '../../providers/dashboard_provider.dart';

class DashboardScreen extends ConsumerStatefulWidget {
  const DashboardScreen({super.key});

  @override
  ConsumerState<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends ConsumerState<DashboardScreen> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      ref.read(dashboardProvider.notifier).loadDashboard();
    });
  }

  @override
  Widget build(BuildContext context) {
    final state = ref.watch(dashboardProvider);

    return Scaffold(
      appBar: const AlgoVerseAppBar(
        title: 'Dashboard',
        showBackButton: false,
        actions: [
          IconButton(
            icon: Icon(Icons.notifications_outlined),
            onPressed: null, // TODO: Navigate to notifications
          ),
          IconButton(
            icon: Icon(Icons.settings_outlined),
            onPressed: null, // TODO: Navigate to settings
          ),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: () => ref.read(dashboardProvider.notifier).refresh(),
        child: state.isLoading && state.recentProjects.isEmpty
            ? const Center(child: LoadingIndicator())
            : SingleChildScrollView(
                padding: const EdgeInsets.all(16),
                physics: const AlwaysScrollableScrollPhysics(),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // Welcome Section
                    _buildWelcomeSection(context).animate().fadeIn(duration: 400.ms).slideY(begin: 0.1, end: 0),
                    
                    const SizedBox(height: 24),
                    
                    // Stats Grid
                    _buildStatsSection(context, state).animate().fadeIn(delay: 100.ms).slideY(begin: 0.1, end: 0),
                    
                    const SizedBox(height: 24),
                    
                    // Quick Actions
                    _buildQuickActions(context).animate().fadeIn(delay: 200.ms).slideY(begin: 0.1, end: 0),
                    
                    const SizedBox(height: 24),
                    
                    // Learning Progress
                    if (state.learningStats != null)
                      _buildLearningProgress(context, state.learningStats!).animate().fadeIn(delay: 300.ms).slideY(begin: 0.1, end: 0),
                    
                    const SizedBox(height: 24),
                    
                    // Recent Projects
                    _buildRecentProjects(context, state).animate().fadeIn(delay: 400.ms).slideY(begin: 0.1, end: 0),
                    
                    const SizedBox(height: 24),
                    
                    // Weekly Activity Chart
                    if (state.analytics != null)
                      _buildWeeklyActivity(context, state.analytics!).animate().fadeIn(delay: 500.ms).slideY(begin: 0.1, end: 0),
                    
                    const SizedBox(height: 100), // Bottom nav spacing
                  ],
                ),
              ),
      ),
      bottomNavigationBar: const AlgoVerseBottomNav(currentIndex: 0),
    );
  }

  Widget _buildWelcomeSection(BuildContext context) {
    final hour = DateTime.now().hour;
    String greeting;
    if (hour < 12) greeting = 'Good morning';
    else if (hour < 17) greeting = 'Good afternoon';
    else greeting = 'Good evening';

    final user = ref.watch(authProvider).user;

    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        gradient: LinearGradient(
          colors: [AppColors.primary.withValues(alpha: 0.1), AppColors.secondary.withValues(alpha: 0.1)],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: AppColors.primary.withValues(alpha: 0.2)),
      ),
      child: Row(
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  '$greeting, ${user?.displayName.split(' ').first ?? 'Coder'}! ??',
                  style: AppTypography.headlineMedium.copyWith(
                    color: context.colors.onSurface,
                    fontWeight: FontWeight.w700,
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  'Ready to visualize some algorithms today?',
                  style: AppTypography.bodyMedium.copyWith(
                    color: context.colors.onSurfaceVariant,
                  ),
                ),
              ],
            ),
          ),
          Container(
            width: 60,
            height: 60,
            decoration: BoxDecoration(
              gradient: AppColors.primaryGradient,
              borderRadius: BorderRadius.circular(16),
            ),
            child: const Icon(Icons.bolt, color: Colors.white, size: 30),
          ),
        ],
      ),
    );
  }

  Widget _buildStatsSection(BuildContext context, DashboardState state) {
    final stats = [
      StatData(
        title: 'Projects',
        value: state.recentProjects.length.toString(),
        icon: Icons.folder_outlined,
        color: AppColors.primary,
        trend: '+2 this week',
      ),
      StatData(
        title: 'Problems Solved',
        value: state.learningStats?.totalProblemsSolved.toString() ?? '0',
        icon: Icons.check_circle_outline,
        color: AppColors.success,
        trend: '+5 this week',
      ),
      StatData(
        title: 'Current Streak',
        value: '${state.learningStats?.currentStreak ?? 0} days',
        icon: Icons.local_fire_department_outlined,
        color: AppColors.warning,
        trend: state.learningStats?.currentStreak != null && state.learningStats!.currentStreak > 0 ? 'Keep it up!' : 'Start today',
      ),
      StatData(
        title: 'Total XP',
        value: state.learningStats?.xp?.toString() ?? '0',
        icon: Icons.star_outline,
        color: AppColors.tertiary,
        trend: 'Level ${state.learningStats?.level ?? 1}',
      ),
    ];

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text('Your Stats', style: AppTypography.titleLarge.copyWith(color: context.colors.onSurface)),
        const SizedBox(height: 16),
        GridView.builder(
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
            crossAxisCount: 2,
            crossAxisSpacing: 12,
            mainAxisSpacing: 12,
            childAspectRatio: 1.3,
          ),
          itemCount: stats.length,
          itemBuilder: (context, index) => StatCard(data: stats[index]),
        ),
      ],
    );
  }

  Widget _buildQuickActions(BuildContext context) {
    final actions = [
      QuickActionData(
        title: 'New Project',
        subtitle: 'Start coding',
        icon: Icons.add_circle_outline,
        color: AppColors.primary,
        onTap: () => context.push('/editor'),
      ),
      QuickActionData(
        title: 'Practice Problems',
        subtitle: 'Sharpen skills',
        icon: Icons.psychology_outlined,
        color: AppColors.secondary,
        onTap: () => context.push('/practice'),
      ),
      QuickActionData(
        title: 'Laboratory',
        subtitle: '3D Visualizations',
        icon: Icons.science_outlined,
        color: AppColors.tertiary,
        onTap: () => context.push('/laboratory'),
      ),
      QuickActionData(
        title: 'AI Mentor',
        subtitle: 'Get help',
        icon: Icons.chat_bubble_outline,
        color: AppColors.success,
        onTap: () => context.push('/mentor'),
      ),
    ];

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text('Quick Actions', style: AppTypography.titleLarge.copyWith(color: context.colors.onSurface)),
        const SizedBox(height: 16),
        GridView.builder(
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
            crossAxisCount: 2,
            crossAxisSpacing: 12,
            mainAxisSpacing: 12,
            childAspectRatio: 1.2,
          ),
          itemCount: actions.length,
          itemBuilder: (context, index) => QuickActionCard(data: actions[index]),
        ),
      ],
    );
  }

  Widget _buildLearningProgress(BuildContext context, LearningStats stats) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text('Learning Progress', style: AppTypography.titleLarge.copyWith(color: context.colors.onSurface)),
            TextButton(
              onPressed: () => context.push('/analytics'),
              child: Text('View All', style: AppTypography.labelMedium),
            ),
          ],
        ),
        const SizedBox(height: 16),
        Container(
          padding: const EdgeInsets.all(20),
          decoration: BoxDecoration(
            color: context.colors.surfaceContainer,
            borderRadius: BorderRadius.circular(16),
            border: Border.all(color: context.colors.outlineVariant),
          ),
          child: Column(
            children: [
              Row(
                children: [
                  Expanded(
                    child: _buildProgressItem(
                      context,
                      'Mastered',
                      '${stats.masteredTopics}/${stats.totalTopics}',
                      AppColors.success,
                      stats.totalTopics > 0 ? stats.masteredTopics / stats.totalTopics : 0,
                    ),
                  ),
                  Container(width: 1, height: 40, color: context.colors.outlineVariant),
                  Expanded(
                    child: _buildProgressItem(
                      context,
                      'Accuracy',
                      '${(stats.predictionAccuracy * 100).toStringAsFixed(1)}%',
                      AppColors.primary,
                      stats.predictionAccuracy,
                    ),
                  ),
                  Container(width: 1, height: 40, color: context.colors.outlineVariant),
                  Expanded(
                    child: _buildProgressItem(
                      context,
                      'Streak',
                      '${stats.currentStreak} days',
                      AppColors.warning,
                      stats.currentStreak > 0 ? (stats.currentStreak / 30).clamp(0.0, 1.0) : 0,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 20),
              LinearProgressIndicator(
                value: stats.totalTopics > 0 ? stats.masteredTopics / stats.totalTopics : 0,
                backgroundColor: context.colors.surfaceContainerHighest,
                color: AppColors.primary,
                borderRadius: BorderRadius.circular(4),
                minHeight: 8,
              ),
              const SizedBox(height: 8),
              Text(
                '${stats.masteredTopics} of ${stats.totalTopics} topics mastered',
                style: AppTypography.bodySmall.copyWith(color: context.colors.onSurfaceVariant),
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildProgressItem(BuildContext context, String label, String value, Color color, double progress) {
    return Column(
      children: [
        Stack(
          alignment: Alignment.center,
          children: [
            SizedBox(
              width: 50,
              height: 50,
              child: CircularProgressIndicator(
                value: progress,
                strokeWidth: 4,
                backgroundColor: context.colors.surfaceContainerHighest,
                color: color,
              ),
            ),
            Text(value, style: AppTypography.titleMedium.copyWith(color: color, fontWeight: FontWeight.w700)),
          ],
        ),
        const SizedBox(height: 4),
        Text(label, style: AppTypography.bodySmall.copyWith(color: context.colors.onSurfaceVariant)),
      ],
    );
  }

  Widget _buildRecentProjects(BuildContext context, DashboardState state) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text('Recent Projects', style: AppTypography.titleLarge.copyWith(color: context.colors.onSurface)),
            TextButton(
              onPressed: () => context.push('/projects'), // TODO: Projects screen
              child: Text('View All', style: AppTypography.labelMedium),
            ),
          ],
        ),
        const SizedBox(height: 16),
        if (state.recentProjects.isEmpty)
          _buildEmptyProjects(context)
        else
          ListView.builder(
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            itemCount: state.recentProjects.length > 3 ? 3 : state.recentProjects.length,
            itemBuilder: (context, index) => ProjectCard(
              project: state.recentProjects[index],
              onTap: () => context.push('/editor/${state.recentProjects[index].id}'),
            ),
          ),
      ],
    );
  }

  Widget _buildEmptyProjects(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(32),
      decoration: BoxDecoration(
        color: context.colors.surfaceContainer,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: context.colors.outlineVariant),
      ),
      child: Column(
        children: [
          Icon(Icons.folder_open_outlined, size: 48, color: context.colors.onSurfaceVariant),
          const SizedBox(height: 16),
          Text('No projects yet', style: AppTypography.titleMedium.copyWith(color: context.colors.onSurface)),
          const SizedBox(height: 8),
          Text('Create your first project to get started', style: AppTypography.bodyMedium.copyWith(color: context.colors.onSurfaceVariant)),
          const SizedBox(height: 16),
          FilledButton.icon(
            onPressed: () => context.push('/editor'),
            icon: const Icon(Icons.add),
            label: Text('Create Project', style: AppTypography.labelLarge),
          ),
        ],
      ),
    );
  }

  Widget _buildWeeklyActivity(BuildContext context, Map<String, dynamic> analytics) {
    final weeklyData = analytics['weeklyActivity'] as List<dynamic>? ?? [];
    
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text('Weekly Activity', style: AppTypography.titleLarge.copyWith(color: context.colors.onSurface)),
        const SizedBox(height: 16),
        Container(
          height: 200,
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: context.colors.surfaceContainer,
            borderRadius: BorderRadius.circular(16),
            border: Border.all(color: context.colors.outlineVariant),
          ),
          child: LineChart(
            LineChartData(
              gridData: FlGridData(
                show: true,
                drawVerticalLine: false,
                horizontalInterval: 1,
                getDrawingHorizontalLine: (value) => FlLine(
                  color: context.colors.outlineVariant.withValues(alpha: 0.5),
                  strokeWidth: 1,
                ),
              ),
              titlesData: FlTitlesData(
                show: true,
                rightTitles: AxisTitles(sideTitles: SideTitles(showTitles: false)),
                topTitles: AxisTitles(sideTitles: SideTitles(showTitles: false)),
                bottomTitles: AxisTitles(
                  sideTitles: SideTitles(
                    showTitles: true,
                    reservedSize: 30,
                    interval: 1,
                    getTitlesWidget: (value, meta) {
                      const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
                      if (value.toInt() >= 0 && value.toInt() < days.length) {
                        return Text(days[value.toInt()], style: AppTypography.bodySmall.copyWith(color: context.colors.onSurfaceVariant));
                      }
                      return const Text('');
                    },
                  ),
                ),
                leftTitles: AxisTitles(
                  sideTitles: SideTitles(
                    showTitles: true,
                    reservedSize: 40,
                    getTitlesWidget: (value, meta) {
                      return Text(value.toInt().toString(), style: AppTypography.bodySmall.copyWith(color: context.colors.onSurfaceVariant));
                    },
                  ),
                ),
              ),
              borderData: FlBorderData(show: false),
              minX: 0,
              maxX: 6,
              minY: 0,
              lineBarsData: [
                LineChartBarData(
                  spots: weeklyData.asMap().entries.map((e) => FlSpot(e.key.toDouble(), (e.value as num).toDouble())).toList(),
                  isCurved: true,
                  gradient: LinearGradient(colors: [AppColors.primary, AppColors.secondary]),
                  barWidth: 3,
                  isStrokeCapRound: true,
                  dotData: FlDotData(show: false),
                  belowBarData: BarAreaData(
                    show: true,
                    gradient: LinearGradient(
                      colors: [
                        AppColors.primary.withValues(alpha: 0.3),
                        AppColors.secondary.withValues(alpha: 0.1),
                      ],
                      begin: Alignment.topCenter,
                      end: Alignment.bottomCenter,
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
      ],
    );
  }
}

class StatData {
  final String title;
  final String value;
  final IconData icon;
  final Color color;
  final String trend;

  StatData({
    required this.title,
    required this.value,
    required this.icon,
    required this.color,
    required this.trend,
  });
}

class QuickActionData {
  final String title;
  final String subtitle;
  final IconData icon;
  final Color color;
  final VoidCallback onTap;

  QuickActionData({
    required this.title,
    required this.subtitle,
    required this.icon,
    required this.color,
    required this.onTap,
  });
}

