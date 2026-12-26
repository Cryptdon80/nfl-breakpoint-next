(function(){
 var btn=document.createElement("button");btn.className="theme-switch";btn.type="button";btn.setAttribute("aria-label","Switch colour theme");
 btn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
 var menu=document.querySelector("#boldMenuBtn");
 if(menu){menu.parentNode.insertBefore(btn,menu);}
 function set(t){document.documentElement.dataset.theme=t;try{localStorage.setItem("bp-theme",t)}catch(e){}btn.setAttribute("aria-pressed",String(t==="dark"));}
 var saved="light";try{saved=localStorage.getItem("bp-theme")||"light"}catch(e){}
 set(saved);btn.addEventListener("click",function(){set(document.documentElement.dataset.theme==="dark"?"light":"dark")});
 var A=[9.2,9.1,8.8,8.2,7.8,7.9,8.3,8.7,8.9,9.0,9.1],B=[9.2,9.0,8.5,7.6,6.8,6.4,6.6,7.0,7.4,7.6,7.8];
 function pts(v){return v.map(function(y,i){return (40+i*56)+","+(230-(y-5.8)*48)}).join(" ")}
 function peak(v){var m=0;for(var i=5;i<v.length;i++)m=Math.max(m,(v[i]-v[i-1])*10);return m.toFixed(1)}
 var svg=document.querySelector("#eliteChart");
 if(svg){svg.innerHTML='<g stroke="rgba(255,255,255,.16)"><path d="M40 20v210M40 230h560"/></g><text x="46" y="36" fill="#c6ccd8" font-size="13">speed yd/s through the break</text><polyline points="'+pts(A)+'" fill="none" stroke="#c8ff3d" stroke-width="4" stroke-linecap="round"/><polyline points="'+pts(B)+'" fill="none" stroke="#ffb020" stroke-width="4" stroke-linecap="round"/><line id="eliteCursor" x1="40" y1="20" x2="40" y2="230" stroke="#8fb2ff" stroke-width="3"/><circle id="eliteDotA" r="7" fill="#c8ff3d"/><circle id="eliteDotB" r="7" fill="#ffb020"/>';
 document.querySelector("#eliteAcc").textContent="A +"+peak(A)+" · B +"+peak(B)+" yd/s²";}
 var scrub=document.querySelector("#eliteScrub");
 function render(i){if(!scrub)return;scrub.value=i;var x=40+i*56;
  document.querySelector("#eliteTime").textContent=(i/10).toFixed(1)+"s";
  document.querySelector("#eliteA").textContent=A[i].toFixed(1)+" yd/s";
  document.querySelector("#eliteB").textContent=B[i].toFixed(1)+" yd/s";
  document.querySelector("#eliteGap").textContent=(A[i]-B[i]).toFixed(1)+" yd/s";
  var c=document.querySelector("#eliteCursor");if(c){c.setAttribute("x1",x);c.setAttribute("x2",x);}
  var da=document.querySelector("#eliteDotA"),db=document.querySelector("#eliteDotB");
  if(da){da.setAttribute("cx",x);da.setAttribute("cy",230-(A[i]-5.8)*48);}
  if(db){db.setAttribute("cx",x);db.setAttribute("cy",230-(B[i]-5.8)*48);}
  document.querySelector("#eliteVerdict").textContent=i===0?"At entry the stopwatch sees a tie. Move the scrubber past the break.":i<5?"Braking separates them first: Trace A keeps "+(A[i]-B[i]).toFixed(1)+" yd/s more speed into the cut.":"Reacceleration is the story: same entry speed, Trace A exits "+(A[i]-B[i]).toFixed(1)+" yd/s faster. That gap is separation a defender must repay.";}
 if(scrub){scrub.addEventListener("input",function(){render(+scrub.value)});render(0);}
 var play=document.querySelector("#elitePlay"),timer=null;
 if(play)play.addEventListener("click",function(){var i=0;clearInterval(timer);render(0);timer=setInterval(function(){i++;render(i);if(i>=10)clearInterval(timer)},260)});
})();
