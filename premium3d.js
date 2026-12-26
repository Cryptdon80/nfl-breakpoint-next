/* Break trace slab. Distance is the trapezoid integral of the same
   example speed arrays the Half Second scrubber uses, so the pucks and
   the separation readout cannot drift from the chart below. */
(function(root){
"use strict";
var A=[9.2,9.1,8.8,8.2,7.8,7.9,8.3,8.7,8.9,9.0,9.1];
var B=[9.2,9.0,8.5,7.6,6.8,6.4,6.6,7.0,7.4,7.6,7.8];
function cum(v,i){var d=0;for(var k=1;k<=i;k++)d+=(v[k-1]+v[k])/2*0.1;return d}
function separation(i){i=Math.max(0,Math.min(10,i));return Math.round((cum(A,i)-cum(B,i))*100)/100}
function progress(v,i){return cum(v,i)/cum(A,10)}
var api={A:A,B:B,cum:cum,separation:separation,progress:progress};
root.BreakTrace3D=api;
if(typeof module!=="undefined"&&module.exports)module.exports=api;
if(typeof document==="undefined")return;

  function lowPower(){try{return matchMedia("(prefers-reduced-motion: reduce)").matches||(navigator.connection&&navigator.connection.saveData)||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=2)||(navigator.deviceMemory&&navigator.deviceMemory<=2)}catch(e){return false}}
  function armStage(stage,scene){
    if(!stage)return false;
    if(lowPower()){stage.classList.add("p3-static");return false}
    if("IntersectionObserver" in window)new IntersectionObserver(function(es){es.forEach(function(e){stage.classList.toggle("p3-paused",!e.isIntersecting)})},{threshold:.25}).observe(stage);
    document.addEventListener("visibilitychange",function(){stage.classList.toggle("p3-paused",document.hidden)});
    if(scene&&matchMedia("(pointer: fine)").matches){
      var raf=0;
      stage.addEventListener("pointermove",function(e){if(raf)return;raf=requestAnimationFrame(function(){raf=0;var r=stage.getBoundingClientRect();var x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;scene.style.setProperty("--p3ry",(x*7).toFixed(2)+"deg");scene.style.setProperty("--p3rx",(-y*5).toFixed(2)+"deg")})});
      stage.addEventListener("pointerleave",function(){scene.style.setProperty("--p3ry","0deg");scene.style.setProperty("--p3rx","0deg")});
    }
    return true;
  }

var stage=document.getElementById("p3Stage"),scene=document.getElementById("p3Scene");
var live=armStage(stage,scene);
var pathA=document.getElementById("p3PathA"),pathB=document.getElementById("p3PathB");
var puckA=document.getElementById("p3PuckA"),puckB=document.getElementById("p3PuckB");
var gap=document.getElementById("p3Gap"),time=document.getElementById("p3Time");
function place(puck,path,v,i){
  var len=path.getTotalLength(),f=0.04+0.92*progress(v,i),pt=path.getPointAtLength(len*f);
  puck.style.left=(4+92*(pt.x/640))+"%";puck.style.top=(24+158*(pt.y/220))+"px";
}
function render(i){
  i=Math.max(0,Math.min(10,i));
  place(puckA,pathA,A,i);place(puckB,pathB,B,i);
  gap.textContent=separation(i).toFixed(2)+" yd";
  time.textContent=(i/10).toFixed(1)+"s after entry";
}
var scrub=document.getElementById("eliteScrub"),holdUntil=0;
if(scrub)scrub.addEventListener("input",function(){holdUntil=Date.now()+9000;render(+scrub.value)});
render(10);
if(live){
  var start=null;
  function tick(ts){
    requestAnimationFrame(tick);
    if(stage.classList.contains("p3-paused")||Date.now()<holdUntil){start=null;return}
    if(start===null)start=ts;
    var t=((ts-start)%5200)/5200;
    var i=t<0.72?Math.round((t/0.72)*10):10;
    render(i);
  }
  requestAnimationFrame(tick);
}
})(typeof window!=="undefined"?window:globalThis);
