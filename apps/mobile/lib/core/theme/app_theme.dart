import 'package:flutter/material.dart';
import 'app_colors.dart';
import 'app_typography.dart';

class AppTheme {
  static ThemeData get lightTheme => _buildTheme(Brightness.light);
  static ThemeData get darkTheme => _buildTheme(Brightness.dark);

  static ThemeData _buildTheme(Brightness brightness) {
    final bool isDark = brightness == Brightness.dark;
    final ColorScheme colorScheme = isDark ? _darkColorScheme : _lightColorScheme;

    return ThemeData(
      useMaterial3: true,
      brightness: brightness,
      colorScheme: colorScheme,
      textTheme: _textTheme(colorScheme),
      fontFamily: AppTypography.fontFamilyInter,
      scaffoldBackgroundColor: colorScheme.surface,
      canvasColor: colorScheme.surface,
      cardColor: colorScheme.surfaceContainer,
      dividerColor: colorScheme.outlineVariant,
      focusColor: colorScheme.primary.withValues(alpha: 0.12),
      hoverColor: colorScheme.primary.withValues(alpha: 0.08),
      highlightColor: colorScheme.primary.withValues(alpha: 0.12),
      splashColor: colorScheme.primary.withValues(alpha: 0.12),
      pageTransitionsTheme: const PageTransitionsTheme(
        builders: {
          TargetPlatform.android: CupertinoPageTransitionsBuilder(),
          TargetPlatform.iOS: CupertinoPageTransitionsBuilder(),
          TargetPlatform.macOS: CupertinoPageTransitionsBuilder(),
          TargetPlatform.windows: CupertinoPageTransitionsBuilder(),
          TargetPlatform.linux: CupertinoPageTransitionsBuilder(),
        },
      ),
      appBarTheme: _appBarTheme(colorScheme),
      bottomNavigationBarTheme: _bottomNavTheme(colorScheme),
      navigationBarTheme: _navigationBarTheme(colorScheme),
      cardTheme: _cardTheme(colorScheme),
      chipTheme: _chipTheme(colorScheme),
      dialogTheme: _dialogTheme(colorScheme),
      bottomSheetTheme: _bottomSheetTheme(colorScheme),
      snackBarTheme: _snackBarTheme(colorScheme),
      floatingActionButtonTheme: _fabTheme(colorScheme),
      elevatedButtonTheme: _elevatedButtonTheme(colorScheme),
      filledButtonTheme: _filledButtonTheme(colorScheme),
      outlinedButtonTheme: _outlinedButtonTheme(colorScheme),
      textButtonTheme: _textButtonTheme(colorScheme),
      inputDecorationTheme: _inputDecorationTheme(colorScheme),
      menuTheme: _menuTheme(colorScheme),
      popupMenuTheme: _popupMenuTheme(colorScheme),
      tooltipTheme: _tooltipTheme(colorScheme),
      progressIndicatorTheme: _progressIndicatorTheme(colorScheme),
      sliderTheme: _sliderTheme(colorScheme),
      tabBarTheme: _tabBarTheme(colorScheme),
      listTileTheme: _listTileTheme(colorScheme),
      expansionTileTheme: _expansionTileTheme(colorScheme),
      checkboxTheme: _checkboxTheme(colorScheme),
      radioTheme: _radioTheme(colorScheme),
      switchTheme: _switchTheme(colorScheme),
      segmentedButtonTheme: _segmentedButtonTheme(colorScheme),
      datePickerTheme: _datePickerTheme(colorScheme),
      timePickerTheme: _timePickerTheme(colorScheme),
      iconTheme: _iconTheme(colorScheme),
      primaryIconTheme: _iconTheme(colorScheme),
      textSelectionTheme: _textSelectionTheme(colorScheme),
      scrollbarTheme: _scrollbarTheme(colorScheme),
      visualDensity: VisualDensity.adaptivePlatformDensity,
      materialTapTargetSize: MaterialTapTargetSize.shrinkWrap,
    );
  }

  static const ColorScheme _lightColorScheme = ColorScheme(
    brightness: Brightness.light,
    primary: AppColors.primary,
    onPrimary: AppColors.onPrimary,
    primaryContainer: AppColors.primaryContainer,
    onPrimaryContainer: AppColors.onPrimaryContainer,
    secondary: AppColors.secondary,
    onSecondary: AppColors.onSecondary,
    secondaryContainer: AppColors.secondaryContainer,
    onSecondaryContainer: AppColors.onSecondaryContainer,
    tertiary: AppColors.tertiary,
    onTertiary: AppColors.onTertiary,
    tertiaryContainer: AppColors.tertiaryContainer,
    onTertiaryContainer: AppColors.onTertiaryContainer,
    error: AppColors.error,
    onError: AppColors.onError,
    errorContainer: AppColors.errorContainer,
    onErrorContainer: AppColors.onErrorContainer,
    surface: Color(0xFFF8FAFC),
    onSurface: Color(0xFF0A0F1A),
    surfaceContainerHighest: Color(0xFFF1F5F9),
    surfaceContainerHigh: Color(0xFFE2E8F0),
    surfaceContainer: Color(0xFFE2E8F0),
    surfaceContainerLow: Color(0xFFEFF6FF),
    surfaceContainerLowest: Color(0xFFFFFFFF),
    onSurfaceVariant: Color(0xFF475569),
    outline: Color(0xFF94A3B8),
    outlineVariant: Color(0xFFCBD5E1),
    shadow: Color(0xFF000000),
    scrim: Color(0xFF000000),
    inverseSurface: Color(0xFF0A0F1A),
    onInverseSurface: Color(0xFFF8FAFC),
    inversePrimary: AppColors.primaryLight,
    surfaceTint: AppColors.primary,
  );

  static const ColorScheme _darkColorScheme = ColorScheme(
    brightness: Brightness.dark,
    primary: AppColors.primaryLight,
    onPrimary: Color(0xFF1E1B4B),
    primaryContainer: AppColors.primaryDark,
    onPrimaryContainer: AppColors.primaryContainer,
    secondary: AppColors.secondaryLight,
    onSecondary: Color(0xFF083344),
    secondaryContainer: AppColors.secondaryDark,
    onSecondaryContainer: AppColors.secondaryContainer,
    tertiary: AppColors.tertiaryLight,
    onTertiary: Color(0xFF4A044E),
    tertiaryContainer: AppColors.tertiaryDark,
    onTertiaryContainer: AppColors.tertiaryContainer,
    error: AppColors.errorLight,
    onError: Color(0xFF7F1D1D),
    errorContainer: AppColors.errorDark,
    onErrorContainer: AppColors.errorContainer,
    surface: AppColors.surface,
    onSurface: AppColors.onSurface,
    surfaceContainerHighest: AppColors.surfaceContainerHighest,
    surfaceContainerHigh: AppColors.surfaceContainerHigh,
    surfaceContainer: AppColors.surfaceContainer,
    surfaceContainerLow: AppColors.surfaceVariant,
    surfaceContainerLowest: AppColors.background,
    onSurfaceVariant: AppColors.onSurfaceVariant,
    outline: AppColors.outline,
    outlineVariant: AppColors.outlineVariant,
    shadow: Color(0xFF000000),
    scrim: Color(0xFF000000),
    inverseSurface: Color(0xFFF8FAFC),
    onInverseSurface: AppColors.background,
    inversePrimary: AppColors.primaryDark,
    surfaceTint: AppColors.primaryLight,
  );

  static TextTheme _textTheme(ColorScheme colorScheme) => TextTheme(
    displayLarge: AppTypography.displayLarge.copyWith(color: colorScheme.onSurface),
    displayMedium: AppTypography.displayMedium.copyWith(color: colorScheme.onSurface),
    displaySmall: AppTypography.displaySmall.copyWith(color: colorScheme.onSurface),
    headlineLarge: AppTypography.headlineLarge.copyWith(color: colorScheme.onSurface),
    headlineMedium: AppTypography.headlineMedium.copyWith(color: colorScheme.onSurface),
    headlineSmall: AppTypography.headlineSmall.copyWith(color: colorScheme.onSurface),
    titleLarge: AppTypography.titleLarge.copyWith(color: colorScheme.onSurface),
    titleMedium: AppTypography.titleMedium.copyWith(color: colorScheme.onSurface),
    titleSmall: AppTypography.titleSmall.copyWith(color: colorScheme.onSurface),
    bodyLarge: AppTypography.bodyLarge.copyWith(color: colorScheme.onSurface),
    bodyMedium: AppTypography.bodyMedium.copyWith(color: colorScheme.onSurface),
    bodySmall: AppTypography.bodySmall.copyWith(color: colorScheme.onSurfaceVariant),
    labelLarge: AppTypography.labelLarge.copyWith(color: colorScheme.onSurface),
    labelMedium: AppTypography.labelMedium.copyWith(color: colorScheme.onSurfaceVariant),
    labelSmall: AppTypography.labelSmall.copyWith(color: colorScheme.onSurfaceVariant),
  );

  static AppBarTheme _appBarTheme(ColorScheme colorScheme) => AppBarTheme(
    backgroundColor: colorScheme.surface,
    foregroundColor: colorScheme.onSurface,
    surfaceTintColor: colorScheme.surfaceTint,
    elevation: 0,
    scrolledUnderElevation: 1,
    centerTitle: false,
    titleTextStyle: AppTypography.headlineSmall.copyWith(
      color: colorScheme.onSurface,
      fontWeight: FontWeight.w600,
    ),
    iconTheme: IconThemeData(color: colorScheme.onSurface),
    actionsIconTheme: IconThemeData(color: colorScheme.onSurface),
  );

  static BottomNavigationBarThemeData _bottomNavTheme(ColorScheme colorScheme) =>
      BottomNavigationBarThemeData(
        backgroundColor: colorScheme.surface,
        selectedItemColor: colorScheme.primary,
        unselectedItemColor: colorScheme.onSurfaceVariant,
        type: BottomNavigationBarType.fixed,
        elevation: 8,
        selectedLabelStyle: AppTypography.labelSmall,
        unselectedLabelStyle: AppTypography.labelSmall,
        showSelectedLabels: true,
        showUnselectedLabels: true,
        landscapeLayout: BottomNavigationBarLandscapeLayout.centered,
      );

  static NavigationBarThemeData _navigationBarTheme(ColorScheme colorScheme) =>
      NavigationBarThemeData(
        backgroundColor: colorScheme.surface,
        indicatorColor: colorScheme.primary.withValues(alpha: 0.12),
        labelTextStyle: WidgetStateProperty.resolveWith<TextStyle>((states) {
          if (states.contains(WidgetState.selected)) {
            return AppTypography.labelSmall.copyWith(color: colorScheme.primary);
          }
          return AppTypography.labelSmall.copyWith(color: colorScheme.onSurfaceVariant);
        }),
        iconTheme: WidgetStateProperty.resolveWith<IconThemeData>((states) {
          if (states.contains(WidgetState.selected)) {
            return IconThemeData(color: colorScheme.primary, size: 24);
          }
          return IconThemeData(color: colorScheme.onSurfaceVariant, size: 24);
        }),
        height: 72,
        surfaceTintColor: colorScheme.surfaceTint,
        elevation: 8,
      );

  static CardThemeData _cardTheme(ColorScheme colorScheme) => CardThemeData(
    color: colorScheme.surfaceContainer,
    surfaceTintColor: colorScheme.surfaceTint,
    shadowColor: colorScheme.shadow,
    elevation: 2,
    shape: RoundedRectangleBorder(
      borderRadius: BorderRadius.circular(16),
      side: BorderSide(color: colorScheme.outlineVariant, width: 1),
    ),
    margin: const EdgeInsets.all(8),
    clipBehavior: Clip.antiAlias,
  );

  static ChipThemeData _chipTheme(ColorScheme colorScheme) => ChipThemeData(
    backgroundColor: colorScheme.surfaceContainerHigh,
    selectedColor: colorScheme.primaryContainer,
    disabledColor: colorScheme.surfaceContainerHighest,
    padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
    labelStyle: AppTypography.labelMedium.copyWith(color: colorScheme.onSurface),
    secondaryLabelStyle: AppTypography.labelMedium.copyWith(color: colorScheme.onPrimaryContainer),
    brightness: colorScheme.brightness,
    elevation: 0,
    pressElevation: 2,
    shape: RoundedRectangleBorder(
      borderRadius: BorderRadius.circular(8),
      side: BorderSide(color: colorScheme.outlineVariant),
    ),
    showCheckmark: true,
    checkmarkColor: colorScheme.primary,
  );

  static DialogThemeData _dialogTheme(ColorScheme colorScheme) => DialogThemeData(
    backgroundColor: colorScheme.surface,
    surfaceTintColor: colorScheme.surfaceTint,
    elevation: 24,
    shape: RoundedRectangleBorder(
      borderRadius: BorderRadius.circular(20),
    ),
    titleTextStyle: AppTypography.headlineSmall.copyWith(color: colorScheme.onSurface),
    contentTextStyle: AppTypography.bodyMedium.copyWith(color: colorScheme.onSurfaceVariant),
  );

  static BottomSheetThemeData _bottomSheetTheme(ColorScheme colorScheme) => BottomSheetThemeData(
    backgroundColor: colorScheme.surface,
    surfaceTintColor: colorScheme.surfaceTint,
    elevation: 16,
    shape: const RoundedRectangleBorder(
      borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
    ),
    modalBackgroundColor: colorScheme.surface,
    constraints: const BoxConstraints(maxWidth: 600),
  );

  static SnackBarThemeData _snackBarTheme(ColorScheme colorScheme) => SnackBarThemeData(
    backgroundColor: colorScheme.inverseSurface,
    contentTextStyle: AppTypography.bodyMedium.copyWith(color: colorScheme.inverseOnSurface),
    actionTextColor: colorScheme.primary,
    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
    behavior: SnackBarBehavior.floating,
    elevation: 8,
    padding: const EdgeInsets.all(16),
  );

  static FloatingActionButtonThemeData _fabTheme(ColorScheme colorScheme) =>
      FloatingActionButtonThemeData(
        backgroundColor: colorScheme.primaryContainer,
        foregroundColor: colorScheme.onPrimaryContainer,
        elevation: 4,
        focusElevation: 6,
        hoverElevation: 6,
        highlightElevation: 8,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
        extendedIconLabelSpacing: 12,
        extendedPadding: const EdgeInsets.symmetric(horizontal: 24, vertical: 16),
        extendedTextStyle: AppTypography.labelLarge,
      );

  static ElevatedButtonThemeData _elevatedButtonTheme(ColorScheme colorScheme) =>
      ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: colorScheme.primary,
          foregroundColor: colorScheme.onPrimary,
          disabledBackgroundColor: colorScheme.primary.withValues(alpha: 0.38),
          disabledForegroundColor: colorScheme.onPrimary.withValues(alpha: 0.38),
          elevation: 2,
          shadowColor: colorScheme.shadow,
          surfaceTintColor: colorScheme.surfaceTint,
          padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 14),
          minimumSize: const Size(88, 48),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
          textStyle: AppTypography.buttonLarge,
          iconColor: colorScheme.onPrimary,
        ),
      );

  static FilledButtonThemeData _filledButtonTheme(ColorScheme colorScheme) =>
      FilledButtonThemeData(
        style: FilledButton.styleFrom(
          backgroundColor: colorScheme.primary,
          foregroundColor: colorScheme.onPrimary,
          disabledBackgroundColor: colorScheme.primary.withValues(alpha: 0.38),
          disabledForegroundColor: colorScheme.onPrimary.withValues(alpha: 0.38),
          padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 14),
          minimumSize: const Size(88, 48),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
          textStyle: AppTypography.buttonLarge,
        ),
      );

  static OutlinedButtonThemeData _outlinedButtonTheme(ColorScheme colorScheme) =>
      OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          foregroundColor: colorScheme.primary,
          disabledForegroundColor: colorScheme.primary.withValues(alpha: 0.38),
          side: BorderSide(color: colorScheme.outline, width: 1.5),
          padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 14),
          minimumSize: const Size(88, 48),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
          textStyle: AppTypography.buttonLarge,
        ),
      );

  static TextButtonThemeData _textButtonTheme(ColorScheme colorScheme) =>
      TextButtonThemeData(
        style: TextButton.styleFrom(
          foregroundColor: colorScheme.primary,
          disabledForegroundColor: colorScheme.primary.withValues(alpha: 0.38),
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
          minimumSize: const Size(64, 40),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
          textStyle: AppTypography.labelLarge,
        ),
      );

  static InputDecorationTheme _inputDecorationTheme(ColorScheme colorScheme) =>
      InputDecorationTheme(
        filled: true,
        fillColor: colorScheme.surfaceContainerHighest,
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 16),
        labelStyle: AppTypography.bodyMedium.copyWith(color: colorScheme.onSurfaceVariant),
        hintStyle: AppTypography.bodyMedium.copyWith(color: colorScheme.onSurfaceDisabled),
        floatingLabelStyle: AppTypography.bodySmall.copyWith(color: colorScheme.primary),
        errorStyle: AppTypography.bodySmall.copyWith(color: colorScheme.error),
        helperStyle: AppTypography.bodySmall.copyWith(color: colorScheme.onSurfaceVariant),
        counterStyle: AppTypography.bodySmall.copyWith(color: colorScheme.onSurfaceVariant),
        prefixIconColor: colorScheme.onSurfaceVariant,
        suffixIconColor: colorScheme.onSurfaceVariant,
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: BorderSide(color: colorScheme.outlineVariant),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: BorderSide(color: colorScheme.outlineVariant),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: BorderSide(color: colorScheme.primary, width: 2),
        ),
        errorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: BorderSide(color: colorScheme.error, width: 1.5),
        ),
        focusedErrorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: BorderSide(color: colorScheme.error, width: 2),
        ),
        disabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: BorderSide(color: colorScheme.outlineVariant.withValues(alpha: 0.5)),
        ),
      );

  static MenuThemeData _menuTheme(ColorScheme colorScheme) => MenuThemeData(
    style: MenuStyle(
      backgroundColor: WidgetStatePropertyAll(colorScheme.surfaceContainer),
      surfaceTintColor: WidgetStatePropertyAll(colorScheme.surfaceTint),
      shadowColor: WidgetStatePropertyAll(colorScheme.shadow),
      elevation: WidgetStatePropertyAll(8),
      shape: WidgetStatePropertyAll(
        RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      ),
      padding: WidgetStatePropertyAll(const EdgeInsets.symmetric(vertical: 8)),
    ),
  );

  static PopupMenuThemeData _popupMenuTheme(ColorScheme colorScheme) =>
      PopupMenuThemeData(
        color: colorScheme.surfaceContainer,
        surfaceTintColor: colorScheme.surfaceTint,
        shadowColor: colorScheme.shadow,
        elevation: 8,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
        labelTextStyle: AppTypography.bodyMedium.copyWith(color: colorScheme.onSurface),
        iconColor: colorScheme.onSurfaceVariant,
      );

  static TooltipThemeData _tooltipTheme(ColorScheme colorScheme) => TooltipThemeData(
    decoration: BoxDecoration(
      color: colorScheme.inverseSurface,
      borderRadius: BorderRadius.circular(8),
    ),
    textStyle: AppTypography.labelMedium.copyWith(color: colorScheme.inverseOnSurface),
    padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
    verticalOffset: 8,
    preferBelow: true,
    excludeFromSemantics: false,
  );

  static ProgressIndicatorThemeData _progressIndicatorTheme(ColorScheme colorScheme) =>
      ProgressIndicatorThemeData(
        color: colorScheme.primary,
        linearTrackColor: colorScheme.surfaceContainerHighest,
        circularTrackColor: colorScheme.surfaceContainerHighest,
        refreshBackgroundColor: colorScheme.surfaceContainerHighest,
      );

  static SliderThemeData _sliderTheme(ColorScheme colorScheme) => SliderThemeData(
    activeTrackColor: colorScheme.primary,
    inactiveTrackColor: colorScheme.surfaceContainerHighest,
    thumbColor: colorScheme.primary,
    overlayColor: colorScheme.primary.withValues(alpha: 0.12),
    valueIndicatorColor: colorScheme.primary,
    valueIndicatorTextStyle: AppTypography.labelSmall.copyWith(color: colorScheme.onPrimary),
    trackHeight: 4,
    thumbShape: const RoundSliderThumbShape(enabledThumbRadius: 10),
    overlayShape: const RoundSliderOverlayShape(overlayRadius: 20),
    activeTickMarkColor: colorScheme.primary,
    inactiveTickMarkColor: colorScheme.outlineVariant,
  );

  static TabBarThemeData _tabBarTheme(ColorScheme colorScheme) => TabBarThemeData(
    labelColor: colorScheme.primary,
    unselectedLabelColor: colorScheme.onSurfaceVariant,
    indicatorColor: colorScheme.primary,
    indicatorSize: TabBarIndicatorSize.label,
    labelStyle: AppTypography.labelLarge,
    unselectedLabelStyle: AppTypography.labelLarge,
    dividerColor: colorScheme.outlineVariant,
    overlayColor: WidgetStatePropertyAll(colorScheme.primary.withValues(alpha: 0.08)),
    splashFactory: NoSplash.splashFactory,
  );

  static ListTileThemeData _listTileTheme(ColorScheme colorScheme) => ListTileThemeData(
    contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
    tileColor: colorScheme.surfaceContainer,
    selectedTileColor: colorScheme.primaryContainer,
    selectedColor: colorScheme.onPrimaryContainer,
    iconColor: colorScheme.onSurfaceVariant,
    textColor: colorScheme.onSurface,
    titleTextStyle: AppTypography.titleMedium.copyWith(color: colorScheme.onSurface),
    subtitleTextStyle: AppTypography.bodySmall.copyWith(color: colorScheme.onSurfaceVariant),
    leadingAndTrailingTextStyle: AppTypography.bodySmall.copyWith(color: colorScheme.onSurfaceVariant),
    horizontalTitleGap: 16,
    minVerticalPadding: 12,
    enableFeedback: true,
  );

  static ExpansionTileThemeData _expansionTileTheme(ColorScheme colorScheme) =>
      ExpansionTileThemeData(
        backgroundColor: colorScheme.surfaceContainer,
        collapsedBackgroundColor: colorScheme.surfaceContainer,
        textColor: colorScheme.onSurface,
        collapsedTextColor: colorScheme.onSurface,
        iconColor: colorScheme.onSurfaceVariant,
        collapsedIconColor: colorScheme.onSurfaceVariant,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(12),
          side: BorderSide(color: colorScheme.outlineVariant),
        ),
        collapsedShape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(12),
          side: BorderSide(color: colorScheme.outlineVariant),
        ),
        tilePadding: const EdgeInsets.symmetric(horizontal: 16),
        childrenPadding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
      );

  static CheckboxThemeData _checkboxTheme(ColorScheme colorScheme) => CheckboxThemeData(
    fillColor: WidgetStateProperty.resolveWith<Color>((states) {
      if (states.contains(WidgetState.selected)) return colorScheme.primary;
      if (states.contains(WidgetState.disabled)) return colorScheme.outlineVariant;
      return colorScheme.surfaceContainerHighest;
    }),
    checkColor: WidgetStatePropertyAll(colorScheme.onPrimary),
    overlayColor: WidgetStatePropertyAll(colorScheme.primary.withValues(alpha: 0.12)),
    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(4)),
    side: BorderSide(color: colorScheme.outline, width: 2),
    materialTapTargetSize: MaterialTapTargetSize.shrinkWrap,
    visualDensity: VisualDensity.compact,
  );

  static RadioThemeData _radioTheme(ColorScheme colorScheme) => RadioThemeData(
    fillColor: WidgetStateProperty.resolveWith<Color>((states) {
      if (states.contains(WidgetState.selected)) return colorScheme.primary;
      if (states.contains(WidgetState.disabled)) return colorScheme.outlineVariant;
      return colorScheme.onSurfaceVariant;
    }),
    overlayColor: WidgetStatePropertyAll(colorScheme.primary.withValues(alpha: 0.12)),
    materialTapTargetSize: MaterialTapTargetSize.shrinkWrap,
    visualDensity: VisualDensity.compact,
  );

  static SwitchThemeData _switchTheme(ColorScheme colorScheme) => SwitchThemeData(
    thumbColor: WidgetStateProperty.resolveWith<Color>((states) {
      if (states.contains(WidgetState.selected)) return colorScheme.primary;
      if (states.contains(WidgetState.disabled)) return colorScheme.outlineVariant;
      return colorScheme.surfaceContainerHighest;
    }),
    trackColor: WidgetStateProperty.resolveWith<Color>((states) {
      if (states.contains(WidgetState.selected)) return colorScheme.primary.withValues(alpha: 0.5);
      if (states.contains(WidgetState.disabled)) return colorScheme.outlineVariant.withValues(alpha: 0.5);
      return colorScheme.surfaceContainerHighest;
    }),
    overlayColor: WidgetStatePropertyAll(colorScheme.primary.withValues(alpha: 0.12)),
    trackOutlineColor: WidgetStatePropertyAll(colorScheme.outline),
    thumbIcon: WidgetStateProperty.resolveWith<Icon?>((states) {
      if (states.contains(WidgetState.selected)) {
        return Icon(Icons.check, size: 16, color: colorScheme.onPrimary);
      }
      return null;
    }),
    materialTapTargetSize: MaterialTapTargetSize.shrinkWrap,
  );

  static SegmentedButtonThemeData _segmentedButtonTheme(ColorScheme colorScheme) =>
      SegmentedButtonThemeData(
        style: ButtonStyle(
          backgroundColor: WidgetStateProperty.resolveWith<Color>((states) {
            if (states.contains(WidgetState.selected)) return colorScheme.primaryContainer;
            return colorScheme.surfaceContainerHighest;
          }),
          foregroundColor: WidgetStateProperty.resolveWith<Color>((states) {
            if (states.contains(WidgetState.selected)) return colorScheme.onPrimaryContainer;
            return colorScheme.onSurfaceVariant;
          }),
          side: WidgetStateProperty.resolveWith<BorderSide?>((states) {
            if (states.contains(WidgetState.selected)) {
              return BorderSide(color: colorScheme.primary, width: 2);
            }
            return BorderSide(color: colorScheme.outlineVariant);
          }),
          shape: WidgetStatePropertyAll(
            RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
          ),
          padding: WidgetStatePropertyAll(
            const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
          ),
          textStyle: WidgetStatePropertyAll(AppTypography.labelMedium),
        ),
        showSelectedIcon: true,
        selectedIcon: Icon(Icons.check, size: 18, color: colorScheme.onPrimaryContainer),
      );

  static DatePickerThemeData _datePickerTheme(ColorScheme colorScheme) => DatePickerThemeData(
    backgroundColor: colorScheme.surface,
    surfaceTintColor: colorScheme.surfaceTint,
    shadowColor: colorScheme.shadow,
    elevation: 8,
    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
    headerBackgroundColor: colorScheme.primaryContainer,
    headerForegroundColor: colorScheme.onPrimaryContainer,
    headerHeadlineStyle: AppTypography.headlineSmall.copyWith(color: colorScheme.onPrimaryContainer),
    weekdayStyle: AppTypography.labelMedium.copyWith(color: colorScheme.onSurfaceVariant),
    dayStyle: AppTypography.bodyMedium.copyWith(color: colorScheme.onSurface),
    todayBackgroundColor: WidgetStatePropertyAll(colorScheme.primaryContainer),
    todayForegroundColor: WidgetStatePropertyAll(colorScheme.onPrimaryContainer),
    selectedBackgroundColor: WidgetStatePropertyAll(colorScheme.primary),
    selectedForegroundColor: WidgetStatePropertyAll(colorScheme.onPrimary),
    rangePickBackgroundColor: WidgetStatePropertyAll(colorScheme.primaryContainer),
    rangePickForegroundColor: WidgetStatePropertyAll(colorScheme.onPrimaryContainer),
    dayForegroundColor: WidgetStateProperty.resolveWith<Color>((states) {
      if (states.contains(WidgetState.selected)) return colorScheme.onPrimary;
      if (states.contains(WidgetState.disabled)) return colorScheme.onSurfaceDisabled;
      return colorScheme.onSurface;
    }),
    dayBackgroundColor: WidgetStateProperty.resolveWith<Color>((states) {
      if (states.contains(WidgetState.selected)) return colorScheme.primary;
      if (states.contains(WidgetState.hovered)) return colorScheme.primary.withValues(alpha: 0.08);
      return colorScheme.surface;
    }),
    dayOverlayColor: WidgetStatePropertyAll(colorScheme.primary.withValues(alpha: 0.08)),
    yearForegroundColor: WidgetStateProperty.resolveWith<Color>((states) {
      if (states.contains(WidgetState.selected)) return colorScheme.onPrimary;
      return colorScheme.onSurface;
    }),
    yearBackgroundColor: WidgetStateProperty.resolveWith<Color>((states) {
      if (states.contains(WidgetState.selected)) return colorScheme.primary;
      return colorScheme.surface;
    }),
    yearOverlayColor: WidgetStatePropertyAll(colorScheme.primary.withValues(alpha: 0.08)),
    cancelButtonStyle: ButtonStyle(
      foregroundColor: WidgetStatePropertyAll(colorScheme.primary),
      textStyle: WidgetStatePropertyAll(AppTypography.labelLarge),
    ),
    confirmButtonStyle: ButtonStyle(
      foregroundColor: WidgetStatePropertyAll(colorScheme.onPrimary),
      backgroundColor: WidgetStatePropertyAll(colorScheme.primary),
      textStyle: WidgetStatePropertyAll(AppTypography.labelLarge),
    ),
  );

  static TimePickerThemeData _timePickerTheme(ColorScheme colorScheme) => TimePickerThemeData(
    backgroundColor: colorScheme.surface,
    surfaceTintColor: colorScheme.surfaceTint,
    shadowColor: colorScheme.shadow,
    elevation: 8,
    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
    hourMinuteColor: colorScheme.primaryContainer,
    hourMinuteTextColor: colorScheme.onPrimaryContainer,
    dayPeriodColor: colorScheme.primaryContainer,
    dayPeriodTextColor: colorScheme.onPrimaryContainer,
    dialBackgroundColor: colorScheme.surfaceContainer,
    dialHandColor: colorScheme.primary,
    dialTextColor: colorScheme.onSurface,
    entryModeIconColor: colorScheme.onSurfaceVariant,
    cancelButtonStyle: ButtonStyle(
      foregroundColor: WidgetStatePropertyAll(colorScheme.primary),
      textStyle: WidgetStatePropertyAll(AppTypography.labelLarge),
    ),
    confirmButtonStyle: ButtonStyle(
      foregroundColor: WidgetStatePropertyAll(colorScheme.onPrimary),
      backgroundColor: WidgetStatePropertyAll(colorScheme.primary),
      textStyle: WidgetStatePropertyAll(AppTypography.labelLarge),
    ),
    dayPeriodTextStyle: AppTypography.bodyMedium.copyWith(color: colorScheme.onSurface),
    hourMinuteTextStyle: AppTypography.headlineMedium.copyWith(color: colorScheme.onPrimaryContainer),
    helpTextStyle: AppTypography.titleMedium.copyWith(color: colorScheme.onPrimaryContainer),
  );

  static IconThemeData _iconTheme(ColorScheme colorScheme) => IconThemeData(
    color: colorScheme.onSurfaceVariant,
    size: 24,
    fill: 0,
    weight: 400,
    grade: 0,
    opticalSize: 24,
  );

  static TextSelectionThemeData _textSelectionTheme(ColorScheme colorScheme) =>
      TextSelectionThemeData(
        cursorColor: colorScheme.primary,
        selectionColor: colorScheme.primary.withValues(alpha: 0.2),
        selectionHandleColor: colorScheme.primary,
      );

  static ScrollbarThemeData _scrollbarTheme(ColorScheme colorScheme) => ScrollbarThemeData(
    thumbColor: WidgetStatePropertyAll(colorScheme.outlineVariant),
    trackColor: WidgetStatePropertyAll(colorScheme.surfaceContainerHighest),
    radius: const Radius.circular(8),
    thickness: WidgetStatePropertyAll(6),
    minThumbLength: 48,
    crossAxisMargin: 8,
    mainAxisMargin: 8,
    interactive: true,
  );
}

