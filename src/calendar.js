const $=id=>document.getElementById(id),types=[['Morning','07:00','15:00','#ffe59a'],['Afternoon','15:00','23:00','#ffbd92'],['Night','23:00','07:00','#d3c2ff'],['Off day','','','#ade8ca'],['Leave','','','#b9dafa']],pattern=[];
const day=86400000,stamp=t=>new Date(t).toISOString().slice(0,19).replace(/[-:]/g,'')+'Z',date=t=>stamp(t).slice(0,8),mins=s=>Number(s.slice(0,2))*60+Number(s.slice(3));
function escapeText(s){return s.replace(/\\/g,'\\\\').replace(/[,;]/g,c=>'\\'+c).replace(/[\r\n]+/g,'\\n')}
function fold(line){let n=0,out='';for(let c of line){let size=new TextEncoder().encode(c).length;if(n+size>74){out+='\r\n ';n=1}out+=c;n+=size}return out}
function calendar(start,pattern,cycles,lead){
const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//My Shift//Roster//EN','CALSCALE:GREGORIAN'],list=[];
let total=0,off=0;
for(let i=0;i<pattern.length*cycles;i++){
let k=pattern[i%pattern.length],d=start+i*day,[name,a,b]=types[k],label=escapeText(name);
lines.push('BEGIN:VEVENT','UID:'+date(d)+'-myshift@shift.local','DTSTAMP:'+stamp(Date.now()),'SUMMARY:'+label);
if(k<3){
let m=(mins(b)-mins(a)+1440)%1440,t=d+(mins(a)-480)*60000;total+=m;
lines.push('DTSTART:'+stamp(t),'DTEND:'+stamp(t+m*60000));
if(lead>0)lines.push('BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+label,'TRIGGER:-PT'+lead+'M','END:VALARM')
}else{off++;lines.push('DTSTART;VALUE=DATE:'+date(d),'DTEND;VALUE=DATE:'+date(d+day),'TRANSP:TRANSPARENT')}
lines.push('END:VEVENT');list.push(new Date(d).toLocaleDateString('en-GB',{timeZone:'UTC',weekday:'short',month:'short',day:'numeric'})+' · '+name+(k<3?'  '+a+'–'+b+(b<a?' +1':''):''))
}
lines.push('END:VCALENDAR');return {ics:lines.map(fold).join('\r\n')+'\r\n',list,total,off}
}
function exportAll(){
const original=types.slice(),events=[]
for(let d of Object.keys(book).map(Number).sort((a,b)=>a-b)){
let s=book[d];types[s.k]=s.t;let text=calendar(d,[s.k],1,s.lead).ics
events.push(text.slice(text.indexOf('BEGIN:VEVENT'),text.indexOf('END:VCALENDAR')))
}
types.splice(0,5,...original)
return 'BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//My Shift//Roster//EN\r\n'+events.join('')+'END:VCALENDAR\r\n'
}
async function exportFile(){
const f=new File([exportAll()],'MyShift.ics',{type:'text/calendar'})
if(navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){if(e.name==='AbortError')return}}
let a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
$('delete').onclick=()=>{let d=$('first').valueAsNumber;if(confirm('Delete this day?')){delete book[d];persist(d,'Day removed. Update any imported calendar events separately.')}}
