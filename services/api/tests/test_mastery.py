import tempfile, unittest
from pathlib import Path
from app.services.mastery_service import MasteryService
from app.services.mastery_curriculum import GRAPH, QUESTIONS, ORDER
import networkx as nx

class MasteryTests(unittest.TestCase):
 def setUp(self):
  self.temp=tempfile.TemporaryDirectory();self.s=MasteryService(str(Path(self.temp.name)/'test.db'))
 def tearDown(self):self.temp.cleanup()
 def attempts(self,c,success=False):return [dict(id=f'{c}-{i}',problem_id=f'{c}-{i}',concept_tags=[c],first_attempt_success=success,timestamp=f'2026-12-01T00:0{i}:00Z',error_category='wrong-answer') for i in range(5)]
 def test_empty_unassessed(self):self.assertTrue(all(c['status']=='unassessed' and c['score'] is None for c in self.s.mastery('a')))
 def test_formula_and_duplicate_policy(self):
  a=self.attempts('indexing');self.s.import_attempts('a',a);self.assertEqual(self.s.import_attempts('a',a)['imported'],0)
  self.s.import_attempts('a',[{**a[0],'id':'retry','first_attempt_success':True,'timestamp':'2026-12-02T00:00:00Z'}])
  c=next(c for c in self.s.mastery('a') if c['id']=='indexing');self.assertEqual(c['score'],14.29);self.assertEqual(c['observations'],5)
 def test_indirect_and_insufficient(self):
  a=self.attempts('indexing')[:1];self.s.import_attempts('a',a)
  self.assertEqual(next(c for c in self.s.mastery('a') if c['id']=='indexing')['status'],'insufficient evidence')
  a[0]['id']='multi';a[0]['problem_id']='multi';a[0]['concept_tags']=['arrays','boundaries'];self.s.import_attempts('a',a)
  c=next(c for c in self.s.mastery('a') if c['id']=='arrays');self.assertIsNone(c['score']);self.assertEqual(c['indirect_observations'],1)
 def test_graph_and_order(self):
  self.assertGreaterEqual(len(GRAPH),20);self.assertTrue(nx.is_directed_acyclic_graph(GRAPH))
  path=self.s.generate('a','binary-search');order=[s['concept'] for s in path['steps']]
  for a,b in GRAPH.edges:
   if a in order and b in order:self.assertLess(order.index(a),order.index(b))
 def test_weakness_evidence_and_different_learners(self):
  self.s.import_attempts('a',self.attempts('indexing'));self.s.import_attempts('b',self.attempts('indexing',True))
  f=self.s.root_causes('a','binary-search')[0];self.assertEqual(f['concept'],'indexing');self.assertEqual(len(f['attempt_ids']),5);self.assertFalse(f['causal_claim'])
  self.assertNotEqual(self.s.generate('a','binary-search')['steps'],self.s.generate('b','binary-search')['steps'])
 def test_assessment_cycle(self):
  b=self.s.start('a','stack');self.assertTrue(all('answer' not in q for q in b['questions']))
  self.s.submit('a',b['id'],{q['id']:(QUESTIONS[q['concept']][0][2]+1)%3 for q in b['questions']})
  r=self.s.start('a','stack',b['id']);self.assertNotEqual(b['questions'],r['questions'])
  self.s.submit('a',r['id'],{q['id']:QUESTIONS[q['concept']][1][2] for q in r['questions']})
  impact=self.s.impact('a')[0];self.assertEqual(impact['improvement_pp'],100)
  self.assertEqual(next(c for c in self.s.mastery('a') if c['id']=='stack')['score'],50)
  self.assertGreaterEqual(len(self.s.records('a','path')),2)
  with self.assertRaises(ValueError):self.s.submit('a',r['id'],{})
 def test_failed_reassessment_retains_learning(self):
  b=self.s.start('a','stack');self.s.submit('a',b['id'],{q['id']:2 for q in b['questions']})
  r=self.s.start('a','stack',b['id']);self.s.submit('a',r['id'],{q['id']:(QUESTIONS[q['concept']][1][2]+1)%3 for q in r['questions']})
  self.assertIn('stack',[x['concept'] for x in self.s.records('a','path')[-1]['steps']])
 def test_validation_atomic_and_isolation(self):
  with self.assertRaises(ValueError):self.s.import_attempts('a',self.attempts('arrays')+[{'id':'invalid'}])
  self.assertEqual(self.s.records('a','attempt'),[])
  b=self.s.start('a','stack')
  with self.assertRaises(ValueError):self.s.submit('b',b['id'],{})
  with self.assertRaises(ValueError):self.s.start('a','stack','missing')
 def test_mastered_skip_and_persistence(self):
  a=self.attempts('arrays',True)+[{**x,'id':x['id']+'more','problem_id':x['id']+'more'} for x in self.attempts('arrays',True)]
  self.s.import_attempts('a',a)
  self.assertNotIn('arrays',[x['concept'] for x in self.s.generate('a','stack')['steps']])
  self.assertEqual(len(MasteryService(self.s.path).records('a','attempt')),10)
if __name__=='__main__':unittest.main()
