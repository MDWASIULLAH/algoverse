import 'package:flutter/material.dart';
import 'features/mastery/mastery_screen.dart';
/// Local judging entry point. No Firebase credentials or real account required.
void main() => runApp(MaterialApp(
  title: 'AlgoVerse', debugShowCheckedModeBanner: false,
  theme: ThemeData(colorScheme: ColorScheme.fromSeed(seedColor: const Color(0xffa78bfa), brightness: Brightness.dark), useMaterial3: true),
  home: const MasteryScreen(),
));
