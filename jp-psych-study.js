/* Rules for authored fictional scenarios only. No user-symptom scoring or diagnostic inference. */
(function(root,factory){
 const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.JPPsychStudy=api;
})(globalThis,function(){
 'use strict';
 const fields=[
  ['dxPattern','Pattern in the record','Use F-1 and F-3. Which summary is best supported?'],
  ['dxCourse','Course and impact','Use F-2. Which reading of the timeline and everyday functioning belongs in this report?'],
  ['dxContrast','Differential evidence','Use F-4. Which conclusion about competing explanations is justified?'],
  ['dxPrinciple','Psych Wiki principle','Which reference concept is decisive here? Study the related wiki topics before you choose.']
 ];
 const patterns={
  panic:['Recurring unexpected attacks followed by concern or behavior change','Repeated fear tied to one reliably identifiable cue','Brief nervousness while expecting to be evaluated','Persistent avoidance because of negative social evaluation'],
  social:['Persistent fear of negative evaluation in ordinary social situations','Immediate fear of one object even with no audience','Recurrent unexpected attacks across unrelated settings','Broad worry across many unrelated areas of life'],
  phobia:['Immediate fear tied to one object or situation, even without scrutiny','Fear of embarrassment or negative judgment across social situations','Unexpected attacks followed by a change in routine','Widespread fear of not being able to escape or get help'],
  adhd:['A lasting pattern of attention and organization difficulties across settings','A new concentration change occurring within a sustained mood episode','A persistent weakness limited to word reading','Sensory differences without evidence of broad attention difficulties'],
  autism:['Developmental social communication differences together with sensory and routine patterns','Learned avoidance only when expecting negative evaluation','A recent loss of conversational ability restricted to one episode','Long-standing attention difficulty without a broader social-communication pattern'],
  reading:['Persistent word-level decoding and fluent reading difficulty','A core difficulty processing numbers and performing calculations','Broad inattention across work and home irrespective of task','Fear of reading in public with no difficulty decoding words in private'],
  math:['Persistent difficulty processing quantities and calculating in appropriate settings','Reading and decoding difficulty that accounts for problems on written tasks','Accuracy problems limited to timed evaluations','New difficulties across all tasks arising with a temporary mood change'],
  depression:['Sustained low mood and loss of interest with a wider cluster of symptoms','Short-lived nerves without ongoing interference','Long-standing attention difficulties beginning in childhood','A persistent psychotic pattern documented outside mood episodes'],
  did:['Disruption of identity together with repeated gaps in everyday memory','Feeling detached without documented identity disruption or memory gaps','Psychotic symptoms with a sustained functional decline but no identity-linked memory gaps','Ordinary shifts in mood with recall of what happened'],
  schizophrenia:['Repeated psychotic symptoms, with disorganized speech and a marked change in functioning','Identity disruption and repeated gaps in everyday memory','A single perceptual experience during a sleep transition','Low mood and loss of interest with no sustained psychotic pattern']
 };
 const courses={
  panic:['The post-attack worry or behavior change has persisted at least a month','The report follows an isolated episode with no lasting change','The pattern is restricted to public performances','The last episode was recent, but the onset and after-effects are undocumented'],
  social:['The pattern usually recurs and has interfered with daily life for at least six months','Performance nerves resolved without restricting activities','There is only a single short episode and no sustained interference','The fear is limited to encountering a specific object'],
  phobia:['Avoidance has persisted for at least six months and limits ordinary activities','Concern routinely resolves once embarrassment is no longer possible','Avoidance lasted a few days after an actual hazard','Anxiety is only recorded during brief unrelated attacks'],
  adhd:['Current impact across settings is corroborated by symptoms in childhood','The difficulties started recently and occur in only one workplace','All problems first emerged during a particular mood episode','Only current academic attainment is documented, with no developmental history'],
  autism:['Early developmental features persisted; support needs became more apparent as demands rose','Only a recent social setback is recorded, without a developmental pattern','The difficulty began during the current work placement and resolved after it','The record has no corroboration beyond one recent sensory response'],
  reading:['The school-origin difficulty persisted after at least six months of targeted instruction','Appropriate teaching has not yet been available long enough to interpret the problem','Only one short timed test is recorded','The record shows intact word reading, with difficulty restricted to number work'],
  math:['School-era number difficulty remained after targeted instruction and affects everyday tasks','Accuracy recovered in untimed contexts; no persistent difficulty is documented','Problems are limited to reading the questions, not manipulating numbers','The record has only a brief sample with no history of instruction'],
  depression:['A change from usual functioning involves several symptoms together for longer than two weeks','Mild low mood resolved after a few days without ongoing impairment','Symptoms were stable since school and not tied to a new episode','The onset date is unknown and the record documents only one difficult afternoon'],
  did:['There are repeated gaps involving ordinary activities across months of records','A single memory gap is recorded during an isolated episode','The only evidence is long-standing sensory sensitivity','The intake describes brief detachment but no recurring memory gaps'],
  schizophrenia:['Continuous disturbance exceeds six months and the active symptoms recur over several weeks','Only a brief episode with no reliable earlier timeline is documented','Psychotic symptoms occurred only during a sustained mood episode','There is a stable developmental difference with no decline from usual functioning']
 };
 const contrasts={
  panic:['The attacks are not confined to feared social settings or one specific cue','The episodes all occur in a setting where the person expects to be judged','The episodes consistently follow one identifiable phobic cue','A medical explanation is still actively under investigation'],
  social:['Attacks occur in feared interactions rather than recurring unexpectedly outside them','Fear is restricted to one situation regardless of whether people are present','A physical cause has been established for the entire presentation','The evidence centers on concern about panic itself, not negative evaluation'],
  phobia:['The cue is specific rather than a fear of judgment or a broader fear of escape and help','Fear of social evaluation fully explains why the object is avoided','The record shows unexpected attacks before the situational fear began','Fear of being unable to get help in multiple settings is the main documented pattern'],
  adhd:['The pattern predates job stress and persists when rested, across tasks and settings','The difficulty is restricted to reading and follows the language of instruction','The entire pattern started only with a recent period of sleep disruption','A distinct recent mood episode accounts for the attention change'],
  autism:['Communication differences persist in familiar low-pressure contexts, not just when fearing judgment','The differences only appear during frightening social performances','The developmental record consists solely of sound sensitivity','There is a new fall in communication after a clear period of usual functioning'],
  reading:['Word decoding remains difficult even without audience or timer and when attention is supported','Reading accuracy is typical when pressure is removed','The same level of persistent weakness is documented only for mathematics','Teaching and familiarity with the language have not been established'],
  math:['Number-specific difficulty remains despite support, appropriate teaching and untimed tasks','Difficulty disappears with time pressure removed','The central impairment is reading the question text; number reasoning is age-expected','The record is too new to know whether the client had adequate instruction'],
  depression:['Available history finds no manic or hypomanic episodes or better medical or substance explanation','Past episodes of elevated mood remain unresolved','The record places psychosis outside the mood episode for an extended period','The concentration difficulty is documented as unchanged since childhood'],
  did:['Recurrent gaps and identity disruption are documented; ordinary mood changes and contextual explanations do not account for them','Only a report of feeling detached is documented alongside ordinary memory','No reliable information distinguishes a chosen practice from distressing involuntary experiences','A single perceptual experience is the only corroborated evidence'],
  schizophrenia:['Psychotic symptoms are not confined to a mood episode, and medical or substance alternatives were reviewed','The active symptoms are documented only during sustained depression','The presenting evidence centers on recurrent memory gaps with identity disruption','An unresolved medical or substance explanation fully prevents interpretation of the timeline']
 };
 const principles={
  panic:'Multiple unexpected attacks and persistent after-effects, not the length of one attack',
  social:'Persistent fear of being evaluated negatively, not normal nerves or shyness',
  phobia:'A specific cue, disproportionate fear, persistence and substantial impact',
  adhd:'Childhood onset and a persistent pattern across settings, not recent inattention alone',
  autism:'Developmental social-communication differences alongside restricted or repetitive patterns',
  reading:'A persistent reading-domain impairment despite appropriate targeted help',
  math:'A persistent mathematics-domain impairment despite appropriate targeted help',
  depression:'A sustained cluster including a core mood or interest symptom, with lifetime mood history checked',
  did:'Identity disruption and recurrent gaps beyond ordinary forgetting, evaluated in context',
  schizophrenia:'Multiple active psychotic symptoms within a sustained disturbance and review of competing causes',
  defer:'Missing, conflicting, or unverified evidence is not evidence that a condition is absent',
  none:'An experience can be real and distressing without supporting any diagnosis on a limited list'
 };
 const caveats={
  'Earlier onset and persistence are not yet established':['Fear of negative evaluation is reported, but timing is uncertain','Seven weeks are verified; the earlier onset remains unresolved','No repeated unexpected attacks were documented; the missing earlier history still matters'],
  'Medical review pending':['Abrupt episodes are reported, but their cause is unconfirmed','Weeks of concern are documented; duration alone cannot resolve the differential','A medical or medication explanation is still unresolved'],
  'Signed accounts conflict on the main feared outcome':['Avoidance is clear, but accounts disagree about what the person fears','The duration of avoidance is documented; it does not resolve the disputed feared outcome','Neither signed interview supersedes the other; the feared outcome needs clarifying'],
  'Early history incomplete':['A sensory concern in one setting is documented without the full developmental pattern','Present workplace strain is recorded, but developmental and cross-setting history are missing','The evidence does not establish whether social communication and developmental patterns are present'],
  'Education and testing history incomplete':['Reading and mathematics performance vary with material and teaching conditions','Recent work samples do not establish persistent difficulty despite targeted support','Language of testing and access to instruction are unresolved alternatives'],
  'Timeline and differential unresolved':['Altered perception and low mood are reported; neither pattern is established','The brief timeline does not establish the order, duration, or relationship of the symptoms','Medical, mood, sleep and medication explanations still require clarification'],
  single:['A single unexpected panic attack is recorded, not repeated attacks','Follow-up shows no recurrence, persistent worry, or changes in routine','No persistent fear of scrutiny or specific cue is reported'],
  nerves:['The record shows short-lived anxiety about a new presentation, not a persistent pattern','The person continued attending, with no sustained avoidance or interference','The record does not support a persistent phobic pattern or recurrent unexpected panic'],
  sleep:['There was brief concentration difficulty during night shifts, not a pattern across roles','Difficulties resolved when the temporary schedule ended','The evidence favors a temporary sleep or schedule effect rather than a persistent developmental pattern'],
  timed:['Errors occurred in speed trials, but suitable untimed tasks did not show a lasting weakness','Assessment and follow-up show typical attainment without persistent learning impairment','Under appropriate untimed conditions, there is no evidence of an enduring deficit in the listed learning domains'],
  low:['A short period of low mood is documented without a wider sustained pattern','Ordinary functioning returned within days without ongoing impact','The follow-up did not establish a sustained mood, identity-memory or psychotic pattern']
 };
 const detail={
  panic:['social','phobia','depression'],social:['phobia','panic','autism'],phobia:['social','panic','autism'],
  adhd:['reading','autism','depression'],autism:['adhd','social','did'],reading:['math','adhd','social'],math:['reading','adhd','social'],
  depression:['adhd','schizophrenia','did'],did:['schizophrenia','autism','depression'],schizophrenia:['did','depression','panic']
 };
 function recipe(d){
  const key=d.answer.replace(/^dsm-/,'');
  if(patterns[key]){
   return [patterns[key],courses[key],contrasts[key],[principles[key],...detail[key].map(k=>principles[k])]];
  }
  const clue=caveats[d.verified]??caveats[
   /no recurrence/i.test(d.timing)?'single':/presentation/i.test(d.timing)?'nerves':/temporary schedule/i.test(d.timing)?'sleep':/timed|speed|school entry/i.test(d.timing)?'timed':'low'];
  const near=key==='defer'?['social','adhd','schizophrenia']:['panic','math','depression'];
  const alternatives=[patterns[near[0]][0],patterns[near[1]][0],patterns[near[2]][0]];
  return [[clue[0],...alternatives],
   [clue[1],courses[near[0]][0],courses[near[1]][0],courses[near[2]][0]],
   [clue[2],contrasts[near[0]][0],contrasts[near[1]][0],contrasts[near[2]][0]],
   [principles[key],...near.map(k=>principles[k])]];
 }
 function make(n,d){
  return recipe(d).map((choices,i)=>{
   const shift=((Math.imul((n>>>0)^Math.floor(n/4294967296),0x45d9f3b)>>>((i*4)+3))+(i*3))%choices.length;
   return {id:fields[i][0],choices:choices.slice(shift).concat(choices.slice(0,shift)),correct:(choices.length-shift)%choices.length};
  });
 }
 function check(c,memo={}){
  const missing=[],wrong=[];
  for(const q of c?.study??[]){
   const value=memo[q.id];
   if(!/^[0-3]$/.test(value??''))missing.push(q.id);
   else if(Number(value)!==q.correct)wrong.push(q.id);
  }
  if(c?.study){
   // These handwritten sections are checked only for completeness; no automated interpretation.
   if(['F-1','F-2','F-3','F-4'].filter(id=>new RegExp('\\b'+id+'\\b','i').test(memo.dxSupport??'')).length<2)missing.push('dxCitations');
   for(const k of ['dxSupport','dxDifferential','dxNext'])if(String(memo[k]??'').trim().length<28)missing.push(k);
  }
  return {missing,wrong};
 }
 const label=k=>fields.find(([id])=>id===k)?.[1]??(k==='dxCitations'?'two evidence sheet IDs in Supporting evidence':null);
 const value=(c,m,k)=>/^[0-3]$/.test(m?.[k]??'')?c?.study?.find(q=>q.id===k)?.choices[Number(m[k])]:undefined;
 const esc=s=>String(s??'').replace(/[<>&"']/g,k=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[k]));
 function render(c,d){
  if(!c.study)return '';
  return '<section class="jp-study" aria-labelledby="studyTitle"><div class="eyebrow">REQUIRED FOR NEW DIAGNOSTIC DOSSIERS</div><h4 id="studyTitle">Evidence and reasoning worksheet</h4><p>Read F-1 to F-4 and the Psych Wiki. Several statements may be clinically true in other cases. Pick the one supported by <em>this</em> record. The scanner checks these choices, not the meaning of your handwritten notes.</p><button class="secondary" type="button" id="openWikiFromReport">Study in the Psych Wiki</button>'+c.study.map((q,i)=>{
   const [,title,hint]=fields[i];
   return '<fieldset><legend>'+esc(title)+'</legend><p class="quiet">'+esc(hint)+'</p>'+q.choices.map((choice,j)=>'<label><input type="radio" name="'+esc(q.id)+'" value="'+j+'" data-dx-study="'+esc(q.id)+'" '+(d.memo[q.id]===String(j)?'checked':'')+'><span>'+esc(choice)+'</span></label>').join('')+'</fieldset>';
  }).join('')+'</section>';
 }
 return {fields,make,check,render,label,value};
});
