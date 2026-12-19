window.BrotherInteractions=(()=>{
  const $=(s,c=document)=>c.querySelector(s), $$=(s,c=document)=>[...c.querySelectorAll(s)];
  const state={current:1,reasonCount:0,hugComplete:false};
  function confetti(count=70){
    const holder=$("#confetti");holder.innerHTML="";
    for(let i=0;i<count;i++){const piece=document.createElement("i");piece.style.left=Math.random()*100+"%";piece.style.background=["#62b9ed","#bfe4ff","#ffe9a6","#d8d1ff"][i%4];piece.style.animationDelay=Math.random()*0.8+"s";holder.appendChild(piece)}
    setTimeout(()=>holder.innerHTML="",2800);
  }
  function popHearts(x,y,amount=12){
    for(let i=0;i<amount;i++){const heart=document.createElement("span");heart.textContent=["♥","★","💙","☁"][i%4];heart.style.cssText=`position:fixed;z-index:300;left:${x}px;top:${y}px;color:#62b9ed;font-size:${14+Math.random()*20}px;pointer-events:none;animation:heartPop 1.2s ease-out forwards;margin-left:${Math.random()*120-60}px`;document.body.appendChild(heart);setTimeout(()=>heart.remove(),1300)}
  }
  function goTo(number){
    const chapterCount=$$(".chapter").length;
    number=Math.max(1,Math.min(chapterCount,Number(number)));
    $$(".chapter").forEach(ch=>ch.classList.toggle("active",Number(ch.dataset.chapter)==number));
    $$(".nav-dot").forEach(dot=>dot.classList.toggle("active",Number(dot.dataset.go)==number));
    state.current=number;
    $("#previousChapter").disabled=number===1;
    $("#nextChapter").textContent=number===chapterCount?"Back to start ↺":"Next chapter →";
    $("#story").scrollIntoView({block:"start"});
  }
  function initNav(){
    for(let i=1;i<=$$(".chapter").length;i++){const dot=document.createElement("button");dot.className="nav-dot"+(i==1?" active":"");dot.dataset.go=i;dot.textContent=i;dot.setAttribute("aria-label","Chapter "+i);dot.addEventListener("click",()=>goTo(i));$(".chapter-nav").appendChild(dot)}
  }
  function initReasons(){
    const grid=$("#reasonClouds");
    window.BROTHER_CONFIG.reasons.forEach((reason,index)=>{
      const cloud=document.createElement("button");cloud.className="cloud-card";cloud.textContent=String(index+1).padStart(2,"0");cloud.setAttribute("aria-label","Open reason "+(index+1));
      cloud.addEventListener("click",()=>{if(!cloud.classList.contains("open")){cloud.classList.add("open");cloud.textContent=reason;state.reasonCount++;popHearts(innerWidth/2,innerHeight/2,5)}if(state.reasonCount==5){$("#cloudUnlock").textContent="YOU'RE STUCK WITH ME FOREVERRRR. 💙";confetti()}});
      grid.appendChild(cloud);
    });
  }
  function initMemories(){
    const album=$("#memoryAlbum");
    window.BROTHER_CONFIG.memories.forEach(([emoji,caption],index)=>{
      const card=document.createElement("button");card.className="memory-card";card.style.setProperty("--tilt",index%2?"3deg":"-3deg");card.innerHTML=`<span>${emoji}</span><strong>${caption}</strong>`;
      card.addEventListener("click",()=>{$("#modalIllustration").textContent=emoji;$("#modalCaption").textContent=caption;$("#memoryModal").classList.add("open")});album.appendChild(card);
    });
  }
  function init(){
    initNav();initReasons();
    $("#previousChapter").addEventListener("click",()=>goTo(state.current-1));
    $("#nextChapter").addEventListener("click",()=>goTo(state.current===$$(".chapter").length?1:state.current+1));
    goTo(1);
  }
  return {init,goTo,confetti,popHearts,state};
})();
