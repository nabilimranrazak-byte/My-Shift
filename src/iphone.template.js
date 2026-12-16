// My Shift for Scriptable. Runs on-device. Calendar access is optional.
const fm=FileManager.local(),file=fm.joinPath(fm.documentsDirectory(),"MyShift-v2.json")
let data=fm.fileExists(file)?JSON.parse(fm.readString(file)):/*SEED*/null
if(!data)data={book:{},presets:null}
const web=new WebView()
const source=/*SOURCE*/""
const initial=JSON.stringify(data).replace(/</g,"\\u003c")
await web.loadHTML(source.replace("/*INITIAL*/",()=>"window.initial="+initial+";"))
async function schedule(test){
const now=Date.now()
if(test){
let n=new Notification()
n.identifier="myshift.test";n.title="My Shift";n.body="Your iPhone reminders are ready.";n.sound="default"
n.setTriggerDate(new Date(now+10000));await n.schedule();return "Test scheduled. Lock your iPhone now."
}
const pending=await Notification.allPending()
const mine=pending.filter(x=>x.identifier.startsWith("myshift.roster."))
const limit=Math.min(50,Math.max(0,60-(pending.length-mine.length)))
const alerts=[]
const time=t=>Number(t.slice(0,2))*60+Number(t.slice(3))
for(const key of Object.keys(data.book)){
const s=data.book[key]
if(s.k>=3||s.lead<0)continue
const start=Number(key)+(time(s.t[1])-480)*60000,at=start-s.lead*60000
if(start<=now)continue
const id="myshift.roster."+key
const token=id+"."+start+"."+s.lead
if(at<=now&&data.sent&&data.sent[key]===token)continue
alerts.push({key,s,start,at,id,token})
}
alerts.sort((a,b)=>a.at-b.at)
let selected=alerts.slice(0,limit)
let remove=mine.map(n=>n.identifier).filter(id=>!selected.some(a=>a.id===id))
if(remove.length)await Notification.removePending(remove)
data.sent=data.sent||{}
for(const a of selected){
let n=new Notification()
n.identifier=a.id;n.threadIdentifier="myshift";n.title=a.s.t[0]+" shift";n.body="Starts "+new Date(Number(a.key)).toISOString().slice(0,10)+" at "+a.s.t[1]+" MYT";n.sound="default"
if(a.at>Date.now())n.setTriggerDate(new Date(a.at))
await n.schedule()
data.sent[a.key]=a.token
}
fm.writeString(file,JSON.stringify(data))
return selected.length+" alerts scheduled"+(alerts.length>limit?". Reopen later to queue more.":"")
}
const dayMs=86400000
function syncView(message,options){
 const c=data.calendar
 return {id:c?.id||"",enabled:!!c?.enabled,title:c?.title||"",message,options:options||[]}
}
function writeRoster(){fm.writeString(file,JSON.stringify(data))}
async function destinations(){
 const list=(await Calendar.forEvents()).filter(c=>c.allowsContentModifications)
 if(!list.length)throw Error("No writable calendar. Allow Scriptable full access to Calendars in iPhone Settings.")
 return list
}
function dateSpecs(key,s){
 const d=Number(key)
 if(s.k>=3){
  const utc=new Date(d)
  const start=new Date(utc.getUTCFullYear(),utc.getUTCMonth(),utc.getUTCDate())
  const end=new Date(start);end.setDate(end.getDate()+1)
  return {start,end,all:true}
 }
 const minute=x=>Number(x.slice(0,2))*60+Number(x.slice(3))
 const a=minute(s.t[1]),b=minute(s.t[2])
 const start=new Date(d+(a-480)*60000)
 return {start,end:new Date(+start+((b-a+1440)%1440)*60000),all:false}
}
async function reconcile(c,calendar){
 const keys=Array.from(new Set([...Object.keys(data.book),...Object.keys(c.known)])).sort((a,b)=>a-b)
 const prefix="My Shift • "+c.token+" • "
 let changed=0
 for(let i=0;i<keys.length;){
  const lo=Number(keys[i]),batch=[]
  while(i<keys.length&&Number(keys[i])<lo+90*dayMs)batch.push(keys[i++])
  const hi=Number(batch[batch.length-1])
  const events=await CalendarEvent.between(new Date(lo-2*dayMs),new Date(hi+3*dayMs),[calendar])
  for(const key of batch){
   const marker=prefix+key,s=data.book[key]
   const found=events.filter(x=>(x.notes||"").split("\n")[0].trim()===marker)
   if(found.length>1)throw Error("Multiple tagged events found on "+new Date(+key).toISOString().slice(0,10)+". Check the calendar before retrying.")
   let event=found[0]
   if(!s){
    if(event){await event.remove();changed++}
    delete c.known[key]
    continue
   }
   const spec=dateSpecs(key,s)
   if(event&&event.title===s.t[0]&&event.isAllDay===spec.all&&+event.startDate===+spec.start&&+event.endDate===+spec.end)continue
   if(!event){
    event=new CalendarEvent()
    event.calendar=calendar
    event.notes=marker
   }
   event.title=s.t[0]
   event.isAllDay=spec.all
   if(!spec.all)event.timeZone="Asia/Kuala_Lumpur"
   event.startDate=spec.start
   event.endDate=spec.end
   await event.save()
   changed++
  }
  writeRoster()
 }
 return changed
}
async function syncCalendar(op){
 let c=data.calendar
 if(op.op==="pause"){
  if(c)c.enabled=false
  writeRoster()
  return syncView("Paused. Existing events stay in Calendar.")
 }
 if(op.op==="choose"){
  const list=await destinations()
  return syncView("Choose a writable calendar.",list.map(a=>({id:a.identifier,title:a.title})))
 }
 if(op.op==="enable"){
  const target=(await destinations()).find(a=>a.identifier===op.id)
  if(!target)throw Error("Choose an available calendar.")
  if(c&&target.identifier!==c.id)throw Error("Resume your original calendar to avoid duplicates.")
  c=data.calendar=c||{id:target.identifier,title:target.title,token:UUID.string(),known:{}}
  c.enabled=true
  writeRoster()
 }
 if(!c?.enabled)return syncView(c?"Sync paused.":"Connect Apple Calendar once to keep your shifts up to date.")
 const dest=(await destinations()).find(a=>a.identifier===c.id)
 if(!dest)throw Error("Calendar unavailable. Check your iPhone account and full Calendar access.")
 c.title=dest.title
 for(const key of Object.keys(data.book))c.known[key]=true
 writeRoster()
 const count=await reconcile(c,dest)
 return syncView("Up to date · "+Object.keys(data.book).length+" entries · "+count+" changes")
}
async function pump(){
 let operation={op:"refresh"}
 while(true){
  let text="",view,ready=true
  if(operation.op==="save"){
   try{
    const updated={...data,book:operation.data.book,presets:operation.data.presets}
    if(updated.calendar){
     for(const k of Object.keys(data.book))updated.calendar.known[k]=true
    }
    fm.writeString(file,JSON.stringify(updated))
    data=updated
   }catch(e){text="Save failed. Reopen My Shift and check storage.";ready=false}
  }
  if(ready&&["refresh","save","test"].includes(operation.op)){
   try{text=await schedule(operation.op==="test")}
   catch(e){text="Check notification access. "+String(e).slice(0,100)}
  }
  if(ready&&operation.op!=="test"){
   try{view=await syncCalendar(operation)}
   catch(e){view=syncView("Sync incomplete. "+String(e).slice(0,165))}
  }
  await web.evaluateJavaScript("window.report("+JSON.stringify(text)+","+JSON.stringify(view||null)+")")
  operation=JSON.parse(await web.evaluateJavaScript("window.listen(value=>completion(value))",true))
 }
}

const visible=web.present(true)
pump().catch(e=>console.log(String(e)))
await visible
Script.complete()
