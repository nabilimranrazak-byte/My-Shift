for(let n of [-1,5,10,15,30,45,60,90,120,180,360,720,1440])$('lead').add(new Option(n<0?'Off':(n<60?n+' min':span(n))+' before',n))
function chips(id,action){
$(id).replaceChildren();types.forEach((t,k)=>{let b=document.createElement('button');b.type='button';b.style.background=paint[k];b.style.color=ink[k];b.textContent=(id==='append'?'+ ':'')+t[0];if(id==='types'&&kind===k)b.className='pick';b.onclick=()=>action(k);$(id).append(b)})
}
function pick(k,t=types[k]){
kind=k;$('name').value=t[0];$('start').value=t[1];$('end').value=t[2];$('times').hidden=k>=3;$('preset').checked=false;chips('types',i=>pick(i));preview()
}
function edit(d){
const s=book[d];$('editTitle').textContent=s?'Edit shift':'Add shift';$('first').valueAsNumber=d;$('first').disabled=!!s;$('lead').value=s?s.lead:60;$('cycles').value=2;$('rotate').checked=false;extra=[];$('delete').hidden=!s
chips('append',k=>{if(extra.length<365)extra.push(k);preview()})
pick(s?.k??0,s?.t);$('sheet').showModal();$('sheet').scrollTop=0
}
function draft(){return {k:kind,t:[$('name').value.trim(),$('start').value,$('end').value,paint[kind]],lead:+$('lead').value}}
function preview(){approval="";
let s=draft(),r=$('rotate').checked,count=r?(extra.length+1)*Number($('cycles').value):1,d=$('first').valueAsNumber
$('duration').textContent=kind<3&&s.t[1]&&s.t[2]?span(duration(s))+(s.t[1]>s.t[2]?' · Ends next day':'')+' · MYT':''
$('rotation').hidden=!r;$('leadlabel').hidden=!r&&kind>2;$('sequence').textContent=[s.t[0],...extra.map(k=>types[k][0])].join(' → ');$('undo').hidden=!extra.length
$('range').textContent=count>0&&count<=366&&isFinite(d)?count+' days through '+display(d+(count-1)*day):'Choose 1–366 days'
$('save').textContent=r?'Save rotation':'Save shift';$('error').textContent=''
}
$('editor').oninput=preview;$('editor').onchange=preview;$('undo').onclick=()=>{extra.pop();preview()};$('close').onclick=()=>$('sheet').close()
let approval=''
function ask(text){
if(!native)return confirm(text)
if(approval===text){approval='';return true}
approval=text;$('error').textContent=text+' Tap again to confirm.';return false
}
function persist(next,d,presets=types){
try{
if(native){send({op:'save',data:{book:next,presets}});status='Saving and scheduling…'}
else {localStorage.setItem('roster',JSON.stringify(next));localStorage.setItem('presets',JSON.stringify(presets))}
}catch(e){$('error').textContent='Unable to save. Check storage and try again.';return}
Object.keys(book).forEach(k=>delete book[k]);Object.assign(book,next);types.splice(0,5,...presets);month=begin(d);$('sheet').close();go('Calendar');toast(native?'Saving changes…':'Roster saved on this device')
}
$('editor').onsubmit=e=>{
e.preventDefault()
let s=draft(),d=$('first').valueAsNumber,r=$('rotate').checked,cycles=r?Number($('cycles').value):1,presets=types.slice()
if(!s.t[0]||!isFinite(d)||kind<3&&(!s.t[1]||!s.t[2]||!duration(s))){$('error').textContent='Add a name and choose different start and end times.';return}
if($('preset').checked)presets[kind]=s.t
let p=[s,...(r?extra:[]).map(k=>({k,t:presets[k],lead:s.lead}))],len=p.length*cycles
if(len>366||len<1||!Number.isInteger(cycles)){$('error').textContent='The rotation must cover 1–366 days.';return}
let next={...book},hits=0
for(let i=0;i<len;i++){let key=d+i*day;if(book[key])hits++;next[key]=p[i%p.length]}
if(hits&&(len>1||!$('first').disabled)&&!ask('Replace '+hits+' saved entries?'))return
persist(next,d,presets)
}
$('delete').onclick=()=>{let d=$('first').valueAsNumber;if(ask('Remove this day and its reminder?')){let next={...book};delete next[d];persist(next,d)}}
let calState={enabled:!!state.calendar?.enabled,title:state.calendar?.title||'',message:'Checking calendar…',options:[]}
function syncOp(op,id){
 calState.message='Checking Apple Calendar…'
 calState.options=[]
 draw()
 send({op,id})
}
function calendarCard(){
 const c=calState
 let card=document.createElement('section')
 card.className='card stack'
 card.innerHTML='<div class="row"><h2>Apple Calendar</h2>'+icon('calendar')+'</div><p id="calStatus"></p><p class="note">My Shift sends saved dates, changes and deletions to one calendar. Edit here, not in Calendar. Prior imports remain separate. Choose a private calendar and avoid duplicate imports.</p>'
 card.querySelector('#calStatus').textContent=(c.title?c.title+' · ':'')+c.message
 function action(title,fn,style='cta wide'){
  const b=document.createElement('button');b.className=style;b.textContent=title;b.onclick=fn;card.append(b)
 }
 if(c.options.length){
  const select=document.createElement('select');select.setAttribute('aria-label','Calendar destination')
  select.add(new Option('Select a calendar',''))
  for(const entry of c.options)select.add(new Option(entry.title,entry.id))
  card.append(select)
  action('Enable sync for all saved shifts',()=>{if(select.value)syncOp('enable',select.value);else toast('Select a calendar first')})
 }else if(c.enabled){
  action('Sync now',()=>syncOp('sync'))
  action('Pause sync',()=>syncOp('pause'),'pill')
 }else if(c.title){
  action('Resume sync',()=>syncOp('enable',state.calendar?.id||c.id))
 }else{
  action('Connect Apple Calendar',()=>syncOp('choose'))
  const note=document.createElement('small');note.textContent='Allow Full Access so Scriptable can find and edit the events it creates.';card.append(note)
 }
 $('panel').prepend(card)
}


function alerts(){
$('panel').innerHTML=native?'<section class="card stack"><h2>iPhone reminders</h2><p id="status">'+esc(status)+'</p><button class="cta wide" id="test">Test alert in 10 seconds</button><button class="pill" id="refresh">Refresh reminders</button><p class="note">Allow notifications for Scriptable. Alerts use Malaysia time. Keep the app open until scheduling finishes. Reopen regularly to replenish the next 50 alerts.</p></section>':
'<section class="card stack"><h2>Apple Calendar sync &amp; alerts</h2><p>Use My Shift in Scriptable for automatic one-way sync to Apple Calendar and local iPhone reminders.</p><ol><li>Install <a href="https://apps.apple.com/app/id1405459188" target="_blank" rel="noopener">Scriptable for iPhone</a>.</li><li>Copy the app below. It includes a snapshot of your saved roster, so keep the copy private.</li><li>In Scriptable, replace the code in My Shift or tap <b>+</b> for a new script. Paste, save and tap Play. Existing Scriptable shifts are preserved.</li><li>Go to <b>Alerts → Connect Apple Calendar</b>. Allow Full Access, choose a calendar and enable sync. Keep My Shift open until it says Up to date.</li></ol><button class="cta wide" id="copy">Copy iPhone app</button><textarea id="fallback" readonly hidden></textarea><p class="note">From then on, edit in Scriptable. This browser and the iPhone copy store separate rosters. A new copy only imports dates on the first run.</p></section><section class="card stack"><h3>Optional calendar backup</h3><button class="pill" id="export">Export .ics file</button></section>'
if(native){calendarCard();$('test').onclick=()=>send({op:'test'});$('refresh').onclick=()=>send({op:'refresh'})}
else{
$('export').onclick=exportFile
$('copy').onclick=async()=>{
const code=window.bundle.replace('/*SEED*/null',()=>JSON.stringify({book,presets:types}))
try{await navigator.clipboard.writeText(code);toast('Copied. Paste into a new Scriptable script.')}catch{let area=$('fallback');area.hidden=false;area.value=code;area.select();toast('Select all and copy the code below.')}
}
}
}
let queue=[],receive
function send(msg){if(receive){let fn=receive;receive=null;fn(JSON.stringify(msg))}else queue.push(msg)}
window.listen=cb=>{if(queue.length)cb(JSON.stringify(queue.shift()));else receive=cb}
window.report=(text,view)=>{if(text)status=text;if(view)calState=view;draw();toast(view?.enabled||!text?view?.message||text:text)}
draw();setInterval(hero,30000)
if(!native&&'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})
