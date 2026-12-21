(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;else root.JPCaseNames=api;
})(globalThis,function(){
 'use strict';
 const first=['Adela','Aisha','Alba','Alessia','Amara','Amir','Anika','Anouk','Arden','Aya','Basma','Bea','Bianca','Bo','Carys','Cassian','Céleste','Cleo','Dalia','Dara','Davi','Edda','Eli','Elif','Elio','Ellis','Emre','Esmee','Farah','Felix','Flora','Gael','Gio','Hana','Haruki','Iben','Idris','Inez','Ingrid','Isla','Jade','Jamal','Jasmin','Joris','Kaia','Kato','Kenji','Laila','Léon','Lena','Leonie','Linh','Lior','Liv','Luan','Lucía','Luna','Maël','Maja','Mari','Marisol','Marwa','Micah','Mika','Mira','Mona','Nadine','Nahla','Nia','Nico','Noa','Noor','Nova','Olive','Oona','Paloma','Pascale','Priya','Quinn','Rayan','Ren','Rina','Romy','Rosalie','Salma','Samira','Sana','Selin','Siena','Sofia','Sol','Tariq','Tess','Thea','Valeria','Vera','Yara','Yuki','Zahra','Zoë'];
 const last=['Adebayo','Adler','Almeida','Alvarez','Arslan','Bakker','Bello','Bennet','Bergman','Bex','Bos','Bowen','Braam','Brennan','Brooks','Costa','Darzi','Davies','Delacroix','Desai','Domínguez','Drake','Dubois','Dufour','Elst','Emery','Fadel','Farrell','Ferrer','Flores','Fong','Foster','Garcia','Ghosh','Gomes','Gray','Haddad','Hamada','Hartwell','Hoek','Hoshino','Ibrahim','Jacobs','Jansen-Smit','Jensen','Jung','Kaur','Keita','Khan','Kim','Klein','Koster','Laurent','Leclerc','Lee','López','Lund','Mahmoud','Mendes','Mertens','Mishra','Moreau','Mori','Nakamura','Nasser','Neves','Ng','Nguyen','O’Leary','Okafor','Olsen','Ortiz','Öztürk','Park','Patel','Pereira','Rahman','Reyes','Ricci','Rios','Rossi','Sato','Silva','Singh','Smit','Solano','Souza','Tanaka','Teixeira','Tran','Verbeek','Vermeer','Vidal','Vogel','Watanabe','Weber','Wong','Yilmaz','Zhang','Zimmer'];
 function mix(n){
  let x=n>>>0;
  x=Math.imul(x^(x>>>16),0x7feb352d);x=Math.imul(x^(x>>>15),0x846ca68b);
  return (x^(x>>>16))>>>0;
 }
 // Keep the selected name and surname stable; only modernize their spelling for new files.
 const plain=s=>s.normalize('NFD').replace(/\p{M}/gu,'').replace(/’/g,"'");
 function name(n,salt=0,plainLetters=true){
  const key=mix((n>>>0)^mix(Math.floor(n/4294967296)+salt+379));
  const given=first[key % first.length], surname=last[mix(key^0x826b175a)%last.length];
  const middle=key%9===0?' '+first[(key+1+mix(salt^key)%(first.length-1))%first.length]:'';
  const full=given+middle+' '+surname;
  return plainLetters?plain(full):full;
 }
 function start(game,fresh=false){
  if(game&&!Number.isSafeInteger(game.newNamesFrom))game.newNamesFrom=fresh?1:game.next;
  if(game&&!Number.isSafeInteger(game.plainNamesFrom))game.plainNamesFrom=fresh?1:game.next;
  return game;
 }
 function apply(c,g){
  const rootN=c.revision?.rootN??c.n;
  if(!Number.isSafeInteger(g?.newNamesFrom)||rootN<g.newNamesFrom)return c;
  const plainLetters=Number.isSafeInteger(g.plainNamesFrom)&&rootN>=g.plainNamesFrom;
  const old=c.nm, nm=name(rootN,0,plainLetters);
  const replace=v=>typeof v==='string'?v.replaceAll(old,nm):v;
  c.nm=nm;c.context=replace(c.context);
  for(const p of [...c.pages,...c.refs]){
   p.intro=replace(p.intro);p.p=p.p.map(replace);
   for(const l of p.lines){
    l.value=l.key==='preparedBy'?name(rootN,292,plainLetters):replace(l.value);
   }
  }
  for(const a of Object.values(c.answers)){
   for(const k of ['found','want','correct','reason'])if(typeof a[k]==='string')a[k]=replace(a[k]);
  }
  return c;
 }
 return {start,apply,name};
});
