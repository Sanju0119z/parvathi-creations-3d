(() => {
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // If the Three.js CDN or WebGL is unavailable, show a graceful decorative fallback.
  const stage=document.getElementById('pc3dStage');
  const canvas=document.getElementById('pc3dCanvas');
  if(stage&&canvas){window.setTimeout(()=>{if(!canvas.dataset.pc3dReady)stage.classList.add('is-fallback');},6500);}
  const targets=document.querySelectorAll('.collection-skeleton,.service-list>div,.section-heading-row,.craft-copy,.footer-map-heading');
  if(!reduce&&'IntersectionObserver' in window){const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-visible');io.unobserve(e.target);}}),{threshold:.12});targets.forEach(el=>el.classList.add('reveal-on-scroll'));targets.forEach(el=>io.observe(el));}
  // 3D pointer tilt is deliberately subtle and disabled for touch-first/reduced-motion users.
  if(!reduce&&window.matchMedia('(hover:hover) and (pointer:fine)').matches){document.addEventListener('pointermove',e=>{const card=e.target.closest('.collection-card,.design-card,.gallery-card');if(!card)return;const r=card.getBoundingClientRect();const x=(e.clientX-r.left)/r.width-.5;const y=(e.clientY-r.top)/r.height-.5;card.style.transform='perspective(900px) rotateX('+(-y*3)+'deg) rotateY('+(x*3)+'deg) translateY(-3px)';},{passive:true});document.addEventListener('pointerout',e=>{const card=e.target.closest('.collection-card,.design-card,.gallery-card');if(card&&!card.contains(e.relatedTarget))card.style.transform='';},{passive:true});}
})();