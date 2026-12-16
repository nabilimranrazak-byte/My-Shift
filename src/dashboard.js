const native=!!window.initial
const state=native?window.initial:{book:JSON.parse(localStorage.getItem('roster')||'{}'),presets:JSON.parse(localStorage.getItem('presets')||'null')}
const book=state.book
if(state.presets)types.splice(0,5,...state.presets)
const paint=['#ffedb9','#ffd8bf','#dfd6ff','#c1efdd','#cde4ff'],ink=['#7f4b00','#923809','#5136ad','#09684a','#164f97'],dots=['#e9ac25','#ff8540','#9071f6','#26b985','#4499ed']
const paths={logo:'M3 7Q3 4 6 4H18Q21 4 21 7V18Q21 21 18 21H6Q3 21 3 18Z M7 2V6 M17 2V6 M3 10H21 M8 15L11 18L16 13',calendar:'M3 7Q3 4 6 4H18Q21 4 21 7V18Q21 21 18 21H6Q3 21 3 18Z M7 2V6 M17 2V6 M3 10H21 M8 15H9 M15 15H16',agenda:'M8 6H21 M8 12H21 M8 18H21 M3 6H4 M3 12H4 M3 18H4',insights:'M4 20V14 M12 20V4 M20 20V9',alerts:'M3 17H21L19 14V10A7 7 0 0 0 5 10V14Z M10 20Q12 23 14 20 M12 2V3',left:'M15 5L8 12L15 19',right:'M9 5L16 12L9 19',clock:'M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12 M12 7V12L16 14',0:'M2 18H22 M5 21H19 M7 18A5 5 0 0 1 17 18 M12 9V3 M9 6L12 3L15 6 M3 11L5 13 M21 11L19 13',1:'M17 12A5 5 0 1 1 7 12A5 5 0 1 1 17 12 M12 2V4 M12 20V22 M2 12H4 M20 12H22 M5 5L6 6 M18 18L19 19 M19 5L18 6 M6 18L5 19',2:'M21 15A9 9 0 0 1 9 3A9.5 9.5 0 1 0 21 15Z M17 3V9 M14 6H20',3:'M3 7H17V15Q17 20 12 20H8Q3 20 3 15Z M17 8H19A3 3 0 1 1 19 14H17 M7 2V4 M12 2V4',4:'M2 13L10 9L10 4Q12 0 14 4V9L22 13V15L14 13V18L17 21H7L10 18V13L2 15Z'}
const icon=(k,size=21)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const today=()=>Math.floor((Date.now()+28800000)/day)*day,display=(d,o={day:'numeric',month:'short',weekday:'short'})=>new Date(d).toLocaleDateString('en-GB',{timeZone:'UTC',...o})
const begin=d=>Date.UTC(new Date(d).getUTCFullYear(),new Date(d).getUTCMonth(),1),duration=s=>s.k<3?(mins(s.t[2])-mins(s.t[1])+1440)%1440:0,span=n=>Math.floor(n/60)+'h'+(n%60?' '+n%60+'m':''),starts=(d,s)=>d+(mins(s.t[1])-480)*60000
const dates=()=>Object.keys(book).map(Number).sort((a,b)=>a-b),upcoming=()=>dates().filter(d=>book[d].k>2?d>=today():starts(d,book[d])+duration(book[d])*60000>Date.now())
let month=begin(today()),tab='Calendar',kind=0,extra=[],timer,status=native?'Checking alerts…':'Set up Apple Calendar sync'
function toast(text){$('message').textContent=text;clearTimeout(timer);timer=setTimeout(()=>$('message').textContent='',3600)}
function sky(night){
let stars=Array.from({length:30},(_,i)=>'<circle cx="'+((i*117+20)%490)+'" cy="'+(i*i*7%92+4)+'" r="'+(i%3*.45+.5)+'" fill="white" opacity=".58"/>').join('')
return '<svg viewBox="0 0 500 210" preserveAspectRatio="none"><defs><linearGradient id="sky" x2=".3" y2="1"><stop stop-color="#302576"/><stop offset=".48" stop-color="'+(night?'#4d48b8':'#8875e8')+'"/><stop offset="1" stop-color="'+(night?'#a780e9':'#ffae98')+'"/></linearGradient><linearGradient id="shade"><stop stop-color="#251b68"/><stop offset=".84" stop-color="#342676" stop-opacity="0"/></linearGradient></defs><path fill="url(#sky)" d="M0 0H500V210H0Z"/>'+stars+'<g fill="'+(night?'#fffbea':'#ffe4a1')+'"><circle cx="394" cy="84" r="70" opacity=".09"/><circle cx="394" cy="84" r="52" opacity=".16"/><circle cx="394" cy="84" r="37"/></g><path fill="#9981db" d="M130 145L268 88L330 128L365 109L397 125L475 72L500 88V210H130Z"/><path fill="#6b55bd" d="M90 141L260 124L308 92L371 140L443 110L500 132V210H90Z"/><path fill="#4a3b99" d="M40 148Q202 98 345 166L500 93V210H40Z"/><path fill="#29266b" d="M0 156Q116 100 310 184Q400 178 500 127V210H0Z"/>'+Array.from({length:25},(_,i)=>'<path fill="#25205d" transform="translate('+(280+i*10)+' '+(207-i*i*.122)+') scale('+(0.45+(i*43%13)/12)+')" d="M0 -44L-7 -23H-4L-11 -11H-6L-13 0H13L6 -11H11L4 -23H7Z"/>').join('')+'<path fill="url(#shade)" d="M0 0H500V210H0Z"/></svg>'
}
function hero(){
let d=upcoming().find(x=>book[x].k<3),s=book[d],at=s?starts(d,s):0,on=s&&at<=Date.now(),n=s?Math.ceil(((on?at+duration(s)*60000:at)-Date.now())/60000):0
$('hero').innerHTML=sky(s?.k===2)+'<div class="over">'+icon(s?s.k:'clock',18)+(on?'ON SHIFT':'NEXT SHIFT')+'</div><h1>'+esc(s?s.t[0]:'Plan your week')+'</h1><p>'+(s?display(d)+' · '+s.t[1]+' – '+s.t[2]+(s.t[2]<s.t[1]?' +1':''):'Your next shift will appear here.')+'</p><span class="badge">'+icon(s?'clock':'calendar',16)+(s?(on?'Ends in ':'Starts in ')+(n>=1440?Math.floor(n/1440)+'d ':'')+span(n%1440):'Add a shift')+'</span>'
$('hero').onclick=()=>edit(d??today())
}
function list(ds){
return ds.map(d=>{let s=book[d],k=s.k;return '<button class="slot" data-edit="'+d+'"><span class="icon" style="background:'+paint[k]+';color:'+ink[k]+'">'+icon(k)+'</span><div>'+esc(s.t[0])+'<small>'+display(d)+'</small></div><time>'+(k<3?s.t[1]+' – '+s.t[2]+(s.t[2]<s.t[1]?' +1':''):'No work')+'</time>'+icon('right',16)+'</button>'}).join('')||'<p class="note">No shifts here yet. Tap a date or Add shift to get started.</p>'
}
function draw(){
const ds=dates().filter(d=>begin(d)===month),hours=ds.reduce((a,d)=>a+duration(book[d]),0),work=ds.filter(d=>book[d].k<3).length
$('month').textContent=display(month,{month:'long',year:'numeric'})
$('summary').textContent=display(month,{month:'long'})+' overview'
$('numbers').innerHTML=[[work,'Workdays'],[ds.length-work,'Off / leave'],[span(hours),'Hours']].map(([n,l])=>'<div><strong>'+n+'</strong><small>'+l+'</small></div>').join('')
$('grid').innerHTML=['Mo','Tu','We','Th','Fr','Sa','Su'].map(x=>'<span>'+x+'</span>').join('')
let first=month-((new Date(month).getUTCDay()+6)%7)*day
for(let d=first;d<begin(month+32*day)||(d-first)/day%7;d+=day){
let s=book[d],b=document.createElement('button');b.dataset.edit=d;b.className=(s?'':'empty ')+(begin(d)!==month?'out ':'')+(d===today()?'today':'')
b.textContent=new Date(d).getUTCDate();b.setAttribute('aria-label',display(d)+' '+(s?s.t[0]:'Add shift'))
if(s){b.style.background=paint[s.k];b.style.color=ink[s.k];let e=document.createElement('small');e.textContent=s.t[0].slice(0,3);b.append(e)}
$('grid').append(b)}
$('legend').innerHTML=types.map((t,k)=>'<span><i style="background:'+dots[k]+'"></i>'+esc(t[0])+'</span>').join('')
hero();$('upcoming').innerHTML=list(upcoming().slice(0,4))
$('notice').innerHTML='<button class="slot" style="padding:0" data-tab="Alerts"><span class="icon" style="background:var(--wash);color:var(--accent)">'+icon('alerts')+'</span><div>Calendar &amp; alerts<small>'+esc(native&&calState.enabled?calState.message:status)+'</small></div>'+icon('right',16)+'</button>'
$('dashboard').hidden=tab!=='Calendar';$('panel').hidden=tab==='Calendar'
$('nav').innerHTML=['Calendar','Agenda','Insights','Alerts'].map(x=>'<button data-tab="'+x+'" class="'+(tab===x?'active':'')+'">'+icon(x.toLowerCase())+x+'</button>').join('')
if(tab==='Insights')$('panel').innerHTML='<div class="card"><h2>'+$('summary').textContent+'</h2><div class="metric">'+$('numbers').innerHTML+'</div></div><div class="card"><h2>Shift mix</h2><br>'+types.map((t,k)=>{let a=ds.filter(d=>book[d].k===k);return '<div class="row"><b>'+esc(t[0])+'</b><small>'+a.length+' days'+(k<3?' · '+span(a.reduce((n,d)=>n+duration(book[d]),0)):'')+'</small></div><div class="bar"><div style="width:'+100*a.length/Math.max(1,ds.length)+'%;background:'+dots[k]+'"></div></div>'}).join('')+'<p class="note">Hours belong to the day the shift starts. All times are Malaysia time.</p></div>'
if(tab==='Agenda')$('panel').innerHTML='<section class="card"><div class="row"><h2>Upcoming</h2><button class="link" id="history">Show all dates</button></div><div id="rows">'+list(upcoming())+'</div></section>'
if(tab==='Alerts')alerts()
}
function go(t){tab=t;draw();window.scrollTo(0,0)}
$('brand').insertAdjacentHTML('afterbegin',icon('logo'));$('back').innerHTML=icon('left');$('forward').innerHTML=icon('right');$('bell').innerHTML=icon('alerts')
$('bell').onclick=()=>go('Alerts');$('details').onclick=()=>go('Insights');$('all').onclick=()=>go('Agenda')
$('back').onclick=()=>{month=begin(month-day);draw()};$('forward').onclick=()=>{month=begin(month+32*day);draw()};$('today').onclick=()=>{month=begin(today());draw()}
$('add').onclick=()=>edit(today())
document.addEventListener('click',e=>{let b=e.target.closest('button');if(!b)return;if(b.dataset.edit)edit(+b.dataset.edit);if(b.dataset.tab)go(b.dataset.tab);if(b.id==='history'){$('rows').innerHTML=list(dates());b.hidden=true}})

