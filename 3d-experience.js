import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

(() => {
  const stage=document.getElementById('pc3dStage');
  const canvas=document.getElementById('pc3dCanvas');
  if(!stage||!canvas) return;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer,observer,rafVisible=true,disposed=false;
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(34,1,.1,100);
  camera.position.set(0,0,10);
  const group=new THREE.Group(); scene.add(group);
  scene.add(new THREE.AmbientLight(0xffe8c5,1.6));
  const key=new THREE.PointLight(0xffd18a,85,28);key.position.set(4,5,7);scene.add(key);
  const fill=new THREE.PointLight(0x9f344e,40,24);fill.position.set(-5,-3,5);scene.add(fill);
  const gold=new THREE.MeshStandardMaterial({color:0xc69a55,metalness:.82,roughness:.27});
  const paleGold=new THREE.MeshStandardMaterial({color:0xf0d49b,metalness:.76,roughness:.24});
  const ruby=new THREE.MeshPhysicalMaterial({color:0x8d102d,metalness:.35,roughness:.16,clearcoat:1,clearcoatRoughness:.08});
  const dark=new THREE.MeshStandardMaterial({color:0x481020,metalness:.55,roughness:.34});
  function addTorus(radius,tube,material,z=0){const m=new THREE.Mesh(new THREE.TorusGeometry(radius,tube,12,120),material);m.position.z=z;group.add(m);return m;}
  addTorus(2.35,.045,gold);addTorus(2.16,.018,paleGold,.04);addTorus(1.85,.035,gold,.06);addTorus(1.45,.022,paleGold,.08);
  const petalGeo=new THREE.SphereGeometry(1,24,16);
  for(let i=0;i<16;i++){
    const a=i*Math.PI*2/16;
    const petal=new THREE.Mesh(petalGeo,i%2?paleGold:gold);
    petal.position.set(Math.cos(a)*1.78,Math.sin(a)*1.78,.12);
    petal.scale.set(.24,.62,.09);petal.rotation.z=a-Math.PI/2;group.add(petal);
    const bead=new THREE.Mesh(new THREE.SphereGeometry(.075,16,12),ruby);
    bead.position.set(Math.cos(a)*2.34,Math.sin(a)*2.34,.12);group.add(bead);
  }
  for(let i=0;i<12;i++){
    const a=i*Math.PI*2/12;
    const stitch=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.48,8),paleGold);
    stitch.position.set(Math.cos(a)*1.12,Math.sin(a)*1.12,.18);stitch.rotation.z=a;group.add(stitch);
  }
  const centre=new THREE.Mesh(new THREE.SphereGeometry(.72,48,32),ruby);centre.scale.z=.34;centre.position.z=.35;group.add(centre);
  const centreRing=new THREE.Mesh(new THREE.TorusGeometry(.83,.055,12,96),paleGold);centreRing.position.z=.38;group.add(centreRing);
  const gem=new THREE.Mesh(new THREE.OctahedronGeometry(.37,1),new THREE.MeshPhysicalMaterial({color:0xe3a1a7,metalness:.18,roughness:.08,transmission:.25,thickness:.5,clearcoat:1}));gem.position.z=.82;group.add(gem);
  // Fine curved thread-like arcs create a hand-embroidered filigree silhouette.
  for(let k=0;k<4;k++){
    const pts=[];const r=1.05+k*.23;
    for(let i=0;i<=100;i++){const t=i/100*Math.PI*2;const rr=r+.07*Math.sin(t*8+k);pts.push(new THREE.Vector3(Math.cos(t)*rr,Math.sin(t)*rr,.04+k*.015));}
    const curve=new THREE.CatmullRomCurve3(pts,true);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(curve,160,.012,5,true),k%2?gold:paleGold));
  }
  const dustGeo=new THREE.BufferGeometry();const dustCount=180;const positions=new Float32Array(dustCount*3);
  for(let i=0;i<dustCount;i++){positions[i*3]=(Math.random()-.5)*8;positions[i*3+1]=(Math.random()-.5)*6;positions[i*3+2]=(Math.random()-.5)*2;}
  dustGeo.setAttribute('position',new THREE.BufferAttribute(positions,3));
  const dust=new THREE.Points(dustGeo,new THREE.PointsMaterial({color:0xe7c58a,size:.025,transparent:true,opacity:.68}));scene.add(dust);
  try{
    renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:window.devicePixelRatio<2,powerPreference:'low-power'});
    canvas.dataset.pc3dReady='true';
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
    renderer.setClearColor(0x000000,0);
    renderer.outputColorSpace=THREE.SRGBColorSpace;
    renderer.toneMapping=THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure=1.15;
  }catch(error){stage.classList.add('is-fallback');canvas.hidden=true;return;}
  const pointer={x:0,y:0,tx:0,ty:0};
  stage.addEventListener('pointermove',e=>{const r=stage.getBoundingClientRect();pointer.tx=((e.clientX-r.left)/r.width-.5)*.5;pointer.ty=((e.clientY-r.top)/r.height-.5)*.35;},{passive:true});
  stage.addEventListener('pointerleave',()=>{pointer.tx=0;pointer.ty=0;},{passive:true});
  const resize=()=>{const w=Math.max(1,stage.clientWidth),h=Math.max(1,stage.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();if(reduced)renderer.render(scene,camera);};
  const ro=new ResizeObserver(resize);ro.observe(stage);resize();
  if('IntersectionObserver' in window){observer=new IntersectionObserver(entries=>{rafVisible=entries[0].isIntersecting;if(rafVisible&&!reduced)renderer.setAnimationLoop(draw);else if(!rafVisible||reduced){if(reduced&&rafVisible)draw();renderer.setAnimationLoop(null);}});observer.observe(stage);}
  function draw(){if(disposed||!renderer)return;const t=performance.now()*.001;pointer.x+=(pointer.tx-pointer.x)*.035;pointer.y+=(pointer.ty-pointer.y)*.035;group.rotation.y=pointer.x+Math.sin(t*.24)*.06;group.rotation.x=-pointer.y+Math.sin(t*.32)*.035;group.rotation.z=reduced?0:t*.045;gem.rotation.y=reduced?0:t*.4;dust.rotation.z=reduced?0:-t*.012;renderer.render(scene,camera);}
  if(reduced){draw();renderer.setAnimationLoop(null);}else{renderer.setAnimationLoop(draw);}
  window.addEventListener('pagehide',()=>{disposed=true;renderer.setAnimationLoop(null);ro.disconnect();observer?.disconnect();scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material.dispose();}});renderer.dispose();},{once:true});
})();
