import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:fl_chart/fl_chart.dart';

import '../../../../core/theme/app_theme.dart';
import '../../../../core/theme/app_colors.dart'
import '../../../../core/theme/app_typography.dart'
import '../../../../shared/presentation/widgets/app_bar.dart'
import '../../../../shared/presentation/widgets/bottom_nav.dart'
import '../../../../features/analytics/presentation/widgets/chart_widgets.dart'

class AnalyticsScreen extends ConsumerStatefulWidget {
  const AnalyticsScreen({super.key});

  @override
  ConsumerState<AnalyticsScreen> createState() => _AnalyticsScreenState();
}

class _AnalyticsScreenState extends ConsumerState<AnalyticsScreen> {
  String _selectedPeriod = 'week';

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AlgoVerseAppBar(
        title: 'Analytics',
        showBackButton: true,
        onBackPressed: () => context.go('/dashboard'),
        actions: [
          PopupMenuButton<String>(
            onSelected: (value) => setState(() => _selectedPeriod = value),
            itemBuilder: (context) => [
              const PopupMenuItem(value: 'week', child: Text('This Week')),
              const PopupMenuItem(value: 'month', child: Text('This Month')),
              const PopupMenuItem(value: 'quarter', child: Text('This Quarter')),
              const PopupMenuItem(value: 'year', child: Text('This Year')),
              const PopupMenuItem(value: 'all', child: Text('All Time')),
            ],
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                Text(_selectedPeriod.capitalize(), style: AppTypography.labelMedium),
                const SizedBox(width: 4),
                const Icon(Icons.keyboard_arrow_down, size: 20),
              ],
            ),
          ),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Overview Stats
            _buildOverviewStats(context).animate().fadeIn(duration: 400.ms).slideY(begin: 0.1, end: 0),
            
            const SizedBox(height: 24),
            
            // Activity Chart
            _buildActivityChart(context).animate().fadeIn(delay: 100.ms).slideY(begin: 0.1, end: 0),
            
            const SizedBox(height: 24),
            
            // Language Distribution
            _buildLanguageChart(context).animate().fadeIn(delay: 200.ms).slideY(begin: 0.1, end: 0),
            
            const SizedBox(height: 24),
            
            // Topic Mastery Radar
            _buildTopicRadar(context).animate().fadeIn(delay: 300.ms).slideY(begin: 0.1, end: 0),
            
            const SizedBox(height: 24),
            
            // Streak Calendar
            _buildStreakCalendar(context).animate().fadeIn(delay: 400.ms).slideY(begin: 0.1, end: 0),
            
            const SizedBox(height: 100),
          ],
        ),
      ),
      bottomNavigationBar: const AlgoVerseBottomNav(currentIndex: 4),
    );
  }

  Widget _buildOverviewStats(BuildContext context) {
    return GridView.count(
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      crossAxisCount: 2,
      crossAxisSpacing: 12,
      mainAxisSpacing: 12,
      childAspectRatio: 1.4,
      children: [
        _StatCard(
          title: 'Total Problems',
          value: '156',
          icon: Icons.assignment_turned_in,
          color: AppColors.primary,
          trend: '+12 this week',
        ),
        _StatCard(
          title: 'Hours Coded',
          value: '42.5h',
          icon: Icons.schedule,
          color: AppColors.secondary,
          trend: '+3.2h this week',
        ),
        _StatCard(
          title: 'Current Streak',
          value: '14 days',
          icon: Icons.local_fire_department,
          color: AppColors.warning,
          trend: 'Longest: 45 days',
        ),
        _StatCard(
          title: 'XP Earned',
          value: '12,450',
          icon: Icons.star,
          color: AppColors.tertiary,
          trend: 'Level 8',
        ),
      ],
    );
  }

  Widget _buildActivityChart(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text('Coding Activity', style: AppTypography.titleLarge.copyWith(color: context.colors.onSurface)),
        const SizedBox(height: 16),
        Container(
          height: 300,
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: context.colors.surfaceContainer,
            borderRadius: BorderRadius.circular(16),
            border: Border.all(color: context.colors.outlineVariant),
          ),
          child: LineChartWidget(
            spots: _getWeeklyActivityData(),
            gradient: LinearGradient(colors: [AppColors.primary, AppColors.secondary]),
            showArea: true,
            areaGradient: LinearGradient(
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
    );
  }

  Widget _buildLanguageChart(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text('Language Distribution', style: AppTypography.titleLarge.copyWith(color: context.colors.onSurface)),
        const SizedBox(height: 16),
        Container(
          height: 250,
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: context.colors.surfaceContainer,
            borderRadius: BorderRadius.circular(16),
            border: Border.all(color: context.colors.outlineVariant),
          ),
          child: PieChartWidget(
            sections: [
              PieChartSection(value: 45, title: 'Python', color: const Color(0xFF3776AB)),
              PieChartSection(value: 25, title: 'JavaScript', color: const Color(0xFFF7DF1E)),
              PieChartSection(value: 15, title: 'TypeScript', color: const Color(0xFF3178C6)),
              PieChartSection(value: 10, title: 'C++', color: const Color(0xFF00599C)),
              PieChartSection(value: 5, title: 'Others', color: AppColors.onSurfaceVariant),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildTopicRadar(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text('Topic Mastery', style: AppTypography.titleLarge.copyWith(color: context.colors.onSurface)),
        const SizedBox(height: 16),
        Container(
          height: 300,
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: context.colors.surfaceContainer,
            borderRadius: BorderRadius.circular(16),
            border: Border.all(color: context.colors.outlineVariant),
          ),
          child: RadarChartWidget(
            dataSets: [
              RadarDataSet(
                label: 'Current',
                values: [0.8, 0.6, 0.4, 0.7, 0.5, 0.3, 0.9],
                color: AppColors.primary,
                fillColor: AppColors.primary.withValues(alpha: 0.2),
              ),
              RadarDataSet(
                label: 'Target',
                values: [1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0],
                color: AppColors.secondary,
                fillColor: AppColors.secondary.withValues(alpha: 0.1),
              ),
            ],
            labels: ['Arrays', 'Strings', 'Trees', 'Graphs', 'DP', 'Sorting', 'Math'],
          ),
        ),
      ],
    );
  }

  Widget _buildStreakCalendar(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text('Activity Calendar', style: AppTypography.titleLarge.copyWith(color: context.colors.onSurface)),
            TextButton(
              onPressed: () {},
              child: Text('View Full Calendar', style: AppTypography.labelMedium),
            ),
          ],
        ),
        const SizedBox(height: 16),
        Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: context.colors.surfaceContainer,
            borderRadius: BorderRadius.circular(16),
            border: Border.all(color: context.colors.outlineVariant),
          ),
          child: _StreakCalendar(),
        ),
      ],
    );
  }

  List<FlSpot> _getWeeklyActivityData() {
    return [
      const FlSpot(0, 2),
      const FlSpot(1, 3),
      const FlSpot(2, 1),
      const FlSpot(3, 4),
      const FlSpot(4, 2),
      const FlSpot(5, 5),
      const FlSpot(6, 3),
    ];
  }
}

class _StatCard extends StatelessWidget {
  final String title;
  final String value;
  final IconData icon;
  final Color color;
  final String trend;

  const _StatCard({
    required this.title,
    required this.value,
    required this.icon,
    required this.color,
    required this.trend,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: context.colors.surfaceContainer,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: context.colors.outlineVariant),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Row(
            children: [
              Container(
                padding: const EdgeInsets.all(10),
                decoration: BoxDecoration(
                  color: color.withValues(alpha: 0.15),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Icon(icon, color: color, size: 24),
              ),
              const Spacer(),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                decoration: BoxDecoration(
                  color: color.withValues(alpha: 0.1),
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Text(trend, style: AppTypography.labelSmall.copyWith(color: color)),
              ),
            ],
          ),
          const SizedBox(height: 16),
          Text(value, style: AppTypography.displaySmall.copyWith(color: context.colors.onSurface, fontWeight: FontWeight.w700)),
          const SizedBox(height: 4),
          Text(title, style: AppTypography.bodyMedium.copyWith(color: context.colors.onSurfaceVariant)),
        ],
      ),
    );
  }
}

class _StreakCalendar extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    final now = DateTime.now();
    final startOfMonth = DateTime(now.year, now.month, 1);
    final daysInMonth = DateTime(now.year, now.month + 1, 0).day;
    final firstWeekday = startOfMonth.weekday % 7;

    return Column(
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceAround,
          children: ['S', 'M', 'T', 'W', 'T', 'F', 'S']
              .map((d) => Text(d, style: AppTypography.labelSmall.copyWith(color: context.colors.onSurfaceVariant)))
              .toList(),
        ),
        const SizedBox(height: 8),
        GridView.builder(
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
            crossAxisCount: 7,
            childAspectRatio: 1,
          ),
          itemCount: firstWeekday + daysInMonth,
          itemBuilder: (context, index) {
            if (index < firstWeekday) {
              return const SizedBox();
            }
            final day = index - firstWeekday + 1;
            final isToday = day == now.day;
            final hasActivity = day % 3 == 0; // Mock data
            
            return Container(
              margin: const EdgeInsets.all(2),
              decoration: BoxDecoration(
                color: isToday
                    ? AppColors.primary
                    : hasActivity
                        ? AppColors.success.withValues(alpha: 0.3)
                        : Colors.transparent,
                borderRadius: BorderRadius.circular(8),
                border: isToday ? Border.all(color: AppColors.primary, width: 2) : null,
              ),
              child: Center(
                child: Text(
                  '$day',
                  style: AppTypography.bodySmall.copyWith(
                    color: isToday ? Colors.white : context.colors.onSurfaceVariant,
                    fontWeight: isToday ? FontWeight.w600 : FontWeight.w400,
                  ),
                ),
              ),
            );
          },
        ),
      ],
    );
  }
}

