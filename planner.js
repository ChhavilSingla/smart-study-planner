// ISO calendar keys sort chronologically. Noon avoids midnight DST transitions.
function shift(key, n) {
  const d = new Date(key + 'T12:00:00Z')
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0,10)
}

function schedule({goals, log, capacity}, today) {
  const todo = goals.map(g => ({...g, remaining:g.sessions - log.filter(l=>l.id===g.id).length}))
  const days = []
  for(let i=0;i<7;i++){
    const date = shift(today,i)
    const done = log.filter(l=>l.date===date)
    const slots = []
    while(slots.length + done.length < capacity){
      const score = g => {
        const daysLeft = Math.max(1, 1+(Date.parse(g.due)-Date.parse(date))/86400000)
        return (g.due<=date?1000:0) + g.remaining/daysLeft * (1+g.priority/2)
      }
      const next = todo.filter(g=>g.remaining>0 && g.skip!==date)
        .sort((a,b)=>score(b)-score(a)||a.due.localeCompare(b.due))[0]
      if(!next) break
      slots.push(next.id)
      next.remaining--
    }
    days.push({date,slots,done})
  }
  return days
}
if(typeof module!=='undefined') module.exports={schedule,shift}
