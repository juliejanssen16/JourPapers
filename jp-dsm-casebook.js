/* Original fictional vignettes; this is authored game content, not a screening algorithm. */
(function(root,factory){
 const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.JPDSMCasebook=api;
})(globalThis,function(){
 'use strict';
 const collections=[
  ['mixed','Mixed desk · all case types','diagnostic-dsm-mixed'],
  ['anxiety','Anxiety clinic','diagnostic-dsm'],
  ['development','Attention & development','diagnostic-dsm-development'],
  ['learning','Reading & mathematics','diagnostic-dsm-learning'],
  ['presentations','Mood, dissociation & psychosis','diagnostic-dsm-presentations']
 ];
 const labels=[
  ['dsm-adhd','Attention-Deficit/Hyperactivity Disorder (ADHD)'],
  ['dsm-autism','Autism Spectrum Disorder'],
  ['dsm-reading','Specific Learning Disorder, with impairment in reading (dyslexia)'],
  ['dsm-math','Specific Learning Disorder, with impairment in mathematics (dyscalculia)'],
  ['dsm-depression','Major Depressive Disorder (depression)'],
  ['dsm-did','Dissociative Identity Disorder (DID)'],
  ['dsm-schizophrenia','Schizophrenia']
 ];
 const ids={
  development:['dsm-adhd','dsm-autism'],
  learning:['dsm-reading','dsm-math'],
  presentations:['dsm-depression','dsm-did','dsm-schizophrenia']
 };
 const notes={
  'dsm-adhd':'ADHD: look for persistent inattention and/or hyperactive-impulsive behavior that started in childhood, shows up in more than one setting, and interferes with life. Difficulty concentrating that starts only with poor sleep or a mood episode is a different clue.',
  'dsm-autism':'Autism Spectrum Disorder: look for a developmental pattern involving both social communication and interaction, and restricted or repetitive patterns (including differences in response to sensory input). An isolated trait, such as sensory sensitivity or limited eye contact, is not enough.',
  'dsm-reading':'Specific Learning Disorder, with impairment in reading (dyslexia): consider a lasting pattern of difficulties in accurate or fluent word reading and decoding despite appropriate teaching and support. Look for school history, testing and day-to-day impact, not letter reversals alone.',
  'dsm-math':'Specific Learning Disorder, with impairment in mathematics (dyscalculia): look for persistent difficulty with number concepts, arithmetic facts, calculation or mathematical reasoning, despite appropriate teaching and support. Being nervous about timed arithmetic is not enough.',
  'dsm-depression':'Major Depressive Disorder: consider sustained changes in mood or interest with several other symptoms, lasting at least two weeks and causing significant distress or impairment. Review previous periods of mania or hypomania, medical causes, substances and other explanations before settling on this option.',
  'dsm-did':'Dissociative Identity Disorder: look for a disruption of identity with distinct self-states and recurrent gaps in memory beyond ordinary forgetting, with significant distress or impairment. Clarify the medical, substance, cultural and spiritual context. Hearing a voice, feeling detached or having a trauma history does not establish DID by itself.',
  'dsm-schizophrenia':'Schizophrenia: look for a sustained change in functioning over at least six months, with a documented active period of psychotic symptoms. Assess the broader symptom pattern and timeline, including the relation to mood episodes, medical conditions and substances. Hearing voices by itself is not enough.'
 };
 const base=(answer,interview,setting,timing,impact,observation,comparison,medical,verified)=>({answer,interview,setting,timing,impact,observation,comparison,medical,verified});
 const careful='A signed assessment is available in this fictional case. Its conclusion about alternatives applies only to the authored record.';
 const settled='Key details agree across dated and signed records';
 function build(kind,variant,age){
  switch(kind){
   case 'dsm-adhd':return base(kind,
    variant?'Even in jobs I liked, I lost my notes and started the next task before finishing the last. My sibling says we used to pack my bag together every day.':'I do better when someone gives me one step at a time. Instructions can be clear and still disappear when I move to the next task.',
    'Long-standing difficulties following multi-step tasks, organizing deadlines, sustaining attention, noticing details, keeping track of needed items, and remembering obligations. The clinician confirmed the pattern in both work and home settings.',
    'Primary-school records describe several of the same issues by age '+age+'; employment and home records show it continued through the past year.',
    variant?'Misses handover steps at work and frequently needs help managing household deadlines.':'Can do skilled work but misses steps in handovers and needs substantial reminders for appointments and bills.',
    'A developmental interview and informant reports agree that difficulties persist even on rested days and during activities that do not require reading or arithmetic.',
    'The pattern predates periods of job stress and is not confined to low mood, sleep disruption, or one learning domain.',
    'Sleep history, medication and substance review, and mood history did not explain this pattern. '+careful,settled);
   case 'dsm-autism':return base(kind,
    variant?'I like spending time with friends one-on-one. In groups I have to work out when it’s my turn. Last-minute room changes can use up all my energy.':'I care about the people I work with. I’m more comfortable when they tell me what they mean directly and when I can prepare for a change.',
    'Childhood and adult notes describe differences in conversational reciprocity, interpreting gestures and tone, and navigating changing friendship expectations. Quiet familiar settings do not remove the whole pattern.',
    'Developmental records describe these differences from preschool onward at school and home, with support needs becoming more noticeable when demands increased.',
    variant?'Benefits from written workshop schedules and a quieter break space; abrupt changes can make attendance hard.':'Has developed ways to prepare for meetings, but benefits from advance notice, written expectations and a quieter workspace.',
    'Alongside the social-communication history, the record documents marked sensitivity to ordinary sound and difficulty adapting to unexpected routine changes. The client also describes specific approaches that help them participate.',
    'The pattern is not limited to fear of judgment. Communication differences persist in familiar, low-pressure interactions and are not better explained by developmental level alone.',
    careful,settled);
   case 'dsm-reading':return base(kind,
    variant?'If you read it to me I can talk about the whole thing. Reading the same paragraph on my own takes forever.':'I can explain the story when I listen to it. When I read it myself, I get stuck working out the words.',
    'Persistent difficulty decoding unfamiliar words, reading words accurately and fluently, and spelling. Oral understanding is a relative strength.',
    'School records show the difficulties from early primary school. Two terms of targeted reading support helped, but the difficulty remained after more than six months.',
    variant?'Written safety instructions take substantially longer to read, even when the work itself is familiar.':'Needs significantly more time for written study and work instructions, but understands the material when it is read aloud.',
    'Age-normed assessment and classroom records agree that word reading remains well below expectation, despite adequate instruction and familiarity with the language. This is a fictional testing summary, not a test in the game.',
    'The difficulty stays present without a timer or audience and when attention is supported. Assessment does not show the same core difficulty in mathematics.',
    'Language, hearing, vision, developmental history and access to instruction were considered; none better explains the reading pattern.',settled);
   case 'dsm-math':return base(kind,
    variant?'I can read the procedure, but if the numbers change I lose track of which amounts belong together. It still happens when nobody is timing me.':'I often know the words in the question but can’t get the amounts to make sense. It isn’t just that I dislike timed tests.',
    'Across lessons and routine tasks, the record describes difficulty estimating quantities, retrieving basic arithmetic facts, aligning place values and completing calculations accurately.',
    'The pattern first appeared in primary school and was still evident in supported work after more than six months of targeted instruction.',
    variant?'Needs repeated checks for stock quantities and extra support with practical maths at college.':'Needs more support with invoices, time estimates and maths assignments; reading comprehension is a relative strength.',
    'Age-normed mathematics assessment and school records show well-below-expected number processing and calculation, including in calm, untimed settings with adequate instruction.',
    'The difficulty is not confined to performance anxiety or a lack of teaching. Supported attention and a clear written prompt did not resolve the number-specific problem.',
    'The fictional evaluation considered vision, hearing, language, broader developmental difficulties and educational access. None better explained the persistent maths pattern.',settled);
   case 'dsm-depression':return base(kind,
    variant?'I used to look forward to making things after work. Now even on my days off nothing feels worth starting.':'I still go to the things I planned, but the parts I used to enjoy don’t feel enjoyable. It’s been like that most days, not just after something goes wrong.',
    'The client describes low mood and loss of interest, alongside disrupted sleep, low energy, reduced appetite, concentration difficulty and persistent feelings of worthlessness.',
    'Core and accompanying symptoms cluster most days for '+(variant?'five':'four')+' weeks, a sustained change from their usual functioning.',
    'Has missed shifts, stopped hobbies they normally value, and struggles to keep up with household routines.',
    'The interview and dated follow-up show the symptoms together across home, work and rest days. The account is not just brief disappointment after a particular event.',
    'The client and a separate history review describe no lifetime manic or hypomanic episodes and no psychotic symptoms. Attention difficulties appeared with the same mood episode.',
    'The fictional clinician reviewed the medical and substance history and did not find a better explanation.',settled);
   case 'dsm-did':return base(kind,
    variant?'I found a note about a completed appointment on my calendar but cannot recall going. Sometimes the way I feel and act shifts and I feel detached from what I’m doing.':'Some recent conversations are missing from my memory. There are also times when my sense of who is directing what I’m doing changes in a way I did not intend.',
    'Two distinct self-states are described across interviews, with involuntary changes in sense of agency, behavior and access to memories. The interview does not use a traumatic backstory as evidence of a diagnosis.',
    'Several months of repeated gaps about ordinary daytime events, beyond ordinary forgetfulness. Dated appointment and activity notes corroborate examples.',
    'The gaps have disrupted appointments and work handovers, and cause significant distress.',
    'The clinician compared the client’s account with corroborating notes collected with fictional consent. Both documents describe identity disruption alongside recurring gaps, rather than only feeling detached.',
    'Ordinary distraction or mood shifts do not account for the missing stretches of familiar activities. The fictional review also assessed psychotic and trauma-related explanations rather than making a decision from a single experience.',
    'The events were not part of a culturally accepted or chosen spiritual practice. The medical, sleep, medication and substance review did not better account for the documented pattern.',settled);
   case 'dsm-schizophrenia':return base(kind,
    variant?'Sometimes I hear a conversation when I’m alone. I’d like the team to help me make sense of it so I can get back to my usual routines.':'I’ve been hearing comments when there isn’t someone there. At first I thought it was someone in the next room, but it’s happening in more than one place.',
    'The psychiatric assessment records recurrent hallucinations while awake and distinct episodes of disorganized speech. The notes describe a person seeking help, not a threat to others.',
    (variant?'Nine':'Eight')+' months of continuous difficulties, including six weeks when both active symptoms were repeatedly documented.',
    'A clear decline from previous functioning at work and difficulty maintaining usual appointments and household routines.',
    'Reports from the psychiatric assessment and follow-up show the symptoms across settings and distinguish persistent symptoms from a single episode or a sleep-transition experience.',
    'The review found no major mood episodes overlapping the active psychotic period, no established identity disruption with recurrent amnesia, and no evidence that the experiences were restricted to a shared cultural practice.',
    'The fictional psychiatry team reviewed medication, substance use, and other medical causes and found no better explanation in the record.',settled);
  }
  return null;
 }
 function unclear(collection,variant){
  if(collection==='development')return variant?base('defer',
   'The lights and noise are exhausting. I don’t know whether the same things bothered me when I was young.',
   'Sensory strain is documented in a busy workplace; the file has no social-communication or repetitive-pattern developmental history.',
   'Only the current placement is documented.','Needs to take breaks in a quieter area to complete some shifts.',
   'The assessor noted sound sensitivity but did not yet have a developmental interview.',
   'Sensory sensitivity alone does not distinguish an autism profile from other explanations.','The developmental interview and relevant history are pending.','Early history incomplete'):
   base('dsm-none','I was distracted on a few night shifts. Since I’ve returned to days I can follow my usual routines again.',
    'Brief forgetfulness on night shifts only; interview and informant records found no persistent developmental or cross-setting pattern.',
    'Symptoms resolved when the temporary schedule ended.','Normal functioning at home and at work resumed.',
    'Current follow-up shows no ongoing difficulties or developmental social-communication pattern.','A temporary change in sleep and schedule explains the documented complaints in this case.',careful,settled);
  if(collection==='learning')return variant?base('defer',
   'I’ve only been in this class a few weeks. I’m struggling with the words in the worksheets and with some of the maths.',
   'Performance varies by language and by whether the material has been taught.',
   'The earlier school records and response to targeted instruction are not available.','The client is spending longer on assignments in the new course.',
   'The record has a brief classroom sample but no appropriate assessment or long-term learning history.',
   'Interrupted instruction and language of testing remain plausible explanations. Neither learning specifier is established.',careful,'Education and testing history incomplete'):
   base('dsm-none','I rush through sums in front of the class. Given time after class, I can work them out and explain how.',
    'Difficulty seen only during speed trials; appropriate untimed numerical and reading assessments are within expectations.',
    'Brief performance difficulty; no persistent difficulty since school entry.','Regular work and assignments remain accessible.',
    'Follow-up with an untimed format shows age-expected word reading and number reasoning.','There is no documented ongoing learning impairment in either listed domain.',careful,settled);
  return variant?base('defer','My mood and sleep changed around the same time I started hearing a voice. I can’t give a reliable order yet.',
   'Transient reports of altered perception and low mood. A first assessment is available, but not a verified longitudinal record.',
   'Three weeks of records; the relation to mood and earlier functioning is unclear.','Currently needs support to keep up with work and basic appointments.',
   'The initial interview did not establish a sustained psychotic pattern or recurrent gaps with identity disruption. A single perceptual symptom is not enough.',
   'The psychiatric team has not resolved whether mood, medication, sleep or another cause better explains the experiences.',
   'A fuller medical assessment and earlier notes are pending.','Timeline and differential unresolved'):
   base('dsm-none','After an exhausting trip I had a couple of low days. I’m back to my normal routines now.',
    'A short-lived change in mood without sustained loss of interest or another persistent symptom pattern.',
    'A few days, resolved by follow-up.','Returned to usual work, hobbies and social plans.',
    'Follow-up did not find recurrent memory gaps, identity disruption or psychotic symptoms.','No listed presentation is supported by this complete brief follow-up; this is not a judgment about every possible difficulty.',careful,settled);
 }
 function story(n,collection,anxiety){
  const k=(Math.imul((n>>>0)^0x62baa11f,0x459ad3f)^Math.floor(n/4294967296))>>>0;
  const seed=(k^(k>>>15))>>>0;
  if(collection==='anxiety'||(collection==='mixed'&&seed%5===0))return anxiety(n);
  const group=collection==='mixed'?['development','learning','presentations'][(seed>>>5)%3]:collection;
  const choices=ids[group];if(!choices)return anxiety(n);
  const slot=(seed>>>9)%(choices.length*3+2),variant=!!((seed>>>23)&1);
  return slot>=choices.length*3?unclear(group,slot%2===0):build(choices[slot%choices.length],variant,7+(seed>>>16)%4);
 }
 return {collections,labels,ids,notes,story};
});
