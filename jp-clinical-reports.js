/* Fictional clinical records. These passages supply observations, not the answer key. */
(function(root,factory){
 const moduleApi=factory();if(typeof module==='object'&&module.exports)module.exports=moduleApi;else root.JPClinicalReports=moduleApi;
})(globalThis,function(){
 'use strict';
 const report={
  'dsm-depression':[
   'The client described the change by comparing two ordinary days. Before this period, they would make something after work and send a photo to a friend. Now the materials stay on the table unused. They tried going back to the activity twice because they expected it to draw them in; neither attempt felt rewarding. The loss of interest was also there on a day off when there was no work pressure.',
   'When asked to work through a recent morning, the client described waking before the alarm, being too tired to get started, and eating much less than usual later in the day. They reread routine messages several times and put off answering them because they could not decide what to say. They also described judging themselves harshly for tasks they would normally consider manageable. Low mood, loss of interest, and these changes overlapped, rather than taking turns on isolated bad days.',
   'The follow-up record describes a missed shift and a second missed commitment in a different setting. At both appointments the client was able to answer questions and describe past interests clearly. That intact conversation did not contradict their account of the hours outside the appointment. The significant change is from their own usual routine, not from how visibly upset they looked in the room.',
   'I asked separately about past periods of unusually elevated or irritable mood, noticeably increased activity, and needing much less sleep while still feeling rested. None was identified in the available history. Here, less sleep was followed by tiredness. Problems concentrating were documented during this change in mood; the record does not show the same difficulty as a longstanding childhood pattern.'
  ],
  'dsm-panic':[
   'I asked the client to describe the minute before an episode rather than just the worst moment. They had been going about an ordinary activity and did not report feeling afraid of the room, being watched, or about to encounter a feared object. The first noticeable change was an abrupt pounding heartbeat, followed quickly by shaking, sweating, breathlessness and dizziness. They described similarly rapid onsets on more than one occasion.',
   'The client could describe calm periods between the episodes. Those calmer periods did not end the problem: they began checking how their body felt before leaving the house and canceled plans when they worried that exertion would bring on another episode. They said, “I’m not so worried about the place. I’m worried it’ll start again and I won’t know why.”',
   'The follow-up chronology separates the abrupt episodes from the longer period of worry about them. The file records both unexpected onset and changes in routines continuing after the early episodes. No arrival-time pulse was used as a substitute for the episode history; the client was not having an attack during the review.',
   'An early referral note used the word “avoidance,” but did not say what was being avoided. When clarified, the changes centered on another unexplained episode, not on being embarrassed or encountering one predictable cue. See F-4 for the separate medical review; physical symptoms alone do not tell us their cause.'
  ],
  'dsm-social':[
   'When asked about an ordinary interaction, the client described knowing the answer to a question and staying silent because they expected others to notice their voice shaking. They spent time afterward replaying what others might have thought. The feared outcome was being judged as incompetent or embarrassing, not a belief that the room itself was dangerous.',
   'The client described a different interaction away from the original referral setting. They wanted to take part, but the same concern about being observed surfaced. Tasks they could finish on their own became much more difficult when they had to do them in front of someone unfamiliar. That comparison helped separate a fear of evaluation from a lack of interest in other people.',
   'I asked about the physical anxiety the referring note called “panic.” The client could describe a fast heartbeat and shaking during feared interactions; they did not describe repeated unexpected attacks while doing ordinary activities without scrutiny. They could point to specific things they had skipped or changed to avoid feeling watched.',
   'The collateral record described ordinary, supported interactions and did not document an ongoing threat in the particular settings discussed. That matters for this file, but it does not license dismissing reported harm or discrimination in other cases. The signed timeline should be used to judge persistence, not the date of the most recent referral.'
  ],
  'dsm-phobia':[
   'The client gave an example in which fear began on noticing the particular object or situation, before anyone else commented or reacted. They said it could happen in an empty setting or beside someone they trusted. When asked what they anticipated, they described the encounter itself, not strangers noticing that they were anxious.',
   'The client described being calm on a route up to the point where they expected the cue, changing course there, and feeling relief afterward. They had organized work, travel, or appointments around avoiding a repeat. I collected this account in an interview; no exposure or live demonstration was required for the fictional assessment.',
   'The record describes the fear in circumstances where the identified cue posed little actual risk. The client distinguished those examples from situations where caution would make sense. The avoidance is relevant because it repeatedly got in the way of practical or social plans, not because everyone should be comfortable with the same things.',
   'The person did not report a wider group of places avoided because escape or help would be hard to find. Episodes of physical anxiety were tied to the cue rather than unexpectedly recurring across unrelated situations. See the first-person account for the actual cue and F-2 for how long the pattern affected daily life.'
  ],
  'dsm-adhd':[
   'I asked for a walk-through of a recent task the client knew how to do. They began the handover, noticed a different unfinished task, switched to it, and later discovered they had not passed on the first piece of information. They understood the original instruction when asked to repeat it. The problem was holding the sequence through interruptions, not learning the task itself.',
   'At home, the client described misplacing a needed item, missing a reminder, and forgetting the final step of an errand after starting another one. The informant described helping with similar routines when the client was much younger. Childhood notes mention losing supplies and incomplete work even when the student understood the topic.',
   'The school history and present-day examples were gathered separately. In both, written checklists and fewer interruptions helped the client finish work, but those supports did not make the longstanding pattern disappear. The client could concentrate well in some structured or highly engaging situations. That variation does not, on its own, refute the recurring difficulties elsewhere.',
   'The difficulties were not confined to reading, mathematics, a recent job change, or a period of low mood. I also reviewed the account of sleep and medication changes. The signed record does not attribute the whole history to those factors; compare its childhood dates and current examples rather than inferring onset from the referral date.'
  ],
  'dsm-autism':[
   'The client described enjoying one-to-one time with familiar people but finding a fast group exchange hard to enter. Instructions that implied rather than stated an expectation were particularly difficult. In an example from early schooling, a teacher’s gesture and tone carried information the client did not realize was part of the instruction. A direct explanation worked better.',
   'In the interview the client asked how much detail was expected before answering and used explicit questions to check the interviewer’s meaning. Older records describe different approaches to joining peers and interpreting their intentions. These observations concern reciprocity, nonverbal signals and how relationships are navigated; willingness to connect was not in question.',
   'There was a separate developmental history of strong discomfort with ordinary background sounds and marked difficulty when a familiar sequence changed abruptly. The client brought an example of a written plan that made a busy day manageable. The support helped participation rather than proving the differences had vanished.',
   'The communication pattern could be described in familiar, low-pressure contexts as well as situations the client found stressful. Fear of judgment alone did not account for that history. I recorded strengths and helpful supports alongside difficulties and did not draw a conclusion from eye contact or a single observation in the room.'
  ],
  'dsm-reading':[
   'The client explained a set of instructions correctly when it was read aloud, then paused repeatedly trying to read an equivalent written passage. They worked carefully through unfamiliar words, sometimes beginning again when the word they had decoded did not fit the sentence. Familiar words were easier, but the amount of effort remained high.',
   'School records describe a similar contrast between oral understanding and independent reading before the current referral. Targeted instruction helped with some frequently used words, but accurate, fluent decoding did not catch up. The later assessment note reported a marked word-reading weakness under appropriate, untimed conditions.',
   'At work or in study, spoken explanations let the client show what they knew. Written instructions still took unusually long, especially when the vocabulary was new. The client described asking for the same information in audio form rather than avoiding the content. The impact came from access to the printed material, not lack of interest in the subject.',
   'The assessor reviewed familiarity with the language of instruction, schooling, and sensory history. Mathematics did not show the same core difficulty in this fictional evaluation. There was no reliance on letter reversals, a single class grade, or a timed fluency observation in isolation.'
  ],
  'dsm-math':[
   'I asked the client to explain a calculation without a timer. They understood what the instructions requested and could repeat them accurately. When the quantities changed, they lost track of which value belonged to which place and started again. When asked to compare two approximate amounts, they could discuss the practical situation but had difficulty choosing which amount was larger without working through it step by step.',
   'Prior teaching notes describe repeated difficulty recalling basic facts and checking whether an answer was plausible. Targeted help and written layouts improved some steps. The school and adult records still show difficulty with quantities and calculations after that support, including when a task was explained clearly and the client was not being rushed.',
   'The client described managing familiar tasks with a calculator and a reference sheet. When the routine changed, they often needed another person to verify the quantities. The impact appeared in practical work or study tasks, not just in dislike of mathematics. Reading and explaining a written procedure was a relative strength.',
   'The record does not interpret anxiety as irrelevant: the client reported more distress under time pressure. But the assessment documented a number-specific pattern even when the timer and audience were removed. F-4 distinguishes this from a language-of-instruction problem or missed teaching.'
  ],
  'dsm-did':[
   'The client first noticed gaps when looking back at ordinary events, not while trying to recover memories of a particular past event. One example involved an appointment they could verify from a calendar and a follow-up message but could not recall attending. The collateral note, gathered with consent, confirmed the appointment rather than offering an explanation for the gap.',
   'The client also described involuntary shifts in their sense of agency with recurring differences in behavior and what they could remember. The signed record identifies a pattern of distinct self-states, drawing on more than one interview and corroborating notes. The assessor did not infer this from a change in tone, an identity label, or a name used in an interview.',
   'The client described distress when familiar routines contained missing stretches. At work a completed handover was corroborated by ordinary records the client could not place in memory. Those examples differed from being briefly distracted and then remembering after a prompt. I distinguished the verified events from the client’s own interpretation of why they happened.',
   'The clinician reviewed possible effects of sleep, medication, substances and other medical causes, as well as cultural and spiritual context. The case does not use a traumatic backstory as proof. It documents both the identity experience and the memory gaps; neither hearing a voice nor feeling detached would determine the opinion on its own.'
  ],
  'dsm-schizophrenia':[
   'The client described hearing speech when no nearby conversation was found, while fully awake in more than one setting. They were able to discuss some practical routines clearly. At other points the interviewer repeatedly asked how one thought connected to the next because the answers moved between unrelated subjects without an understandable connection. Those episodes were recorded separately from the account of hearing speech.',
   'A follow-up interviewer noted the same features on later visits, not simply as a retelling of the first observation. Earlier work and appointment records described a gradual decline from the client’s usual functioning, followed by a period with more pronounced symptoms. The timeline separates the period of active symptoms from the overall length of the difficulties.',
   'The client’s priority was to keep appointments and get back to a manageable routine. Their account was taken seriously without treating every interpretation as verified. The report describes perception, communication and daily functioning; it does not make assumptions about character, dangerousness or capacity from the symptoms.',
   'The team compared the dates with the mood assessment and reviewed medical and substance alternatives. The record does not confine the experiences to a major mood episode or to falling asleep. It does not document recurrent identity-linked amnesia. Neither one symptom nor the fact that someone appeared withdrawn would settle this file.'
  ]
 };
 const unresolved={
  'Earlier onset and persistence are not yet established':['The referral summary counts the concern from an earlier date than the client could verify. In the interview the client could identify the first missed social commitment only within the recent documented period. There is a second earlier note, but it says “quiet in groups” and gives no account of fear, avoidance or interference.',
   'Current examples do show concern about judgment and efforts to avoid ordinary interactions. They do not tell us how long that same pattern was present. A dated earlier account of fear and its effect on participation would matter more than simply copying the earlier referral date.'],
  'Medical review pending':['The client dated the first spell to around the time a health issue and a medication change were being discussed. Intake described a racing heart, shaking, sweating and dizziness. The account of symptoms during the spells is signed; the copy in the packet does not resolve the sequence between the symptoms and the medical change.',
   'The client’s later worry and changes to travel plans are reasonably well documented. They do not settle what produced the spells. There is a request for a separate medical review, but no signed response. An unchecked result is not the same as a normal result.'],
  'Signed accounts conflict on the main feared outcome':['The first interviewer recorded that the client expected distress from the enclosed room even alone. A later signed note describes a different concern: being seen looking frightened in the room. Both notes describe avoidance of the same room and missed work sessions. Neither explains the discrepancy.',
   'The assessor did not mark either note as withdrawn or superseded. No follow-up describes what happens when the same room is empty or what happens when scrutiny occurs somewhere open. That comparison would help establish the feared outcome; the existing notes establish distress, not which interpretation is correct.'],
  'Early history incomplete':['The client described a particularly noisy part of the current workplace and gave examples of taking breaks there to finish a shift. That is a concrete account of sensory strain. The referral did not ask about early conversational reciprocity, nonverbal communication, friendships, or routine patterns outside the placement.',
   'The appointment note marks the developmental interview as pending. The current report makes no assumption that the difficulties were present or absent in childhood. A noise sensitivity at work does not answer the questions the developmental interview was meant to cover.'],
  'Education and testing history incomplete':['An instructor observed trouble with unfamiliar words and some quantities in the first few weeks of a new class. The client completed items that used familiar wording and previously taught methods more consistently. The classroom sample does not distinguish an enduring learning difficulty from unfamiliar language or material.',
   'The packet has no earlier school history, appropriate assessment summary, or record of how the client responds to targeted instruction. There is evidence that the present class is demanding. There is not yet enough evidence to identify an impairment in reading or mathematics.'],
  'Timeline and differential unresolved':['One interview describes low mood and disrupted sleep; another includes an account of hearing a voice. The notes were made close together, but neither establishes which features preceded the others or whether the perceptual experience persisted outside periods of mood or sleep change.',
   'Earlier functioning and the medical and medication history have not been independently reviewed. The observed change deserves attention, but the record is too early and incomplete for a specific opinion among the available options. A follow-up should establish a dated sequence rather than treating a single perceptual symptom as decisive.']
 };
 const noMatch=[
  [/no recurrence/i,'The client described one abrupt, upsetting episode in enough detail to distinguish it from vague tension. In the dated follow-up they described going back to the same ordinary activities. They did not report another episode, persistent worry about its meaning, or a change in behavior to prevent another one.'],
  [/presentation/i,'The client reported nerves before a first presentation, then completed it and was more comfortable on the next occasion. They did not drop activities, spend the following weeks avoiding people, or report a separate pattern of sudden episodes or object-specific fear.'],
  [/temporary schedule/i,'The client could link a short stretch of forgetfulness to a temporary pattern of night shifts. They and the informant described their usual daytime routines separately. After returning to the earlier schedule, the same responsibilities no longer caused the documented difficulties; neither record establishes a broader developmental pattern.'],
  [/timed|speed|school entry/i,'The classroom note described errors when the client had to work quickly with an audience. In calmer untimed work, they showed age-expected word reading and number reasoning and could explain their steps. The instructor described no continuing problem accessing assignments, and earlier records did not indicate a persistent learning difficulty.'],
  [/./,'The client described feeling low and tired for a short period. They could still enjoy familiar activities and returned to their usual plans at follow-up. Neither the interview nor the dated follow-up establishes a sustained cluster of mood symptoms, a continuing perceptual change, or recurrent identity-linked memory gaps.']
 ];
 const sheets=[
  ['dx-interview-extract','F-1','Client interview'],
  ['dx-day-log','F-2','Timeline & impact'],
  ['dx-observation','F-3','Psychologist’s report'],
  ['dx-control','F-4','Differential review']
 ];
 function bundle(d){
  const found=report[d.answer];
  if(found)return found;
  if(d.answer==='defer'){
   const evidence=unresolved[d.verified];
   return evidence?[
    ...evidence,
    'The interview and dated records were compared separately. There is enough documentation to describe why the client was referred and how the difficulty affected daily activities. The unresolved point changes how the evidence can be interpreted; a confident label would imply the missing review had been done.',
    'My handoff would preserve both the current concerns and the limits of the record. Request the specific dated clarification or review above rather than asking the next reader to repeat the whole assessment. The clerk’s authority over the paperwork does not turn a draft or an absent response into evidence.'
   ]:null;
  }
  if(d.answer==='dsm-none'){
   const evidence=noMatch.find(([pattern])=>pattern.test(d.timing))?.[1];
   return [
    evidence,
    'I used the follow-up to check whether the first account also described an ongoing change from the client’s usual level of functioning. The dated notes do not show continuing interference of the type suggested by the referral. They do describe the client’s initial difficulty, which should stay in the record rather than being dismissed.',
    'The initial referral was written before later examples were collected. It names a symptom or situation, not the whole pattern. The completed follow-up helps distinguish a brief or specific difficulty from a persistent syndrome among the options offered for this file.',
    'An opinion limited to these choices should not be read as a statement that every possible explanation was assessed or that support is unnecessary. The client’s experience can be recorded accurately without assigning a condition that the available file does not establish.'
   ];
  }
  return null;
 }
 function apply(c,allowed=true){
  if(!allowed||!c.dsm||!c.clinicalStory||c.fullClinicalReport)return c;
  const d=c.clinicalStory, narrative=bundle(d);if(!narrative)return c;
  const [interview,timeline,assessment,differential]=sheets.map(([id])=>c.pages.find(p=>p.id===id));
  if(!interview||!timeline||!assessment||!differential)return c;
  interview.name='F-1 · Client interview and referral history';
  interview.intro='Signed intake record. The first section records the client’s words; the later sections summarize what they described. This is a fictional client, not a questionnaire for you.';
  interview.p=['In the client’s words — “'+d.interview+'”','Situations described — '+d.setting,'Follow-up example — '+narrative[0]];
  timeline.name='F-2 · Timeline and functioning record';
  timeline.intro='Dated course and daily impact, compiled from the intake and follow-up. These notes describe functioning, not a diagnosis.';
  timeline.p=['Course — '+d.timing,'Daily impact — '+d.impact,'Corroboration and context — '+narrative[2]];
  assessment.name='F-3 · Psychologist’s interview report';
  assessment.intro='Signed assessment narrative · Petalbrook Psychology Office. The clinician records the history and supporting observations here; the diagnostic opinion field was left for your in-game review.';
  assessment.p=[
   'Client presentation and examples — '+narrative[0],
   'Findings from the interview — '+narrative[1],
   'Observed versus reported — '+d.observation,
   'Day-to-day functioning and corroboration — '+narrative[2],
   'Interpretation and limits — '+narrative[3]
  ];
  differential.name='F-4 · Differential and medical review';
  differential.intro='Signed review note. Compare the alternatives here with the evidence in F-1 to F-3. Separate what the record excluded, what it left open, and what it never assessed.';
  differential.p=['Alternative explanations considered — '+d.comparison,'Review of medical and contextual factors — '+d.medical,
   'What to carry into the opinion — '+narrative[3],
   'Record status — '+d.verified+'. This packet does not establish that every diagnosis outside the offered choices has been excluded.'];
  c.fullClinicalReport=true;
  return c;
 }
 return {sheets,apply};
});
