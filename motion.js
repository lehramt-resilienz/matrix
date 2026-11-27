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
})();
