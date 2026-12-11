/* JMB Virtuals — site script. Everything is guarded, so one file serves every page. */
(function(){
  var $=function(s,el){return (el||document).querySelector(s)}, $$=function(s,el){return Array.prototype.slice.call((el||document).querySelectorAll(s))};
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TOUCH = window.matchMedia('(hover: none)').matches;
  var root=document.documentElement; root.classList.add('js');

  /* ── nav: active link + mobile menu ── */
  var here=(location.pathname.split('/').pop()||'index.html').replace(/\.html$/,'')||'index';
  $$('.links a, .menu a').forEach(function(a){ var h=(a.getAttribute('href')||'').replace(/\.html$/,'').replace(/^\.\//,''); if(h===here || (here==='index' && h==='index')) a.classList.add('on'); });
  var burger=$('#burger'); if(burger){ burger.addEventListener('click', function(){ var on=root.classList.toggle('menu-open'); burger.setAttribute('aria-expanded', on?'true':'false'); }); $$('.menu a').forEach(function(a){ a.addEventListener('click', function(){ root.classList.remove('menu-open'); }); }); }

  /* ── sample the REAL logo: every particle is a pixel of the brand mark, with its own colour ── */
  var PTS=[];
  function samplePoints(){
    var img=$('#logoSrc'); if(!img) return;
    var G=176, oc=document.createElement('canvas'); oc.width=oc.height=G; var ox=oc.getContext('2d',{willReadFrequently:true});
    try{ ox.drawImage(img,0,0,G,G); var d=ox.getImageData(0,0,G,G).data, all=[];
      for(var y=0;y<G;y++) for(var x=0;x<G;x++){ var i=(y*G+x)*4; if(d[i+3]>110) all.push({x:x,y:y,r:d[i],g:d[i+1],b:d[i+2]}); }
      for(var k=0;k<3000 && all.length;k++){ var q=all[Math.floor(Math.random()*all.length)]; var X=(q.x+Math.random()-G/2)*(512/G), Y=(q.y+Math.random()-G/2)*(512/G);
        var tag = (Math.abs(X)<22 && Y>-80 && Y<80) ? 's' : (Y<0?'t':'b');
        PTS.push({x:X,y:Y,z:(Math.random()-.5)*46,tag:tag,c:q.r+','+q.g+','+q.b}); }
    }catch(e){}
    if(!PTS.length){ for(var k2=0;k2<2000;k2++){ var a=Math.random()*6.283; PTS.push({x:Math.cos(a)*220,y:Math.sin(a)*150,z:0,tag:'t',c:'255,138,61'}); } }
  }

  /* ── opening: particles assemble the mark, the rings pull apart, the page is revealed ── */
  var intro=$('#intro');
  function endIntro(){ root.classList.add('ready'); if(!intro) return; if(intro.classList.contains('out')) return; intro.classList.add('out'); setTimeout(function(){ if(intro.parentNode) intro.remove(); },600); }
  function runIntro(){
    if(!intro){ root.classList.add('ready'); return; }
    var ic=$('#ic'), ix=ic.getContext('2d');
    var skip=$('#skip'); if(skip) skip.addEventListener('click', endIntro);
    if(RM){ endIntro(); return; }
    var W,H,S,cx,cy, parts=[], t0=null, DUR=1650;
    W=ic.width=innerWidth*devicePixelRatio; H=ic.height=innerHeight*devicePixelRatio; S=Math.min(W,H)*0.42/256; cx=W/2; cy=H/2;
    var STEP = innerWidth < 700 ? 2 : 1;
    for(var i=0;i<PTS.length;i+=STEP){ var p=PTS[i]; var a=Math.random()*Math.PI*2, r=Math.max(W,H)*(0.55+Math.random()*0.35);
      parts.push({tx:cx+p.x*S, ty:cy+p.y*S, sx:cx+Math.cos(a)*r, sy:cy+Math.sin(a)*r, d:Math.random()*320, dur:520+Math.random()*260, tag:p.tag, c:p.c, sz:(1.0+Math.random()*1.7)*devicePixelRatio, spin:(Math.random()-.5)*2.2}); }
    function ease(t){ return 1-Math.pow(1-t,3); }
    function frame(ts){
      if(!t0) t0=ts; var t=ts-t0;
      ix.clearRect(0,0,W,H); ix.globalCompositeOperation='lighter';
      var split = Math.max(0, (t-1150)/420);
      var fade = Math.max(0, 1 - Math.max(0,(t-1260)/380));
      for(var i=0;i<parts.length;i++){ var p=parts[i]; var k=Math.min(1, Math.max(0,(t-p.d)/p.dur)), e=ease(k);
        var ang = p.spin*(1-e); var dx=p.sx-p.tx, dy=p.sy-p.ty; var ca=Math.cos(ang), sa=Math.sin(ang);
        var x = p.tx + (dx*ca - dy*sa)*(1-e), y = p.ty + (dx*sa + dy*ca)*(1-e);
        if(split>0){ var s=ease(Math.min(1,split)); if(p.tag==='t') y -= 90*S*s; else if(p.tag==='b') y += 90*S*s; else { y = cy + (y-cy)*(1+1.4*s); } }
        var a = (0.25+0.75*e) * fade; if(a<=0) continue;
        ix.fillStyle = 'rgba('+p.c+','+a.toFixed(3)+')';
        ix.beginPath(); ix.arc(x,y,p.sz,0,6.283); ix.fill(); }
      var bl = t>900 && t<1250 ? Math.sin((t-900)/350*Math.PI) : 0;
      if(bl>0){ var g=ix.createRadialGradient(cx,cy,0,cx,cy,Math.min(W,H)*0.5); g.addColorStop(0,'rgba(255,200,140,'+(0.55*bl)+')'); g.addColorStop(0.35,'rgba(242,106,27,'+(0.25*bl)+')'); g.addColorStop(1,'rgba(242,106,27,0)'); ix.fillStyle=g; ix.fillRect(0,0,W,H); }
      ix.globalCompositeOperation='source-over';
      if(t>=1250 && !intro.classList.contains('out')) { intro.classList.add('out'); root.classList.add('ready'); }
      if(t<DUR+400 && intro.parentNode) requestAnimationFrame(frame); else if(intro.parentNode) intro.remove();
    }
    requestAnimationFrame(frame);
  }

  /* ── living logo: 3D particle mark that follows and reacts to the pointer (home hero only) ── */
  function living(){
    var c=$('#living'); if(!c) return;
    var x=c.getContext('2d'), hero=$('.hero'), W,H,DPR=Math.min(2,devicePixelRatio||1);
    var mx=0.5,my=0.5, rx=0,ry=0, trx=0,try_=0, hasMouse=false, pm={x:-9999,y:-9999};
    var LIGHT = innerWidth < 900; var P = PTS.filter(function(p,i){ return !LIGHT || i%2===0; }).map(function(p){ return {x:p.x,y:p.y,z:p.z,ox:0,oy:0,tag:p.tag,c:p.c}; });
    function size(){ var r=hero.getBoundingClientRect(); W=c.width=r.width*DPR; H=c.height=r.height*DPR; }
    size(); addEventListener('resize', size);
    hero.addEventListener('pointermove', function(e){ var r=hero.getBoundingClientRect(); mx=(e.clientX-r.left)/r.width; my=(e.clientY-r.top)/r.height; pm.x=(e.clientX-r.left)*DPR; pm.y=(e.clientY-r.top)*DPR; hasMouse=true; });
    hero.addEventListener('pointerleave', function(){ hasMouse=false; pm.x=-9999; });
    var t=0, visible=true;
    if('IntersectionObserver' in window){ new IntersectionObserver(function(es){ visible=es[0].isIntersecting; }).observe(hero); }
    function draw(){
      if(!visible && !RM){ requestAnimationFrame(draw); return; }
      t+=0.016; x.clearRect(0,0,W,H);
      var wide = W/DPR > 900; var cx = wide ? W*(W/DPR>1700?0.72:0.69) : W*0.5, cy = wide ? H*0.50 : 122*DPR; var S = (wide ? H*0.62 : 196*DPR)/512; var dim = wide ? 1 : 0.95;
      trx = (hasMouse ? (my-0.5)*0.5 : Math.sin(t*0.5)*0.1) ; try_ = (hasMouse ? (mx-0.5)*0.7 : Math.sin(t*0.37)*0.22);
      rx += (trx-rx)*0.06; ry += (try_-ry)*0.06;
      var cX=Math.cos(rx), sX=Math.sin(rx), cY=Math.cos(ry), sY=Math.sin(ry), f=1500, bob=Math.sin(t*0.9)*6*S;
      x.globalCompositeOperation='lighter';
      for(var i=0;i<P.length;i++){ var p=P[i];
        var x1 = p.x*cY + p.z*sY, z1 = -p.x*sY + p.z*cY; var y1 = p.y*cX - z1*sX, z2 = p.y*sX + z1*cX;
        var k = f/(f+z2*S*1.6); var sx = cx + x1*S*k, sy = cy + y1*S*k + bob;
        var dx=sx-pm.x, dy=sy-pm.y, d2=dx*dx+dy*dy, R=120*DPR;
        if(d2<R*R){ var d=Math.sqrt(d2)||1, push=Math.pow(1-d/R,1.5)*54*DPR; p.ox+=((dx/d)*push-p.ox)*0.22; p.oy+=((dy/d)*push-p.oy)*0.22; } else { p.ox*=0.88; p.oy*=0.88; }
        var depth = (z2+40)/80; var a = (0.45+0.55*Math.max(0,Math.min(1,depth)))*dim; var r = 1.25*k*DPR*(0.8+depth*0.7);
        x.fillStyle = 'rgba('+p.c+','+a.toFixed(2)+')';
        x.beginPath(); x.arc(sx+p.ox, sy+p.oy, r, 0, 6.283); x.fill(); }
      x.globalCompositeOperation='source-over';
      if(!RM) requestAnimationFrame(draw);
    }
    draw();
  }

  /* boot the logo-driven pieces once the mark has loaded (it is a small cached file) */
  (function(){
    var img=$('#logoSrc'), started=false;
    function go(){ if(started) return; started=true; samplePoints(); runIntro(); living(); }
    if(!img){ go(); return; }
    if(img.complete && img.naturalWidth){ go(); } else { img.addEventListener('load', go); img.addEventListener('error', go); setTimeout(go, 900); }
  })();

  /* ── magnetic buttons ── */
  if(!TOUCH){ $$('.mag').forEach(function(b){ b.addEventListener('pointermove', function(e){ var r=b.getBoundingClientRect(); b.style.transform='translate('+((e.clientX-r.left-r.width/2)*0.18)+'px,'+((e.clientY-r.top-r.height/2)*0.3)+'px)'; }); b.addEventListener('pointerleave', function(){ b.style.transform=''; }); }); }

  /* ── cards: pointer-lit glow and tilt ── */
  $$('.card').forEach(function(cd){ cd.addEventListener('pointermove', function(e){ var r=cd.getBoundingClientRect(), px=(e.clientX-r.left)/r.width, py=(e.clientY-r.top)/r.height; cd.style.setProperty('--mx',(px*100)+'%'); cd.style.setProperty('--my',(py*100)+'%'); if(!TOUCH&&!RM) cd.style.transform='perspective(900px) rotateX('+((0.5-py)*6)+'deg) rotateY('+((px-0.5)*8)+'deg) translateY(-4px)'; }); cd.addEventListener('pointerleave', function(){ cd.style.transform=''; }); });

  /* ── reveals, count-ups, process spine, progress, footer word ── */
  var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }); },{threshold:0.12});
  $$('.rv').forEach(function(el){ io.observe(el); });
  var io2=new IntersectionObserver(function(es){ es.forEach(function(e){ if(!e.isIntersecting) return; var b=e.target, n=+b.getAttribute('data-n'), s=b.getAttribute('data-s')||'', t0=performance.now(); (function f(now){ var k=Math.min(1,(now-t0)/1400); k=1-Math.pow(1-k,3); b.textContent=Math.round(n*k)+s; if(k<1) requestAnimationFrame(f); })(t0); io2.unobserve(b); }); },{threshold:0.5});
  $$('.nums b[data-n]').forEach(function(b){ io2.observe(b); });
  var steps=$$('.step'), fill=$('#fill'), stepsBox=$('#steps'), prog=$('#prog'), fw=$('#fillword');
  function onScroll(){
    var sc=scrollY, max=Math.max(1,document.documentElement.scrollHeight-innerHeight); if(prog) prog.style.width=(sc/max*100)+'%';
    if(stepsBox&&fill){ var r=stepsBox.getBoundingClientRect(); var k=Math.max(0,Math.min(1,(innerHeight*0.6-r.top)/r.height)); fill.style.height=(k*100)+'%';
      steps.forEach(function(st,i){ st.classList.toggle('on', k>=(i+0.5)/steps.length*0.98 || (i===0&&k>0.05)); }); }
    if(fw){ var fr=fw.parentElement.getBoundingClientRect(); var kk=Math.max(0,Math.min(1,(innerHeight-fr.top)/(fr.height+innerHeight*0.2))); fw.style.clipPath='inset('+((1-kk)*100)+'% 0 0 0)'; }
  }
  addEventListener('scroll', onScroll, {passive:true}); onScroll();

  /* ── team strip: 20 team members, dock-style magnification, each sliver resting on one eye ── */
  (function(){
    var strip=$('#strip'), TEAM=window.JMB_TEAM; if(!strip||!TEAM) return;
    function mk(o,side){ var ex=side==='left'?41.5:58.5; return '<figure class="t s"><img src="'+o.src+'" alt="'+o.name+'" loading="lazy" width="600" height="720" style="object-position:'+ex+'% 40%" data-ex="'+ex+'" data-ey="40"><figcaption><b>'+o.name+'</b><span>'+o.role+'</span></figcaption></figure>'; }
    $('#sideL').innerHTML=TEAM.left.map(function(o){return mk(o,'left')}).join(''); $('#sideR').innerHTML=TEAM.right.map(function(o){return mk(o,'right')}).join('');
    var tiles=$$('.strip .t.s'), imgs=tiles.map(function(t){return t.querySelector('img')}), cur=tiles.map(function(){return 1}), target=cur.slice(), px=null, idleT=0, last=performance.now(), visible=true;
    strip.addEventListener('pointermove', function(e){ px=e.clientX; });
    strip.addEventListener('pointerleave', function(){ px=null; });
    new IntersectionObserver(function(es){ visible=es[0].isIntersecting; }).observe(strip);
    function frame(now){ var dt=Math.min(50, now-last); last=now;
      if(!visible){ requestAnimationFrame(frame); return; }
      var rects=tiles.map(function(t){return t.getBoundingClientRect()});
      var focus=px; if(focus===null && !RM){ idleT+=dt; var sr=strip.getBoundingClientRect(); var k=(Math.sin(idleT/4200)+1)/2; focus=sr.left+sr.width*k; }
      var best=-1,bd=1e9, GAIN=(px!==null?5.5:2.2);
      for(var i=0;i<tiles.length;i++){ var c=rects[i].left+rects[i].width/2; var d=focus===null?1e9:Math.abs(focus-c); if(d<bd){bd=d;best=i;}
        var g=focus===null?0:Math.exp(-(d*d)/(2*110*110)); target[i]=1+GAIN*g; }
      for(var j=0;j<tiles.length;j++){ cur[j]+=(target[j]-cur[j])*0.18; tiles[j].style.flexGrow=cur[j].toFixed(3);
        var open=(cur[j]-1)/GAIN; var ex=+imgs[j].getAttribute('data-ex'), ey=+imgs[j].getAttribute('data-ey'); var x=ex+(50-ex)*Math.min(1,open*1.3);
        imgs[j].style.objectPosition=x.toFixed(1)+'% '+ey+'%'; var cv=Math.min(1,Math.max(0,(open-0.25)/0.5)); imgs[j].style.filter='grayscale('+(1-cv).toFixed(2)+') sepia('+(0.38*(1-cv)).toFixed(2)+') saturate('+(1.15-0.2*cv).toFixed(2)+') contrast(1.05) brightness('+(0.94+0.06*cv).toFixed(2)+')';
        tiles[j].classList.toggle('open', j===best && cur[j]>2.6); }
      requestAnimationFrame(frame); }
    requestAnimationFrame(frame);
  })();

  /* ── team grid (team page) ── */
  (function(){
    var g=$('#tgrid'), TEAM=window.JMB_TEAM; if(!g||!TEAM) return;
    var all=TEAM.left.slice().reverse().concat(TEAM.right);
    g.innerHTML = '<figure class="tcard lead rv"><div class="ph"><img src="assets/img/team/founder.jpg" alt="Jethro Bringas" width="780" height="936"></div><figcaption><b>Jethro Bringas</b><span>Founder</span></figcaption></figure>' +
      all.map(function(o){ return '<figure class="tcard rv"><div class="ph"><span class="id">'+o.id+'</span><img src="'+o.src+'" alt="'+o.name+'" loading="lazy" width="600" height="720"></div><figcaption><b>'+o.name+'</b><span>'+o.role+'</span></figcaption></figure>'; }).join('');
    $$('.rv',g).forEach(function(el){ io.observe(el); });
  })();

  /* ── marquee ── */
  var track=$('#track'); if(track){ var tools=['Meta Business Suite','Instagram','TikTok','Reddit','Canva','Photoshop','CapCut','Slack','Notion','Google Workspace','Shopify','HubSpot','Later','Buffer','Zapier']; track.innerHTML = tools.concat(tools).map(function(t){return '<span>'+t+'</span>'}).join(''); }

  /* ── clocks + shift board + coverage dial ── */
  function hm(tz){ return new Intl.DateTimeFormat('en-US',{timeZone:tz,hour:'2-digit',minute:'2-digit',hour12:true}).format(new Date()).replace(/^0/,''); }
  function mins(tz){ var p=new Intl.DateTimeFormat('en-US',{timeZone:tz,hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date()),o={}; p.forEach(function(x){o[x.type]=x.value}); return (parseInt(o.hour)%24)*60+parseInt(o.minute); }
  var ticks=$('#ticks'), hrs=$('#hrs');
  if(ticks&&hrs){ var tk='',hs='';
    for(var h=0;h<24;h++){ var a=h/24*Math.PI*2-Math.PI/2, big=h%6===0; tk+='<line x1="'+(200+Math.cos(a)*170)+'" y1="'+(200+Math.sin(a)*170)+'" x2="'+(200+Math.cos(a)*(big?182:176))+'" y2="'+(200+Math.sin(a)*(big?182:176))+'"/>'; if(big) hs+='<text x="'+(200+Math.cos(a)*194)+'" y="'+(200+Math.sin(a)*194+4)+'">'+(h===0?'12AM':h===12?'12PM':h<12?h+'AM':(h-12)+'PM')+'</text>'; }
    ticks.innerHTML=tk; hrs.innerHTML=hs; }
  var C=2*Math.PI*150; function arc(el,from,to){ if(!el) return; var len=((to-from+24)%24)/24*C; el.setAttribute('stroke-dasharray', len+' '+(C-len)); el.setAttribute('transform','rotate('+(from/24*360-90)+' 200 200)'); }
  arc($('#arcM'),6,15); arc($('#arcN'),21,6);
  function setText(id,v){ var el=$(id); if(el) el.textContent=v; }
  function tick(){
    setText('#tMNL',hm('Asia/Manila')); setText('#tNYC',hm('America/New_York')); setText('#tLAX',hm('America/Los_Angeles'));
    var m=mins('Asia/Manila'), h=m/60; var morning=h>=6&&h<15, night=h>=21||h<6;
    setText('#shiftName', morning?'morning shift on duty':night?'night shift on duty':'hand-over window'); var dot=$('#dotM'); if(dot) dot.className=(morning||night)?'':'off';
    setText('#dialNow',hm('Asia/Manila')); setText('#ftStatus', (morning||night) ? 'A shift is on duty right now' : 'Hand-over window · back at 9 PM Manila'); var hand=$('#hand'); if(hand) hand.setAttribute('transform','rotate('+(h/24*360)+' 200 200)');
    var diff=((mins('Asia/Manila')-mins('America/New_York'))/60+24)%24; arc($('#arcUS'),(9+diff)%24,(18+diff)%24);
    var day=$('#day'); if(day){ var cells=$$('.h',day); cells.forEach(function(c,i){ c.classList.toggle('us', ((i-diff+24)%24)>=9 && ((i-diff+24)%24)<18); c.classList.toggle('now', i===Math.floor(h)); }); }
  }
  tick(); setInterval(tick,15000);

  /* ── ring wipe → booking page ── */
  var wipe=$('#wipe');
  $$('.book').forEach(function(a){ a.addEventListener('click', function(e){ var href=a.getAttribute('href')||'book.html'; if(here==='book' && href.indexOf('book')===0){ e.preventDefault(); var cal=$('#cal'); if(cal) cal.scrollIntoView({behavior:RM?'auto':'smooth'}); return; }
    if(!wipe||RM) return; e.preventDefault(); var r=a.getBoundingClientRect(); wipe.style.left=(r.left+r.width/2)+'px'; wipe.style.top=(r.top+r.height/2)+'px'; wipe.classList.add('go'); setTimeout(function(){ location.href=href; }, 560); }); });

  /* ── copy buttons ── */
  $$('[data-copy]').forEach(function(b){ b.addEventListener('click', function(){ var v=b.getAttribute('data-copy'); function done(){ var o=b.textContent; b.textContent='Copied'; setTimeout(function(){ b.textContent=o; },1400); }
    if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(v).then(done, function(){ prompt('Copy:', v); }); } else { prompt('Copy:', v); } }); });

  /* ── forms: light client-side feedback (Netlify handles the submit) ── */
  $$('form[data-netlify]').forEach(function(f){ f.addEventListener('submit', function(){ var b=f.querySelector('button[type=submit]'); if(b){ b.disabled=true; b.textContent='Sending…'; } }); });
})();
