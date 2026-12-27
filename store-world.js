import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
(()=>{
 const root=document.getElementById('storeWorld'),canvas=document.getElementById('store3dCanvas');
 if(!root||!canvas)return;
 const mobile=matchMedia('(max-width:700px)').matches,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let renderer,raf=0,inside=false,entering=false,doorL,doorR,clock=new THREE.Clock();
 const scene=new THREE.Scene();scene.background=new THREE.Color(0x1b0b10);scene.fog=new THREE.Fog(0x1b0b10,18,42);
 const camera=new THREE.PerspectiveCamera(42,1,.1,100);camera.fov=mobile?105:42;camera.position.set(0,3.1,mobile?14:15);camera.updateProjectionMatrix();camera.lookAt(0,2,0);
 const ambient=new THREE.HemisphereLight(0xffe7c9,0x32121c,2.1);scene.add(ambient);
 const warm=new THREE.PointLight(0xffc879,110,35);warm.position.set(-3,7,5);scene.add(warm);
 const rose=new THREE.PointLight(0x9d294b,85,25);rose.position.set(6,4,-5);scene.add(rose);
 const gold=new THREE.MeshStandardMaterial({color:0xc49a5d,metalness:.78,roughness:.28});
 const pale=new THREE.MeshStandardMaterial({color:0xf0d7a6,metalness:.55,roughness:.3});
 const wall=new THREE.MeshStandardMaterial({color:0x4a1727,roughness:.82});
 const dark=new THREE.MeshStandardMaterial({color:0x210b13,roughness:.55});
 const glass=new THREE.MeshPhysicalMaterial({color:0x9c6471,metalness:.25,roughness:.12,transparent:true,opacity:.36,clearcoat:1});
 const cream=new THREE.MeshStandardMaterial({color:0xe8d6bb,roughness:.72});
 const floor=new THREE.MeshStandardMaterial({color:0x5a2631,roughness:.65});
 function box(w,h,d,mat,x,y,z,parent=scene){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);parent.add(m);return m;}
 function cylinder(r1,r2,h,mat,x,y,z,parent=scene){const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,32),mat);m.position.set(x,y,z);parent.add(m);return m;}
 function textPanel(label,x,y,z,w=2.4){const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;const ctx=canvas.getContext('2d');const paint=value=>{ctx.fillStyle='#3c101e';ctx.fillRect(0,0,512,128);ctx.strokeStyle='#d9b979';ctx.lineWidth=5;ctx.strokeRect(9,9,494,110);ctx.fillStyle='#f6e5c4';ctx.textAlign='center';ctx.font='bold 36px Georgia';ctx.fillText(value,256,78);};paint(label);const tex=new THREE.CanvasTexture(canvas);const m=new THREE.Mesh(new THREE.PlaneGeometry(w,.56),new THREE.MeshBasicMaterial({map:tex,transparent:false}));m.position.set(x,y,z);m.userData.updateLabel=value=>{paint(value);tex.needsUpdate=true;};scene.add(m);return m;}
 // Exterior facade: boutique walls, illuminated windows, framed sign, canopy and double doors.
 box(5.7,9,1,wall,-5.65,4.1,-2);box(5.7,9,1,wall,5.65,4.1,-2);box(5.6,2.4,1,wall,0,7.4,-2);box(18,.35,1.8,dark,0,8.7,-1.8);
 box(17,.35,2.2,gold,0,8.95,-1.7);
 for(let x of [-6.2,6.2]){box(3.6,4.3,.22,dark,x,4.3,-1.35);box(3.3,4,.12,glass,x,4.3,-1.2);box(.08,4.1,.1,gold,x,4.3,-1.05);box(3.3,.08,.1,gold,x,4.3,-1.05);
  for(let yy of [2.8,4.2,5.6]){box(2.6,.025,.05,pale,x,yy,-.98);}
 }
 // Window mannequins as stylized dress forms.
 for(let x of [-6.2,6.2]){cylinder(.24,.34,1.9,cream,x,3.4,-.65);cylinder(.18,.22,.7,pale,x,4.65,-.65);const head=new THREE.Mesh(new THREE.SphereGeometry(.22,18,14),cream);head.position.set(x,5.25,-.65);scene.add(head);const skirt=new THREE.Mesh(new THREE.ConeGeometry(.95,2.1,32,1,true),new THREE.MeshStandardMaterial({color: x<0?0x8c1e3d:0x9c7542,roughness:.55,side:THREE.DoubleSide}));skirt.position.set(x,2.6,-.65);scene.add(skirt);}
 // Sign board and ornamental border.
 box(7.2,1.65,.32,dark,0,7.2,-.85);box(7.05,1.5,.08,gold,0,7.2,-.64);
 const signCanvas=document.createElement('canvas');signCanvas.width=1200;signCanvas.height=260;const cx=signCanvas.getContext('2d');cx.fillStyle='#3b0e1d';cx.fillRect(0,0,1200,260);cx.strokeStyle='#d9b979';cx.lineWidth=7;cx.strokeRect(14,14,1172,232);cx.textAlign='center';cx.fillStyle='#f4dfb6';cx.font='italic 76px Georgia';cx.fillText('Parvathi Creations',600,118);cx.font='28px Georgia';cx.letterSpacing='12px';cx.fillText('BOUTIQUE  ·  CUSTOM DESIGN  ·  HANDCRAFTED',600,180);
 const sign=new THREE.Mesh(new THREE.PlaneGeometry(6.8,1.4),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(signCanvas)}));sign.position.set(0,7.2,-.55);scene.add(sign);
 // Canopy stripes, steps and entry frame.
 for(let i=0;i<13;i++){box(1.3,.12,1.2,i%2?wall:pale,-7.2+i*1.2,6.1,-.55);}
 box(5.4,5.8,.4,gold,0,3.5,-.15);box(5.1,5.55,.5,dark,0,3.5,.12);
 // A tiled forecourt makes the first camera position feel outdoors, before the visitor crosses the threshold.
 const outdoor=new THREE.MeshStandardMaterial({color:0x38252a,roughness:.92});box(18,.25,16,outdoor,0,-.15,8);box(6,.055,12,gold,0,.005,6);box(5.7,.06,11,dark,0,.045,6);
 for(let z=1;z<12;z+=2){box(5.7,.018,.025,gold,0,.082,z);}
 for(let x of [-3.1,3.1])box(.025,.018,11,gold,x,.082,6);
 // Hinged double doors pivot from the middle.
 doorL=new THREE.Group();doorL.position.set(-2.55,0,.42);scene.add(doorL);box(2.45,4.5,.18,wall,1.225,2.25,0,doorL);box(2.2,4.25,.06,gold,1.225,2.25,.13,doorL);box(1.95,4,.04,dark,1.225,2.25,.18,doorL);
 doorR=new THREE.Group();doorR.position.set(2.55,0,.42);scene.add(doorR);box(2.45,4.5,.18,wall,-1.225,2.25,0,doorR);box(2.2,4.25,.06,gold,-1.225,2.25,.13,doorR);box(1.95,4,.04,dark,-1.225,2.25,.18,doorR);
 for(let x of [-.3,.3]){const knob=new THREE.Mesh(new THREE.SphereGeometry(.1,16,12),pale);knob.position.set(x,2.2,.3);scene.add(knob);}
 // Interior room: polished floor, ceiling beams, warm chandeliers and distinct craft zones.
 box(18,.25,24,floor,0,-.15,-12);box(18,.3,24,dark,0,9,-12);
 for(let x of [-8,8])box(.3,9,24,gold,x,4.4,-12);
 for(let z of [-5,-11,-17]){box(18,.18,.18,gold,0,8.5,z);}
 for(let x of [-5,0,5]){cylinder(.05,.05,1.2,gold,x,7.8,-8);const lamp=new THREE.Mesh(new THREE.SphereGeometry(.45,20,16),new THREE.MeshStandardMaterial({color:0xffd99a,emissive:0xb87935,emissiveIntensity:1.5}));lamp.position.set(x,7,-8);scene.add(lamp);}
 // Four labelled stations with counters, shelves and mannequin-like forms.
 const stations=[{x:-5,z:-8,name:'DESIGN GALLERY',color:0x7f1838},{x:5,z:-8,name:'MAGGAM & EMBROIDERY',color:0xa77b3f},{x:-5,z:-16,name:'STITCHING STUDIO',color:0x713047},{x:5,z:-16,name:'BRIDAL & OCCASION',color:0x8c2541}];
 stations.forEach((s,i)=>{box(4.2,2.1,2.2,wall,s.x,1.05,s.z);box(4.35,.12,2.3,gold,s.x,2.15,s.z);box(3.7,2.5,.18,dark,s.x,4,s.z-1.2);for(let j=0;j<3;j++){box(3.5,.045,.08,gold,s.x,3.2+j*.7,s.z-.98);}for(let j=0;j<4;j++){const swatch=box(.55,.55,.08,new THREE.MeshStandardMaterial({color:[0x9c2348,0xd5b16f,0x6f314c,0xe5c7a1][j]}),s.x-1.25+j*.82,4.1,s.z-.84);swatch.rotation.z=(j-1.5)*.06;}s.labelMesh=textPanel(s.name,s.x,5.75,s.z-1.32,3.7);cylinder(.18,.24,1.6,cream,s.x,3.1,s.z+.25);const dress=new THREE.Mesh(new THREE.ConeGeometry(.8,1.8,24,1,true),new THREE.MeshStandardMaterial({color:s.color,side:THREE.DoubleSide,roughness:.45}));dress.position.set(s.x,3.1,s.z+.25);scene.add(dress);});
 // Camera view target shifts from street to store interior.
 let startPos=new THREE.Vector3(0,3.1,mobile?14:15),endPos=new THREE.Vector3(0,4.2,-5.5),startLook=new THREE.Vector3(0,3.2,0),endLook=new THREE.Vector3(0,3.2,-12);
 try{renderer=new THREE.WebGLRenderer({canvas,antialias:!mobile,alpha:false,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,mobile?1.25:1.7));renderer.setSize(root.clientWidth,root.clientHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.2;root.classList.add('store-webgl-ready');}catch(e){root.classList.add('store-fallback');renderer=null;}
 function resize(){const w=root.clientWidth,h=root.clientHeight;if(!renderer||!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}if('ResizeObserver'in window)new ResizeObserver(resize).observe(root);else window.addEventListener('resize',resize);
 function render(){if(!renderer)return;raf=requestAnimationFrame(render);const t=clock.getElapsedTime();if(!inside&&!entering){camera.position.x=Math.sin(t*.12)*.18;camera.position.y=3.1+Math.sin(t*.2)*.04;camera.lookAt(0,3.3,0);}renderer.render(scene,camera);}
 if(renderer)render();
 root.addEventListener('store:enter',()=>{if(entering||inside)return;entering=true;const began=performance.now(),duration=reduced?1:3300;function move(now){const p=Math.min(1,(now-began)/duration),e=p*p*(3-2*p);doorL.rotation.y=-e*1.12;doorR.rotation.y=e*1.12;camera.position.lerpVectors(startPos,endPos,e);const look=new THREE.Vector3().lerpVectors(startLook,endLook,e);camera.lookAt(look);if(p<1)requestAnimationFrame(move);else{inside=true;entering=false;}}requestAnimationFrame(move);});
 function updateStoreLabels(){const language=document.documentElement.lang||'en';const labels={en:['DESIGN GALLERY','MAGGAM & EMBROIDERY','STITCHING STUDIO','BRIDAL & OCCASION'],te:['డిజైన్ గ్యాలరీ','మగ్గం & ఎంబ్రాయిడరీ','స్టిచింగ్ స్టూడియో','పెళ్లి & ప్రత్యేక దుస్తులు'],hi:['डिज़ाइन गैलरी','मग्गम और कढ़ाई','सिलाई स्टूडियो','ब्राइडल और खास परिधान']};const subtitles={en:'BOUTIQUE · CUSTOM DESIGN · HANDCRAFTED',te:'బుటిక్ · కస్టమ్ డిజైన్లు · చేతిపని',hi:'बुटीक · कस्टम डिज़ाइन · हस्तनिर्मित'};const values=labels[language]||labels.en;stations.forEach((station,index)=>{station.name=values[index];station.labelMesh?.userData.updateLabel(values[index]);});cx.clearRect(0,0,1200,260);cx.fillStyle='#3b0e1d';cx.fillRect(0,0,1200,260);cx.strokeStyle='#d9b979';cx.lineWidth=7;cx.strokeRect(14,14,1172,232);cx.textAlign='center';cx.fillStyle='#f4dfb6';cx.font='italic 76px Georgia';cx.fillText('Parvathi Creations',600,118);cx.font='28px Georgia';cx.letterSpacing='8px';cx.fillText(subtitles[language]||subtitles.en,600,180);sign.material.map.needsUpdate=true;}
 updateStoreLabels();
 document.addEventListener('parvathi-language-changed',updateStoreLabels);
 window.addEventListener('pagehide',()=>{cancelAnimationFrame(raf);if(renderer)renderer.dispose();},{once:true});
})();