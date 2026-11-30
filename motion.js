(function(){
var reduce=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var sel=".step,.card,.band,.matrix,#seminar .eyebrow,#seminar h2,#seminar .text p,#faktoren .eyebrow,#faktoren h2,#faktoren .intro,#literatur .eyebrow,#literatur h2,#literatur .intro,.lit";
var els=[].slice.call(document.querySelectorAll(sel));
els.forEach(function(el){
  el.classList.add("rv");
  var sib=[].slice.call(el.parentNode.children).filter(function(s){return s.classList.contains("card")||s.classList.contains("step")});
  var i=sib.indexOf(el);
  if(i>-1)el.style.setProperty("--d",(i%3)*0.12+"s");
});
function show(el){el.classList.add("in")}
if(reduce||!("IntersectionObserver" in window)){els.forEach(show)}
else{
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){show(e.target);io.unobserve(e.target)}})},{threshold:.12,rootMargin:"0px 0px -6% 0px"});
  els.forEach(function(el){io.observe(el)});
}
var bar=document.querySelector(".prog"),hd=document.querySelector("header"),tick=false;
function upd(){
  var y=window.pageYOffset,m=document.documentElement.scrollHeight-window.innerHeight;
  if(bar)bar.style.transform="scaleX("+(m>0?Math.min(1,y/m):0)+")";
  if(hd)hd.classList.toggle("small",y>40);
  tick=false;
}
window.addEventListener("scroll",function(){if(!tick){tick=true;requestAnimationFrame(upd)}},{passive:true});
upd();

/* Parallax (Grafik) */
if(!reduce){
  var rootEl=document.documentElement;
  window.addEventListener("scroll",function(){rootEl.style.setProperty("--py",Math.min(window.pageYOffset*.18,120)+"px")},{passive:true});
  /* Kippen der Karten zur Maus (nur mit Maus) */
  if(window.matchMedia("(hover: hover)").matches){
    [].slice.call(document.querySelectorAll(".card,.step")).forEach(function(c){
      c.addEventListener("mousemove",function(e){var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.setProperty("--ry",(x*7)+"deg");c.style.setProperty("--rx",(-y*7)+"deg")});
      c.addEventListener("mouseleave",function(){c.style.setProperty("--ry","0deg");c.style.setProperty("--rx","0deg")});
    });
  }
  /* Dezentes Netz im Kopfbereich */
  var hero=document.querySelector(".hero");
  if(hero&&hero.parentNode){
    var cv=document.createElement("canvas");cv.className="netz";cv.setAttribute("aria-hidden","true");hero.insertBefore(cv,hero.firstChild);
    var ctx=cv.getContext("2d"),W,H,N=[],mx=-999,my=-999,raf=0,vis=true,dpr=Math.min(window.devicePixelRatio||1,2);
    var size=function(){W=hero.clientWidth;H=hero.clientHeight+20;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
      var n=Math.max(16,Math.round(Math.min(48,W*H/22500)));N=[];
      for(var i=0;i<n;i++)N.push({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.28,vy:(Math.random()-.5)*.28,r:1.4+Math.random()*1.8,c:Math.random()<.5?"31,74,60":"106,111,176"})};
    size();window.addEventListener("resize",size);
    hero.addEventListener("mousemove",function(e){var r=hero.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top+20});
    hero.addEventListener("mouseleave",function(){mx=my=-999});
    var frame=function(){
      if(vis&&!document.hidden){
        ctx.clearRect(0,0,W,H);
        for(var i=0;i<N.length;i++){var a=N[i];a.x+=a.vx;a.y+=a.vy;if(a.x<0||a.x>W)a.vx*=-1;if(a.y<0||a.y>H)a.vy*=-1;
          var dx=a.x-mx,dy=a.y-my,d=Math.sqrt(dx*dx+dy*dy);if(d<130&&d>0){a.x+=dx/d;a.y+=dy/d}
          for(var j=i+1;j<N.length;j++){var b=N[j],ex=a.x-b.x,ey=a.y-b.y,e=Math.sqrt(ex*ex+ey*ey);
            if(e<150){ctx.strokeStyle="rgba(74,79,148,"+(.21*(1-e/150))+")";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}}
          ctx.fillStyle="rgba("+a.c+",.42)";ctx.beginPath();ctx.arc(a.x,a.y,a.r,0,6.283);ctx.fill()}
      }
      raf=requestAnimationFrame(frame)};
    if("IntersectionObserver" in window){new IntersectionObserver(function(es){vis=es[0].isIntersecting}).observe(hero)}
    frame();
  }
}
})();
