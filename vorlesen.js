/* Vorlesefunktion – nutzt die Sprachausgabe des Browsers (Web Speech API). Keine externen Dienste, keine Cookies. */
(function(){
  if(!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance==="undefined") return;
  var syn=window.speechSynthesis, doc=document.documentElement;
  var en=(doc.lang||"de").slice(0,2)==="en", easy=document.body.classList.contains("ls");
  var T=en?{start:"Listen to this page",pause:"Pause",resume:"Resume",stop:"Stop",tempo:"Speed",slow:"Slow",normal:"Normal",fast:"Fast",group:"Read-aloud function",bar:"Read-aloud controls",hint:"Uses your device’s text-to-speech."}
          :{start:"Seite vorlesen",pause:"Pause",resume:"Weiter",stop:"Stopp",tempo:"Tempo",slow:"Langsam",normal:"Normal",fast:"Schnell",group:"Vorlesefunktion",bar:"Steuerung der Vorlesefunktion",hint:"Nutzt die Sprachausgabe Ihres Geräts."};
  var LANG=en?"en-GB":"de-DE";
  var FIX=en?[[/JD-R/g,"J D R"],[/CARD/g,"Card"],[/\bPH\b/g,"P H"]]
            :[[/\*innen/g,"innen"],[/\*/g,""],[/JD-R/g,"Jott Dee Er"],[/CARD/g,"Card"],[/\bPH\b/g,"P H"],[/\bAPA\b/g,"A P A"],[/\bz\. ?B\./g,"zum Beispiel"],[/\bu\. ?a\./g,"unter anderem"],[/\bbzw\./g,"beziehungsweise"],[/\busw\./g,"und so weiter"]];
  var voice=null;
  function pick(){
    var v=syn.getVoices()||[],p=LANG.slice(0,2);
    var m=v.filter(function(x){return (x.lang||"").toLowerCase().indexOf(p)===0});
    var exact=m.filter(function(x){return (x.lang||"").replace("_","-").toLowerCase()===LANG.toLowerCase()});
    var pool=exact.length?exact:m;
    voice=pool.filter(function(x){return x.localService})[0]||pool[0]||null;
  }
  pick(); if(syn.addEventListener) syn.addEventListener("voiceschanged",pick);

  // Inhalte einsammeln
  function items(){
    var root=document.getElementById("inhalt"); if(!root) return [];
    var sel="h1,h2,h3,p,dt,dd,li";
    return Array.prototype.filter.call(root.querySelectorAll(sel),function(el){
      if(el.closest(".vl-wrap")||el.closest(".lit")||el.closest("[aria-hidden='true']")||el.classList.contains("eyebrow")||el.classList.contains("st")) return false;
      if(el.tagName==="P"&&el.querySelector("h1,h2,h3,p")) return false;
      return (el.textContent||"").trim().length>1;
    });
  }
  function clean(t){
    t=t.replace(/\s+/g," ").trim();
    FIX.forEach(function(f){t=t.replace(f[0],f[1])});
    return t;
  }
  function chunks(t){
    var out=[],parts=(t.match(/[^.!?:]+[.!?:]*\s*/g)||[t]).map(function(x){return x.trim()}).filter(Boolean);
    parts.forEach(function(s){
      while(s.length>220){var i=s.lastIndexOf(", ",200); if(i<60)i=s.lastIndexOf(" ",200); if(i<1)i=200; out.push(s.slice(0,i+1)); s=s.slice(i+1).trim();}
      if(s) out.push(s);
    });
    return out;
  }

  // Oberfläche
  var hero=document.querySelector(".hero > div"); if(!hero) return;
  var wrap=document.createElement("div"); wrap.className="vl-wrap"; wrap.setAttribute("role","group"); wrap.setAttribute("aria-label",T.group);
  wrap.innerHTML='<button type="button" class="vl-btn" id="vl-start"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span>'+T.start+'</span></button><span class="vl-note">'+T.hint+'</span>';
  hero.appendChild(wrap);
  var bar=document.createElement("div"); bar.className="vl-bar"; bar.hidden=true; bar.setAttribute("role","group"); bar.setAttribute("aria-label",T.bar);
  bar.innerHTML='<button type="button" id="vl-pause">'+T.pause+'</button><button type="button" id="vl-stop">'+T.stop+'</button><label>'+T.tempo+' <select id="vl-rate"><option value="0.8">'+T.slow+'</option><option value="1">'+T.normal+'</option><option value="1.2">'+T.fast+'</option></select></label>';
  document.body.appendChild(bar);
  var bStart=wrap.querySelector("#vl-start"),bPause=bar.querySelector("#vl-pause"),bStop=bar.querySelector("#vl-stop"),sRate=bar.querySelector("#vl-rate");
  sRate.value=easy?"0.8":"1";

  var list=[],idx=0,state="idle",token=0,cur=null;
  function mark(el){ if(cur) cur.classList.remove("vl-now"); cur=el; if(el){ el.classList.add("vl-now"); try{el.scrollIntoView({block:"center",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})}catch(e){} } }
  function speakItem(){
    if(state!=="playing") return;
    if(idx>=list.length){ stop(); return; }
    var el=list[idx], my=token, parts=chunks(clean(el.textContent)), k=0;
    mark(el);
    (function next(){
      if(state!=="playing"||my!==token) return;
      if(k>=parts.length){ idx++; speakItem(); return; }
      var u=new SpeechSynthesisUtterance(parts[k++]);
      u.lang=LANG; if(voice) u.voice=voice; u.rate=parseFloat(sRate.value)||1;
      u.onend=next; u.onerror=function(e){ if(e&&(e.error==="canceled"||e.error==="interrupted")) return; next(); };
      syn.speak(u);
    })();
  }
  function start(){
    list=items(); if(!list.length) return;
    syn.cancel(); token++; idx=0; state="playing"; bar.hidden=false;
    bStart.setAttribute("aria-pressed","true"); bPause.textContent=T.pause;
    speakItem();
  }
  function pause(){ if(state==="playing"){ state="paused"; token++; syn.cancel(); bPause.textContent=T.resume; } else if(state==="paused"){ state="playing"; bPause.textContent=T.pause; token++; speakItem(); } }
  function stop(){ state="idle"; token++; syn.cancel(); mark(null); bar.hidden=true; bStart.setAttribute("aria-pressed","false"); }
  bStart.addEventListener("click",function(){ if(state==="idle") start(); else stop(); });
  bPause.addEventListener("click",pause); bStop.addEventListener("click",stop);
  sRate.addEventListener("change",function(){ if(state==="playing"){ token++; syn.cancel(); speakItem(); } });
  document.addEventListener("keydown",function(e){ if(e.key==="Escape"&&state!=="idle") stop(); });
  window.addEventListener("pagehide",function(){ syn.cancel(); });
})();
