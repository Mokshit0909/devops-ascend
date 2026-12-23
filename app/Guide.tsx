import {useState} from "react"
import course from './course.json'
function Link({url,title}:{url:string,title:string}){return <a target="_blank" rel="noreferrer" href={url}>{title} ↗</a>}
function Block({text}:{text:string}){return <pre><code>{text}</code></pre>}
const aws='https://aws.amazon.com/education/awseducate/'
const kube='https://killercoda.com/playgrounds/scenario/kubernetes'
const base=`kubectl create namespace ascend
kubectl config set-context --current --namespace=ascend
kubectl create deployment web --image=nginx:alpine
kubectl rollout status deployment/web --timeout=90s`
const examples:Record<string,string>={
3:'try:\n    print(int("offline"))\nexcept ValueError:\n    print("Use digits")',5:'def test_status():\n    assert 200 == 200',0:'name = "Portal"\nprint(name, "online")',1:'status = 503\nif status != 200:\n    print("Investigate")',2:'for status in [200, 503, 200]:\n    print(status)',4:'import time\nprint(time.time())',6:'with open("sample.log", "a") as log:\n    log.write("online\\n")',7:'import re\nprint(bool(re.fullmatch("[a-z]+", "portal")))',8:'class Service:\n    name = "Portal"\nprint(Service.name)',9:'import argparse\np = argparse.ArgumentParser()\np.add_argument("--port", default=8002)\nprint(p.parse_args().port)'}
export default function Guide({day,i,jump}:{day:number,i:number,jump:(n:number)=>void}){
 const d=course.lessons[day-1],cluster=day>=43&&day<=56,cloud=day>=29&&day<=35||day===72
 const week=d.py[1].includes("argparse")?"9":d.py[1].split('/').at(-2)||'0'
 if(i===1)return <section className="guide"><small>Reading · one page</small><p>{d.section}</p><Link url={d.link[1]} title={d.link[0]}/>
 {day===50&&<p><Link url="https://kubernetes.io/docs/concepts/configuration/secret/" title="Secrets · overview"/></p>}
 {day===10&&<p><Link url="https://www.youtube.com/watch?v=RGOj5yH7evk" title="Optional video 1 of 1 · Git and GitHub for Beginners – Crash Course"/> · freeCodeCamp · 00:00–05:00 only. Stop and explain the difference between Git and GitHub.</p>}
 <h3>Why this matters</h3><p>{d.why}</p><details><summary>Page unavailable? Learn here</summary><p>{d.question}</p><p>{d.answer}</p><p>Open Practice lab. Predict what will happen before checking the result.</p></details></section>
 if(i===3)return <section className="guide"><small>Python · {d.py[1].includes("argparse")?"Standard library":"CS50P week "+week}</small><p>{d.python}</p><Link url={d.py[1]} title={d.py[0]}/><p>{d.py[1].includes("argparse")?"Read the first parser example.":"Choose Notes for the week topic."} For a named exercise select Problem Set and then the exercise title. No video or login required for this practice. Stop after the first matching example. Keep coursework private.</p>
 {[6,10,13,16,71,72,73,74,75,76].includes(day)&&<details><summary>CS50P account and exercises</summary><Link url="https://cs50.harvard.edu/python/psets/" title="Problem sets"/><p>Open the assigned set. For submissions follow its setup instructions, sign into GitHub, review the CS50 authorization prompt, and open the course workspace. Use the exercise’s exact filename, run its examples in the terminal, then use the check50 command shown there. Submit only your own work. Skip paid certificates. If sign-in fails, practice locally and leave submission pending.</p></details>}
 {day>2&&<><p>Ubuntu → cd ~/ascend-lab → code . → New File → day{day}.py. Save with Ctrl+S. In Terminal → New Terminal run python3 day{day}.py. If Code is unavailable use nano day{day}.py, Ctrl+O, Enter, Ctrl+X.</p><details><summary>Warm-up if stuck</summary><Block text={examples[week]}/><p>Predict the result. Change one value, rerun and explain the difference. Now solve today’s task independently.</p></details></>}</section>
 if(i===4)return <section className="guide"><small>CampusPulse · placement portal</small><p>{d.project}</p><p>{day===1?'Keep this note on Windows. Tomorrow we create the Linux workspace.':'Use the training folder in VS Code. Save evidence in docs/day'+day+'.md. Include what you changed, what a student would notice and how you checked it. Keep private details out.'}</p><button onClick={()=>jump(15)}>See the API milestone</button></section>
 if(i!==2)return null
 return <section className="guide"><small>Before you begin</small><p>{d.prep}</p>
 {day===2&&<><Link url={d.link[1]} title="Microsoft · WSL setup"/> · <Link url="https://code.visualstudio.com/docs/remote/wsl" title="VS Code with Ubuntu"/></>}
 {day===18&&<Link url="https://docs.docker.com/desktop/setup/install/windows-install/" title="Docker Desktop for Windows"/>}
 {day===36&&<Link url="https://developer.hashicorp.com/terraform/install" title="Install Terraform"/>}
 {day>=3&&!cluster&&!cloud&&day!==71&&<p>For shell commands open Ubuntu and run cd ~/ascend-lab. Use the editor for file contents. Start Docker Desktop for Docker labs. If the folder is missing, revisit Days 2–3.</p>}
 {[11,25,26].includes(day)&&<><Link url="https://docs.github.com/en/get-started/start-your-journey/creating-an-account-on-github" title="Create a GitHub account"/><p>Choose GitHub Free, verify your email and sign in. {day===11?'Open the Skills link under Learn → Start exercise → create your copy. Wait for the README instructions. Use the branch selector to create a branch. Edit README, commit changes, then Pull requests → New → compare your branch to main → Create → Merge.':'Use + → New repository → name it campuspulse-practice. Use only synthetic files and choose a visibility you are comfortable with. Use free hosted minutes only. If billing is requested, stop and run the local exercise on Day 26.'}</p></>}
 {cloud&&<><Link url={aws} title="Optional · AWS Educate"/><p>Select Getting Started with Compute → Register now. Use an accessible email, complete verification and sign in to Educate. Find that course, enrol, open its lab instructions and start the timed lab if enabled. Wait for ready before opening its console. Use only assigned resources, follow the lab checks, then end the lab. Skip any billing prompt. The exercise below works without an account.</p></>}
 {cluster&&<><Link url={kube} title="Killercoda · Kubernetes playground"/><p>Enable JavaScript. Choose free registration, select an offered sign-in provider and finish verification. Return to the playground, start a fresh session and wait for its terminal prompt. Type kubectl get nodes there. Continue only at Ready. Never use a work cluster. Save notes outside the session and close the disposable environment afterwards.</p>{day!==43&&<Block text={base}/>}<details><summary>No session available? Try a paper drill</summary><p>Three replicas requested, two running, one missing. Predict the controller’s next action. Then draw what changes if a Service selector matches none of them. The controller replaces a missing Pod, but correcting the selector is a separate fix. Save this as theory and retry the live lab later.</p></details></>}
 {[71,72].includes(day)&&<><Link url={d.link[1]} title="Optional SkillUp enrolment"/><p>Choose the free enrolment option, create or sign into your account, verify your email if prompted, then open Lesson 01 under your courses. {d.section} Skip paid upgrades.</p></>}
 <h3>Try it</h3><p>{d.lab}</p>
 {d.cmd&&<><p>{d.why}</p><Block text={d.cmd}/></>}
 <details><summary>Check your result & troubleshoot</summary><p>{d.check}</p></details>
 {d.refs.length>0&&<><h3>Replay a step</h3>{d.refs.map(n=><button key={n} onClick={()=>jump(n)}>Day {n} · {course.lessons[n-1].title}</button>)}</>}
 </section>
}

const scenarios=[
 ['PowerShell says Ubuntu is stopped. What happened to the files?','They remain on disk','They were erased','Stopping Linux pauses its processes. Your home folder persists.'],
 ['The browser says connection refused. Which check comes first?','Edit the web page','Look for the listening port','A request must reach a listener before the app can serve a page.'],
 ['The app works directly, but the proxy returns 502. What do you check?','The upstream address and port','The Git branch name','An incorrect upstream prevents the proxy from reaching a healthy API.'],
 ['A test fails before Docker build. What should CI do?','Publish anyway','Stop the build','A failed test blocks the unverified release.'],
 ['The job viewer needs one object. Which permission fits?','Read that object','Manage the bucket','Limit access to the operation and resource actually required.'],
 ['A second Ansible run reports changed=0. Is that expected?','No, rerun as admin','Yes, if the folder exists','An idempotent task leaves a correct state alone.'],
 ['You delete one managed Pod. What recreates it?','The controller','The Service','The controller reconciles the requested replica count.'],
 ['A new Pod is running but unready. Should it receive normal traffic?','Yes','No','Readiness determines eligibility for normal Service traffic.'],
 ['The API responds 200 with no jobs. Which check catches it?','Check for a known sample job','Check only the status','Transport success can hide a broken user experience.'],
 ['The checker fails after one approved restart. What next?','Restart forever','Stop and report evidence','A limit prevents repeated intervention from masking the incident.'],
 ['A certificate is pending. What goes in the portfolio?','Verified lab evidence','An earned badge claim','Document what you actually demonstrated.'],
 ['Which incident result is more useful?','It was fast','Median over five timed trials','State the conditions and sample size so the result can be interpreted.'],
 ['One candidate request returns the wrong listing. What next?','Pause the rollout','Increase candidate traffic','Keep the known good version serving while you investigate.']
]
export function Prediction({week}:{week:number}){
 const [question,a,b,reason]=scenarios[week]
 const [choice,choose]=useState(-1)
 return <article className="guide"><small>Weekly challenge · predict the result</small><h3>{question}</h3>{[a,b].map((x,i)=><button key={x} onClick={()=>choose(i)}>{i+1}. {x}</button>)}{choice>=0&&<p role="status">{choice===week%2?'Correct. ':'Try again. '}{reason}</p>}</article>
}
