const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function randomGenerator(seed){return ()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}}
function art(canvas,isPortrait=false){const c=canvas.getContext('2d');let w,h,ratio=1,staticLayer;const rand=randomGenerator(isPortrait?41:129);const grass=Array.from({length:2400},()=>[rand(),rand(),rand(),rand()]);const flecks=Array.from({length:75},()=>[rand(),rand(),rand(),rand()]);function resize(){const b=canvas.getBoundingClientRect();if(!b.width||!b.height)return;ratio=Math.min(devicePixelRatio||1,1.6);canvas.width=Math.round(b.width*ratio);canvas.height=Math.round(b.height*ratio);w=b.width;h=b.height;staticLayer=document.createElement('canvas');staticLayer.width=canvas.width;staticLayer.height=canvas.height;paint(staticLayer.getContext('2d'));draw(0)}
function ellipse(ctx,x,y,rx,ry,color,rotation=0){ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,rotation,0,Math.PI*2);ctx.fill()}
function path(ctx,points,colors,width){ctx.strokeStyle=colors;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);for(const p of points.slice(1))ctx.lineTo(p[0],p[1]);ctx.stroke()}
function paint(ctx){ctx.setTransform(ratio,0,0,ratio,0,0);const g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,isPortrait?'#c8d3bd':'#c1d3bd');g.addColorStop(.58,'#ebdec0');g.addColorStop(1,'#97a16b');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);ellipse(ctx,w*.83,h*.17,w*.049,w*.049,'#f7eaba');for(let i=0;i<5;i++){const yy=h*(.45+i*.068), color=['#a7b6a0','#94a58a','#8b9f78','#798e64','#6e8559'][i];ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(0,h);ctx.lineTo(0,yy);for(let k=0;k<=100;k++){const x=w*k/100;ctx.lineTo(x,yy+Math.sin(k*.052+i*1.2)*h*.048+Math.sin(k*.14+i)*h*.012)}ctx.lineTo(w,h);ctx.closePath();ctx.fill()}
const ground=ctx.createLinearGradient(0,h*.64,0,h);ground.addColorStop(0,'#a1a25f');ground.addColorStop(1,'#596e43');ctx.fillStyle=ground;ctx.beginPath();ctx.moveTo(0,h);ctx.lineTo(0,h*.75);ctx.bezierCurveTo(w*.23,h*.66,w*.52,h*.73,w,h*.64);ctx.lineTo(w,h);ctx.fill();const tx=w*(isPortrait?.61:.78),base=h*.76,scale=Math.min(h*.86,w*(isPortrait?.98:.72));
paintAppleTree(ctx,tx,base,scale);
for(const [x,y,a,z] of grass){let gy=h*(.70+y*.3),gx=x*w,ht=(2+z*12)*(0.7+y);ctx.strokeStyle=['#72884b','#b3ae6c','#52683a','#c4bd7a'][Math.floor(4*a)];ctx.lineWidth=.5+z;ctx.beginPath();ctx.moveTo(gx,gy);ctx.quadraticCurveTo(gx+2,gy-ht*.5,gx+2+3*a,gy-ht);ctx.stroke();if(z>.975)ellipse(ctx,gx+3,gy-ht,1.8,1.8,'#e8c985')}
}
// Paint once per resize, with the same branching and light on every frame.
function paintAppleTree(ctx,x,y,size){
  const random=randomGenerator(372);
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(size/1000,size*(isPortrait?1:.92)/1000);
  const oval=(...args)=>ellipse(ctx,...args);
  const fill=(d,color)=>{ctx.fillStyle=color;ctx.fill(new Path2D(d))};
  const bark=ctx.createLinearGradient(-38,0,30,0);
  bark.addColorStop(0,'#ac804d');
  bark.addColorStop(.36,'#785337');
  bark.addColorStop(.72,'#503c2c');
  bark.addColorStop(1,'#352e23');
  oval(68,4,164,15,'#2638193b',.05);
  oval(6,1,76,10,'#28361e66');
  const greens=['#203c2a','#2c4b2d','#3e5d31','#527337','#69863c','#849948','#9eae50','#bac364','#d9d77a'];
  function crown(cx,cy,r,light){
    // Small sprays taper toward the sunlit upper left edge of each bough.
    for(let i=0;i<62;i++){
      const a=random()*Math.PI*2,d=Math.sqrt(random());
      const px=cx+Math.cos(a)*d*r,py=cy+Math.sin(a)*d*r*.72;
      const tone=light+Math.floor(random()*2-d*(Math.sin(a)*2+Math.cos(a)));
      const color=n=>greens[Math.min(8,Math.max(0,n))];
      oval(px,py,r*.23,r*.17,color(tone-2),a);
      for(let j=0;j<22;j++){
        const angle=random()*6.28,dist=random()*r*.34;
        const u=px+Math.cos(angle)*dist,v=py+Math.sin(angle)*dist*.85;
        const len=4+random()*9;
        oval(u,v,len,len*.46,color(tone+Math.floor(random()*3)-1),angle+.45);
      }
    }
  }
  for(const group of [[-179,-546,133,2],[150,-540,139,2],[0,-597,175,2],[-73,-685,133,3],[91,-687,121,3]])crown(...group);
  fill('M-90 6 Q-35 -9 -33 -53 C-23 -152 -63 -212 -30 -310 Q-11 -368 -47 -451 L-7 -431 Q18 -384 35 -491 L59 -493 C42 -385 17 -369 12 -294 C-7 -196 27 -155 26 -63 Q28 -10 91 7 L38 1 L12 -12 L20 10 L-11 4 L-22 -16 L-54 5Z',bark);
  function limb(ax,ay,bx,by,cx,cy,r,depth){
    const nx=(ay-cy)/Math.hypot(cx-ax,cy-ay),ny=(cx-ax)/Math.hypot(cx-ax,cy-ay);
    const curve=new Path2D();
    curve.moveTo(ax-r*nx,ay-r*ny);
    curve.quadraticCurveTo(bx-r*nx*.7,by-r*ny*.7,cx,cy);
    curve.quadraticCurveTo(bx+r*nx*.7,by+r*ny*.7,ax+r*nx,ay+r*ny);
    ctx.fillStyle='#493726';ctx.fill(curve);
    ctx.beginPath();ctx.moveTo(ax-r*.55,ay);ctx.quadraticCurveTo(bx-r*.5,by,cx,cy);
    ctx.strokeStyle='#926840';ctx.lineWidth=r*.23;ctx.stroke();
    if(!depth)return;
    const u=(ax+bx*2+cx)/4,v=(ay+by*2+cy)/4;
    for(const sign of [-1,1]){
      const dx=(cx-ax)*.38+sign*r*4;
      limb(u,v,u+dx*.72,v-r*2,u+dx,v-r*(5+random()*4),r*.45,depth-1);
    }
  }
  limb(-14,-258,-65,-382,-275,-494,20,3);
  limb(-11,-294,146,-357,219,-521,19,3);
  limb(-12,-348,-123,-450,-93,-620,17,3);
  limb(6,-368,144,-464,105,-631,16,3);
  limb(12,-376,30,-521,-31,-650,14,2);
  for(const [d,color] of [
    ['M-75 2 Q-26 -14 -29 -85 Q-19 -29 -45 -6Z','#bc9055'],
    ['M-29 -132 Q-53 -238 -19 -287 Q-40 -224 -29 -132','#be9156'],
    ['M-12 -34 C-30 -170 -4 -179 -22 -241 C8 -165 -22 -127 -12 -34','#432d23'],
    ['M-7 4 Q-22 -91 -9 -115 Q-16 -59 3 1Z','#987048'],
    ['M25 0 Q4 -79 13 -153 Q6 -19 60 3Z','#342c21'],
    ['M-22 -245 Q-22 -300 -98 -371 Q-27 -319 -22 -245','#a07544']
  ])fill(d,color);
  oval(-17,-169,7,14,'#976c40',-.14);
  oval(-16,-169,4,9,'#422f23',-.14);
  for(const group of [[-266,-502,76,3],[-190,-464,73,2],[234,-496,99,2],[124,-491,75,3],[-40,-511,98,2],[-249,-604,91,4],[246,-604,83,3],[-142,-583,92,4],[42,-579,82,3],[153,-623,93,4],[-151,-685,99,5],[57,-702,113,4],[-42,-730,102,5]])crown(...group);
  for(const [u,v] of [[-273,-496],[-246,-521],[-163,-582],[-124,-562],[-54,-480],[32,-588],[125,-477],[186,-613],[237,-525],[205,-498],[-90,-685],[66,-697]]){
    path(ctx,[[u,v],[u+3,v-14]],'#513a20',2);
    oval(u+5,v-10,7,3,'#92a345',-.45);
    oval(u,v,10,11,'#8e3826');
    oval(u-2,v-2,8,9,'#d45d33');
    oval(u-5,v-5,2,3,'#ffd197',.6);
  }
  ctx.restore();
}
// Figures use local coordinates measured in hundredths of standing height.
function person(ctx,x,y,size,role,phase,reach=false,hand=null){
  const child=role==='child', dress=role==='dress', step=Math.sin(phase);
  const [light,mid,dark]=child?['#ffe49a','#dfa046','#9c5830']:dress?
    ['#f19f69','#b95637','#6f3227']:reach?['#e7bc81','#a87146','#65442d']:['#fff6d6','#ded2ae','#92846b'];
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(size/100,size/100);
  const oval=(...args)=>ellipse(ctx,...args);
  const line=(points,color,width)=>path(ctx,points,color,width);
  function shade(radius,a,b,d){
    const g=ctx.createLinearGradient(-radius,0,radius,0);
    g.addColorStop(0,a);g.addColorStop(.36,b);g.addColorStop(1,d);
    return g;
  }
  function fill(shape,color){ctx.fillStyle=color;ctx.fill(new Path2D(shape))}
  oval(7,3,21,3.2,'#24301548',.16);
  oval(0,0,12,1.7,'#24241d55');
  const hip=child?-38:-45, shoulder=child?-73:-79;
  for(const side of [-1,1]){
    const lift=Math.max(0,side*step)*6, foot=side*(5+step*1.6);
    ctx.save();
    ctx.translate(foot,-lift);
    oval(0,-2,3.6,2.7,'#382925',side*.25);
    line([[-2,0],[2,0]],'#b89368',.85);
    ctx.restore();
    const knee=side*(4.6-step*1.2);
    const leg=[[side*4,hip],[knee,hip*.52-lift*.35],[foot,-5-lift]];
    line(leg,child?'#344950':'#393934',child?6.6:7.3);
    line(leg.map(([a,b])=>[a-2,b]),child?'#607477':'#655d4c',1.55);
  }
  const bob=Math.abs(step)*1.6;
  ctx.translate(0,bob);
  const cloth=shade(13,light,mid,dark);
  const skin='#995233';
  for(const side of [-1,1]){
    const linked=hand && side===(child?1:-1);
    const end=linked?[(hand[0]-x)*100/size,(hand[1]-y)*100/size-bob]:
      reach&&side===1?[32,-112]:[side*(child?18:14)+step*3,shoulder+31+side*step*2];
    const elbow=reach&&side===1?[24,-93]:[side*(linked?17:14)+step,shoulder+16];
    const cuff=end.map((v,i)=>v+(elbow[i]-v)*(linked?.39:.31));
    line([cuff,end],skin,3.5);
    oval(...end,2.35,3,skin,side*.34);
    oval(end[0]-.65,end[1]-.6,1.25,1.9,"#e5a271",side*.34);
    const sleeve=[[side*8,shoulder+2],elbow,cuff];
    line(sleeve,side===1?dark:mid,child?6:7);
    line(sleeve.map(([a,b])=>[a-1.4,b]),side===1?mid:light,2);
  }
  line([[0,shoulder-6],[0,shoulder+3]],skin,8);
  ctx.save();
  ctx.translate(0,shoulder);
  if(dress){
    fill('M-11 2 Q0 -5 11 2 L8 19 Q10 29 17 52 Q3 57 -17 52 Q-10 31 -8 19Z',cloth);
    fill('M-4 21 L-9 54 L-4 54Z M3 21 L3 54 L10 53Z','#78352165');
    line([[-8,19],[0,20],[8,19]],'#783b2a',2);
    line([[-15,50],[0,52],[15,50]],'#f8c287',.9);
  }else{
    fill('M-11 2 Q0 -4 11 2 L10 18 L12 35 Q0 38 -12 35 L-10 19Z',cloth);
    fill('M-9 12 L-5 29 L-10 32Z M9 14 L4 30 L11 34Z','#563b252f');
    line([[-10,9],[0,10],[10,9]],'#62422c40',.85);
    if(child){
      fill('M-10 1 Q0 -5 10 1 Q9 11 0 13 Q-9 11 -10 1','#b66a32');
      line([[-9,2],[0,5],[9,2]],light,1.6);
    }else line([[-6,-1],[0,1],[6,-1]],light,2.3);
  }
  ctx.restore();
  ctx.translate(step*.6,child?-88:-91);
  if(child)ctx.scale(1.23,1.23);
  oval(0,0,7.4,8.7,skin);
  for(const side of [-1,1])oval(side*7,1,1.4,2.3,skin);
  const hair=shade(8,'#875534','#493126','#251f20');
  fill('M-7 2 Q-11 -9 -2 -9 Q8 -11 8 -2 L7 4 L5 3 L4 7 Q0 6 -5 7Z',hair);
  if(dress){
    oval(0,5,7.5,6,hair);
    oval(-2,-8,5.3,4.6,hair);
    line([[-6,-6],[-2,-5],[2,-6]],'#d69c56',1);
  }
  if(child)for(const side of [-1,1]){
    oval(side*7,1,3.7,4,hair);
    oval(side*6,-1,1.3,1.5,'#dd7640');
  }
  line([[-7,-2],[-6,-5],[-3,-7]],'#e5a76080',1);
  ctx.restore();
}
function draw(time){
  if(!w||!h)return;
  c.setTransform(ratio,0,0,ratio,0,0);
  c.drawImage(staticLayer,0,0,w,h);
  let t=time/1000,base=h*.86;
  if(isPortrait){
    person(c,w*.46,base,Math.min(w,h)*.53,'adult',0,true);
    person(c,w*.25,base+h*.055,Math.min(w,h)*.30,'child',.5);
  }else{
    const size=Math.min(h*.21,w*.32), phase=t*3.1;
    const x=w*.63+(reduced?0:Math.sin(t*.34)*w*.027);
    const hand=[x-size*.216,base-size*.375];
    person(c,x+size*.39,base-size*.025,size,'adult',phase+.8);
    person(c,x,base,size*.93,'dress',phase,false,hand);
    person(c,x-size*.38,base+size*.04,size*.62,'child',phase*1.35+2,false,hand);
    let f=Math.sin(t*.85);for(const [u,v,a,z] of flecks){let xx=(u*w+(reduced?0:t*(3+a*6)))%w,yy=h*(.68+v*.3)+Math.sin(t+a*30)*4;ellipse(c,xx,yy,1+z*1.2,.6+z*.6,'rgba(251,235,175,'+(.12+a*.5)+')',f+a*4)}}
c.fillStyle='#fdf2ce08';c.fillRect(0,0,w,h)}
const observer=new ResizeObserver(resize);observer.observe(canvas);resize();if(!isPortrait&&!reduced){let last=0;function loop(t){if(t-last>60){draw(t);last=t}requestAnimationFrame(loop)}requestAnimationFrame(loop)}}
art(document.getElementById('meadow'));art(document.getElementById('portrait'),true);
const initial=[{id:1,name:'Batbold',role:'Grandfather',year:'1952',memory:'Loved the countryside, and taught his grandchildren to plant trees.',gen:0,parents:[],tone:'green'},{id:2,name:'Oyun',role:'Grandmother',year:'1955',memory:'Kept the whole family together with stories and Sunday meals.',gen:0,parents:[],tone:'rose'},{id:3,name:'Temuulen',role:'Father',year:'1979',memory:'Always made time for weekend walks with his family.',gen:1,parents:[1,2],tone:'green'},{id:4,name:'Nomin',role:'Mother',year:'1981',memory:'Collects old photographs and family letters.',gen:1,parents:[],tone:'rose'},{id:5,name:'Anu',role:'Daughter',year:'2006',memory:'Loves learning about her family history.',gen:2,parents:[3,4],tone:'rose'},{id:6,name:'Bilguun',role:'Son',year:'2010',memory:'Enjoys drawing and visiting his grandparents.',gen:2,parents:[3,4],tone:'green'}];let people;try{people=JSON.parse(localStorage.getItem('kinwood-demo-people'))||initial}catch(e){people=initial}let selected=people.find(p=>p.id===5)?.id||people[0].id;const $=id=>document.getElementById(id), generations=$('generations'), tree=$('tree'), lines=$('connections'), dialog=$('editor');let editing=false;function el(tag,cls,txt){let n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n}function initialsOf(name){return name.trim().split(/\s+/).map(x=>x[0]).slice(0,2).join('').toUpperCase()}function save(){try{localStorage.setItem('kinwood-demo-people',JSON.stringify(people))}catch(e){}}function drawLines(){const b=tree.getBoundingClientRect(),width=tree.clientWidth,height=tree.clientHeight,ratio=Math.min(devicePixelRatio||1,2);lines.width=width*ratio;lines.height=height*ratio;const ctx=lines.getContext('2d');ctx.scale(ratio,ratio);ctx.strokeStyle='#8fa189';ctx.lineWidth=1.6;ctx.lineCap='round';let coords=new Map;for(const n of generations.querySelectorAll('.member')){let q=n.getBoundingClientRect();coords.set(Number(n.dataset.id),{x:q.left-b.left+q.width/2,y:q.top-b.top,bottom:q.bottom-b.top,left:q.left-b.left,right:q.right-b.left})}for(const p of people){const t=coords.get(p.id),ps=(p.parents||[]).map(id=>coords.get(id)).filter(Boolean);if(!t||!ps.length)continue;const mid=ps.reduce((a,q)=>a+q.x,0)/ps.length,from=Math.max(...ps.map(q=>q.bottom)),middle=(from+t.y)/2;ctx.beginPath();for(const s of ps){ctx.moveTo(s.x,s.bottom);ctx.lineTo(s.x,middle);ctx.lineTo(mid,middle)}ctx.moveTo(mid,middle);ctx.lineTo(t.x,middle);ctx.lineTo(t.x,t.y);ctx.stroke()}for(const [a,b] of [[1,2],[3,4],...people.flatMap(p=>(p.partners||[]).map(q=>[p.id,q]))]){let q=coords.get(a),r=coords.get(b);if(q&&r){ctx.beginPath();ctx.moveTo(q.right,(q.y+q.bottom)/2);ctx.lineTo(r.left,(r.y+r.bottom)/2);ctx.stroke()}}}
function render(){generations.replaceChildren();const groups=[...new Set(people.map(p=>p.gen))].sort((a,b)=>a-b);const max=Math.max(...groups.map(g=>people.filter(p=>p.gen===g).length));tree.style.minWidth=Math.max(570,max*175+34)+'px';const search=$('search').value.toLowerCase().trim();for(const g of groups){const row=el('div','generation');for(const p of people.filter(p=>p.gen===g)){const btn=el('button','member'+(selected===p.id?' active':'')+(search&&!p.name.toLowerCase().includes(search)&&!p.role.toLowerCase().includes(search)?' dim':''));btn.type='button';btn.dataset.tone=p.tone;btn.dataset.id=p.id;btn.setAttribute('aria-label','View '+p.name);btn.append(el('span','initials',initialsOf(p.name)),el('b','',p.name),el('small','',p.role));btn.onclick=()=>{selected=p.id;render()};row.append(btn)}generations.append(row)}$('count').textContent=groups.length+' generations · '+people.length+' people';const p=people.find(p=>p.id===selected)||people[0], profile=$('profile');profile.replaceChildren(el('div','profile-avatar',initialsOf(p.name)),el('h3','',p.name),el('p','role',p.role));for(const [k,v] of [['Born',p.year||'Not added'],['Memory',p.memory||'Add a memory about this family member.']]){const field=el('div','field');field.append(el('label','',k),el('p','',v));profile.append(field)}const edit=el('button','button secondary','Edit profile');edit.onclick=()=>openEditor(true);profile.append(edit);requestAnimationFrame(drawLines)}
function openEditor(edit=false){editing=edit;let p=people.find(p=>p.id===selected);$('form-title').textContent=edit?'Edit family member':'Add a family member';$('name').value=edit?p.name:'';$('birth').value=edit?p.year:'';$('memory').value=edit?p.memory:'';$('relation').parentElement.querySelector('label[for="relation"]').hidden=edit;$('relation').hidden=edit;$('related').parentElement.querySelector('label[for="related"]').hidden=edit;$('related').hidden=edit;$('related').replaceChildren(...people.map(x=>{let y=el('option','',x.name);y.value=x.id;return y}));$('related').value=String(selected);$('relation').value='Child';dialog.showModal();$('name').focus()}
$('add').onclick=()=>openEditor();$('cancel').onclick=()=>dialog.close();$('search').oninput=render;dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});$('person-form').onsubmit=e=>{e.preventDefault();const name=$('name').value.trim();if(!name)return;const year=$('birth').value,memory=$('memory').value.trim();if(editing){Object.assign(people.find(p=>p.id===selected),{name,year,memory})}else{const relative=people.find(p=>p.id===Number($('related').value)),role=$('relation').value,id=Date.now();const person={id,name,role,year,memory,gen:relative.gen+(role==='Parent'?-1:role==='Child'?1:0),parents:role==='Child'?[relative.id]:role==='Sibling'?[...relative.parents]:[],tone:people.length%2?'rose':'green'};if(role==='Parent')relative.parents=[...relative.parents,id];if(role==='Partner')person.partners=[relative.id];people.push(person);selected=id}save();dialog.close();$('search').value='';render();const toast=$('toast');toast.textContent=editing?'Profile updated.':'Family member added.';toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),2300)};new ResizeObserver(drawLines).observe(tree);render();
