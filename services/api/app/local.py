"""Local mastery API with persistent learner accounts."""
import hashlib, hmac, secrets, time, uuid
from pydantic import BaseModel
from fastapi import FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from app.api.v1.endpoints.mastery import router, learner, service
app=FastAPI(title='AlgoVerse local API')
app.add_middleware(CORSMiddleware,allow_origins=['http://localhost:3000','http://127.0.0.1:3000','http://localhost:3001','http://127.0.0.1:3001'],allow_methods=['*'],allow_headers=['*'])
with service.db() as db: db.executescript('CREATE TABLE IF NOT EXISTS local_accounts (id TEXT PRIMARY KEY,email TEXT UNIQUE NOT NULL,password_hash TEXT NOT NULL,salt TEXT NOT NULL); CREATE TABLE IF NOT EXISTS local_sessions (token_hash TEXT PRIMARY KEY,account_id TEXT NOT NULL,expires INTEGER NOT NULL);')
class Credentials(BaseModel):
 email:str
 password:str
def new_token(db,account):
 token=secrets.token_urlsafe(32); db.execute('INSERT INTO local_sessions VALUES(?,?,?)',(hashlib.sha256(token.encode()).hexdigest(),account,int(time.time())+604800)); return {'access_token':token,'token_type':'bearer'}
@app.post('/api/v1/local-auth/register')
def register(body:Credentials):
 email=body.email.strip().lower()
 if '@' not in email: raise HTTPException(400,'Enter a valid email address')
 if len(body.password)<8: raise HTTPException(400,'Password must have at least 8 characters')
 salt=secrets.token_bytes(16); digest=hashlib.pbkdf2_hmac('sha256',body.password.encode(),salt,260000).hex()
 with service.db() as db:
  account='user-'+uuid.uuid4().hex
  try: db.execute('INSERT INTO local_accounts VALUES(?,?,?,?)',(account,email,digest,salt.hex()))
  except Exception: raise HTTPException(409,'An account already exists for this email')
  return new_token(db,account)
@app.post('/api/v1/local-auth/login')
def account_login(body:Credentials):
 with service.db() as db:
  row=db.execute('SELECT id,password_hash,salt FROM local_accounts WHERE email=?',(body.email.strip().lower(),)).fetchone()
  digest=hashlib.pbkdf2_hmac('sha256',body.password.encode(),bytes.fromhex(row[2]),260000).hex() if row else ''
  if not row or not hmac.compare_digest(digest,row[1]): raise HTTPException(401,'Invalid email or password')
  return new_token(db,row[0])
def demo_learner(authorization:str|None=Header(default=None),x_demo_profile:str=Header(default='demo-ada')):
 if authorization and authorization.startswith('Bearer '):
  key=hashlib.sha256(authorization[7:].encode()).hexdigest()
  with service.db() as db: row=db.execute('SELECT account_id FROM local_sessions WHERE token_hash=? AND expires>?',(key,int(time.time()))).fetchone()
  if not row: raise HTTPException(401,'Session expired. Please sign in again')
  return row[0]
 if x_demo_profile not in ['demo-ada','demo-linus']: raise HTTPException(403,'Local mode only supports demonstration profiles')
 return x_demo_profile
app.dependency_overrides[learner]=demo_learner
app.include_router(router,prefix='/api/v1')
@app.get('/health')
def health(): return {'status':'ok','mode':'local','execution':'requires configured sandbox service'}
