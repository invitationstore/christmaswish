const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const el=(tag,props={},...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e};
let C={},order=[],page=0,first=0;
const show=i=>{page=Math.max(0,Math.min(order.length-1,i));$$('section').forEach(s=>s.classList.toggle('on',s.id==='s'+order[page]));
 $('#bar').max=order.length;$('#bar').value=page+1;$('#prev').hidden=!page;$('nav .next').hidden=page===order.length-1;$('#video').pause();scrollTo(0,0)};
const photos=()=>{const list=C.photos||[],g=$('#gallery');g.textContent='';
 for(let i=0;i<Math.min(4,list.length);i++){const [src,cap='']=list[(first+i)%list.length].split('|').map(x=>x.trim());
  const f=el('figure',{className:'polaroid',tabIndex:0},el('img',{src,alt:cap,loading:'lazy'}),el('figcaption',{textContent:cap}));
  f.onclick=()=>{$('#viewer img').src=src;$('#viewer p').textContent=cap;$('#viewer').showModal()};g.append(f)}};
fetch('content.json',{cache:'no-store'}).then(r=>r.json()).then(c=>{C=c;order=c.order.split(',').map(Number);
 $$('[data-t]').forEach(e=>e.textContent=c[e.dataset.t]??'');
 $$('[data-img]').forEach(e=>{if(c[e.dataset.img])e.src=c[e.dataset.img]});
 for(const [id,key] of [['timeline','timeline'],['fun','fun']])c[key].forEach((t,i)=>{const li=el('li',{textContent:t});li.style.setProperty('--i',i);$('#'+id).append(li)});
 c.gifts.forEach((msg,i)=>{const b=el('button',{textContent:'🎁',ariaLabel:'Gift '+(i+1)});b.onclick=()=>{b.textContent='💝';b.className='open';$('#reveal').textContent=msg};$('#gifts').append(b)});
 if(c.video)$('#video').src=c.video;if(c.poster)$('#video').poster=c.poster;if(c.music)$('#audio').src=c.music;
 for(const [n,src] of Object.entries(c.backgrounds||{}))if(src)$('#s'+n).style.backgroundImage=`linear-gradient(#080D2099,#080D2099),url("${src}")`;
 photos();show(0)}).catch(()=>{document.body.textContent='Could not load content.json. Publish the folder or run a local server, and check the file for typing mistakes.'});
$$('.next').forEach(b=>b.onclick=()=>show(page+1));$('#prev').onclick=()=>show(page-1);$('#home').onclick=$('#again').onclick=()=>show(0);
$('#gn').onclick=()=>{first++;photos()};$('#gp').onclick=()=>{first+=(C.photos.length-1);photos()};
setInterval(()=>{if($('#s3.on')&&!$('#viewer').open&&C.photos?.length>4){first++;photos()}},5000);
$('#replay').onclick=()=>{$$('#gifts button').forEach(b=>{b.textContent='🎁';b.className=''});$('#reveal').textContent=''};
$('#env').onclick=()=>{$('#letter').hidden=false;$('#env').hidden=true};
$('#globe').onclick=$('#globe').onkeydown=()=>{const g=$('#globe');g.classList.remove('shake');void g.offsetWidth;g.classList.add('shake');
 for(let i=0;i<35;i++){const d=el('i',{textContent:'•'});d.style.cssText=`position:absolute;left:${Math.random()*100}%;top:0;color:#E9BC73`;g.append(d);
  d.animate([{top:'0'},{top:'100%'}],{duration:1500+Math.random()*2000}).onfinish=()=>d.remove()}};
$$('[data-a]').forEach(b=>b.onclick=()=>$('#answer').textContent=C[b.dataset.a]);
const audio=$('#audio');$('#vol').oninput=e=>audio.volume=e.target.value;audio.volume=.5;
$('#music').onclick=()=>{if(audio.paused)audio.play().then(()=>$('#music').textContent='❚❚').catch(()=>alert('Add a music file first.'));else{audio.pause();$('#music').textContent='♫'}};
// snow, hearts, gold dust and fireworks
const cv=$('#sky'),x=cv.getContext('2d'),R=Math.random;let W,H,sparks=[];
const size=()=>{W=cv.width=innerWidth;H=cv.height=innerHeight};size();onresize=size;
const bits=Array.from({length:110},(_,i)=>({x:R(),y:R(),r:1+R()*2,k:i<80?'snow':i<92?'heart':'gold'}));
const draw=()=>{x.clearRect(0,0,W,H);for(const b of bits){b.y+=b.k==='snow'?b.r*.0006:-.0007;b.y=(b.y+1)%1;const px=b.x*W+Math.sin(b.y*20)*12,py=b.y*H;
  x.fillStyle=b.k==='snow'?'#F8FAFFcc':b.k==='gold'?'#E9BC73':'#FF4D8D99';
  if(b.k==='heart'){x.font=b.r*7+'px serif';x.fillText('♥',px,py)}else{x.beginPath();x.arc(px,py,b.r,0,7);x.fill()}}
 if($('#s11.on')&&R()<.03){const cx=R()*W,cy=R()*H*.4,col=R()<.5?'#FF76AD':'#E9BC73';for(let i=0;i<50;i++){const a=i/50*6.28,v=1+R()*2;sparks.push({x:cx,y:cy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:70,col})}}
 sparks=sparks.filter(s=>s.t-->0);for(const s of sparks){s.x+=s.vx;s.y+=s.vy+=.02;x.fillStyle=s.col;x.fillRect(s.x,s.y,3,3)}
 requestAnimationFrame(draw)};
if(!matchMedia('(prefers-reduced-motion:reduce)').matches)draw();
