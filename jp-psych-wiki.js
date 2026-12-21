/* Original educational summaries. Links go to public clinical and government sources. */
(function(root,factory){
 const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.JPPsychWiki=api;
})(globalThis,function(){
 'use strict';
 const sources={
  dsm:['APA · What is the DSM?','https://www.psychiatry.org/patients-families/what-is-the-dsm'],
  anxiety:['APA · Anxiety disorders','https://www.psychiatry.org/patients-families/anxiety-disorders/what-are-anxiety-disorders/'],
  panic:['NIMH · Panic disorder','https://www.nimh.nih.gov/health/publications/panic-disorder-when-fear-overwhelms'],
  social:['NIMH · Social anxiety disorder','https://www.nimh.nih.gov/health/publications/social-anxiety-disorder-more-than-just-shyness'],
  phobia:['SAMHSA · DSM-5 specific phobia comparison','https://www.ncbi.nlm.nih.gov/books/NBK519704/table/ch3.t11/'],
  adhd:['NIMH · ADHD','https://www.nimh.nih.gov/health/publications/attention-deficit-hyperactivity-disorder-what-you-need-to-know'],
  autism:['CDC · Autism clinical diagnosis','https://www.cdc.gov/autism/hcp/diagnosis/'],
  autismGuide:['NIMH · Autism spectrum disorder','https://www.nimh.nih.gov/health/publications/autism-spectrum-disorder'],
  sld:['APA · Specific learning disorders','https://www.psychiatry.org/patients-families/specific-learning-disorder/what-is-specific-learning-disorder'],
  depression:['NIMH · Depression','https://www.nimh.nih.gov/health/publications/depression'],
  bipolar:['NIMH · Bipolar disorder','https://www.nimh.nih.gov/health/publications/bipolar-disorder'],
  did:['APA · Dissociative disorders','https://www.psychiatry.org/patients-families/dissociative-disorders/what-are-dissociative-disorders'],
  schizophrenia:['APA · Schizophrenia','https://www.psychiatry.org/patients-families/schizophrenia/what-is-schizophrenia/'],
  szRules:['SAMHSA · DSM-5 schizophrenia comparison','https://www.ncbi.nlm.nih.gov/books/NBK519704/table/ch3.t22/'],
  szGuide:['NIMH · Schizophrenia','https://www.nimh.nih.gov/health/publications/schizophrenia']
 };
 const topics={
  method:['Study skills','Reading a clinical record','Differential diagnosis · limits · evidence',
   [
    ['A description is not a diagnosis','The DSM-5-TR describes patterns that clinicians evaluate in context. A symptom is an experience a person reports or a feature an assessor documents. A disorder is not inferred from one symptom, one score, or a checklist copied from the internet. This library summarizes concepts in original wording rather than reproducing the manual.'],
    ['Build a timeline before picking a label','Separate onset from the date of referral. Ask how often something occurs, where it happens, whether it represents a change from usual functioning, and how it affects everyday life. Support needs, impairment and distress are not all the same thing.'],
    ['Compare explanations','A differential is a comparison of plausible explanations. Some share a symptom; others may co-occur. Consider the person’s developmental history, mood, sleep, medication, substances, medical history and cultural context when relevant. An absent note is not proof that the symptom was absent.'],
    ['How the game grades','F-1 is the client’s account; F-2 is the timeline and everyday impact; F-3 is the clinical summary; F-4 discusses alternatives and missing evidence. “No listed diagnosis supported” means a sufficiently complete file does not support the options offered. “Defer” means a material question is still open. Neither decides whether the person deserves support.']
   ],'Two signed records disagree on when symptoms began, and onset matters. Is this a documented absence or missing evidence?','It is unresolved evidence. Explain the disagreement and defer if the timing could change the conclusion.', ['dsm']],
  'dsm-panic':['Anxiety','Panic Disorder','Unexpected attacks · persistent concern · behavior change',
   [
    ['The key pattern','A panic attack is an abrupt surge of intense fear or discomfort with physical or mental symptoms that peak within minutes. Panic Disorder involves recurrent unexpected attacks. An isolated attack or attacks entirely triggered by a known feared situation do not establish this diagnosis.'],
    ['Follow the timeline','After at least one attack, look for a month or longer of persistent concern about another attack or its consequences, a consequential change in behavior to avoid attacks, or both. The longest attack is not the duration that matters here.'],
    ['Compare alternatives','Ask if the attack was tied to being evaluated, one object or situation, or some other trigger. Symptoms such as breathlessness or a rapid pulse may have medical or substance-related causes. Agoraphobia can coexist with Panic Disorder and involves a different fear: difficulty escaping or getting help across certain settings.'],
    ['Avoid shortcuts','Feeling afraid during an episode does not establish its cause. Reassurance is not a substitute for assessing concerning physical symptoms in real life. JourPapers supplies invented medical and psychiatric notes; it cannot check anyone’s actual symptoms.']
   ],'A client has one unexpected attack, then three months without another attack or ongoing concern. What is missing?','Recurrence and the persistent after-effects needed for Panic Disorder. A panic attack by itself is not a panic disorder.', ['panic','anxiety']],
  'dsm-social':['Anxiety','Social Anxiety Disorder','Fear of negative evaluation · persistence · impact',
   [
    ['What is the feared outcome?','The central concern is being scrutinized or evaluated negatively: for example, being embarrassed, rejected or judged. The fear may involve conversations, being observed, performances, or several kinds of social situation. It is not simply disliking parties or being quiet.'],
    ['Read context and persistence','The fear is disproportionate in context, reliably occurs in the relevant situations, and leads to avoidance or intense distress. The pattern is typically lasting six months or more and must cause clinically significant distress or impairment. Actual bullying or discrimination should not be dismissed.'],
    ['Compare alternatives','A person who fears a specific elevator even when alone may be afraid of the situation itself rather than judgment. Social communication differences starting early in life can suggest a separate developmental pattern. Anxiety and autism can co-occur, so one does not rule out the other.'],
    ['What matters in the file','Compare the interview’s reason for avoiding an activity with the timeline and the observed effect on participation. Trembling, blushing or a fast pulse do not uniquely identify the diagnosis.']
   ],'Someone blushes during a first presentation, finishes it, and goes back with little distress. Does blushing settle the case?','No. It does not show a persistent, impairing fear of negative evaluation.', ['social','anxiety','autismGuide']],
  'dsm-phobia':['Anxiety','Specific Phobia','Specific cue · immediate fear · avoidance',
   [
    ['A specific trigger','Marked fear is tied to a particular object or situation, such as a dog, a height, or flying. Encountering it nearly always brings on fear promptly. A person may avoid it or endure it with intense anxiety.'],
    ['Beyond reasonable caution','The fear is out of proportion to the actual risk and social or cultural context. It is usually present for at least six months and results in clinically significant distress or interference, not just a preference to avoid something unpleasant.'],
    ['Compare alternatives','If the concern is being judged while using the elevator, look at social fear. If the concern is being unable to escape or get help across multiple settings, consider an agoraphobic pattern. A panic attack at the feared cue can occur with a phobia and does not by itself establish Panic Disorder.'],
    ['What matters in the file','Identify the cue, what happens when it is present, and how long it has disrupted life. Separate appropriate avoidance of actual danger from fear in safer contexts.']
   ],'The client panics when seeing a tame dog, but not during ordinary activities without dogs. Which detail helps separate this from Panic Disorder?','The attacks are predictably linked to the feared cue, rather than recurrent and unexpected.', ['phobia','anxiety']],
  'dsm-adhd':['Attention & development','Attention-Deficit/Hyperactivity Disorder (ADHD)','Developmental onset · more than one setting · impairment',
   [
    ['A developmental pattern','ADHD involves persistent inattention, hyperactivity-impulsivity, or both. Hyperactivity is not required for every presentation. For some adults, restlessness or difficulty managing responsibilities is more conspicuous than running around.'],
    ['What corroboration adds','Several symptoms must have been present before age 12. The pattern lasts at least six months, occurs in two or more settings and interferes with functioning. Children through 16 generally need six symptoms in the relevant domain; people 17 and older generally need five. An adult can be diagnosed even if they were not assessed in childhood.'],
    ['Compare alternatives','Sleep problems, mood and anxiety, medication, and medical conditions can affect attention. ADHD can co-occur with autism or a learning disorder. A reading-specific difficulty on well-supported tasks is a different clue from broad problems organizing tasks across work and home.'],
    ['Avoid shortcuts','A rating scale, a comment like “easily distracted”, or enjoying an absorbing activity does not settle the diagnosis. Clinicians use history, current functioning and other evidence alongside any formal measures.']
   ],'Concentration worsens only during a new period of sleep disruption. What history needs checking before concluding ADHD?','Whether a persistent pattern existed in childhood and across settings, and whether sleep better explains the current change.', ['adhd']],
  'dsm-autism':['Attention & development','Autism Spectrum Disorder','Developmental course · social communication · repetitive or sensory patterns',
   [
    ['Two areas to look for','The clinical pattern includes persistent differences across social reciprocity, nonverbal communication, and understanding or navigating relationships, together with restricted or repetitive patterns of behavior, interests or activities. At least two types of restricted or repetitive patterns are required; sensory differences can count as one type.'],
    ['Development and daily life','The pattern begins in the early developmental period, though it may become apparent only when demands rise or be masked by strategies learned over time. Assess the practical impact and what accommodations help. People differ in language, abilities, interests and support needs.'],
    ['Compare alternatives','Fear of being judged can lead someone to avoid social situations without explaining a broader developmental pattern. ADHD can overlap with autism and co-occur with it. Social communication and repetitive or sensory patterns need to be considered together rather than assumed from a single feature.'],
    ['Avoid shortcuts','Eye contact, enjoying friendships, and academic results do not settle whether someone is autistic. The game does not assign support levels or offer a self-test. A clinician considers strengths, context, history and direct evidence rather than stereotypes.']
   ],'A single note documents sound sensitivity but says nothing about developmental or social-communication history. What does it support?','It can document a sensory experience, but it does not establish the full developmental pattern.', ['autism','autismGuide']],
  'dsm-reading':['Learning','Specific Learning Disorder: reading','Dyslexia · decoding · word accuracy and fluency',
   [
    ['DSM terminology','Dyslexia is a common term for a pattern of reading difficulty. The DSM-5-TR diagnosis is Specific Learning Disorder with impairment in reading. Difficulties may include decoding unfamiliar words, accurate or fluent word reading, and related spelling challenges. Reading comprehension can also be affected.'],
    ['Persistence and assessment','Learning difficulties begin during school years, although they may become obvious only when demands increase. Look for meaningful interference and difficulties that persist for at least six months despite targeted help. Formal assessment and educational history matter; for adults, documented history may inform assessment.'],
    ['Compare alternatives','Evaluate language of instruction, opportunities for appropriate teaching, vision and hearing, broader intellectual and developmental factors, and attention. An oral-versus-written performance difference can be useful evidence in a case, but is not a universal requirement.'],
    ['Avoid shortcuts','Letter reversals alone do not identify dyslexia. Good reasoning, strong listening skills, or effective compensatory strategies do not erase difficulty with word-level reading.']
   ],'A client understands passages read aloud but persistently struggles to decode words after targeted reading help. What domain should you investigate?','Word reading and decoding. Check persistence, educational opportunity and the functional impact before drawing a conclusion.', ['sld']],
  'dsm-math':['Learning','Specific Learning Disorder: mathematics','Dyscalculia · number concepts · calculation',
   [
    ['DSM terminology','Dyscalculia is a common term for a pattern of mathematics difficulty. The DSM-5-TR diagnosis is Specific Learning Disorder with impairment in mathematics. Difficulties may involve number sense, arithmetic facts, accurate or fluent calculation, or mathematical reasoning.'],
    ['Read the learning history','Use school records, assessment results and what happened after targeted instruction. Look for difficulties beginning during school years and persisting despite help for at least six months, as well as significant interference with relevant activities. Do not infer this from one worksheet or grade.'],
    ['Compare alternatives','Math anxiety, limited or interrupted teaching, language demands and attention difficulties can affect performance. If difficulties remain on appropriately taught, untimed number tasks, anxiety alone may be less persuasive. Conversely, success in calm conditions can help interpret a timed-test result.'],
    ['Avoid shortcuts','Struggling with a number task is not evidence about intelligence. Dyscalculia and dyslexia describe different domains, but one person can have impairment in both. The game includes separate records to teach the distinction.']
   ],'A client makes errors only on speed trials and shows appropriate number reasoning and calculation when untimed. Is that enough?','No. Review whether a persistent mathematics difficulty remains across appropriate contexts, and examine the role of performance anxiety.', ['sld']],
  'dsm-depression':['Mood, dissociation & psychosis','Major Depressive Disorder','Change from baseline · mood or loss of interest · course',
   [
    ['A change in functioning','A major depressive episode involves at least five symptoms during the same two weeks or longer, with depressed mood or a marked loss of interest or pleasure among them. Changes can also involve sleep, appetite, energy, movement, concentration, or feelings of worthlessness or guilt. The symptoms cause significant distress or interfere with daily life.'],
    ['Episode and diagnosis are different','A depressive episode can occur in Major Depressive Disorder or as part of bipolar disorder. Look for past mania or hypomania, medical or substance-related explanations, and other conditions. A note that says “low mood” is not a lifetime history.'],
    ['Read the time course','Compare the client’s usual functioning with the current pattern. Which symptoms occurred in the same period? Do the documents show a sustained cluster or brief discouragement tied to one situation? The context matters; grief should not automatically be classified as, or used to rule out, depression.'],
    ['Avoid shortcuts','A person may be able to work or laugh while experiencing depression. Visible emotion on one day is not an adequate basis for diagnosis.']
   ],'A depressive episode is documented, but a note describes a past possible manic period that has not been evaluated. What should the fictional reviewer do?','Clarify the mood history before selecting Major Depressive Disorder; the current depressive episode alone does not distinguish it from a bipolar course.', ['depression','bipolar']],
  'dsm-did':['Mood, dissociation & psychosis','Dissociative Identity Disorder (DID)','Identity disruption · recurrent memory gaps · context',
   [
    ['Consider the pattern, not a stereotype','DID involves disruption of identity with two or more distinct personality states and changes in the sense of self or agency, alongside recurrent memory gaps beyond ordinary forgetting. Evidence may come from the person’s report or observations. It need not look dramatic.'],
    ['Ask what is missing and how it affects life','Memory gaps may concern everyday events or personal history. Clinicians look for distress or impairment and consider whether medical conditions, substances, or a broadly accepted cultural or religious practice better account for the experience. Trauma history may be relevant but does not establish DID.'],
    ['Compare alternatives respectfully','Detachment or a sense of unreality can occur without the identity disruption and recurrent gaps described above. Hearing voices by itself neither establishes schizophrenia nor excludes DID. Consider the full history, reality testing, context and corroborated memory changes without assuming a single symptom settles the differential.'],
    ['Avoid shortcuts','A change in mood, names, preferences or presentation is not by itself a diagnostic sign. The game does not invite players to uncover real memories, identify anyone’s self-states, or enter personal trauma details.']
   ],'A client reports feeling unreal under stress. There is no verified identity disruption or recurrent amnesia in the record. Is DID established?','No. Feeling detached is not specific to DID. The reviewer needs the broader pattern and an appropriate differential.', ['did','dsm']],
  'dsm-schizophrenia':['Mood, dissociation & psychosis','Schizophrenia','Psychosis · sustained course · functional decline',
   [
    ['Psychosis is broader than schizophrenia','Psychosis can involve changes in perception, beliefs or organization of thought. Schizophrenia is one possible diagnosis, not a synonym for hearing voices. The clinical pattern includes multiple symptoms; at least one is delusions, hallucinations or disorganized speech.'],
    ['Read the active and overall timeline','The DSM framework looks for a continuous disturbance over at least six months, including an active symptom period of about a month unless shortened by successful treatment, and a significant change in functioning. The first documented visit is not necessarily the start.'],
    ['Compare alternatives','Clinicians examine the relation between psychotic symptoms and mood episodes, substance or medication effects, medical conditions and other explanations. A brief perceptual symptom is insufficient. New psychotic symptoms can warrant assessment long before a long-term diagnosis is clear.'],
    ['Avoid shortcuts','Schizophrenia is not “split personality” and is not DID. People with schizophrenia are not inherently violent. The fictional records focus on experience, functioning and support rather than sensational events.']
   ],'Someone reports hearing a voice and the file has only a brief, incomplete timeline. What can you conclude?','A perceptual experience is documented. The broader symptom pattern, course and alternatives still need assessment; one experience does not establish schizophrenia.', ['schizophrenia','szRules','szGuide']]
 };
 const keys=Object.keys(topics);
 const esc=s=>String(s??'').replace(/[<>&"']/g,k=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[k]));
 function search(query){
  const words=String(query??'').toLowerCase().trim().split(/\s+/).filter(Boolean);
  return keys.filter(k=>{const t=topics[k],s=[k,...t.slice(0,3),...t[3].flat()].join(' ').toLowerCase();return words.every(w=>s.includes(w));});
 }
 function render(key='method',query='',fromCase=false){
  if(!Object.hasOwn(topics,key))key='method';
  const [group,title,subtitle,sections,question,answer,refs]=topics[key];
  const found=search(query);
  return '<header class="jp-wiki-cover panel"><div><p class="eyebrow">PETALBROOK · REFERENCE LIBRARY</p><h2 id="psychWikiTitle">Psych Wiki</h2><p>Study the patterns, compare alternatives, then apply what you read to a fictional dossier. These original summaries do not replace the DSM or professional assessment.</p></div>'+(fromCase?'<button type="button" class="secondary" id="wikiBackReport">Back to case report</button>':'')+'</header>'+
  '<div class="jp-wiki-grid"><aside class="jp-wiki-index panel" aria-label="Psych Wiki contents"><form id="psychWikiSearch"><label for="psychWikiQuery">Find a topic</label><div><input type="search" id="psychWikiQuery" maxlength="80" value="'+esc(query)+'"><button class="secondary" type="submit">Search</button></div></form><p class="quiet">'+found.length+' topics</p><nav aria-label="Wiki topics">'+found.map(k=>'<button type="button" class="secondary" data-wiki-topic="'+k+'" '+(k===key?'aria-current="page"':'')+'>'+esc(topics[k][1])+'</button>').join('')+(found.length?'':'<p>No topics match. Try “memory”, “reading” or “panic”.</p>')+'</nav></aside>'+
  '<article class="jp-wiki-article panel" aria-labelledby="wikiTopicTitle"><div class="eyebrow">'+esc(group)+'</div><h3 id="wikiTopicTitle" tabindex="-1">'+esc(title)+'</h3><p class="jp-wiki-deck">'+esc(subtitle)+'</p>'+sections.map(([h,p])=>'<section><h4>'+esc(h)+'</h4><p>'+esc(p)+'</p></section>').join('')+
  '<details class="jp-wiki-practice"><summary>Try a practice question</summary><p>'+esc(question)+'</p><details><summary>Reveal the reasoning</summary><p>'+esc(answer)+'</p></details></details><section class="jp-wiki-sources"><h4>Read the sources</h4><ul>'+refs.map(k=>'<li><a href="'+esc(sources[k][1])+'" target="_blank" rel="noopener noreferrer">'+esc(sources[k][0])+'</a></li>').join('')+'</ul></section></article></div>';
 }
 return {sources,topics,keys,search,render};
});
