"""Shared mastery routes. Production uses existing authentication; local demo overrides identity."""
from fastapi import APIRouter, Depends, HTTPException, Header
from pydantic import BaseModel, Field, ConfigDict
from typing import Any
from app.services.mastery_service import MasteryService
from app.services.mastery_curriculum import GRAPH, ORDER
router=APIRouter()
service=MasteryService()
async def learner(authorization: str | None=Header(default=None)):
 # Resolve the existing JWT and database user lazily: demo never imports production infrastructure.
 from app.core.security import decode_token
 from app.core.database import get_session
 from app.models.user import User
 from sqlalchemy import select
 if not authorization or not authorization.startswith('Bearer '):raise HTTPException(401,'Sign in required')
 async with get_session() as db:
  token=decode_token(authorization[7:])
  if token.type != 'access':raise HTTPException(401,'Access token required')
  result=await db.execute(select(User).where(User.id==token.sub))
  user=result.scalar_one_or_none()
  if not user:raise HTTPException(401,'Account not found')
  return str(user.id)
class Goal(BaseModel):
 target:str='binary-search'
 baseline_id:str|None=None
class Submission(BaseModel):
 assessment_id:str
 answers:dict[str,int]
class ImportBatch(BaseModel):
 attempts:list[dict[str,Any]]=Field(max_length=1000)
def call(fn,*args):
 try:return fn(*args)
 except ValueError as e:raise HTTPException(422,str(e)) from e
@router.get('/concepts')
@router.get('/mastery')
def mastery(student=Depends(learner)):return {'concepts':service.mastery(student),'student_id':student,'demonstration':student.startswith('demo-'),'methodology':{'formula':'100 × (successfulAttempts + 1) / (totalAttempts + 2)','policy':'Earliest attempt per distinct problem. Only single-concept evidence enters scoring; multi-tag evidence is indirect. Repeat questions do not increase mastery.','thresholds':service.thresholds}}
@router.get('/concepts/graph')
def graph(student=Depends(learner)):return {'nodes':service.mastery(student),'edges':[{'source':a,'target':b} for a,b in GRAPH.edges],'order':ORDER}
@router.post('/practice/import')
def ingest(body:ImportBatch,student=Depends(learner)):return call(service.import_attempts,student,body.attempts)
@router.get('/practice/history')
def history(student=Depends(learner)):return service.records(student,'attempt')
@router.get('/root-causes')
def causes(target:str='binary-search',student=Depends(learner)):return call(service.root_causes,student,target)
@router.post('/learning-path/generate')
@router.post('/learning-path/recalculate')
def generate(body:Goal,student=Depends(learner)):return call(service.generate,student,body.target)
@router.get('/learning-path')
def paths(student=Depends(learner)):return service.records(student,'path')
@router.post('/diagnostics/start')
def start(body:Goal,student=Depends(learner)):return call(service.start,student,body.target)
@router.post('/reassessment/start')
def restart(body:Goal,student=Depends(learner)):
 if not body.baseline_id:raise HTTPException(422,'baseline_id required')
 return call(service.start,student,body.target,body.baseline_id)
@router.post('/diagnostics/submit')
@router.post('/reassessment/submit')
def submit(body:Submission,student=Depends(learner)):return call(service.submit,student,body.assessment_id,body.answers)
@router.get('/diagnostics/history')
def assessments(student=Depends(learner)):return service.records(student,'assessment')
@router.get('/learning-impact')
def impact(student=Depends(learner)):return service.impact(student)
@router.post('/learning-interventions')
def intervention(body:Goal,student=Depends(learner)):
 from uuid import uuid4
 from datetime import datetime,timezone
 from app.services.mastery_curriculum import CONCEPTS
 if body.target not in CONCEPTS:raise HTTPException(422,'Unknown concept')
 record={'id':str(uuid4()),'concept':body.target,'activity':'lesson opened','timestamp':datetime.now(timezone.utc).isoformat()}
 service.save(student,'intervention',record);return record
