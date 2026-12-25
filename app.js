const $ = id=>document.getElementById(id)
const key='smart-study-v1'
const localDay=()=>new Date().toLocaleDateString('sv-SE')
let today=localDay(), selected=0, editing
let state=JSON.parse(localStorage.getItem(key)) || {goals:[],log:[],capacity:4}
const count=id=>state.log.filter(l=>l.id===id).length
const fmt=(date,options)=>new Date(date+'T12:00:00').toLocaleDateString('en-GB',options)
const short=date=>fmt(date,{day:'numeric',month:'short'})
const hours=n=>n*0.5+' h'
const escapeText=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;')
const priority=['','Low','Medium','High']
for(let i=1;i<=16;i++) $('capacity').add(new Option(hours(i)+' / day',i))
$('capacity').onchange=e=>{state.capacity=Number(e.target.value);save()}
function save(){
  localStorage.setItem(key, JSON.stringify(state))
  render()
}
function render(){
  const days=schedule(state,today)
  const day=days[selected]
  const completed=days[0].done.length
  const total=completed+days[0].slots.length
  const pct=total?Math.round(100*completed/total):0
  const weekly=state.log.filter(l=>l.date>=shift(today,-6)&&l.date<=today).length
  $('capacity').value=state.capacity
  $('today').textContent=fmt(today,{weekday:'long',day:'numeric',month:'long'})
  $('headline').textContent=!state.goals.length?'Plan your first study session':days[0].slots.length?hours(days[0].slots.length)+' left today':'All clear for today'
  $('summary').textContent=completed+' of '+total+' sessions done today  ·  '+hours(weekly)+' studied in the last 7 days'
  $('ring').style.setProperty('--pct',pct+'%')
  $('ring').innerHTML='<b>'+pct+'%</b>'
  $('week').innerHTML=days.map((d,i)=>`<button data-day="${i}" aria-pressed="${selected===i}">${fmt(d.date,{weekday:'short'})}<b>${Number(d.date.slice(-2))}</b>${hours(d.slots.length+d.done.length)}</button>`).join('')
  const session=(id,index,done)=>{
    const g=state.goals.find(g=>g.id===id)
    return `<div class="session row ${done?'done':''}"><div><small>${escapeText(g.subject)}</small><h3>${escapeText(g.task)}</h3>30 min · ${priority[g.priority]} priority · Due ${short(g.due)}</div>
    ${selected?'':done?`<button class="light" data-undo="${index}">Undo</button>`:`<div><button data-finish="${id}">Done</button><button class="text" data-skip="${id}">Skip goal today</button></div>`}</div>`
  }
  $('agenda').innerHTML=day.slots.map((id,i)=>session(id,i,false)).join('')+day.done.map((l,i)=>session(l.id,i,true)).join('') ||
    '<p>'+(state.goals.length?'No sessions scheduled for this day.':'Add a goal or try a sample week to see your schedule.')+'</p>'
  $('demo').hidden=!!state.goals.length
  $('goals').innerHTML=state.goals.map(g=>{
    const done=count(g.id)
    const planned=days.filter(d=>d.date<=g.due).flatMap(d=>d.slots).filter(id=>id===g.id).length
    const warning=done===g.sessions?'Complete':g.due<today?'Overdue':g.due<=days[6].date && planned+done<g.sessions?'At risk · increase daily time':''
    return `<section><small>${escapeText(g.subject)}</small><h3>${escapeText(g.task)}</h3>${done}/${g.sessions} sessions · Due ${short(g.due)}
    <progress value="${done}" max="${g.sessions}"></progress><strong>${warning}</strong>
    <div>${g.skip===today?`<button class="text" data-resume="${g.id}">Resume</button>`:''}
    <button class="text" data-edit="${g.id}">Edit</button><button class="text" data-delete="${g.id}">Delete</button></div></section>`
  }).join('')||'<p>Your progress will appear here.</p>'
}
function openForm(g){
  editing=g
  const form=$('form')
  form.reset()
  $('title').textContent=g?'Edit goal':'Add goal'
  form.elements.sessions.min=g?Math.max(1,count(g.id)):1
  form.elements.due.value=shift(today,6)
  for(const field of form.elements) if(g && field.name) field.value=g[field.name]
  $('modal').showModal()
}
$('add').onclick=()=>openForm()
$('cancel').onclick=()=>$('modal').close()
$('form').onsubmit=e=>{
  e.preventDefault()
  const data=Object.fromEntries(new FormData(e.target))
  data.sessions=Number(data.sessions)
  data.priority=Number(data.priority)
  if(editing) Object.assign(editing,data)
  else state.goals.push({...data,id:Date.now()})
  $('modal').close()
  selected=0
  save()
}
document.addEventListener('click',e=>{
  const a=e.target.closest('button')?.dataset
  if(!a || !Object.keys(a).length) return
  const [action,value]=Object.entries(a)[0]
  const id=Number(value)
  const g=state.goals.find(x=>x.id===id)
  if(action==='day') selected=id
  if(action==='edit') return openForm(g)
  if(action==='finish') state.log.push({date:today,id})
  if(action==='undo'){
    const entry=state.log.filter(l=>l.date===today)[id]
    state.log.splice(state.log.indexOf(entry),1)
  }
  if(action==='skip') g.skip=today
  if(action==='resume') delete g.skip
  if(action==='delete' && confirm('Delete this goal and its study history?')){
    state.goals=state.goals.filter(x=>x.id!==id)
    state.log=state.log.filter(l=>l.id!==id)
  }
  save()
})
$('demo').onclick=()=>{
  state.goals=[['Algorithms','Practice dynamic programming',5,2,3],['Databases','Solve SQL joins',6,4,2],['Networks','Review TCP and UDP',4,6,1]].map(([subject,task,sessions,n,priority],id)=>({subject,task,sessions,due:shift(today,n),priority,id}))
  selected=0
  save()
}
function refresh(){
  if(today!==localDay()){today=localDay();selected=0;render()}
}
setInterval(refresh,30000)
window.addEventListener('focus',refresh)
window.addEventListener('storage',e=>{if(e.key===key && e.newValue){state=JSON.parse(e.newValue);render()}})
render()

// Use elapsed wall time so background tabs do not slow the timer.
let remaining=1800000, deadline=0
function tick(){
  if(deadline) remaining=Math.max(0,deadline-Date.now())
  if(!remaining) deadline=0
  const seconds=Math.ceil(remaining/1000)
  $('clock').textContent=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0')
  $('focus').textContent=deadline?'Ⅱ Pause':!remaining?'✓ Start again':remaining<1800000?'▶ Resume':'▶ Start focus'
}
$('focus').onclick=()=>{
  if(deadline){tick();deadline=0}
  else deadline=Date.now()+(remaining||1800000)
  tick()
}
$('reset').onclick=()=>{remaining=1800000;deadline=0;tick()}
setInterval(tick,1000)

// Optional animation layer. The controls also work offline.
const still=matchMedia('(prefers-reduced-motion: reduce)')
function revealPanel(panel){
  panel.showModal()
  if(!still.matches && window.gsap){
    gsap.fromTo(panel,{y:20,scale:.97,opacity:0},{y:0,scale:1,opacity:1,duration:.34,ease:'power3.out',overwrite:true,clearProps:'transform,opacity'})
    gsap.fromTo(panel.querySelectorAll('.step'),{y:12,opacity:0},{y:0,opacity:1,stagger:.055,delay:.08,duration:.3,overwrite:true,clearProps:'transform,opacity'})
  }
}
const room=$('room')
const view=document.querySelector('.sky').cloneNode(true)
view.querySelector('#haze').id='roomHaze'
view.querySelector('[fill^="url"]').setAttribute('fill','url(#roomHaze)')
view.querySelector('#fir').id='roomFir'
view.querySelectorAll('use').forEach(tree=>tree.setAttribute('href','#roomFir'))
room.querySelector('.panorama').append(view)
function syncRoom(){
  if(!room.open)return
  $('bigClock').textContent=$('clock').textContent
  $('play').textContent=$('focus').textContent
  $('elapsed').style.strokeDashoffset=100*remaining/1800000
}
$('expand').onclick=()=>{
  const next=schedule(state,today)[0].slots[0]
  const goal=state.goals.find(g=>g.id===next)
  $('target').textContent=goal?goal.subject+' · '+goal.task:'Free focus session'
  revealPanel(room)
  syncRoom()
}
$('scene').onclick=()=>{
  $('scene').textContent=room.classList.toggle('dusk')?'☀ Sunrise':'☾ Dusk'
}
$('play').onclick=()=>{$('focus').click();syncRoom()}
$('restart').onclick=()=>{$('reset').click();syncRoom()}
$('leave').onclick=()=>room.close()
setInterval(syncRoom,500)
room.onpointermove=e=>{
  if(!still.matches && window.gsap && e.pointerType==='mouse'){
    const x=(e.clientX/innerWidth-.5)*24
    gsap.to(view,{x,duration:.9,overwrite:true})
    gsap.to(view.querySelector('g[fill]'),{x:x*1.8,duration:1,overwrite:true})
  }
}
