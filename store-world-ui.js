/* Accessible controls remain usable even if WebGL or the Three.js CDN is unavailable. */
(() => {
  const root=document.getElementById("storeWorld");
  if(!root)return;
  window.setTimeout(()=>{if(!root.classList.contains("store-webgl-ready"))root.classList.add("store-fallback");},4500);
  const enter=document.getElementById("enterStore");
  const interior=document.getElementById("storeInteriorUI");
  const skip=document.getElementById("storeSkip");
  const exit=document.getElementById("storeExit");
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let busy=false,inside=false;
  const skipIntro=()=>{
    root.hidden=true;
    document.getElementById("mainContent")?.scrollIntoView({behavior:reduced?"auto":"smooth",block:"start"});
  };
  enter?.addEventListener("click",()=>{
    if(busy||inside)return;
    busy=true;
    root.classList.add("is-entering");
    root.dispatchEvent(new CustomEvent("store:enter"));
    window.setTimeout(()=>{
      inside=true;busy=false;
      root.classList.remove("is-entering");
      root.classList.add("is-inside");
      interior.hidden=false;
      interior.querySelector("a")?.focus({preventScroll:true});
    },reduced?0:3300);
  });
  skip?.addEventListener("click",skipIntro);
  exit?.addEventListener("click",skipIntro);
  root.querySelectorAll(".store-rooms a").forEach(link=>{
    link.addEventListener("click",()=>{root.hidden=true;});
  });
  document.addEventListener("keydown",event=>{
    if(event.key==="Escape"&&!root.hidden)skipIntro();
  });
})();
