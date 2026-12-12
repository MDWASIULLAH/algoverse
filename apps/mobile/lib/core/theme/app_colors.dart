import 'package:flutter/material.dart';

class AppColors {
  static const Color primary = Color(0xFF8B5CF6);
  static const Color primaryLight = Color(0xFFA78BFA);
  static const Color primaryDark = Color(0xFF7C3AED);
  static const Color primaryContainer = Color(0xFFEDE9FE);
  static const Color onPrimary = Color(0xFFFFFFFF);
  static const Color onPrimaryContainer = Color(0xFF1E1B4B);

  static const Color secondary = Color(0xFF22D3EE);
  static const Color secondaryLight = Color(0xFF67E8F9);
  static const Color secondaryDark = Color(0xFF06B6D4);
  static const Color secondaryContainer = Color(0xFFCFFAFE);
  static const Color onSecondary = Color(0xFF083344);
  static const Color onSecondaryContainer = Color(0xFF164E63);

  static const Color tertiary = Color(0xFFF472B6);
  static const Color tertiaryLight = Color(0xFFF9A8D4);
  static const Color tertiaryDark = Color(0xFFEC4899);
  static const Color tertiaryContainer = Color(0xFFFCE7F3);
  static const Color onTertiary = Color(0xFF4A044E);
  static const Color onTertiaryContainer = Color(0xFF831843);

  static const Color error = Color(0xFFEF4444);
  static const Color errorLight = Color(0xFFF87171);
  static const Color errorDark = Color(0xFFDC2626);
  static const Color errorContainer = Color(0xFFFEF2F2);
  static const Color onError = Color(0xFFFFFFFF);
  static const Color onErrorContainer = Color(0xFF7F1D1D);

  static const Color success = Color(0xFF22C55E);
  static const Color successLight = Color(0xFF4ADE80);
  static const Color successDark = Color(0xFF16A34A);
  static const Color successContainer = Color(0xFFF0FDF4);
  static const Color onSuccess = Color(0xFFFFFFFF);
  static const Color onSuccessContainer = Color(0xFF052E16);

  static const Color warning = Color(0xFFF59E0B);
  static const Color warningLight = Color(0xFFFBBF24);
  static const Color warningDark = Color(0xFFD97706);
  static const Color warningContainer = Color(0xFFFFFBEB);
  static const Color onWarning = Color(0xFF451A03);
  static const Color onWarningContainer = Color(0xFF78350F);

  static const Color info = Color(0xFF3B82F6);
  static const Color infoLight = Color(0xFF60A5FA);
  static const Color infoDark = Color(0xFF2563EB);
  static const Color infoContainer = Color(0xFFEFF6FF);
  static const Color onInfo = Color(0xFFFFFFFF);
  static const Color onInfoContainer = Color(0xFF1E3A5F);

  static const Color background = Color(0xFF0A0F1A);
  static const Color surface = Color(0xFF151E30);
  static const Color surfaceVariant = Color(0xFF1E2A42);
  static const Color surfaceContainer = Color(0xFF253047);
  static const Color surfaceContainerHigh = Color(0xFF2D3A52);
  static const Color surfaceContainerHighest = Color(0xFF36445E);

  static const Color outline = Color(0xFF3A4A65);
  static const Color outlineVariant = Color(0xFF2D3A52);

  static const Color onBackground = Color(0xFFF8FAFC);
  static const Color onSurface = Color(0xFFF1F5F9);
  static const Color onSurfaceVariant = Color(0xFF94A3B8);
  static const Color onSurfaceDisabled = Color(0xFF64748B);

  static const Color inverseSurface = Color(0xFFF1F5F9);
  static const Color inverseOnSurface = Color(0xFF0A0F1A);
  static const Color inversePrimary = Color(0xFF7C3AED);

  static const Color shadow = Color(0xFF000000);
  static const Color scrim = Color(0xFF000000);

  static const Color backdrop = Color(0xFF0A0F1A);

  static const Color primaryFixed = Color(0xFFEDE9FE);
  static const Color primaryFixedDim = Color(0xFFDDD6FE);
  static const Color onPrimaryFixed = Color(0xFF1E1B4B);
  static const Color onPrimaryFixedVariant = Color(0xFF5B21B6);

  static const Color secondaryFixed = Color(0xFFCFFAFE);
  static const Color secondaryFixedDim = Color(0xFFA5F3FC);
  static const Color onSecondaryFixed = Color(0xFF083344);
  static const Color onSecondaryFixedVariant = Color(0xFF0E7490);

  static const Color tertiaryFixed = Color(0xFFFCE7F3);
  static const Color tertiaryFixedDim = Color(0xFFFBCFE8);
  static const Color onTertiaryFixed = Color(0xFF4A044E);
  static const Color onTertiaryFixedVariant = Color(0xFF9D174D);

  static const Color errorFixed = Color(0xFFFEF2F2);
  static const Color errorFixedDim = Color(0xFFFECACA);
  static const Color onErrorFixed = Color(0xFF7F1D1D);
  static const Color onErrorFixedVariant = Color(0xFFB91C1C);

  static const Color surfaceTint = Color(0xFF8B5CF6);

  static const LinearGradient primaryGradient = LinearGradient(
    colors: [Color(0xFF8B5CF6), Color(0xFF22D3EE)],
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
  );

  static const LinearGradient surfaceGradient = LinearGradient(
    colors: [Color(0xFF151E30), Color(0xFF1E2A42)],
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
  );

  static const LinearGradient cardGradient = LinearGradient(
    colors: [Color(0xFF1E2A42), Color(0xFF151E30)],
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
  );

  static const LinearGradient neonGradient = LinearGradient(
    colors: [Color(0xFF8B5CF6), Color(0xFF22D3EE), Color(0xFFF472B6)],
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
  );

  static const Color white = Color(0xFFFFFFFF);
  static const Color black = Color(0xFF000000);
  static const Color transparent = Color(0x00000000);

  static const Map<int, Color> primarySwatch = {
    50: Color(0xFFF5F3FF),
    100: Color(0xFFEDE9FE),
    200: Color(0xFFDDD6FE),
    300: Color(0xFFC4B5FD),
    400: Color(0xFFA78BFA),
    500: Color(0xFF8B5CF6),
    600: Color(0xFF7C3AED),
    700: Color(0xFF6D28D9),
    800: Color(0xFF5B21B6),
    900: Color(0xFF4C1D95),
    950: Color(0xFF2E1065),
  };

  static const Map<int, Color> secondarySwatch = {
    50: Color(0xFFF0FDFF),
    100: Color(0xFFCFFAFE),
    200: Color(0xFFA5F3FC),
    300: Color(0xFF67E8F9),
    400: Color(0xFF22D3EE),
    500: Color(0xFF06B6D4),
    600: Color(0xFF0891B2),
    700: Color(0xFF0E7490),
    800: Color(0xFF155E75),
    900: Color(0xFF164E63),
    950: Color(0xFF083344),
  };

  static Color withOpacity(Color color, double opacity) {
    return color.withValues(alpha: opacity);
  }

  static Color lerp(Color a, Color b, double t) {
    return Color.lerp(a, b, t) ?? a;
  }
}

