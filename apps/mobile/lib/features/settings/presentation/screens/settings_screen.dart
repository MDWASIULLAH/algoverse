import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:url_launcher/url_launcher.dart';

import '../../../../core/theme/app_theme.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/theme/app_typography.dart';
import '../../../../core/constants/app_constants.dart';
import '../../../../shared/presentation/widgets/app_bar.dart';
import '../../../../shared/presentation/widgets/bottom_nav.dart'
import '../../../../features/settings/presentation/widgets/setting_tile.dart'

class SettingsScreen extends ConsumerStatefulWidget {
  const SettingsScreen({super.key});

  @override
  ConsumerState<SettingsScreen> createState() => _SettingsScreenState();
}

class _SettingsScreenState extends ConsumerState<SettingsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AlgoVerseAppBar(
        title: 'Settings',
        showBackButton: true,
        onBackPressed: () => context.go('/dashboard'),
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          // Account Section
          _SectionHeader(title: 'Account'),
          SettingTile(
            title: 'Profile',
            subtitle: 'Manage your profile and preferences',
            leading: Icons.person_outline,
            onTap: () => _showProfileDialog(),
          ),
          SettingTile(
            title: 'Notifications',
            subtitle: 'Configure notification preferences',
            leading: Icons.notifications_outlined,
            onTap: () => _showNotificationSettings(),
          ),
          SettingTile(
            title: 'Privacy',
            subtitle: 'Control your data and visibility',
            leading: Icons.privacy_tip_outlined,
            onTap: () => _showPrivacySettings(),
          ),
          SettingTile(
            title: 'Security',
            subtitle: 'Password, 2FA, and sessions',
            leading: Icons.security_outlined,
            onTap: () => _showSecuritySettings(),
          ),
          
          const SizedBox(height: 24),
          
          // Appearance Section
          _SectionHeader(title: 'Appearance'),
          SettingTile(
            title: 'Theme',
            subtitle: 'Choose your preferred theme',
            leading: Icons.palette_outlined,
            trailing: _ThemeSelector(),
            onTap: () {},
          ),
          SettingTile(
            title: 'Editor Theme',
            subtitle: 'Code editor color scheme',
            leading: Icons.code_outlined,
            trailing: _EditorThemeSelector(),
            onTap: () {},
          ),
          SettingTile(
            title: 'Font Size',
            subtitle: 'Adjust editor font size',
            leading: Icons.text_fields_outlined,
            trailing: _FontSizeSlider(),
            onTap: () {},
          ),
          
          const SizedBox(height: 24),
          
          // Editor Section
          _SectionHeader(title: 'Editor'),
          SettingTile.switchTile(
            title: 'Line Numbers',
            subtitle: 'Show line numbers in editor',
            leading: Icons.format_list_numbered,
            value: true,
            onChanged: (v) {},
          ),
          SettingTile.switchTile(
            title: 'Word Wrap',
            subtitle: 'Wrap long lines',
            leading: Icons.wrap_text,
            value: true,
            onChanged: (v) {},
          ),
          SettingTile.switchTile(
            title: 'Auto Save',
            subtitle: 'Automatically save changes',
            leading: Icons.save_outlined,
            value: true,
            onChanged: (v) {},
          ),
          SettingTile.switchTile(
            title: 'Format on Save',
            subtitle: 'Auto-format code when saving',
            leading: Icons.format_paint,
            value: false,
            onChanged: (v) {},
          ),
          SettingTile.switchTile(
            title: 'Minimap',
            subtitle: 'Show code minimap',
            leading: Icons.map_outlined,
            value: false,
            onChanged: (v) {},
          ),
          
          const SizedBox(height: 24),
          
          // Sync & Data Section
          _SectionHeader(title: 'Sync & Data'),
          SettingTile(
            title: 'Sync Settings',
            subtitle: 'Sync preferences across devices',
            leading: Icons.sync_outlined,
            onTap: () => _syncSettings(),
          ),
          SettingTile(
            title: 'Export Data',
            subtitle: 'Download your data',
            leading: Icons.download_outlined,
            onTap: () => _exportData(),
          ),
          SettingTile(
            title: 'Clear Cache',
            subtitle: 'Free up storage space',
            leading: Icons.cleaning_services_outlined,
            onTap: () => _clearCache(),
          ),
          
          const SizedBox(height: 24),
          
          // About Section
          _SectionHeader(title: 'About'),
          SettingTile(
            title: 'Version',
            subtitle: 'App version ${AppConstants.appVersion} (${AppConstants.buildNumber})',
            leading: Icons.info_outline,
            onTap: () {},
          ),
          SettingTile(
            title: 'Terms of Service',
            subtitle: 'Read our terms',
            leading: Icons.description_outlined,
            onTap: () => _launchUrl(AppConstants.termsOfServiceUrl),
          ),
          SettingTile(
            title: 'Privacy Policy',
            subtitle: 'Read our privacy policy',
            leading: Icons.privacy_tip_outlined,
            onTap: () => _launchUrl(AppConstants.privacyPolicyUrl),
          ),
          SettingTile(
            title: 'Open Source Licenses',
            subtitle: 'View third-party licenses',
            leading: Icons.library_books_outlined,
            onTap: () => _showLicenses(),
          ),
          SettingTile(
            title: 'Send Feedback',
            subtitle: 'Help us improve',
            leading: Icons.feedback_outlined,
            onTap: () => _launchUrl('mailto:${AppConstants.feedbackEmail}'),
          ),
          
          const SizedBox(height: 24),
          
          // Danger Zone
          _SectionHeader(title: 'Danger Zone', color: AppColors.error),
          SettingTile.destructive(
            title: 'Logout',
            subtitle: 'Sign out of your account',
            leading: Icons.logout,
            onTap: () => _showLogoutConfirmation(),
          ),
          SettingTile.destructive(
            title: 'Delete Account',
            subtitle: 'Permanently delete your account and all data',
            leading: Icons.delete_forever,
            onTap: () => _showDeleteAccountConfirmation(),
          ),
          
          const SizedBox(height: 100),
        ],
      ),
      bottomNavigationBar: const AlgoVerseBottomNav(currentIndex: 5),
    );
  }

  void _showProfileDialog() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: Text('Profile', style: AppTypography.titleLarge),
        content: Text('Profile editing coming soon', style: AppTypography.bodyMedium),
        actions: [
          TextButton(onPressed: () => Navigator.pop(context), child: Text('Close', style: AppTypography.labelLarge)),
        ],
      ),
    );
  }

  void _showNotificationSettings() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: Text('Notifications', style: AppTypography.titleLarge),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            SwitchListTile(
              title: Text('Push Notifications', style: AppTypography.bodyMedium),
              value: true,
              onChanged: (v) {},
            ),
            SwitchListTile(
              title: Text('Email Notifications', style: AppTypography.bodyMedium),
              value: true,
              onChanged: (v) {},
            ),
            SwitchListTile(
              title: Text('Daily Reminders', style: AppTypography.bodyMedium),
              value: false,
              onChanged: (v) {},
            ),
          ],
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(context), child: Text('Close', style: AppTypography.labelLarge)),
        ],
      ),
    );
  }

  void _showPrivacySettings() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: Text('Privacy', style: AppTypography.titleLarge),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            SwitchListTile(
              title: Text('Public Profile', style: AppTypography.bodyMedium),
              value: false,
              onChanged: (v) {},
            ),
            SwitchListTile(
              title: Text('Show Activity', style: AppTypography.bodyMedium),
              value: true,
              onChanged: (v) {},
            ),
            SwitchListTile(
              title: Text('Show Stats', style: AppTypography.bodyMedium),
              value: true,
              onChanged: (v) {},
            ),
          ],
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(context), child: Text('Close', style: AppTypography.labelLarge)),
        ],
      ),
    );
  }

  void _showSecuritySettings() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: Text('Security', style: AppTypography.titleLarge),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            ListTile(
              title: Text('Change Password', style: AppTypography.bodyMedium),
              trailing: Icon(Icons.arrow_forward_ios, size: 16),
              onTap: () {},
            ),
            ListTile(
              title: Text('Two-Factor Authentication', style: AppTypography.bodyMedium),
              trailing: Switch(value: false, onChanged: (v) {}),
            ),
            ListTile(
              title: Text('Active Sessions', style: AppTypography.bodyMedium),
              trailing: Icon(Icons.arrow_forward_ios, size: 16),
              onTap: () {},
            ),
          ],
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(context), child: Text('Close', style: AppTypography.labelLarge)),
        ],
      ),
    );
  }

  void _syncSettings() {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text('Syncing settings...', style: AppTypography.bodyMedium)),
    );
  }

  void _exportData() {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text('Preparing export...', style: AppTypography.bodyMedium)),
    );
  }

  void _clearCache() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: Text('Clear Cache', style: AppTypography.titleLarge),
        content: Text('This will clear temporary files and cached data. Your projects and settings will not be affected.', style: AppTypography.bodyMedium),
        actions: [
          TextButton(onPressed: () => Navigator.pop(context), child: Text('Cancel', style: AppTypography.labelLarge)),
          FilledButton(
            onPressed: () {
              Navigator.pop(context);
              ScaffoldMessenger.of(context).showSnackBar(
                SnackBar(content: Text('Cache cleared', style: AppTypography.bodyMedium)),
              );
            },
            child: Text('Clear', style: AppTypography.labelLarge),
          ),
        ],
      ),
    );
  }

  void _showLicenses() {
    showLicensePage(context: context);
  }

  void _launchUrl(String url) async {
    final uri = Uri.parse(url);
    if (await canLaunchUrl(uri)) {
      await launchUrl(uri);
    }
  }

  void _showLogoutConfirmation() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: Text('Logout', style: AppTypography.titleLarge),
        content: Text('Are you sure you want to log out?', style: AppTypography.bodyMedium),
        actions: [
          TextButton(onPressed: () => Navigator.pop(context), child: Text('Cancel', style: AppTypography.labelLarge)),
          FilledButton(
            onPressed: () {
              Navigator.pop(context);
              // TODO: Implement logout
            },
            style: FilledButton.styleFrom(backgroundColor: AppColors.error),
            child: Text('Logout', style: AppTypography.labelLarge),
          ),
        ],
      ),
    );
  }

  void _showDeleteAccountConfirmation() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: Text('Delete Account', style: AppTypography.titleLarge.copyWith(color: AppColors.error)),
        content: Text('This action is irreversible. All your data, projects, and progress will be permanently deleted.', style: AppTypography.bodyMedium),
        actions: [
          TextButton(onPressed: () => Navigator.pop(context), child: Text('Cancel', style: AppTypography.labelLarge)),
          FilledButton(
            onPressed: () {
              Navigator.pop(context);
              // TODO: Implement account deletion
            },
            style: FilledButton.styleFrom(backgroundColor: AppColors.error),
            child: Text('Delete Account', style: AppTypography.labelLarge),
          ),
        ],
      ),
    );
  }
}

class _SectionHeader extends StatelessWidget {
  final String title;
  final Color? color;

  const _SectionHeader({required this.title, this.color});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 12, top: 8),
      child: Text(
        title.toUpperCase(),
        style: AppTypography.overline.copyWith(
          color: color ?? context.colors.onSurfaceVariant,
        ),
      ),
    );
  }
}

class _ThemeSelector extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return DropdownButton<String>(
      value: 'system',
      underline: const SizedBox(),
      items: ['system', 'light', 'dark'].map((theme) {
        return DropdownMenuItem(value: theme, child: Text(theme.capitalize(), style: AppTypography.bodyMedium));
      }).toList(),
      onChanged: (value) {},
    );
  }
}

class _EditorThemeSelector extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return DropdownButton<String>(
      value: 'vs-dark',
      underline: const SizedBox(),
      items: AppConstants.editorThemes.map((theme) {
        return DropdownMenuItem(value: theme, child: Text(theme, style: AppTypography.bodyMedium));
      }).toList(),
      onChanged: (value) {},
    );
  }
}

class _FontSizeSlider extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: 120,
      child: Slider(
        value: 14,
        min: 10,
        max: 24,
        divisions: 14,
        label: '14',
        onChanged: (v) {},
      ),
    );
  }
}

