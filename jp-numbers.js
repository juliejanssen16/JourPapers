(function(){
'use strict';
const months=['January','February','March','April','May','June','July','August','September','October','November','December'];
const places=['ones','tens','hundreds','thousands','ten thousands','hundred thousands','millions','ten millions','hundred millions','billions'];
// Keep every input and result exact to a hundredth. Never interpret IDs, thousands separators, or blank cells as amounts.
function read(value){
 const m=/^([+−-])?(\d{1,9})(?:[.,](\d{1,2}))?$/.exec(String(value??'').trim());
 if(!m)return null;
 return (m[1]==='-'||m[1]==='−'?-1n:1n)*(BigInt(m[2])*100n+BigInt((m[3]||'').padEnd(2,'0')));
}
function display(n,fixed=false){
 const abs=n<0n?-n:n;
 const whole=String(abs/100n).replace(/\B(?=(\d{3})+(?!\d))/g,',');
 const fraction=String(abs%100n).padStart(2,'0');
 return (n<0n?'−':'')+whole+(fixed||abs%100n?'.'+(fixed?fraction:fraction.replace(/0$/,'')):'');
}
function round(n,d){
 const negative=(n<0n)!==(d<0n);
 const a=n<0n?-n:n,b=d<0n?-d:d;
 return (negative?-1n:1n)*((a*2n+b)/(b*2n));
}
function calculate(a,op,b){
 if(a===null||b===null)return null;
 if(op==='+')return a+b;
 if(op==='−')return a-b;
 if(op==='×')return round(a*b,100n);
 if(op==='÷'&&b!==0n)return round(a*100n,b);
 return null;
}
function estimate(q,r,h,a){
 if([q,r,h,a].includes(null))return null;
 const subtotal=calculate(q,'×',r);
 return {subtotal,withHandling:subtotal+h,total:subtotal+h+a};
}
function date(value){
 const input=String(value??'').trim();
 const iso=/^(\d{4})-(\d{2})-(\d{2})$/.exec(input);
 const words=/^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/.exec(input);
 if(!iso&&!words)return null;
 const i=words?months.findIndex(m=>[m.toLowerCase(),m.slice(0,3).toLowerCase()].includes(words[2].toLowerCase())):Number(iso[2])-1;
 const day=Number(iso?.[3]??words?.[1]),year=Number(iso?.[1]??words?.[3]);
 if(i<0||i>11||year<1000||year>9999||day<1||day>new Date(Date.UTC(year,i+1,0)).getUTCDate())return null;
 return {day,month:months[i],year,stamp:Date.UTC(year,i,day)};
}
function order(day,start,end){
 if(!day||!start||!end||start.stamp>end.stamp)return null;
 return day.stamp<start.stamp?'before':day.stamp>end.stamp?'after':'inside';
}
function digitCompare(a,b){
 if(a<0n||b<0n||a%100n||b%100n)return null;
 const aa=String(a/100n),bb=String(b/100n),width=Math.max(aa.length,bb.length);
 const left=aa.padStart(width,'0'),right=bb.padStart(width,'0');
 const i=[...left].findIndex((d,j)=>d!==right[j]);
 return i<0?null:{left:left[i],right:right[i],place:places[width-i-1]};
}
function cue(raw){
 const s=String(raw).trim();
 const range=s.split(/ through /i);
 if(range.length<=2&&range.every(s=>date(s)))return range.map(s=>{const d=date(s);return d.day+' '+d.month+' '+d.year}).join(' to ');
 if(/^R\d{1,5}$/.test(s))return 'Revision '+Number(s.slice(1));
 const n=/^(✿\s*|Maximum\s+)?([+−-]?\d{1,9}(?:\.\d{1,2})?)(?:\s+([a-z]+(?:[ -][a-z]+){0,3}))?$/i.exec(s);
 if(!n)return '';
 const input=n[2],unit=n[3]||(n[1]?.includes('✿')?'petals':'');
 const fixed=input.includes('.');
 const printed=display(read(input),fixed);
 if(unit==='petals'&&fixed){
  const [whole,cents]=printed.split('.');
  return whole+' petals + '+Number(cents)+' hundredths';
 }
 return (n[1]?.toLowerCase().startsWith('maximum')?'Maximum: ':'')+printed+(unit?' '+unit:'');
}
const api={read,display,calculate,estimate,date,order,digitCompare,cue};
if(typeof module==='object'){module.exports=api;return;}
const dialog=document.querySelector('#jp-number-tools');
if(!dialog)return;
const by=id=>document.getElementById(id);
let reading=false,trigger;
function sync(){
 const area=document.querySelector('main');
 for(const dd of area?.querySelectorAll('.dossier-line dd,.compare-row dd,.mat .field dd')??[]){
  const label=dd.parentElement.querySelector('dt')?.textContent??'';
  if(/(?:\bcode\b|\bid\b|reference|registration number)/i.test(label))continue;
  const old=dd.querySelector('.jp-number-cue');
  if(!reading){old?.remove();continue;}
  if(old)continue;
  const hint=cue(dd.textContent);
  if(!hint)continue;
  const note=document.createElement('span');
  note.className='jp-number-cue';
  note.textContent='Reading aid: '+hint;
  dd.append(note);
 }
}
function opening(b){
 if(dialog.open)return;
 trigger=b.closest('#jp-accessibility-options')?(document.getElementById('jp-accessibility-toggle')??b):b;
 dialog.showModal();
 by('jp-number-close').focus({preventScroll:true});
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-jp-number-open]');
 if(b)opening(b);
});
dialog.addEventListener('close',()=>{if(trigger?.isConnected)trigger.focus({preventScroll:true});});
by('jp-number-read').addEventListener('change',e=>{reading=e.target.checked;sync();});
let queued=false;
new MutationObserver(records=>{
 if(!reading||queued||!records.some(r=>[...r.addedNodes].some(n=>n.nodeType===1&&!n.classList.contains('jp-number-cue'))))return;
 queued=true;queueMicrotask(()=>{queued=false;sync();});
}).observe(document.querySelector('main'),{childList:true,subtree:true});
function show(output,lines){
 output.replaceChildren(...lines.map(text=>{const p=document.createElement('p');p.textContent=text;return p;}));
}
for(const form of dialog.querySelectorAll('form[data-number-kind]')){
 const output=form.querySelector('output');
 form.addEventListener('input',()=>{if(output.textContent)output.replaceChildren();});
 form.addEventListener('reset',()=>output.replaceChildren());
 form.addEventListener('submit',e=>{
  e.preventDefault();
  const values=new FormData(form),n=k=>read(values.get(k)),d=k=>date(values.get(k));
  let lines=[];
  if(form.dataset.numberKind==='calc'){
   const a=n('a'),b=n('b'),op=values.get('op'),result=calculate(a,op,b);
   lines=result===null?[a!==null&&op==='÷'&&b===0n?'You can’t divide by zero.':'Enter two numbers. Use a period or comma for decimals, with up to two decimal places.']:[display(a)+' '+op+' '+display(b)+' = '+display(result)];
  }
  if(form.dataset.numberKind==='compare'){
   const a=n('a'),b=n('b');
   if(a===null||b===null)lines=['Enter both numbers, without any units or grouping separators.'];
   else {
    const diff=digitCompare(a,b);
    lines=[a===b?'The two numbers are equal.':display(a)+' is '+(a>b?'greater':'smaller')+' than '+display(b)+'.',
     'Distance between the numbers: '+display(a>b?a-b:b-a)+'.'];
    if(diff)lines.push('Start on the left. The first different digits are '+diff.left+' and '+diff.right+' in the '+diff.place+' place.');
   }
  }
  if(form.dataset.numberKind==='estimate'){
   const q=n('q'),r=n('r'),h=n('h'),a=n('a'),cal=estimate(q,r,h,a);
   lines=!cal?['Enter all four values from the estimate. Use 0 for an amount of zero.']:q<0n||q%100n?['Quantity must be a whole number, zero or higher.']:[
    '1. Multiply: '+display(q)+' × '+display(r,true)+' = '+display(cal.subtotal,true),
    '2. Add handling: '+display(cal.subtotal,true)+' + ('+display(h,true)+') = '+display(cal.withHandling,true),
    '3. Add other adjustments: '+display(cal.withHandling,true)+' + ('+display(a,true)+') = '+display(cal.total,true)+' petals',
    'Recalculated estimate: '+display(cal.total,true)+' petals.'];
  }
  if(form.dataset.numberKind==='date'){
   const day=d('day'),start=d('start'),end=d('end'),position=order(day,start,end);
   const expanded=x=>x.day+' '+x.month+' '+x.year;
   lines=!day||!start||!end?['Enter three real dates, e.g. 03 Apr 2028 or 2028-04-03.']:
    position===null?['The first eligible date must come before or be the same as the last.']:
    ['First eligible: '+expanded(start),'Date you entered: '+expanded(day),'Last eligible: '+expanded(end),
     position==='inside'?'The date falls inside the window. Both boundary dates count.':'The date is '+position+' the eligible window.'];
  }
  show(output,lines);
 });
}
})();
