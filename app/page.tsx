'use client'
import {useState,useRef,useEffect} from 'react'
import {createClient} from '@supabase/supabase-js'
import {Mountain,House,Map,ChartNoAxesCombined,Trophy,Medal,FolderGit2,MessagesSquare,ShieldCheck,UserCircle,BookOpen,Terminal,CodeXml,FlaskConical,NotebookPen,Clock,Play,Pause,ChevronDown,Check,Sun,Moon,Menu,Download,Upload,Flag,Timer,ArrowUpRight,ChevronLeft,ChevronRight,Star,Award} from 'lucide-react'
import Guide,{Prediction} from './Guide'
import course from './course.json'
const {topics,lessons}=course
const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
const db=url&&key?createClient(url,key):null
const nav=['Today','Learning path','Analytics','Leaderboard','Weekly leagues','Project showcase','Interview arena','Credentials','Journal','Profile','Admin']
const icons=[House,Map,ChartNoAxesCombined,Trophy,Medal,FolderGit2,MessagesSquare,Award,NotebookPen,UserCircle,ShieldCheck]
const names=['Recall','Learn','Practice lab','Python','Project','Knowledge check','Prepare']
const symbols=[Star,BookOpen,Terminal,CodeXml,FolderGit2,FlaskConical,Flag]
const iso=()=>new Date().toISOString().slice(0,10)
type Flags=Record<string,boolean>
type Data={done:Flags,notes:Record<string,string>,ratings:Record<string,string>,cert:Flags,start:string,name:string,activity:Record<string,number>,busy:boolean}
const empty=():Data=>({done:{},notes:{},ratings:{},cert:{},start:iso(),name:'Learner',activity:{},busy:false})
type Row={id:string,name:string,time:number,week:number,tasks:number,projects:number,days:number,repo:string,summary:string,approved:boolean,blocked:boolean}
type Profile={admin?:boolean,people?:Row[],activity?:Record<string,number>,name?:string,listed?:boolean,repo?:string,approved?:boolean}
const duration=(s:number)=>s<60?s+'s':Math.floor(s/3600)+'h '+Math.floor(s%3600/60)+'m'
const pad=(n:number)=>String(n).padStart(2,'0')
const date=(s:string,n:number)=>new Date(Date.parse(s)+n*86400000).toISOString().slice(0,10)
const label=(s:string)=>new Date(s).toLocaleDateString('en-GB',{month:'short',day:'numeric',timeZone:'UTC'})
const qbank=lessons.filter(x=>!x.revision)
const badge=(t:number)=>t>=18000?'Summit':t>=7200?'Ridge':'Basecamp'
const blank={board:[] as Row[],projects:[] as Row[],tips:{} as Record<string,string>}
async function rpc(action:string,payload:object={}){
 if(!db)throw Error('Cloud features need a configured Supabase project.')
 const {data,error}=await db.rpc('ascend',{action,payload});if(error)throw Error(error.message);return data
}
function Peaks(){return <svg viewBox="0 0 620 300" preserveAspectRatio="xMaxYMax slice" aria-hidden="true" className="peaks">
<defs><linearGradient id="sky" x2="0" y2="1"><stop stopColor="#302952"/><stop offset=".68" stopColor="#ac79bc"/><stop offset="1" stopColor="#f3ab91"/></linearGradient><linearGradient id="rock" x2=".5" y2="1"><stop stopColor="#aa99f2"/><stop offset="1" stopColor="#433678"/></linearGradient></defs>
<path fill="url(#sky)" d="M0 0H620V300H0z"/><circle cx="453" cy="115" r="65" fill="#ffdeb0"/>
{Array.from({length:46},(_,i)=><circle key={i} cx={i*127%617} cy={i*43%145} r={i%4===0?1.4:.65} fill="white" opacity=".6"/>)}
<path fill="#8563a9" d="M0 220L170 115 250 186 334 123 450 204 563 129 620 172V300H0"/>
<path fill="#50417c" d="M0 230L165 165 208 200 310 158 399 217 489 161 509 170 620 91V300H0"/>
<path fill="url(#rock)" d="M78 300L237 172 274 164 370 65 421 139 447 157 481 215 604 300"/>
<path fill="#302957" d="M370 65L421 139 447 157 481 215 604 300H342L390 241 352 203 380 167 353 137Z"/>
<path fill="#e2d7ff" d="M275 164L370 65 421 139 386 116 373 119 365 99 334 151 335 127 305 162 316 140Z"/>
<path fill="#5a4b91" d="M208 240L332 154 296 207 323 192 265 272Z"/>
<path fill="#211e41" d="M0 244L165 219 210 231 302 215 373 270 523 200 560 193 620 150V300H0"/>
<path fill="#14162e" d="M0 212L219 263 327 250 422 279 620 211V300H0"/>
<path stroke="#e9ecff" strokeWidth="2" d="M370 66V28"/><path fill="#a2ffde" d="M371 28l31 8-31 9Z"/>
</svg>}
export default function Page(){
const [s,set]=useState(empty),[user,U]=useState(''),[ready,R]=useState(false),[me,M]=useState<Profile>({}),[pub,P]=useState(blank)
const [v,V]=useState(0),[day,D]=useState(1),[open,O]=useState(0),[run,F]=useState(false),[seconds,T]=useState(0),[msg,B]=useState(''),[light,L]=useState(false),[menu,N]=useState(false),[sort,S]=useState('XP'),[question,Q]=useState(0),[show,H]=useState(false),[answer,A]=useState(''),[search,W]=useState(''),[saving,Y]=useState('')
const rev=useRef(0),pending=useRef<Data|null>(null),writing=useRef(false),last=useRef(Date.now())
const d=lessons[day-1],checked=(n:number,k:number)=>!!s.done[n+'.'+k],count=(n:number)=>names.filter((_,k)=>checked(n,k)).length
const done=lessons.filter(x=>count(x.day)===7).length, projects=lessons.filter(x=>checked(x.day,4)).length,points=Object.values(s.done).filter(Boolean).length*20+60*done
const activity=user?me.activity||{}:s.activity,total=Object.values(activity).reduce((a,b)=>a+b,0)
const current=Math.max(1,Math.min(90,1+(Date.parse(iso())-Date.parse(s.start))/86400000))
const loadCommunity=()=>{if(db)rpc('community').then(P).catch(e=>B(e.message))}
function go(i:number){V(i);N(false);window.scrollTo(0,0);if([3,4,5].includes(i))loadCommunity()}
function jump(i:number){D(i);O(0);go(0)}
async function flush(){
 if(writing.current||!user)return
 writing.current=true
 try{while(pending.current){const data=pending.current;pending.current=null;const r=await rpc('save',{data,rev:rev.current});rev.current=r.rev}Y('Synced')}
 catch(e){B(String(e));Y('Unsynced · export a backup')}finally{writing.current=false}
}
function change(data:Data){
 set(data)
 if(user){pending.current=data;Y('Saving…');void flush()}
 else try{localStorage.setItem('ascend-guest',JSON.stringify(data))}catch{B('Storage unavailable. Export a backup before leaving.')}
}
async function act(action:string,payload:object={}){
 try{const r=await rpc(action,payload);M(prev=>({...prev,...r}));loadCommunity();B('Saved')}catch(e){B(String(e))}
}
useEffect(()=>{
 async function boot(){
 try{
 const account=db?(await db.auth.getSession()).data.session?.user:null
 let data=empty()
 if(account){U(account.id);const r=await rpc('load');M(r);rev.current=r.rev;data={...data,...r.data}}
 else{data={...data,...JSON.parse(localStorage.getItem('ascend-guest')||'{}')};localStorage.setItem('ascend-guest',JSON.stringify(data))}
 set(data);D(lessons.find(x=>names.some((_,i)=>!data.done[x.day+'.'+i]))?.day||90);R(true);loadCommunity()
 }catch(e){U('');B('Could not load progress. Check your connection or browser storage, then retry.');R(false)}}
 void boot()
 function reset(){last.current=Date.now()}
 const events=['pointerdown','keydown','scroll','mousemove','touchstart'];events.forEach(e=>window.addEventListener(e,reset))
 return()=>events.forEach(e=>window.removeEventListener(e,reset))
},[])
useEffect(()=>{
 if(!run)return
 last.current=Date.now()
 function tick(){if(user)rpc('tick').then(r=>M(m=>({...m,activity:r.activity}))).catch(e=>{F(false);B(e.message)})}
 tick();let n=0,prev=Date.now()
 const id=setInterval(()=>{
 const now=Date.now()
 if(document.hidden||now-last.current>120000||now-prev>4000){F(false);B('Focus paused while inactive. Resume when ready.');return}
 prev=now;T(t=>t+1);n++
 if(user){if(n%20===0)tick()}
 else set(old=>{const updated={...old,activity:{...old.activity,[iso()]:(old.activity[iso()]||0)+1}};try{localStorage.setItem('ascend-guest',JSON.stringify(updated))}catch{}return updated})
 },1000)
 const hide=()=>{if(document.hidden){F(false);B('Focus paused while away.')}};document.addEventListener('visibilitychange',hide)
 return()=>{clearInterval(id);document.removeEventListener('visibilitychange',hide);if(n%20)tick()}
},[run,user])
async function auth(form:FormData,signup:boolean){
 if(!db)return
 const args={email:String(form.get('email')),password:String(form.get('password'))}
 try{const r=signup?await db.auth.signUp(args):await db.auth.signInWithPassword(args)
 if(r.error)B(r.error.message);else if(r.data.session)location.reload();else B('Check your inbox to confirm your email, then sign in.')}catch{B('Could not reach sign-in. Check your connection and retry.')}
}
const weekDays=Array.from({length:7},(_,i)=>date(iso(),i-6))
const rank=(r:Row)=>v===4?r.week:sort==='Time'?r.time:sort==='Project'?r.projects:sort==='Days'?r.days:r.tasks*20+r.days*60
const board=pub.board.filter(r=>v!==4||r.week>0).sort((a,b)=>rank(b)-rank(a))
const daily=[day===1?'Draw the path from a code change to a user. Where could a release fail?':'Explain '+lessons[day-2].title+' from memory. Write one command or decision you remember.',d.section,d.lab,d.python,d.project,d.question,day<90?lessons[day].title+' · '+lessons[day].prep:'Export your progress and write your next 30-day goal.']
const mins=s.busy?[5,15,18,10,7,3,2]:[10,35,50,35,35,10,5]
const q=qbank[question]
const communityNote=!db?'This build runs in guest mode. Shared features require Supabase setup.':!user?'Sign in to participate. Only opted-in handles appear in rankings.':'Rankings use voluntary progress and estimated focus time. Manage visibility in Profile.'
function exportFile(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({...s,activity})],{type:'application/json'}));a.download='ascend-progress.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
return <div className={'shell '+(light?'light':'')}>
<aside className={menu?'visible':''}><button className="brand" onClick={()=>go(0)}><Mountain size={31} strokeWidth={2.6}/>DevOps Ascend</button>
{nav.map((name,i)=>i===10&&!me.admin?null:<div key={i}>{[0,3,7].includes(i)&&<small>{i===0?'Workspace':i===3?'Community':'Personal'}</small>}<button className={v===i?'active':''} onClick={()=>go(i)}>{(()=>{const Icon=icons[i];return <Icon size={18}/>})()}{name}</button></div>)}
<button className="account" onClick={()=>go(9)}><b>{(me.name||s.name||'L')[0]}</b><span>{me.name||s.name}<em>{user?saving||'Cloud account':'Guest · local progress'}</em></span></button></aside>
<main><header><button aria-label="Open navigation" className="mobile" onClick={()=>N(!menu)}><Menu/></button><strong>{nav[v]}</strong><span className="grow"/><button className="login" onClick={()=>go(9)}>{user?'Account':db?'Sign in / Register':'Guest mode'}</button><button title="Change theme" onClick={()=>L(!light)}><Sun size={19}/></button><button className="timer" onClick={()=>F(!run)}>{run?<Pause size={15}/>:<Play size={15}/>} {run?'Pause':seconds?'Resume':'Focus'} · {pad(Math.floor(seconds/60))}:{pad(seconds%60)}</button></header>
{menu&&<button className="veil" aria-label="Close menu" onClick={()=>N(false)}/>}
<section>{msg&&<button className="notice" onClick={()=>B('')}>{msg} ×</button>}
{!ready?<p>{msg?<button onClick={()=>location.reload()}>Retry loading academy</button>:'Opening academy…'}</p>:<>
{v===0&&<>
<div className="hero"><Peaks/><div className="heroText"><small>Week {pad(d.week+1)} &nbsp; / &nbsp; Day {pad(day)} of 90</small><h1>{d.title}</h1><p>{topics[d.week]}</p><div className="flex items-center gap-3"><button className="primary" onClick={()=>{O(Math.max(0,names.findIndex((_,i)=>!checked(day,i))));document.getElementById('plan')?.scrollIntoView({behavior:'smooth'})}}><Play size={16} fill="currentColor"/>{count(day)?'Resume mission':'Start mission'}</button><span className="flex gap-2 items-center"><Clock size={16}/>{s.busy?'60 min':'3 hours'}</span></div></div></div>
<div className="stats">{[[Flag,'Days complete',done+' / 90'],[Timer,'Focus time',duration(total)],[Star,'Total XP',points],[FolderGit2,'Project tasks',projects+' / 90']].map(([I,t,value]:any)=><article key={t}><I size={19}/><span>{t}<strong>{value}</strong></span></article>)}</div>
<div className="columns"><div id="plan"><div className="row"><h2>Today’s mission</h2><button onClick={()=>change({...s,busy:!s.busy})}>{s.busy?'Use 3 hours':'Use 60 min'}</button></div>
{pub.tips[day]&&<article>{pub.tips[day]}</article>}
{names.map((title,i)=>{const Icon=symbols[i];const link=i===1?d.link:i===3?d.py:null;return <article className="task" key={day+'-'+i}><div className="row"><input type="checkbox" aria-label={'Complete '+title} checked={checked(day,i)} onChange={()=>change({...s,done:{...s.done,[day+'.'+i]:!checked(day,i)}})}/><button onClick={()=>O(open===i?-1:i)} aria-expanded={open===i}><Icon size={18}/>{title}<em className="ml-auto">{mins[i]} min</em><ChevronDown size={15}/></button></div>
{open===i&&<div className="body">{i>=1&&i<=4?<Guide day={day} i={i} jump={jump}/>:<p>{daily[i]}</p>}{i===5&&<details><summary>Check your answer</summary>{d.answer}</details>}{i===6&&day<90&&<button onClick={()=>jump(day+1)}>Preview next day</button>}</div>}</article>})}
<div className="row"><button disabled={day<=1} onClick={()=>jump(day-1)}><ChevronLeft/>Previous</button><button onClick={()=>jump(current)}>Calendar day</button><button disabled={day===90} onClick={()=>jump(day+1)}>Next<ChevronRight/></button></div></div>
<div><article><small>Windows · Guided practice</small><h3>{s.name}, your {s.busy?'one-hour session':'6–9 AM session'}</h3><p>CampusPulse · Can students still see the vacancy after a release?</p><button onClick={()=>go(5)}>View project milestones →</button></article><article><small>Daily progress</small><h2>{count(day)} of 7 tasks</h2><progress value={count(day)} max="7"/><p>{d.prep}</p></article>
<article><small>Week {pad(d.week+1)}</small>{lessons.filter(x=>x.week===d.week).map(x=><button key={x.day} className={'lesson '+(x.day===day?'active':'')} onClick={()=>jump(x.day)}><b>{count(x.day)===7?'✓':pad(x.day)}</b>{x.title}</button>)}</article>
<Prediction key={d.week} week={d.week}/><article><h3>Lab notes</h3><textarea placeholder="Commands, errors and evidence" value={s.notes[day]||''} onChange={e=>change({...s,notes:{...s.notes,[day]:e.target.value}})}/><em>Private to your progress. Omit secrets.</em></article></div></div></>}
{v!==0&&<h1>{nav[v]}</h1>}
{v===1&&<><p>90 days · Start {label(s.start)} · Finish {label(date(s.start,89))}</p><input placeholder="Search lessons" value={search} onChange={e=>W(e.target.value)}/>{topics.map((t,i)=><details key={i} open={search?true:i===d.week}><summary>Week {pad(i+1)} · {t}</summary>{lessons.filter(l=>l.week===i&&(l.title+t).toLowerCase().includes(search.toLowerCase())).map(l=><button className="lesson" key={l.day} onClick={()=>jump(l.day)}>{pad(l.day)} · {l.title}<em className="ml-auto">{count(l.day)}/7</em></button>)}</details>)}</>}
{v===2&&<><p>{duration(total)} studied · {done} days complete · {projects} project tasks · Level {1+Math.floor(points/500)}</p><article><h2>Last seven days · UTC</h2><div className="chart">{weekDays.map(x=><div key={x}><em>{duration(activity[x]||0)}</em><i style={{height:3+140*(activity[x]||0)/Math.max(1,...weekDays.map(y=>activity[y]||0))}}/>{label(x)}</div>)}</div><p>Focus time counts visible, active sessions. Switching tabs or remaining idle for two minutes pauses the clock. External labs are excluded.</p></article>{topics.map((t,i)=>{const a=lessons.filter(l=>l.week===i),n=a.reduce((sum,x)=>sum+count(x.day),0);return <article key={t}>{t} · {n}/{a.length*7} tasks<progress max={a.length*7} value={n}/></article>})}</>}
{(v===3||v===4)&&<><p>{communityNote}</p>{v===3?<div className="flex gap-2 flex-wrap">{['XP','Time','Days','Project'].map(x=><button key={x} className={sort===x?'primary':''} onClick={()=>S(x)}>{x}</button>)}</div>:<p>Weekly time resets Monday at 00:00 UTC. Basecamp starts at 0, Ridge at 2 hours and Summit at 5 hours.</p>}
<article className="overflow-x-auto"><table><thead><tr>{['Rank','Learner',v===4?'Week':'Focus','Days','Project tasks',v===4?'League':'XP'].map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{board.map((r,i)=><tr key={i}><td>{i+1}</td><td>{r.name}</td><td>{duration(v===4?r.week:r.time)}</td><td>{r.days}/90</td><td>{r.projects}/90</td><td>{v===4?badge(r.week):r.tasks*20+r.days*60}</td></tr>)}</tbody></table>{!board.length&&<p>No ranked sessions yet.</p>}</article><button onClick={()=>go(9)}>Manage participation</button></>}
{v===5&&<><p>Your project · {projects}/90 daily deliverables</p><progress max="90" value={projects}/><article><h2>CampusPulse · placement portal reliability</h2><p>Keep a demo vacancy visible during a release. Monitor the job listing, catch three failed checks and rehearse a human-approved rollback. Use synthetic data only.</p>{[1,15,19,25,43,58,66,87,90].map(n=><button className="lesson" key={n} onClick={()=>jump(n)}>Day {n} · {lessons[n-1].title}</button>)}<button onClick={()=>jump(lessons.find(x=>!checked(x.day,4))?.day||90)}>Continue project</button></article>
{user&&me.name?<article><h2>Submit for public review</h2><form onSubmit={e=>{e.preventDefault();void act('submit',Object.fromEntries(new FormData(e.currentTarget)))}}><input required type="url" name="repo" placeholder="https://github.com/owner/repo"/><textarea required name="summary" minLength={8} maxLength={250} placeholder="What did you measure or improve?"/><button className="primary">Submit with public handle</button></form>{me.repo&&<><p>{me.approved?'Approved':'Awaiting approval'} · {me.repo}</p><button onClick={()=>act('withdraw')}>Withdraw</button></>}</article>:<button onClick={()=>go(9)}>Set up a profile to submit</button>}
<h2>Community projects</h2>{!pub.projects.length&&<p>No approved projects yet.</p>}{pub.projects.map((r,i)=><article key={i}><a href={r.repo} target="_blank" rel="noreferrer">{r.repo}</a><p>{r.name} · {r.summary}</p></article>)}</>}
{v===6&&<><p>{Object.values(s.ratings).filter(x=>x==='Ready').length} of {qbank.length} ready · self-assessed</p><article><small>{topics[q.week]}</small><h2>{q.question}</h2><textarea value={answer} onChange={e=>A(e.target.value)} placeholder="Explain your approach out loud, then write your answer."/><button onClick={()=>H(true)}>Reveal answer</button>{show&&<><p>{q.answer}</p><div className="flex gap-2">{['Practice','Ready'].map(x=><button className={s.ratings[question]===x?'primary':''} key={x} onClick={()=>change({...s,ratings:{...s.ratings,[question]:x}})}>{x}</button>)}</div></>}</article>
<div className="row"><button onClick={()=>{Q((question+1)%qbank.length);H(false);A('')}}>Next question</button><button onClick={()=>jump(q.day)}>Practice lab</button></div>
{qbank.map((x,i)=><button className="lesson" key={i} onClick={()=>{Q(i);A('');H(false);window.scrollTo(0,0)}}>{pad(i+1)} · {x.question}<em className="ml-auto">{s.ratings[i]}</em></button>)}</>}
{v===7&&<>{[71,29,76].map(n=><article key={n}><a href={n===76?'https://cs50.harvard.edu/python/certificate/':lessons[n-1].link[1]}>{['DevOps course certificate','AWS Educate badge','CS50P course certificate'][[71,29,76].indexOf(n)]}</a><p>Complete the provider’s current requirements and verify your credential there. Skip paid upgrades.</p><label><input type="checkbox" checked={!!s.cert[n]} onChange={()=>change({...s,cert:{...s.cert,[n]:!s.cert[n]}})}/> Earned and verified</label><button onClick={()=>jump(n)}>Open lesson</button></article>)}</>}
{v===8&&<><p>Record the symptom, evidence, root cause, fix and verification. Leave out sensitive information.</p><article><h2>Day {day}</h2><textarea value={s.notes[day]||''} onChange={e=>change({...s,notes:{...s.notes,[day]:e.target.value}})}/></article>{lessons.filter(x=>s.notes[x.day]).map(x=><article key={x.day}><button onClick={()=>jump(x.day)}>Day {x.day} · {x.title}</button><p className="whitespace-pre-wrap">{s.notes[x.day]}</p></article>)}</>}
{v===9&&<>{!db?<article>Guest mode is available. To enable accounts, the site owner needs to connect Supabase.</article>:!user?<article><h2>Join the academy</h2><p>Guest and account histories are separate. Use export and import to move progress.</p><form onSubmit={e=>{e.preventDefault();void auth(new FormData(e.currentTarget),(e.nativeEvent as SubmitEvent).submitter?.id==='register')}}><input name="email" type="email" required aria-label="Email" autoComplete="email" placeholder="Email"/><input name="password" type="password" required minLength={8} aria-label="Password" placeholder="Password · minimum 8 characters"/><div className="flex gap-3"><button className="primary">Sign in</button><button id="register">Register</button></div></form></article>:<article><h2>Public participation</h2><p>Rankings show your handle, activity time and progress. Notes and email stay private. Changing your handle sends any approved project back for review.</p><form onSubmit={e=>{e.preventDefault();const data=new FormData(e.currentTarget);void act('visibility',{name:data.get('name'),listed:data.has('listed')})}}><input name="name" defaultValue={me.name||''} placeholder="Public handle" required pattern="[a-zA-Z0-9_\\-]{3,24}"/><label><input type="checkbox" name="listed" defaultChecked={!!me.listed}/> Show me on leaderboards</label><button className="primary">Save visibility</button></form><button disabled={saving==='Saving…'} onClick={async()=>{await db.auth.signOut();location.reload()}}>Sign out</button></article>}
<article><h2>Learning settings</h2><label>Display name<input maxLength={30} value={s.name} onChange={e=>change({...s,name:e.target.value})}/></label><label>Day 1 · UTC<input type="date" min="2000-01-01" max="2099-12-31" value={s.start} onChange={e=>{if(e.target.value&&e.target.validity.valid)change({...s,start:e.target.value})}}/></label><p>{user?'Account progress syncs to Supabase.':'Progress stays in this browser. Export it before switching devices or signing in.'}</p>
<button onClick={exportFile}><Download/> Export progress</button>
<label className="flex items-center gap-2 cursor-pointer"><Upload/> Import backup<input hidden type="file" accept=".json" onChange={async e=>{try{const file=e.target.files?.[0];if(!file)return;const x=JSON.parse(await file.text());if(!x.done&&x.checks){x.done={};for(const [n,row] of Object.entries(x.checks))['review','learn','lab','python','project','quiz','prep'].forEach((k,i)=>{x.done[n+'.'+i]=!!(row as Flags)[k]});x.start=x.startDate||iso()}
if(!x.done||typeof x.name!=='string'||!/^20\d\d-\d\d-\d\d$/.test(x.start)||isNaN(Date.parse(x.start))||Object.values(x.notes||{}).some(t=>typeof t!=='string'))throw Error()
const safe=empty();safe.start=x.start;safe.name=x.name;safe.notes=x.notes||{}
for(const k of Object.keys(x.done))if(/^([1-9]|[1-8][0-9]|90)[.][0-6]$/.test(k))safe.done[k]=x.done[k]===true
for(const k of Object.keys(x.ratings||{}))if(['Ready','Practice'].includes(x.ratings[k]))safe.ratings[k]=x.ratings[k]
for(const k of Object.keys(x.cert||{}))safe.cert[k]=x.cert[k]===true
if(!user)for(const k of Object.keys(x.activity||{}))if(Number.isFinite(x.activity[k]))safe.activity[k]=x.activity[k]
if(confirm('Replace current progress and notes? Account focus time stays server-managed.'))change(safe)}catch{B('Invalid backup')}}}/></label></article>

</>}
{v===10&&me.admin&&<><article><h2>Lesson guidance</h2><form onSubmit={e=>{e.preventDefault();void act('tip',Object.fromEntries(new FormData(e.currentTarget)))}}><input type="number" min="1" max="90" name="day" defaultValue={day} required/><textarea name="body" placeholder="Public lesson note · blank to clear" maxLength={600}/><button>Publish note</button></form></article><h2>Moderation · {me.people?.length||0} handles</h2>{me.people?.map(r=><article key={r.id}><strong>{r.name} · {r.blocked?'Hidden':r.approved?'Approved':r.repo?'Pending':'No submission'}</strong><p><a href={r.repo} target="_blank" rel="noreferrer">{r.repo}</a> {r.summary}</p><div className="flex gap-2">{['approve','hide','block'].map(decision=><button key={decision} disabled={decision==='approve'&&!r.repo} onClick={()=>act('moderate',{id:r.id,decision})}>{decision==='block'?'Hide all public activity':decision==='hide'?'Unblock / hide project':'Approve project'}</button>)}</div></article>)}</>}
</>}</section></main></div>}
