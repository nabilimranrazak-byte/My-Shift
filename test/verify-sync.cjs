const fs=require('fs'),assert=require('assert')
const code=fs.readFileSync('docs/MyShift.js','utf8')
let events=[],other={notes:'Unrelated event'},imported={title:'Night'},saves=0
events.push(other,imported)
class Event{
 static between(lo,hi,cal){assert.equal(cal[0].identifier,'abc');return Promise.resolve(events.filter(e=>!e.startDate||e.startDate<hi&&e.endDate>lo))}
 save(){saves++;if(!events.includes(this))events.push(this)}
 remove(){events.splice(events.indexOf(this),1)}
}
const day=86400000,d=Date.UTC(2028,1,29),s={k:2,t:['Night','23:00','07:00'],lead:60},data={book:{[d]:s,[d+day]:{k:3,t:['Off day']}}}
const Calendar={forEvents:async()=>[{identifier:'abc',title:'My Work',allowsContentModifications:true},{identifier:'readOnly',title:'Read only',allowsContentModifications:false}]}
const sync=new Function('Calendar','CalendarEvent','UUID','fm','file','data',code.slice(code.indexOf('const dayMs='),code.indexOf('async function pump'))+';return syncCalendar')(Calendar,Event,{string:()=>'abc123'},{writeString(){}},'test',data)
;(async()=>{
await sync({op:'save'});assert.equal(saves,0)
assert.equal((await sync({op:'choose'})).options.length,1)
await sync({op:'enable',id:'abc'});assert.equal(saves,2)
const e=events[2];assert.equal(e.startDate.toISOString(),'2028-02-29T15:00:00.000Z');assert.equal(e.endDate.toISOString(),'2028-02-29T23:00:00.000Z');assert(events[3].isAllDay)
await sync({op:'refresh'});assert.equal(saves,2)
s.t=['Late','22:00','06:00'];await sync({op:'save'});assert.equal(e.title,'Late');assert.equal(saves,3);assert.equal(events.length,4)
await sync({op:'pause'});delete data.book[d];await sync({op:'save'});assert.equal(events.length,4)
await sync({op:'enable',id:'abc'});assert.equal(events.length,3)
delete data.book[d+day];await sync({op:'save'});assert.deepEqual(events,[other,imported])
for(let i=0;i<366;i++)data.book[d+i*day]=s
await sync({op:'save'});await sync({op:'sync'});assert.equal(events.length,368)
Calendar.forEvents=async()=>[];await assert.rejects(sync({op:'save'}));assert.equal(events.length,368)
console.log("PASS: consent, writable-only, leap day, overnight, all-day, editing in place, pause, resume, deletion, unrelated events, 366-day retry, unavailable target")
})()
