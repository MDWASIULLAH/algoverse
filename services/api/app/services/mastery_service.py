"""Persistent, deterministic mastery service. No model or AI dependency."""
import json, sqlite3, os, uuid
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path
import networkx as nx
from .mastery_curriculum import CONCEPTS, GRAPH, ORDER, QUESTIONS

DEFAULT_THRESHOLDS={'min_observations':3,'weak':40,'strong':70,'mastered':85,'mastered_observations':8}
class MasteryService:
 def __init__(self,path=None,thresholds=None):
  self.path=path or os.getenv('MASTERY_DB',str(Path(__file__).resolve().parents[2]/'mastery.sqlite3'))
  self.thresholds={**DEFAULT_THRESHOLDS,**(thresholds or {})}
  with self.db() as db:
   db.executescript('''CREATE TABLE IF NOT EXISTS mastery_records (student TEXT NOT NULL, kind TEXT NOT NULL, id TEXT NOT NULL, body TEXT NOT NULL, PRIMARY KEY(student,kind,id)); CREATE INDEX IF NOT EXISTS mastery_owner ON mastery_records(student,kind);''')
 @contextmanager
 def db(self):
  connection=sqlite3.connect(self.path,timeout=20)
  try:
   with connection:yield connection
  finally:connection.close()
 def records(self,student,kind):
  with self.db() as db:return [json.loads(r[0]) for r in db.execute('SELECT body FROM mastery_records WHERE student=? AND kind=? ORDER BY rowid',(student,kind))]
 def save(self,student,kind,value):
  with self.db() as db:db.execute('INSERT OR REPLACE INTO mastery_records VALUES(?,?,?,?)',(student,kind,value['id'],json.dumps(value)))
 def import_attempts(self,student,attempts):
  # Validate the entire batch before committing; a duplicate ID never overwrites evidence.
  for a in attempts:
   if not a.get('id') or not a.get('problem_id') or not a.get('concept_tags'):raise ValueError('Attempt ID, problem ID and concept tags required')
   if any(c not in CONCEPTS for c in a['concept_tags']):raise ValueError('Unknown concept')
   if type(a.get('first_attempt_success')) is not bool:raise ValueError('first_attempt_success must be Boolean')
   if not a.get('timestamp'):raise ValueError('Timestamp required')
   datetime.fromisoformat(a['timestamp'].replace('Z','+00:00'))
  count=0
  with self.db() as db:
   for a in attempts:
    body={**a,'student_id':student,'evidence_source':a.get('evidence_source','manual'),'quality':'direct' if len(a['concept_tags'])==1 else 'indirect'}
    count+=db.execute('INSERT OR IGNORE INTO mastery_records VALUES(?,?,?,?)',(student,'attempt',a['id'],json.dumps(body))).rowcount
  self.snapshot(student)
  paths=self.records(student,'path')
  if paths:self.generate(student,paths[-1]['target'])
  return {'imported':count,'duplicates':len(attempts)-count}
 def mastery(self,student):
  unique={}
  for a in sorted(self.records(student,'attempt'),key=lambda a:(a['timestamp'],a['id'])):
   unique.setdefault(a['problem_id'],a)
  result=[];t=self.thresholds
  for c in CONCEPTS.values():
   ev=[a for a in unique.values() if c['id'] in a['concept_tags']]
   direct=[a for a in ev if len(a['concept_tags'])==1];n=len(direct);wins=sum(a['first_attempt_success'] for a in direct)
   score=round(100*(wins+1)/(n+2),2) if n else None
   status='unassessed' if not n else 'insufficient evidence' if n<t['min_observations'] else 'weak' if score<t['weak'] else 'mastered' if score>=t['mastered'] and n>=t['mastered_observations'] else 'strong' if score>=t['strong'] else 'developing'
   result.append({**c,'score':score,'status':status,'observations':n,'indirect_observations':len(ev)-n,'attempt_ids':[a['id'] for a in ev],'errors':list(sorted(set(a.get('error_category','wrong-answer') for a in ev if not a['first_attempt_success'])))})
  return result
 def snapshot(self,student):self.save(student,'mastery_history',{'id':str(uuid.uuid4()),'timestamp':datetime.now(timezone.utc).isoformat(),'concepts':self.mastery(student)})
 def root_causes(self,student,target):
  if target not in CONCEPTS:raise ValueError('Unknown target')
  ancestors=nx.ancestors(GRAPH,target);m={c['id']:c for c in self.mastery(student)}
  findings=[]
  for cid in ORDER:
   if cid not in ancestors or m[cid]['status'] in ['strong','mastered']:continue
   c=m[cid];confirmed=c['status']=='weak'
   findings.append({'concept':cid,'name':c['name'],'certainty':'supported weakness' if confirmed else 'needs assessment','attempt_ids':c['attempt_ids'],'errors':c['errors'],'relationship':nx.shortest_path(GRAPH,cid,target),'reason':f'{c["name"]} supports {CONCEPTS[target]["name"]}. '+(f'{c["observations"]} direct first-attempt observations support a weak estimate.' if confirmed else 'Evidence is insufficient to establish a root cause; assess this prerequisite.'),'causal_claim':False})
  return sorted(findings,key=lambda f:(f['certainty']!='supported weakness',ORDER.index(f['concept'])))
 def generate(self,student,target):
  findings={f['concept']:f for f in self.root_causes(student,target)};m={c['id']:c for c in self.mastery(student)}
  ids=nx.ancestors(GRAPH,target)|{target};steps=[]
  for cid in ORDER:
   if cid not in ids or m[cid]['status']=='mastered':continue
   c=m[cid]
   if cid!=target and c['status']=='strong':continue
   steps.append({'concept':cid,'name':c['name'],'state':'assessment required' if c['status'] in ['unassessed','insufficient evidence'] else 'revision required' if c['status']=='weak' else 'recommended','reason':findings[cid]['reason'] if cid in findings else 'Practice the selected target and verify independent performance.','attempt_ids':c['attempt_ids'],'prerequisites':c['prerequisites'],'activity':c['lesson'],'lab':c['lab'],'practice_problems':[cid+'-baseline',cid+'-transfer'],'estimated_minutes':c['estimated_minutes'],'completion_criteria':'Reach mastered status using at least 8 distinct direct problems and score >=85%.','reassessment_required':True})
  paths=self.records(student,'path');path={'id':str(uuid.uuid4()),'target':target,'version':len(paths)+1,'steps':steps,'timestamp':datetime.now(timezone.utc).isoformat()};self.save(student,'path',path);return path
 def start(self,student,target,baseline_id=None):
  if target not in CONCEPTS:raise ValueError('Unknown target')
  previous=self.records(student,'assessment');base=None
  if baseline_id:
   base=next((a for a in previous if a['id']==baseline_id and a.get('result') and not a.get('baseline_id')),None)
   if not base or base['target']!=target:raise ValueError('Completed matching baseline required')
  ids=base['concepts'] if base else [c for c in ORDER if c in nx.ancestors(GRAPH,target)|{target}]
  form=1 if base else 0
  a={'id':str(uuid.uuid4()),'target':target,'baseline_id':baseline_id,'concepts':ids,'form':form,'questions':[{'id':c+f'-{form}','concept':c,'prompt':QUESTIONS[c][form][0],'options':QUESTIONS[c][form][1],'difficulty':'introductory'} for c in ids]}
  self.save(student,'assessment',a);return a
 def submit(self,student,assessment_id,answers):
  a=next((a for a in self.records(student,'assessment') if a['id']==assessment_id),None)
  if not a:raise ValueError('Assessment not found')
  if a.get('result'):raise ValueError('Assessment already submitted')
  if set(answers)!=set(q['id'] for q in a['questions']):raise ValueError('Answer every question exactly once')
  if any(type(v) is not int or v not in range(3) for v in answers.values()):raise ValueError('Invalid answer choice')
  results=[];attempts=[]
  for q in a['questions']:
   good=answers[q['id']]==QUESTIONS[q['concept']][a['form']][2]
   results.append({'concept':q['concept'],'correct':good,'hint_usage':0})
   attempts.append({'id':a['id']+'-'+q['id'],'problem_id':q['id'],'concept_tags':[q['concept']],'first_attempt_success':good,'timestamp':datetime.now(timezone.utc).isoformat(),'difficulty':'introductory','hint_usage':0,'source_revision':None,'test_results':{'correct':good},'error_category':None if good else 'diagnostic-wrong-answer','evidence_source':'reassessment' if a['baseline_id'] else 'diagnostic'})
  a['result']={'accuracy':round(sum(r['correct'] for r in results)/len(results)*100,2),'concepts':results};self.save(student,'assessment',a)
  self.import_attempts(student,attempts);self.generate(student,a['target']);return a
 def impact(self,student):
  assessments=self.records(student,'assessment');reports=[]
  for a in assessments:
   if not a.get('baseline_id') or not a.get('result'):continue
   b=next(x for x in assessments if x['id']==a['baseline_id']);br=b['result'];ar=a['result']
   reports.append({'id':a['id'],'baseline_id':b['id'],'target':a['target'],'baseline_accuracy':br['accuracy'],'reassessment_accuracy':ar['accuracy'],'improvement_pp':round(ar['accuracy']-br['accuracy'],2),'baseline_errors':sum(not r['correct'] for r in br['concepts']),'reassessment_errors':sum(not r['correct'] for r in ar['concepts']),'concept_changes':[{'concept':r['concept'],'before':br['concepts'][i]['correct'],'after':r['correct']} for i,r in enumerate(ar['concepts'])],'hint_usage':0,'interpretation':'Short-session comparison on alternate questions, not evidence of long-term learning.'})
  return reports
