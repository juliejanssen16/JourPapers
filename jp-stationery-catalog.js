(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;else root.JPStationeryCatalog=api;
})(globalThis,function(){
 'use strict';
  const groups = [
    {key:'ink',title:'Signature ink',description:'The color you draw with at the signing desk.',options:[
      {id:'rosewood',name:'Rosewood',color:'#793759',unlock:0},
      {id:'blueberry',name:'Blueberry',color:'#3E4F87',unlock:0},
      {id:'mulberry',name:'Mulberry Jam',color:'#65366D',unlock:1},
      {id:'eucalyptus',name:'Eucalyptus',color:'#335747',unlock:3},
      {id:'espresso',name:'Rose Espresso',color:'#654239',unlock:6},
    ]},
    {key:'folder',title:'Folder paper',description:'Sets the colors of the folder tabs on your desk.',options:[
      {id:'petal',name:'Petal Pink',swatches:['#FBDDEC','#EBC5E1','#824567','#EAC2D7','#FAE1EF','#F4D8EA','#E4B2CC','#61334D'],unlock:0},
      {id:'lilac',name:'Lilac Card',swatches:['#EEE3F9','#DAC5EE','#674083','#D8BDEB','#F2E9FA','#EBDDF7','#CAB0E0','#513164'],unlock:0},
      {id:'peach',name:'Peach Letter',swatches:['#FFE6D9','#F3CAB5','#885335','#EDC4AC','#FFF0E6','#F9E0D3','#E4B495','#663D29'],unlock:2},
      {id:'mint',name:'Mint Ledger',swatches:['#E0F3E9','#BCDCCB','#33634D','#BADAC7','#EBF7F1','#DFF0E5','#A8CDB5','#305640'],unlock:4},
      {id:'moon',name:'Blue Moon',swatches:['#E5EDFA','#C5D5F1','#405B8A','#BACFEC','#EFF3FE','#E1EBFA','#B4C7E9','#33466D'],unlock:7},
    ]},
    {key:'stamp',title:'Dispatch stamp',description:'Leaves your chosen mark on accepted dispatches.',options:[
      {id:'check',name:'Classic Check',mark:'✓',label:'FILED ✓',color:'#913D66',unlock:0},
      {id:'petal',name:'Petal Seal',mark:'✿',label:'✿ FILED',color:'#9F3F69',unlock:1},
      {id:'heart',name:'Filed With Care',mark:'♡',label:'FILED ♡',color:'#8E4872',unlock:2},
      {id:'letter',name:'Postroom Letter',mark:'✉',label:'✉ FILED',color:'#66457C',unlock:4},
      {id:'star',name:'Star Clerk',mark:'☆',label:'☆ FILED',color:'#765221',unlock:8},
    ]},
  ];
 const details={
  ink:'Changes the strokes you draw on both signature pads.',
  folder:'Changes the folder tabs on your Work tray and the active folder badge.',
  stamp:'Changes the design and color on new dispatch receipts. Older receipts stay as they were.',
  paper:'Changes the screen-only paper tint on dossiers and memos. Reading Tools takes priority.',
  mat:'Changes the pattern behind your papers and the Desk Reset work mat.',
  tabs:'Changes the color of evidence bookmarks in the reader and report. It does not change marks or errors.',
  scanner:'Changes the look of your scan station, including the housing and trim.'
 };
 const supplies=[
  ['paper','Dossier paper','Bureau Cream','#fffdf8','#f4e3d8','#66384c','plain'],
  ['mat','Desk mats','Bureau Lattice','#f7e3ed','#e9c5d8','#744662','grid'],
  ['tabs','Evidence tabs','Vanilla Tabs','#fff2cb','#e2c38c','#744b21','plain'],
  ['scanner','Scanner trim','Petal Housing','#f4dbe8','#d7a4c0','#643753','plain']
 ];
 for(const [key,title,name,light,trim,color,pattern] of supplies)groups.push({key,title,description:details[key],options:[{id:'desk',name,light,trim,color,pattern,unlock:0}]});
 const sets=[
  {id:'rosewater',name:'Rosewater Ribbon',note:'Blush tints, folded satin and a tiny bow seal.',palette:['#fff0f6','#efbad6','#834064','#d993b8','#742b53'],mark:'୨୧',stamp:'SEALED WITH CARE',pattern:'ribbon',items:['Pressed Rose Ink','Ribbon Pink Folder','Ribbon Seal','Rose Milk Paper','Satin Ribbon Mat','Rosebud Tabs','Rose Enamel Scanner']},
  {id:'lavender',name:'Lavender Hour',note:'Lilac glass, soft violet ink and an evening-star stamp.',palette:['#f5effe','#dbcaed','#64488c','#ad91ca','#5e3288'],mark:'✧',stamp:'EVENING FILE',pattern:'dots',items:['Wisteria Ink','Lavender Letter Folder','Evening Star Seal','Lilac Haze Paper','Lavender Dot Mat','Orchid Tabs','Lilac Glass Scanner']},
  {id:'peachpost',name:'Peach Post',note:'Peach labels and warm cream, like a letter in a bakery window.',palette:['#fff1e9','#f3c8ae','#8a4c36','#d79b7d','#823b2d'],mark:'✉',stamp:'POSTED WITH CARE',pattern:'check',items:['Apricot Ink','Peach Parcel Folder','Peach Post Seal','Peach Blossom Paper','Apricot Check Mat','Peach Slice Tabs','Apricot Glaze Scanner']},
  {id:'matcha',name:'Matcha Notes',note:'Quiet greens and a leaf seal for a garden-office desk.',palette:['#eef5e5','#c6d9ba','#3d5c3b','#97b287','#315637'],mark:'♧',stamp:'GARDEN DESK',pattern:'lines',items:['Matcha Ink','Tea Leaf Folder','Clover Seal','Green Tea Paper','Garden Stripe Mat','Tea Leaf Tabs','Matcha Ceramic Scanner']},
  {id:'bluehour',name:'Blue Hour',note:'Powder blue paper and ink the color of an evening sky.',palette:['#edf4ff','#c6d7f0','#425c86','#94add1','#344c84'],mark:'☾',stamp:'MOON DESK',pattern:'dots',items:['Evening Blue Ink','Blue Hour Folder','Crescent Seal','Cloud Note Paper','Night Sky Pin Mat','Cloud Tabs','Powder Blue Scanner']},
  {id:'honey',name:'Honey Desk',note:'Buttery yellow, linen texture and a honeycomb seal.',palette:['#fff7dd','#ecdaa3','#735421','#cbad69','#684913'],mark:'⬡',stamp:'HONEY DESK',pattern:'grid',items:['Toasted Honey Ink','Beeswax Folder','Honeycomb Seal','Buttercup Paper','Honey Grid Mat','Lemon Drop Tabs','Buttercream Scanner']},
  {id:'berry',name:'Berry Basket',note:'A gingham mat, raspberry ink and a berry blossom stamp.',palette:['#fce9f2','#e8b3cd','#773154','#c181a4','#80244a'],mark:'✿',stamp:'BERRY FILE',pattern:'check',items:['Raspberry Ink','Berry Basket Folder','Berry Blossom Seal','Strawberry Milk Paper','Berry Gingham Mat','Jam Jar Tabs','Berry Gloss Scanner']},
  {id:'plum',name:'Midnight Plum',note:'Dusty mauve paper, deep plum ink and a polished diamond seal.',palette:['#f1e8f4','#d4bfdc','#5d3d6c','#ad90bb','#4c275b'],mark:'◇',stamp:'NIGHT REGISTER',pattern:'diagonal',items:['Black Plum Ink','Velvet File Folder','Plum Diamond Seal','Plum Mist Paper','Velvet Diagonal Mat','Fig Tabs','Plum Satin Scanner']},
  {id:'linen',name:'Ribbon & Linen',note:'Porcelain paper, warm pinstripes and quiet rose-beige details.',palette:['#fcf3ed','#e8d1c5','#6a4b41','#ba9b89','#65463c'],mark:'✤',stamp:'LINEN REGISTER',pattern:'lines',items:['Cocoa Ink','Porcelain Folder','Linen Rosette Seal','Linen Cream Paper','Ribbon Pinstripe Mat','Biscuit Tabs','Oat Milk Scanner']}
 ];
 const basePrice={ink:12,folder:17,stamp:12,paper:14,mat:21,tabs:10,scanner:19};
 const phrases={
  ink:'A deep, readable ink for your fictional clerk’s signature.',
  folder:'A coordinated folder front, tab and border for your incoming tray.',
  stamp:'A rubber-stamp impression you can use on new receipts.',
  paper:'A pale paper surface that keeps the document text legible.',
  mat:'A soft, patterned work surface behind the dossier and reset stations.',
  tabs:'A matching set of evidence bookmarks; your error marks stay separate.',
  scanner:'A softer colorway for your scanner body and control strip.'
 };
 for(const [i,set] of sets.entries()){
  const [light,trim,dark,edge,ink]=set.palette;
  set.palette=[light,trim,dark,edge,ink];
  groups.forEach((g,j)=>{
   const o={id:set.id,name:set.items[j],collection:set.id,key:g.key,light,trim,color:dark,edge,pattern:set.pattern,price:basePrice[g.key]+[0,2,4,0,2,3,4,5,3][i],description:phrases[g.key]};
   if(g.key==='ink')o.color=ink;
   if(g.key==='folder')o.swatches=[light,trim,dark,edge,light,trim,edge,dark];
   if(g.key==='stamp'){o.mark=set.mark;o.label=set.mark+' '+set.stamp;}
   g.options.push(o);
  });
 }
 for(const g of groups)for(const o of g.options){
  o.key=g.key;
  o.collection??='bureau';
  o.description??=phrases[g.key];
  o.light??=o.swatches?.[0]??'#fce9f3';
  o.trim??=o.swatches?.[1]??'#e4c1d5';
  o.edge??=o.swatches?.[3]??o.trim;
  o.color??=o.swatches?.[2]??'#623b53';
 }
 return {groups,sets,details};
});
