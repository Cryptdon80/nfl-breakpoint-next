
/* Super 2026-12-24 menu close guarantee: link click and Escape close every panel, aria resets. */
(function(){
  function closeAll(){
    document.querySelectorAll('#menu,.menu,.cl-panel,.menu-panel,.bold-overlay,.mobile-menu').forEach(function(p){
      p.classList.remove('open');
      if(p.classList.contains('menu-panel')||p.classList.contains('bold-overlay')) p.hidden=true;
      if(p.id==='menu') p.setAttribute('aria-hidden','true');
    });
    document.body.classList.remove('menu-open','menuOpen','cl-open','nav-open','bold-nav-open');
    document.body.style.overflow='';document.documentElement.style.overflow='';
    document.querySelectorAll('[aria-expanded]').forEach(function(b){
      var label=(b.getAttribute('aria-label')||'')+' '+b.id+' '+b.className;
      if(/menu|nav/i.test(label)){b.classList.remove('open');b.setAttribute('aria-expanded','false');
        if(/close/i.test(b.getAttribute('aria-label')||'')) b.setAttribute('aria-label',/navigation/i.test(b.getAttribute('aria-label'))?'Open navigation':'Open menu');}
    });
  }
  document.addEventListener('click',function(ev){
    var a=ev.target.closest&&ev.target.closest('#menu a,.menu a,.cl-panel a,.menu-panel a,.bold-overlay a,.mobile-menu a');
    if(a) closeAll();
  },true);
  document.addEventListener('keydown',function(ev){if(ev.key==='Escape')closeAll();},true);
  window.__s24CloseMenu=closeAll;
})();

(function(){var $=function(id){return document.getElementById(id)};var num=function(id){return parseFloat($(id).value)||0};
$('s24-nfl-calc').addEventListener('click',function(){var e=num('s24-nfl-entry'),x=num('s24-nfl-exit'),a=num('s24-nfl-angle')*Math.PI/180,r=num('s24-nfl-react');
var brake=e-x,lat=x*Math.sin(a),gap=lat*r,retain=e?x/e*100:0;
$('s24-nfl-out').textContent='Brake loss: '+brake.toFixed(2)+' yards per second.\nSpeed retained through the cut: '+retain.toFixed(1)+' percent.\nLateral burst: '+lat.toFixed(2)+' yards per second.\nIllustrative ground opened during reaction time: '+gap.toFixed(2)+' yards.\nFictional illustration only. Real separation needs tracking data.';});
$('s24-nfl-check').addEventListener('click',function(){var lines=$('s24-nfl-csv').value.trim().split(/\n+/).map(function(s){return s.trim()}).filter(Boolean);
var rows=[];lines.forEach(function(l){var p=l.split(',').map(Number);if(p.length>=3&&p.every(isFinite))rows.push(p);});
if(rows.length<2){$('s24-nfl-trace-out').textContent='Need at least two numeric t, x, y rows.';return;}
var gaps=0,maxGap=0,peak=0,bad=0;for(var i=1;i<rows.length;i++){var dt=rows[i][0]-rows[i-1][0];if(dt<=0){bad++;continue;}
var d=Math.hypot(rows[i][1]-rows[i-1][1],rows[i][2]-rows[i-1][2]);peak=Math.max(peak,d/dt);if(dt>0.15){gaps++;maxGap=Math.max(maxGap,dt);}}
$('s24-nfl-trace-out').textContent='Numeric rows: '+rows.length+'.\nDuration: '+(rows[rows.length-1][0]-rows[0][0]).toFixed(2)+' seconds.\nTime gaps over 0.15s: '+gaps+(gaps?' (largest '+maxGap.toFixed(2)+'s)':'')+'.\nNon increasing timestamps: '+bad+'.\nPeak step speed: '+peak.toFixed(2)+' yards per second.\nVerdict: '+(gaps||bad?'fix the trace before trusting break metrics.':'trace spacing looks usable for a demo metric.');});
})();
