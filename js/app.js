(function(){
  const $=(s,c=document)=>c.querySelector(s);
  const I=window.BrotherInteractions;
  window.addEventListener("load",()=>setTimeout(()=>$("#loading").classList.add("hidden"),700));
  const backgroundMusic=$("#backgroundMusic");
  let musicStarted=false;

  function startBackgroundMusic(){
    if(musicStarted)return;
    musicStarted=true;
    backgroundMusic.volume=0.55;
    backgroundMusic.play().catch(()=>{musicStarted=false});
  }
  document.addEventListener("pointerdown",event=>{
    if(event.target instanceof Element&&event.target.closest("#musicToggle"))return;
    startBackgroundMusic();
  });

  function skyDecor(){
    const sky=$(".sky-decor");
    for(let i=0;i<7;i++){const cloud=document.createElement("span");cloud.className="sky-cloud";cloud.style.setProperty("--top",(10+i*12)+"%");cloud.style.setProperty("--speed",(18+i*3)+"s");cloud.style.animationDelay=(-i*5)+"s";sky.appendChild(cloud)}
  }
  function showToast(message){const toast=$("#factToast");toast.textContent=message;toast.classList.add("show");clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>toast.classList.remove("show"),3500)}

  document.querySelector("[data-action='what']").addEventListener("click",(event)=>{$("#chapter1Response").textContent="Mission accepted: your cute little problem is reporting for duty.";I.popHearts(event.clientX,event.clientY,16);setTimeout(()=>I.goTo(2),500)});
  document.querySelector("[data-action='no']").addEventListener("click",()=>{$("#chapter1Response").textContent="🐰 PLEASE COOPERATE. THIS IS A FAMILY EMERGENCY.";I.confetti(25)});
  const letterButton=$("#openLetter");
  const letter=$("#apologyLetter");
  function openLetter(){
    letterButton.classList.add("open");
    letterButton.setAttribute("aria-expanded","true");
    letter.classList.add("open");
    letter.setAttribute("aria-hidden","false");
    letter.scrollIntoView({behavior:"smooth",block:"center"});
  }
  letterButton.addEventListener("click",()=>{
    const isOpen=letter.classList.contains("open");
    letterButton.classList.toggle("open",!isOpen);
    letterButton.setAttribute("aria-expanded",String(!isOpen));
    letter.classList.toggle("open",!isOpen);
    letter.setAttribute("aria-hidden",String(isOpen));
  });
  $("#viewApology").addEventListener("click",openLetter);

  document.querySelectorAll("[data-plea]").forEach(button=>button.addEventListener("click",()=>{
    const responses={
      hitlerr:"Case closed: Hitlerr has the royal dramatic-face advantage.",
      problem:"BUNNY DETECTIVE: cute little problem found guilty of maximum cuteness.",
      both:"CORRECT! A perfect chaotic duo: Princess Hitlerr and her cute little problem."
    };
    $("#courtVerdict").textContent=responses[button.dataset.plea];
    I.popHearts(innerWidth/2,innerHeight/2,18);
    if(button.dataset.plea==="both")I.confetti(45);
  }));

  $("#forgivenessForm").addEventListener("submit",(event)=>{
    event.preventDefault();const result=$("#applicationResult");result.textContent="APPLICATION RECEIVED. BUNNY OFFICIALS ARE REVIEWING...";
    setTimeout(()=>{result.innerHTML="APPLICATION RECEIVED. PLEASE WAIT FOR HITLERR'S DECISION.<br><span class='stamp'>PENDING</span>";I.confetti(35)},900);
  });

  const voice=$("#teddyVoice");
  const voiceTeddy=$("#voiceTeddy");
  let spokenMessage=null;
  if(window.BROTHER_CONFIG.voice)voice.src=window.BROTHER_CONFIG.voice;
  function stopVoice(){
    voice.pause();
    if("speechSynthesis" in window)window.speechSynthesis.cancel();
    voiceTeddy.classList.remove("speaking");
  }
  function speakMessage(){
    if(!("speechSynthesis" in window)||!("SpeechSynthesisUtterance" in window)){
      voiceTeddy.classList.remove("speaking");
      return;
    }
    window.speechSynthesis.cancel();
    spokenMessage=new SpeechSynthesisUtterance(window.BROTHER_CONFIG.subtitle);
    spokenMessage.rate=0.94;
    spokenMessage.pitch=1.18;
    spokenMessage.onend=()=>voiceTeddy.classList.remove("speaking");
    spokenMessage.onerror=()=>voiceTeddy.classList.remove("speaking");
    window.speechSynthesis.speak(spokenMessage);
  }
  function playVoice(){
    stopVoice();
    $("#voiceSubtitle").textContent=window.BROTHER_CONFIG.subtitle;
    if(muted)return;
    voiceTeddy.classList.add("speaking");
    I.popHearts(innerWidth/2,innerHeight/2,22);
    if(!window.BROTHER_CONFIG.voice){
      speakMessage();
      return;
    }
    voice.currentTime=0;
    const promise=voice.play();
    if(promise)promise.catch(speakMessage);
  }
  voice.addEventListener("ended",()=>voiceTeddy.classList.remove("speaking"));
  $("#voiceTeddy").addEventListener("click",playVoice);$("#replayVoice").addEventListener("click",playVoice);

  let holdStart=null,holdFrame=null,hugComplete=false;
  const hug=$("#hugButton"),progress=$("#hugProgress");
  let hugAudioContext=null;
  function prepareHugSound(){
    const AudioContext=window.AudioContext||window.webkitAudioContext;
    if(!AudioContext)return;
    if(!hugAudioContext)hugAudioContext=new AudioContext();
    if(hugAudioContext.state==="suspended")hugAudioContext.resume().catch(()=>{});
  }
  function playHugSound(){
    if(!hugAudioContext)return;
    const now=hugAudioContext.currentTime;
    [523.25,659.25,783.99].forEach((frequency,index)=>{
      const start=now+index*.12;
      const oscillator=hugAudioContext.createOscillator();
      const volume=hugAudioContext.createGain();
      oscillator.type="sine";
      oscillator.frequency.setValueAtTime(frequency,start);
      volume.gain.setValueAtTime(.001,start);
      volume.gain.exponentialRampToValueAtTime(.12,start+.03);
      volume.gain.exponentialRampToValueAtTime(.001,start+.48);
      oscillator.connect(volume);
      volume.connect(hugAudioContext.destination);
      oscillator.start(start);
      oscillator.stop(start+.5);
    });
  }
  function beginHug(){prepareHugSound();holdStart=performance.now();hugComplete=false;$(".hug-team").classList.remove("hugging");$("#hugImage").classList.remove("show");$("#hugResponse").textContent="";holdFrame=requestAnimationFrame(updateHug)}
  function updateHug(){
    if(!holdStart)return;const elapsed=performance.now()-holdStart,pct=Math.min(100,elapsed/30);progress.style.height=pct+"%";
    if(elapsed>=3000){completeHug();return}holdFrame=requestAnimationFrame(updateHug);
  }
  function stopHug(){if(hugComplete)return;holdStart=null;cancelAnimationFrame(holdFrame);progress.style.height="0"}
  function completeHug(){if(hugComplete)return;hugComplete=true;holdStart=null;progress.style.height="100%";$("#hugResponse").textContent="HUG SUCCESSFULLY DELIVERED. NO REFUNDS.";$(".hug-team").classList.add("hugging");$("#hugImage").classList.add("show");for(let i=0;i<64;i++)I.popHearts(Math.random()*innerWidth,Math.random()*innerHeight,1);I.confetti(70);playHugSound()}
  hug.addEventListener("pointerdown",e=>{hug.setPointerCapture?.(e.pointerId);beginHug()});hug.addEventListener("pointerup",stopHug);hug.addEventListener("pointerleave",stopHug);hug.addEventListener("pointercancel",stopHug);
  hug.addEventListener("keydown",e=>{if((e.key===" "||e.key==="Enter")&&!e.repeat)beginHug()});
  hug.addEventListener("keyup",e=>{if(e.key===" "||e.key==="Enter")stopHug()});

  $("#giftBox").addEventListener("click",(event)=>{$("#giftBox").textContent="🎁✨";$("#finalSurprise").classList.add("open");I.popHearts(event.clientX,event.clientY,35);I.confetti(100)});
  $("#brotherOneMore").addEventListener("click",()=>I.goTo(7));
  $("#secretStar").addEventListener("click",()=>showToast("PSSTTT... YOUR SISTER LOVES YOU MORE THAN SHE ADMITS. DON'T LET THIS GET TO YOUR HEAD. 🤫💙"));
  $("#randomFact").addEventListener("click",()=>{const facts=window.BROTHER_CONFIG.facts;showToast(facts[Math.floor(Math.random()*facts.length)])});
  let muted=false;$("#muteToggle").addEventListener("click",()=>{muted=!muted;voice.muted=muted;if(muted)stopVoice();$("#muteToggle").textContent=muted?"🔇":"🔊"});
  $("#musicToggle").addEventListener("click",()=>{
    if(backgroundMusic.paused){
      backgroundMusic.volume=0.55;
      backgroundMusic.play().then(()=>{musicStarted=true;$("#musicToggle").textContent="♫"}).catch(()=>showToast("Tap once on the page to allow music."));
    }else{
      backgroundMusic.pause();$("#musicToggle").textContent="♪";
    }
  });
  I.init();skyDecor();
})();
