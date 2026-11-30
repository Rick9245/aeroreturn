
/* V3 WebGL enhancement. Static SVG remains available on unsupported devices. */
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const nodes=new Map();
let THREE=null, scheduled=0, last=0;
const lerp=(a,b,t)=>a+(b-a)*t;
function labelTexture(T,text,sub,screen=false){
 const c=document.createElement('canvas');c.width=512;c.height=screen?720:128;const g=c.getContext('2d');
 g.fillStyle=screen?'#e6f0ef':'#132d3b';g.fillRect(0,0,c.width,c.height);
 g.fillStyle=screen?'#102d43':'#e6f0ef';g.font='bold 52px Arial';g.fillText(text,32,70);
 g.fillStyle=screen?'#167f7d':'#72ded0';g.font='22px Arial';g.fillText(sub,32,108);
 if(screen){g.fillStyle='#102d43';g.font='bold 39px Arial';g.fillText('Votre dépôt',32,245);g.fillStyle='#526a72';g.font='25px Arial';g.fillText('Prototype de démonstration',32,296);g.fillStyle='#167f7d';g.fillRect(32,380,448,80);g.fillStyle='#fff';g.font='bold 28px Arial';g.fillText('AERORETURN',126,429);g.fillStyle='#526a72';g.font='23px Arial';g.fillText('Aucun accès réel',32,570);}
 const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;return texture;
}
function model(T){
 const group=new T.Group();const box=(w,h,d,m,x=0,y=0,z=0,parent=group)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);parent.add(o);return o};
 const metal=new T.MeshStandardMaterial({color:0x243e4d,metalness:.55,roughness:.36});
 const edge=new T.MeshStandardMaterial({color:0x66808a,metalness:.72,roughness:.35});
 const dark=new T.MeshStandardMaterial({color:0x10252e,metalness:.45,roughness:.46});
 const face=new T.MeshStandardMaterial({color:0x304b58,metalness:.56,roughness:.36});
 const led=new T.MeshStandardMaterial({color:0x72ded0,emissive:0x36cbb6,emissiveIntensity:1.7,roughness:.4});
 const black=new T.MeshStandardMaterial({color:0x07151d,roughness:.45});
 const interior=new T.MeshStandardMaterial({color:0x172934,roughness:.72});
 const doors=[];
 box(6.1,6.1,.10,metal,0,0,-.70);
 box(.16,6.1,1.45,edge,-3.00,0,0);box(.16,6.1,1.45,edge,3.00,0,0);
 box(6.15,.19,1.48,edge,0,3.0,0);box(6.15,.25,1.48,dark,0,-3.0,0);
 box(6.18,.07,.08,led,0,2.89,.76);box(5.9,.17,1.6,dark,0,-3.19,.03);
 const cols=[-2.4,-1.25,1.25,2.4], rows=[2.04,1.01,-.02,-1.05,-2.08];
 for(let ci=0;ci<cols.length;ci++){
  let x=cols[ci];box(1.08,5.5,.08,interior,x,0,-.52);box(.065,5.65,1.34,edge,x-.565,0,0);
  for(let ri=0;ri<rows.length;ri++){let y=rows[ri];box(1.08,.055,1.30,edge,x,y-.505,0);
   const hinge=new T.Group();hinge.position.set(x-.51,y,.735);group.add(hinge);
   box(1.02,.96,.095,face,.51,0,0,hinge);
   box(.94,.018,.02,edge,.51,.438,.054,hinge);
   box(.055,.19,.035,black,.91,-.03,.066,hinge);
   box(.047,.047,.035,led,.91,.20,.071,hinge);
   doors.push(hinge);
  }
 }
 box(1.18,5.65,1.45,dark,0,0,.02);
 box(.91,1.43,.06,black,0,1.21,.78);
 const screen=new T.MeshBasicMaterial({map:labelTexture(T,'AeroReturn','SERVICE VOYAGEUR',true)});
 box(.82,1.30,.025,screen,0,1.21,.82);
 box(.62,.38,.07,black,0,-.17,.79);box(.42,.028,.025,led,0,-.17,.84);
 box(.94,.24,.035,new T.MeshBasicMaterial({map:labelTexture(T,'AeroReturn','AIRPORT SERVICES')}),0,-1.43,.79);
 box(.64,.15,.05,edge,0,-1.86,.79);
 return {group,doors};
}
function mount(wrap){
 if(nodes.has(wrap)||!THREE)return;
 const T=THREE,canvas=document.createElement('canvas');
 canvas.setAttribute('aria-label','Maquette 3D conceptuelle de la station AeroReturn. Glisser pour tourner.');
 canvas.tabIndex=0;wrap.classList.add('ar3d-view');wrap.append(canvas);
 let renderer;try{renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});}catch(e){canvas.remove();return}
 const scene=new T.Scene();const camera=new T.PerspectiveCamera(37,1,.1,100);
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.45;
 const ambient=new T.HemisphereLight(0xe5f6ff,0x253744,2.15);scene.add(ambient);
 const key=new T.DirectionalLight(0xfff3e0,3.2);key.position.set(-4,7,8);scene.add(key);
 const rim=new T.DirectionalLight(0x66dfd1,2.2);rim.position.set(6,2,-4);scene.add(rim);
 const fill=new T.DirectionalLight(0xb6d6ff,1.4);fill.position.set(6,3,8);scene.add(fill);
 const m=model(T);scene.add(m.group);
 const floor=new T.Mesh(new T.CylinderGeometry(3.8,3.8,.12,64),new T.MeshStandardMaterial({color:0x182f3b,metalness:.25,roughness:.62}));floor.position.y=-3.40;scene.add(floor);
 const ring=new T.Mesh(new T.RingGeometry(3.72,3.75,80),new T.MeshBasicMaterial({color:0x72ded0,transparent:true,opacity:.52,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=-3.33;scene.add(ring);
 const lab=document.createElement('span');lab.className='ar3d-label';lab.textContent='Prototype 3D · glisser pour tourner';wrap.append(lab);
 let angle=-.28,target=-.28,drag=false,x=0,user=false,opened=false,seen=true;
 const size=()=>{const r=wrap.getBoundingClientRect();if(r.width<1||r.height<1)return;renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;const a=Math.min(1,camera.aspect);camera.position.set(0,1.3,Math.max(12.8,11.8/a));camera.lookAt(0,-.1,0);camera.updateProjectionMatrix();draw(0);};
 const down=e=>{if(e.pointerType==='touch')return;drag=true;user=true;x=e.clientX;canvas.setPointerCapture?.(e.pointerId)};
 const move=e=>{if(drag){target+=(e.clientX-x)*.009;x=e.clientX;}};
 const up=()=>{drag=false};
 canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);
 canvas.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();e.stopPropagation();user=true;target+=e.key==='ArrowLeft'?-.25:.25;draw(0);}});
 const parent=wrap.closest('.station-stage')||wrap.closest('.ar-story')||wrap.closest('.hero');
 let controls;
 if(wrap.closest('.station-stage')&&location.hash==='#solution'){
  controls=document.createElement('div');controls.className='ar3d-controls';
  for(const [title,action] of [['Vue avant',()=>{target=0;user=true}],['Vue latérale',()=>{target=-1.0;user=true}],['Porte (maquette)',()=>{opened=!opened;user=true}]]){
   const b=document.createElement('button');b.type='button';b.textContent=title;b.onclick=()=>{action();draw(0)};controls.append(b);
  }
  parent?.after(controls);
 }
 const ro=new ResizeObserver(size);ro.observe(wrap);
 const io=new IntersectionObserver(e=>{seen=e[0].isIntersecting;if(seen)draw(0)});io.observe(wrap);
 function draw(t){
  const story=wrap.closest('.ar-story'),stage=story?Number(story.dataset.step||0):0;
  const slider=wrap.closest('.station-stage')&&document.getElementById('angle');
  const active=wrap.closest('.hero')||story;
  const wanted=user?target:slider?Number(slider.value)*Math.PI/180:active?(stage===1?-.12:stage===2?.26:stage===3?-.58:-.28)+(reduced.matches?0:Math.sin(t*.00065)*.10):-.28;
  angle=reduced.matches?wanted:lerp(angle,wanted,.065);m.group.rotation.y=angle;
  const show=opened||(story&&stage===2);const door=m.doors[6];
  door.rotation.y=reduced.matches?(show?-1.1:0):lerp(door.rotation.y,show?-1.1:0,.085);
  renderer.render(scene,camera);
 }
 const dispose=()=>{ro.disconnect();io.disconnect();scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){o.material.map?.dispose();o.material.dispose()}});renderer.dispose();renderer.forceContextLoss();controls?.remove()};
 nodes.set(wrap,{draw,dispose,visible:()=>seen});
 canvas.addEventListener('webglcontextlost',()=>{wrap.classList.remove('ar3d-ready');canvas.hidden=true;lab.hidden=true});
 size();wrap.classList.add('ar3d-ready');
 if(parent?.classList.contains('station-stage')){const cap=parent.querySelector('.station-caption');if(cap)cap.textContent='AR / 01 — PROTOTYPE 3D CONCEPTUEL'}
}
function refresh(){
 scheduled=0;for(const [el,obj] of nodes){if(!el.isConnected){obj.dispose();nodes.delete(el)}}
 const main=document.querySelector('#main');if(!main)return;
 main.querySelector('.hero')?.classList.add('hero-v3');
 const views=main.querySelectorAll('.hero>.station-wrap,.ar-story-visual>.station-wrap,.station-stage>.station-wrap');
 for(const el of views){if(nodes.size<4)mount(el);}
}
function queue(){if(!scheduled)scheduled=requestAnimationFrame(refresh)}
function loop(t){requestAnimationFrame(loop);if(t-last<32||document.hidden)return;last=t;for(const obj of nodes.values())if(obj.visible())obj.draw(t);}
try{
 THREE=await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js');
 queue();new MutationObserver(queue).observe(document.querySelector('#main'),{childList:true,subtree:true});
 window.addEventListener('hashchange',queue);requestAnimationFrame(loop);
}catch(e){console.warn('AeroReturn : représentation 2D de secours active.',e)}
