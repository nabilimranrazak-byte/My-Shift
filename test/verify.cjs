const fs=require('fs'),assert=require('assert'),code=fs.readFileSync('docs/MyShift.js','utf8')
const body=code.slice(code.indexOf('async function schedule'),code.indexOf('async function pump'))
const pending=new Map([['other',{identifier:'other'}]]),delivered=[]
class Mock{
 static async allPending(){return [...pending.values()]}
 static async removePending(ids){ids.forEach(id=>pending.delete(id))}
 setTriggerDate(d){this.at=d}
 async schedule(){if(this.at)pending.set(this.identifier,this);else delivered.push(this)}
}
const day=86400000,d=day*(Math.floor(Date.now()/day)+3),s={k:2,t:['Night','23:00','07:00'],lead:60},data={book:{[d]:s,[d+day]:{k:3}}}
const run=new Function('data','Notification','fm','file',body+';return schedule')(data,Mock,{writeString(){}},'x')
;(async()=>{
await run(false);assert.equal(pending.size,2);assert.equal(+pending.get('myshift.roster.'+d).at,d+14*3600000)
s.lead=30;await run(false);assert.equal(+pending.get('myshift.roster.'+d).at,d+14.5*3600000)
delete data.book[d];await run(false);assert.equal(pending.size,1);assert(pending.has('other'))
for(let i=0;i<70;i++)data.book[d+i*day]=s
await run(false);assert.equal(pending.size,51);await run(true);assert(pending.has('myshift.test'))
console.log('PASS: time zone, edit, skip off days, delete, 50 limit, preservation and test alert')
})()
