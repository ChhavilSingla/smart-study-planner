const test=require('node:test')
const assert=require('node:assert/strict')
const {schedule,shift}=require('./planner')
const today='2026-12-31'
const goal={id:1,sessions:4,priority:1,due:'2027-01-04'}
const plan=(goals,log=[],date=today)=>schedule({goals,log,capacity:2},date)
test('higher priority breaks equal workload ties',()=>{
  assert.equal(plan([goal,{...goal,id:2,priority:3}])[0].slots[0],2)
})
test('overdue work takes precedence',()=>{
  assert.equal(plan([goal,{...goal,id:2,due:'2026-12-30'}])[0].slots[0],2)
})
test('skipped work returns across year boundary',()=>{
  const days=plan([{...goal,skip:today}])
  assert.deepEqual(days[0].slots,[])
  assert.equal(days[1].date,'2027-01-01')
  assert.deepEqual(days[1].slots,[1,1])
})
test('logged work consumes capacity and never repeats',()=>{
  const days=plan([goal],[{id:1,date:today}])
  assert.equal(days[0].slots.length,1)
  assert.equal(days.flatMap(d=>d.slots).length,3)
})
test('missed day keeps outstanding work',()=>{
  assert.equal(plan([goal],[],shift(today,1)).flatMap(d=>d.slots).length,4)
})
