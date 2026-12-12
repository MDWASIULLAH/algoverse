import 'package:flutter/material.dart';
import 'mastery_repository.dart';

class MasteryScreen extends StatefulWidget {
  const MasteryScreen({super.key});
  @override
  State<MasteryScreen> createState() => _MasteryScreenState();
}
class _MasteryScreenState extends State<MasteryScreen> {
  String profile = 'demo-ada', target = 'binary-search';
  late MasteryRepository repository;
  List<dynamic> concepts = [], findings = [], paths = [], impact = [], assessments = [], history = [];
  Map<String, dynamic>? assessment;
  final Map<String, int> answers = {};
  String? error;
  bool busy = false;
  @override
  void initState() { super.initState(); repository = MasteryRepository(profile); load(); }
  @override
  void dispose() { repository.dispose(); super.dispose(); }
  Future<void> load() async {
    if (mounted) setState(() { busy = true; error = null; });
    try {
      final result = await Future.wait([
        repository.get('/mastery'), repository.get('/root-causes?target=$target'),
        repository.get('/learning-path'), repository.get('/learning-impact'),
        repository.get('/diagnostics/history'), repository.get('/practice/history'),
      ]);
      if (mounted) setState(() { concepts = result[0]['concepts']; findings = result[1]; paths = result[2]; impact = result[3]; assessments = result[4]; history = result[5]; });
    } catch (e) { if (mounted) setState(() => error = 'Cannot reach the shared API. Check API_BASE_URL and the server. $e'); }
    finally { if (mounted) setState(() => busy = false); }
  }
  Future<void> run(Future<void> Function() work) async {
    setState(() { busy = true; error = null; });
    try { await work(); await load(); }
    catch (e) { if (mounted) setState(() => error = e.toString()); }
    finally { if (mounted) setState(() => busy = false); }
  }
  Future<void> start(bool reassess) async {
    final baselines = assessments.where((a) => a['target'] == target && a['baseline_id'] == null && a['result'] != null).toList();
    if (reassess && baselines.isEmpty) throw Exception('Complete a baseline first.');
    final result = await repository.post(reassess ? '/reassessment/start' : '/diagnostics/start', {'target': target, if (reassess) 'baseline_id': baselines.last['id']});
    if (mounted) setState(() { assessment = Map<String, dynamic>.from(result); answers.clear(); });
  }
  Widget card(String title, Widget body) => Card(margin: const EdgeInsets.symmetric(vertical: 7), child: Padding(padding: const EdgeInsets.all(18), child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text(title, style: const TextStyle(fontSize: 19, fontWeight: FontWeight.bold)), const SizedBox(height: 10), body])));
  Widget list(List<Widget> children) => ListView(padding: const EdgeInsets.all(18), children: children);
  @override
  Widget build(BuildContext context) {
    final relevant = paths.where((p) => p['target'] == target).toList();
    final steps = relevant.isEmpty ? [] : relevant.last['steps'] as List;
    return DefaultTabController(length: 7, child: Scaffold(
      appBar: AppBar(title: const Text('AlgoVerse · Mastery'), bottom: const TabBar(isScrollable: true, tabs: [Tab(text: 'Mastery'), Tab(text: 'Concept map'), Tab(text: 'Weaknesses'), Tab(text: 'Path'), Tab(text: 'Assessment'), Tab(text: 'Impact'), Tab(text: 'History')])),
      body: Column(children: [
        Padding(padding: const EdgeInsets.all(12), child: Column(children: [
          const Text('Find the weakness. Master the concept.', style: TextStyle(fontWeight: FontWeight.bold)),
          const Text('DEMONSTRATION PROFILES · shared with the website'),
          Wrap(spacing: 15, children: [DropdownButton<String>(value: profile, items: const [DropdownMenuItem(value: 'demo-ada', child: Text('Ada')), DropdownMenuItem(value: 'demo-linus', child: Text('Linus'))], onChanged: busy ? null : (v) { if(v == null) return; repository.dispose(); setState(() { profile = v; assessment = null; answers.clear(); }); repository = MasteryRepository(profile); load(); }),
            DropdownButton<String>(value: target, items: ['binary-search','stack','recursion','trees','bfs','dp'].map((v) => DropdownMenuItem(value: v, child: Text(v))).toList(), onChanged: busy ? null : (v) { if(v == null) return; setState(() { target = v; assessment = null; }); load(); }), IconButton(onPressed: busy ? null : load, icon: const Icon(Icons.refresh))]),
        ])),
        if(busy) const LinearProgressIndicator(),
        if(error != null) Padding(padding: const EdgeInsets.all(12), child: Text(error!, style: const TextStyle(color: Colors.redAccent))),
        Expanded(child: TabBarView(children: [
          list([card('Scoring methodology', const Text('100 × (successes + 1) / (distinct direct problems + 2). Earliest attempts only; multi-tag evidence is indirect. Under 3 observations is insufficient evidence.')),
            ...concepts.map((c) => card(c['name'], Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text('${c['score'] ?? '—'}% · ${c['status']}'), Text('${c['observations']} direct observations'), LinearProgressIndicator(value: ((c['score'] ?? 0) as num).toDouble() / 100)])))]),
          list(concepts.map((c) => card(c['name'], Text('${c['description']}\nPrerequisites: ${(c['prerequisites'] as List).join(' → ')}\n${c['status']}'))).toList()),
          list([const Text('Hypotheses are not proven causes.'), ...findings.map((f) => card(f['name'], Text('${f['certainty']}\n${f['reason']}\nEvidence: ${(f['attempt_ids'] as List).join(', ')}')))]),
          list([FilledButton(onPressed: busy ? null : () => run(() async { await repository.post('/learning-path/generate', {'target': target}); }), child: const Text('Recalculate path')),
            ...steps.map((s) => card(s['name'], Text('${s['state']}\n${s['reason']}\n${s['activity']}\n${s['completion_criteria']}\nEvidence: ${(s['attempt_ids'] as List).join(', ')}'))),
            const Text('Open the same profile on the website for interactive 3D interventions.')]),
          list([Wrap(spacing: 10, children: [FilledButton(onPressed: busy ? null : () => run(() => start(false)), child: const Text('Baseline')), OutlinedButton(onPressed: busy ? null : () => run(() => start(true)), child: const Text('Reassessment'))]),
            if (assessment != null && assessment!['result'] == null) ...[
              ...(assessment!['questions'] as List).map((q) => card(q['prompt'], Column(children: List<Widget>.generate((q['options'] as List).length, (i) => RadioListTile<int>(value: i, groupValue: answers[q['id']], title: Text(q['options'][i]), onChanged: busy ? null : (v) => setState(() => answers[q['id']] = v!)))))),
              FilledButton(onPressed: busy || answers.length != (assessment!['questions'] as List).length ? null : () => run(() async { final result = await repository.post('/diagnostics/submit', {'assessment_id': assessment!['id'], 'answers': answers}); setState(() => assessment = Map<String, dynamic>.from(result)); }), child: const Text('Record first attempt')),
            ],
            if(assessment?['result'] != null) card('Recorded result', Text('${assessment!['result']['accuracy']}% accuracy. The shared learning path is updated.'))]),
          list([if(impact.isEmpty) const Text('Complete a baseline and alternate reassessment.'), ...impact.map((r) => card('${r['improvement_pp']} percentage points', Text('Baseline: ${r['baseline_accuracy']}%\nReassessment: ${r['reassessment_accuracy']}%\n${r['interpretation']}')))]),
          list([if(history.isEmpty) const Text('No attempts yet. Import a labeled sample on the website or take a diagnostic.'), ...history.map((a) => card(a['problem_id'], Text('${a['first_attempt_success'] == true ? 'Success' : 'Failed'} · ${a['evidence_source']}\n${a['id']}')))]),
        ])),
      ]),
    ));
  }
}
