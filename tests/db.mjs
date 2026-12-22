import {PGlite} from '@electric-sql/pglite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import test from 'node:test'
test('Postgres isolation, concurrency, time, public visibility, showcase and moderation',async()=>{
const db=new PGlite()
const a='11111111-1111-1111-1111-111111111111',b='22222222-2222-2222-2222-222222222222'
await db.exec(`create role anon;create role authenticated; create schema auth;create table auth.users(id uuid primary key);insert into auth.users values('${a}'),('${b}');create function auth.uid() returns uuid language sql as $$select nullif(current_setting('app.uid',true),'')::uuid$$;`)
await db.exec(readFileSync('supabase/setup.sql','utf8'))
const call=async(action,p={})=>(await db.query('select public.ascend($1,$2) as r',[action,JSON.stringify(p)])).rows[0].r
await db.exec(`insert into academy.admins values('${b}');set role anon`)
assert.equal((await call('community')).board.length,0)
await assert.rejects(call('load'))
await db.exec(`set role authenticated;set app.uid='${a}'`)
await assert.rejects(db.query('select * from academy.learners'))
const data={done:Object.fromEntries(Array.from({length:7},(_,i)=>['1.'+i,true])),notes:{1:'private note'}}
await call('save',{rev:0,data})
await assert.rejects(call('save',{rev:0,data}))
await assert.rejects(call('moderate',{id:a,decision:'approve'}))
await call('visibility',{name:'Tester',listed:true})
await call('tick')
await db.exec("reset role;update academy.learners set last_tick=now()-interval '25 seconds';set role authenticated")
await call('tick')
await call('submit',{repo:'https://github.com/user/test',summary:'Project one'})
let pub=await call('community')
assert.equal(pub.board[0].days,1);assert.equal(pub.board[0].projects,1);assert.ok(pub.board[0].week>=25);assert.equal(pub.projects.length,0);assert.ok(!JSON.stringify(pub).includes('private note'))
await db.exec(`set app.uid='${b}'`)
assert.deepEqual((await call('load')).data,{})
await call('moderate',{id:a,decision:'approve'})
assert.equal((await call('community')).projects.length,1)
await call('moderate',{id:a,decision:'block'})
assert.equal((await call('community')).board.length,0)
await db.close()
})
