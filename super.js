/* Super build: 3D tilt on new cards, scroll progress, active rail. */
(function(){
  var reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine=window.matchMedia("(pointer:fine)").matches;
  var bar=document.createElement("div");
  bar.setAttribute("aria-hidden","true");
  bar.style.cssText="position:fixed;top:0;left:0;height:4px;width:0;background:linear-gradient(90deg,#3157d5,#c8ff3d);z-index:60";
  document.body.appendChild(bar);
  function onScroll(){
    var h=document.documentElement;
    var max=h.scrollHeight-h.clientHeight;
    bar.style.width=(max>0?(h.scrollTop/max)*100:0)+"%";
  }
  window.addEventListener("scroll",onScroll,{passive:true});onScroll();
  if(reduced||!fine)return;
  document.querySelectorAll(".super-card,.film-card,.step-card,.icon-tile").forEach(function(el){
    el.addEventListener("pointermove",function(e){
      var r=el.getBoundingClientRect();
      var x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
      el.style.transform="perspective(900px) rotateX("+(-y*5).toFixed(2)+"deg) rotateY("+(x*6).toFixed(2)+"deg) translateY(-3px)";
    },{passive:true});
    el.addEventListener("pointerleave",function(){el.style.transform="";});
  });
})();
