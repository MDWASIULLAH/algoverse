import 'package:flutter/material.dart';
import 'package:fl_chart/fl_chart.dart';

import '../../../../core/theme/app_theme.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/theme/app_typography.dart';

class LineChartWidget extends StatelessWidget {
  final List<FlSpot> spots;
  final Gradient gradient;
  final bool showArea;
  final Gradient? areaGradient;

  const LineChartWidget({
    super.key,
    required this.spots,
    required this.gradient,
    this.showArea = false,
    this.areaGradient,
  });

  @override
  Widget build(BuildContext context) {
    return LineChart(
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
            spots: spots,
            isCurved: true,
            gradient: gradient,
            barWidth: 3,
            isStrokeCapRound: true,
            dotData: FlDotData(show: false),
            belowBarData: showArea
                ? BarAreaData(
                    show: true,
                    gradient: areaGradient ?? LinearGradient(
                      colors: [
                        gradient.colors.first.withValues(alpha: 0.3),
                        gradient.colors.last.withValues(alpha: 0.1),
                      ],
                      begin: Alignment.topCenter,
                      end: Alignment.bottomCenter,
                    ),
                  )
                : BarAreaData(show: false),
          ),
        ],
      ),
    );
  }
}

class BarChartWidget extends StatelessWidget {
  final List<BarChartGroupData> groups;
  final Gradient gradient;
  final double maxY;

  const BarChartWidget({
    super.key,
    required this.groups,
    required this.gradient,
    this.maxY = 10,
  });

  @override
  Widget build(BuildContext context) {
    return BarChart(
      BarChartData(
        gridData: FlGridData(
          show: true,
          drawVerticalLine: false,
          horizontalInterval: 2,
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
              getTitlesWidget: (value, meta) {
                return Text(value.toInt().toString(), style: AppTypography.bodySmall.copyWith(color: context.colors.onSurfaceVariant));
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
        maxY: maxY,
        barGroups: groups,
      ),
    );
  }
}

class PieChartWidget extends StatelessWidget {
  final List<PieChartSection> sections;

  const PieChartWidget({super.key, required this.sections});

  @override
  Widget build(BuildContext context) {
    return PieChart(
      PieChartData(
        sections: sections.map((section) {
          return PieChartSectionData(
            value: section.value,
            title: '${section.value}%',
            color: section.color,
            radius: 60,
            titleStyle: AppTypography.labelMedium.copyWith(color: Colors.white, fontWeight: FontWeight.w600),
            titlePositionPercentageOffset: 0.6,
          );
        }).toList(),
        centerSpaceRadius: 40,
        sectionsSpace: 2,
      ),
    );
  }
}

class RadarChartWidget extends StatelessWidget {
  final List<RadarDataSet> dataSets;
  final List<String> labels;

  const RadarChartWidget({
    super.key,
    required this.dataSets,
    required this.labels,
  });

  @override
  Widget build(BuildContext context) {
    return RadarChart(
      RadarChartData(
        radarShape: RadarShape.polygon,
        radarBackgroundColor: context.colors.surfaceContainerHighest,
        borderData: FlBorderData(show: false),
        radarBorderData: BorderSide(color: context.colors.outlineVariant),
        tickCount: 4,
        ticksTextStyle: AppTypography.bodySmall.copyWith(color: context.colors.onSurfaceVariant),
        tickBorderData: BorderSide(color: context.colors.outlineVariant),
        gridBorderData: BorderSide(color: context.colors.outlineVariant),
        getTitle: (index, angle) {
          if (index < labels.length) {
            return RadarChartTitle(
              text: labels[index],
              textStyle: AppTypography.bodySmall.copyWith(color: context.colors.onSurface),
            );
          }
          return const RadarChartTitle(text: '');
        },
        dataSets: dataSets.map((set) {
          return RadarDataSet(
            dataEntries: set.values.map((v) => RadarEntry(value: v)).toList(),
            borderColor: set.color,
            fillColor: set.fillColor,
            entryRadius: 4,
            borderWidth: 2,
          );
        }).toList(),
      ),
    );
  }
}

class PieChartSection {
  final double value;
  final String title;
  final Color color;

  PieChartSection({
    required this.value,
    required this.title,
    required this.color,
  });
}

class RadarDataSet {
  final String label;
  final List<double> values;
  final Color color;
  final Color fillColor;

  RadarDataSet({
    required this.label,
    required this.values,
    required this.color,
    required this.fillColor,
  });
}

