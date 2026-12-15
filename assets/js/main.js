(function(){
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var rand = function(a,b){ return a + Math.random()*(b-a); };
  var pick = function(arr){ return arr[Math.floor(Math.random()*arr.length)]; };

  /* ---- Fotos: preenche todas as imagens a partir da lista única ---- */
  function hydrate(root){
    (root || document).querySelectorAll('img[data-p]').forEach(function(img){
      var p = PHOTOS[+img.dataset.p]; if(!p || img.getAttribute('src')) return;
      img.src = p.s; img.width = p.w; img.height = p.h;
      if(!img.closest('.arch')){ img.style.height='auto'; }
      img.style.objectPosition = p.p;
    });
  }
  hydrate();

  /* ---- Fundo: pétalas, rosas e corações ---- */
  var bg = document.getElementById('bg');
  if(!reduce){
    var small = window.innerWidth < 600;
    var falling = ['🌹','🌸','💗','🌹','💕','♥','🌷'], rising = ['💖','💗','♥','💕'];
    for(var i=0;i<(small?16:28);i++){
      var e = document.createElement('span'); e.className='fall';
      var ch = pick(falling); e.textContent = ch;
      if(ch==='♥') e.style.color = pick(['#e11d48','#ff5c8a','#fb7185']);
      var t = rand(11,22);
      e.style.cssText += '--x:'+rand(0,100)+'%;--s:'+rand(14,30)+'px;--t:'+t+'s;--d:-'+rand(0,t)+'s;--sw:'+rand(-60,60)+'px';
      bg.appendChild(e);
    }
    for(var j=0;j<(small?8:14);j++){
      var h = document.createElement('span'); h.className='rise';
      var c2 = pick(rising); h.textContent = c2;
      if(c2==='♥') h.style.color = '#e11d48';
      var t2 = rand(9,17);
      h.style.cssText += '--x:'+rand(0,100)+'%;--s:'+rand(16,34)+'px;--t:'+t2+'s;--d:-'+rand(0,t2)+'s;--sw:'+rand(-50,50)+'px';
      bg.appendChild(h);
    }
  }

  /* ---- Título letra por letra ---- */
  function splitTitle(el, start){
    var words = el.textContent.trim().split(' '), k = start || 0; el.textContent = '';
    words.forEach(function(w,wi){
      var ws = document.createElement('span'); ws.className='w';
      w.split('').forEach(function(c){ var s=document.createElement('span'); s.className='ch'; s.textContent=c; s.style.setProperty('--i',k++); ws.appendChild(s); });
      el.appendChild(ws); if(wi<words.length-1) el.appendChild(document.createTextNode(' '));
    });
    return k;
  }
  var n = splitTitle(document.getElementById('t1'), 0);
  splitTitle(document.getElementById('t2'), n + 2);

  /* ---- Slideshow em coração ---- */
  var slidesBox = document.getElementById('slides'), slideEls = [], cur = 0;
  slidesBox.dataset.photos.split(',').forEach(function(idx,i){
    var p = PHOTOS[+idx];
    var im = document.createElement('img'); im.className='slide'+(i===0?' on':''); im.alt='Nós dois';
    im.src = p.s; im.style.objectPosition = p.p; im.draggable = false;
    slidesBox.appendChild(im); slideEls.push(im);
  });
  setInterval(function(){
    slideEls[cur].classList.remove('on'); cur = (cur+1) % slideEls.length; slideEls[cur].classList.add('on');
  }, 3600);

  /* ---- Música em loop ---- */
  var music = document.getElementById('music'), musicBtn = document.getElementById('musicBtn'), wasPlaying = false;
  music.loop = true;
  function setBtn(){
    var on = !music.paused;
    musicBtn.textContent = on ? '🎵' : '🔇';
    musicBtn.classList.toggle('playing', on);
    musicBtn.setAttribute('aria-label', on ? 'Pausar música' : 'Tocar música');
  }
  function playMusic(){ var pr = music.play(); if(pr && pr.catch) pr.catch(function(){}); }
  music.addEventListener('play', setBtn); music.addEventListener('pause', setBtn);
  musicBtn.addEventListener('click', function(){ if(music.paused) playMusic(); else music.pause(); });
  document.addEventListener('visibilitychange', function(){
    if(document.hidden){ wasPlaying = !music.paused; music.pause(); }
    else if(wasPlaying){ playMusic(); }
  });

  /* ---- Abrir presente ---- */
  var gift = document.getElementById('gift'), openBtn = document.getElementById('openBtn');
  var screen = document.getElementById('gift-screen'), content = document.getElementById('content'), opened = false;

  function burst(){
    var r = gift.getBoundingClientRect(), cx = r.left + r.width/2, cy = r.top + 40;
    var chars = ['💖','🌹','💗','🌸','💕','❤','🌷','✨'];
    for(var i=0;i<38;i++){
      var s = document.createElement('span'); s.className='burst'; s.textContent = pick(chars);
      var ang = rand(-Math.PI*0.95,-Math.PI*0.05), dist = rand(120,Math.min(380,window.innerWidth*0.45));
      s.style.left = cx+'px'; s.style.top = cy+'px';
      s.style.cssText += '--s:'+rand(18,38)+'px;--dx:'+(Math.cos(ang)*dist)+'px;--dy:'+(Math.sin(ang)*dist + rand(0,160))+'px;--r:'+rand(-200,200)+'deg;animation-delay:'+rand(0,.25)+'s';
      document.body.appendChild(s);
      setTimeout((function(el){return function(){el.remove();};})(s), 2300);
    }
  }
  function openGift(){
    if(opened) return; opened = true;
    playMusic(); musicBtn.classList.add('show'); setBtn();
    openBtn.disabled = true; openBtn.style.opacity = .6; openBtn.style.animation='none';
    gift.classList.add('shake');
    setTimeout(function(){ gift.classList.remove('shake'); gift.classList.add('open'); burst(); }, 620);
    setTimeout(function(){ screen.classList.add('leave'); }, 2300);
    setTimeout(function(){
      screen.style.display = 'none'; document.body.classList.remove('locked');
      content.classList.add('show'); window.scrollTo(0,0); startReveal();
    }, 3200);
  }
  openBtn.addEventListener('click', openGift);
  gift.addEventListener('click', openGift);

  /* ---- Revelar ao rolar ---- */
  function startReveal(){
    var items = Array.prototype.slice.call(document.querySelectorAll('.rv, .grid .pol, #letter'));
    if(!('IntersectionObserver' in window)){ items.forEach(function(x){x.classList.add('in');}); return; }
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if(en.isIntersecting){
          var el = en.target, d = 0;
          if(el.closest('.cards')) d = Array.prototype.indexOf.call(el.parentNode.children, el) * 120;
          if(el.closest('.grid')) d = (Array.prototype.indexOf.call(el.parentNode.children, el) % 3) * 110;
          setTimeout(function(){ el.classList.add('in'); }, d);
          io.unobserve(el);
        }
      });
    }, {threshold:.15});
    items.forEach(function(x){ io.observe(x); });
  }

  /* ---- Barra de progresso ---- */
  var prog = document.getElementById('progress'), tick = false;
  window.addEventListener('scroll', function(){
    if(tick) return; tick = true;
    requestAnimationFrame(function(){
      var h = document.documentElement.scrollHeight - window.innerHeight;
      prog.style.transform = 'scaleX(' + (h>0 ? Math.min(1, window.scrollY/h) : 0) + ')'; tick = false;
    });
  }, {passive:true});

  /* ---- Corações ao tocar / mover o mouse ---- */
  function sparkle(x,y,count){
    if(reduce) return;
    for(var i=0;i<count;i++){
      var s = document.createElement('span'); s.className='pop'; s.textContent = pick(['💖','💗','🌹','💕','♥']);
      if(s.textContent==='♥') s.style.color='#e11d48';
      s.style.left = x+'px'; s.style.top = y+'px';
      s.style.cssText += '--s:'+rand(14,26)+'px;--dx:'+rand(-50,50)+'px;--dy:'+rand(40,110)+'px';
      document.body.appendChild(s); setTimeout((function(el){return function(){el.remove();};})(s), 1300);
    }
  }
  document.addEventListener('pointerdown', function(e){
    if(!content.classList.contains('show')) return;
    if(e.target.closest('button,a,#lb')) return;
    sparkle(e.clientX, e.clientY, 4);
  });
  var lastMove = 0;
  document.addEventListener('pointermove', function(e){
    if(e.pointerType !== 'mouse' || !content.classList.contains('show')) return;
    var now = Date.now(); if(now - lastMove < 90) return; lastMove = now;
    sparkle(e.clientX, e.clientY, 1);
  });

  /* ---- Chuva de corações ---- */
  var rainBtn = document.getElementById('rainBtn'), rainStatus = document.getElementById('rainStatus');
  var rainLayer = document.getElementById('rainLayer');
  var rainChars = ['💖','💗','💕','❤','💘','💞','💓','❤️'];
  rainBtn.addEventListener('click', function(){
    if(rainBtn.disabled) return;
    rainBtn.disabled = true;
    rainBtn.classList.add('raining');
    window.setTimeout(function(){ rainBtn.classList.remove('raining'); }, 700);
    window.setTimeout(function(){ rainBtn.disabled = false; }, 2000);
    if(rainStatus) rainStatus.textContent = 'Uma chuva de corações está caindo!';

    var rect = rainBtn.getBoundingClientRect();
    var cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
    if(reduce){
      for(var r=0;r<12;r++){
        var still = document.createElement('span');
        still.className = 'still-heart'; still.textContent = pick(rainChars); still.setAttribute('aria-hidden','true');
        still.style.left = (cx + rand(-100,100)) + 'px';
        still.style.top = (cy + rand(-44,44)) + 'px';
        still.style.setProperty('--s', rand(22,38) + 'px');
        rainLayer.appendChild(still);
        window.setTimeout((function(el){ return function(){ el.remove(); }; })(still), 1400);
      }
      return;
    }

    for(var b=0;b<16;b++){
      var burstHeart = document.createElement('span');
      burstHeart.className = 'burst'; burstHeart.textContent = pick(rainChars); burstHeart.setAttribute('aria-hidden','true');
      var angle = rand(-Math.PI,0), distance = rand(55,135);
      burstHeart.style.left = cx + 'px'; burstHeart.style.top = cy + 'px';
      burstHeart.style.cssText += '--s:'+rand(18,32)+'px;--dx:'+(Math.cos(angle)*distance)+'px;--dy:'+(Math.sin(angle)*distance)+'px;--r:'+rand(-100,100)+'deg';
      document.body.appendChild(burstHeart);
      window.setTimeout((function(el){ return function(){ el.remove(); }; })(burstHeart), 2000);
    }
    for(var i=0;i<72;i++){
      window.setTimeout(function(){
        var drop = document.createElement('span');
        drop.className = 'rain-drop'; drop.textContent = pick(rainChars); drop.setAttribute('aria-hidden','true');
        var duration = rand(2.2,3.5);
        drop.style.left = rand(2,98) + '%';
        drop.style.setProperty('--s', rand(20,42) + 'px');
        drop.style.setProperty('--duration', duration + 's');
        drop.style.setProperty('--drift', rand(-110,110) + 'px');
        drop.style.setProperty('--spin', rand(-240,240) + 'deg');
        rainLayer.appendChild(drop);
        window.setTimeout(function(){ drop.remove(); }, duration * 1000 + 250);
      }, i * 24);
    }
  });

  /* ---- Lightbox ---- */
  var lb = document.getElementById('lb'), lbImg = document.getElementById('lbImg'), lbC = document.getElementById('lbC'), li = 0;
  function show(i){
    li = (i + PHOTOS.length) % PHOTOS.length; lbImg.src = PHOTOS[li].s;
    lbC.textContent = (li+1) + ' / ' + PHOTOS.length + '  ♥';
  }
  function closeLb(){ lb.classList.remove('show'); document.body.classList.remove('locked'); }
  document.addEventListener('click', function(e){
    var z = e.target.closest('.zoom'); if(!z) return;
    show(+z.dataset.p); lb.classList.add('show'); document.body.classList.add('locked');
  });
  document.getElementById('lbX').addEventListener('click', closeLb);
  document.getElementById('lbP').addEventListener('click', function(e){ e.stopPropagation(); show(li-1); });
  document.getElementById('lbN').addEventListener('click', function(e){ e.stopPropagation(); show(li+1); });
  lb.addEventListener('click', function(e){ if(e.target === lb) closeLb(); });
  document.addEventListener('keydown', function(e){
    if(!lb.classList.contains('show')) return;
    if(e.key==='Escape') closeLb(); if(e.key==='ArrowLeft') show(li-1); if(e.key==='ArrowRight') show(li+1);
  });
  var sx = 0;
  lb.addEventListener('touchstart', function(e){ sx = e.changedTouches[0].clientX; }, {passive:true});
  lb.addEventListener('touchend', function(e){ var dx = e.changedTouches[0].clientX - sx; if(Math.abs(dx) > 50) show(dx < 0 ? li+1 : li-1); }, {passive:true});
})();
