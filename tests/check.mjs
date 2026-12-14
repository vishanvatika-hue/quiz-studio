import {PGlite} from '@electric-sql/pglite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const db=new PGlite()
try{
await db.exec(`create role anon;create role authenticated; create schema auth; create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql as $$ select current_setting('test.uid')::uuid $$;`)
for(const file of ['setup','seed']) await db.exec(readFileSync('supabase/'+file+'.sql','utf8'))
const id=i=>'00000000-0000-4000-8000-00000000000'+i
await db.exec(`insert into auth.users values ('${id(1)}'),('${id(2)}'); insert into studio.members values(1,'${id(1)}','A'),(2,'${id(2)}','B'); set role authenticated`)
const login=i=>db.exec("set test.uid='"+id(i)+"'")
const rpc=async(q=null,b=null,e=0,f=false)=>(await db.query('select public.quiz_studio($1,$2,$3,$4) as x',[q,b&&JSON.stringify(b),e,f])).rows[0].x.quizzes
await login(3);await assert.rejects(rpc(),/Reviewer access/)
await login(1);await assert.rejects(db.query('select * from studio.reviews'))
const all=await rpc();assert.equal(all.length,10)
for(const q of all){
const items=(await rpc(q.id)).find(x=>x.id===q.id).questions
assert.equal(items.length,10)
for(const x of items){assert.equal(new Set(x.options).size,q.id==='GEO-08'?2:4);assert(x.options.includes(x.answer)&&x.explanation&&x.prompt)}
}
const key=all[0].id, items=(await rpc(key))[0].questions
let b={appeal:4,enjoyment:5,variety:4,fit:5,pacing:4,challenge:4,learning:4,cohesion:5,share:'Yes',again:'Yes',verdict:'Approve',answers:items.map(x=>({id:x.id,choice:x.answer,fit:4,enjoyment:5,difficulty:3,accuracy:'Verified',ambiguous:'No',verdict:'Approve'}))}
await rpc(key,{appeal:4});await assert.rejects(rpc(key,b,0,true),/Newer/)
await assert.rejects(rpc(key,{},1,true),/Missing/)
await rpc(key,b,1,true)
await login(2);assert.equal((await rpc())[0].peer,null)
assert.deepEqual((await rpc(key,b,0,true))[0].peer,b)
await login(1);assert.deepEqual((await rpc())[0].peer,b)
console.log('PASS 100 items, reviewer isolation, conflict handling, validation and mutual reveal')
}catch(e){console.error(e.message,e.where);process.exitCode=1}finally{await db.close()}
