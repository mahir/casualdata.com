(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const {editions, differences} = window.DATA;
  const book = $('book'), figure = $('figure'), rows = $('rows'), choices = $('choices');
  const C = CD.colors;
  const fonts = Promise.all([
    document.fonts.load(`400 20px ${C.mono}`),
    document.fonts.load(`400 32px ${C.sans}`),
    document.fonts.load(`500 32px ${C.sans}`)
  ]);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const params = new URLSearchParams(location.search);
  const number = n => String(n).padStart(2, '0');
  const edition = () => editions[book.selectedIndex];
  const words = () => edition().staves[4].example;
  book.selectedIndex = params.get('edition') === 'standard' ? 1 : 0;
  let count = /^[0-6]$/.test(params.get('back')) ? Number(params.get('back')) : reduced.matches ? 6 : 0;
  let chapters = params.get('view') === 'chapters';

  function remember() {
    const url = new URL(location.href);
    const set = (key, value) => value == null ? url.searchParams.delete(key) : url.searchParams.set(key, value);
    set('edition', book.selectedIndex ? 'standard' : null);
    set('back', count || reduced.matches ? count : null);
    set('view', chapters ? 'chapters' : null);
    history.replaceState(null, '', url);
  }

  function announce(message) {
    $('note').textContent = message;
    $('cd-live').textContent = edition().name + '. ' + message;
  }

  function action(label, handler, primary = false) {
    const b = document.createElement('button');
    b.textContent = label;
    if (primary) b.className = 'primary';
    b.onclick = () => {
      if (handler() === false) return;
      remember();
      draw();
      const next = Array.from(choices.children).find(x => x.textContent === label);
      (next || choices.firstChild).focus({preventScroll:true});
    };
    choices.append(b);
  }

  function draw() {
    const w = words(), staves = edition().staves;
    const done = count === 6;
    choices.replaceChildren();
    $('view').textContent = chapters ? 'Bells' : 'By chapter';
    const labels = figure.querySelector('.labels').children;
    labels[0].textContent = chapters ? 'Chapter' : 'First six ↓';
    labels[1].textContent = chapters ? 'Longest word palindrome' : '↑ Last six';
    if (chapters) {
      rows.innerHTML = staves.map((r,i) =>
        `<div class="chapter ${i===4?'hot':''}"><small>${number(i+1)}</small><b>${'<i></i>'.repeat(r.length)}</b><span>${r.length}</span></div>`
      ).join('');
      figure.setAttribute('aria-label', 'Use the arrow keys to switch editions. Longest sequence of words that reads the same backwards in each chapter, in words. ' +
        staves.map((s,i) => `Chapter ${i+1}, ${s.length}`).join('. '));
      announce('Six laughs in chapter three. The bells in chapter five are the only run of twelve.');
      action('Show the pairs', () => { chapters = false; count = 6; }, true);
      return;
    }
    rows.innerHTML = w.slice(0,6).map((word,i) => {
      const visible = i >= 6-count;
      const hot = done ? i+1 === differences[0] : i === 5-count;
      return `<div class="pair ${hot?'hot':''}"><small>${number(i+1)}</small><span>${word}</span><i></i><span class="${visible?'':hot?'question':'blank'}">${visible?w[11-i]:hot?'?':'·'}</span><small>${number(12-i)}</small></div>`;
    }).join('');
    figure.setAttribute('aria-label', `Christmas morning bells, ${edition().name}. Left and right arrow keys hide and reveal words. Read down the left, then up the right. ${w.slice(0,6+count).join(', ')}. ${done?'': 'What comes next?'}`);
    if (done) {
      announce(`All 12 words read the same backwards. ${editions[1-book.selectedIndex].name.replace(' #46','')} has “${editions[1-book.selectedIndex].staves[4].example[1]}” at 2 and 11.`);
      action('Try again', () => { count = 0; });
      action('Switch editions', () => { book.selectedIndex = 1-book.selectedIndex; }, true);
      choices.lastChild.setAttribute('aria-label', 'Switch editions to ' + editions[1-book.selectedIndex].name);
    } else if (count) {
      announce(`Word ${6+count} is “${w[5+count]}”. Read up the right. What’s word ${7+count}?`);
      action('Reveal next', () => count++, true);
      action('Show all', () => { count = 6; });
    } else {
      announce('Read down the left. Guess word seven or tap the question mark.');
      for (const guess of w.slice(3,6)) action(guess, () => {
        if (guess !== w[6]) {
          announce(`“${guess}” comes later. Try the word opposite 07.`);
          return false;
        }
        count = 1;
      });
      action('Skip', () => { count = 6; });
    }
  }

  rows.onclick = event => {
    if (!event.target.closest('.pair.hot') || count === 6) return;
    count++;
    remember();
    draw();
  };
  book.onchange = () => { remember(); draw(); };
  $('view').onclick = () => { chapters = !chapters; remember(); draw(); };
  figure.tabIndex = 0;
  figure.setAttribute('role','application');
  figure.setAttribute('aria-roledescription','interactive chart');
  figure.onkeydown = e => {
    if (e.key === 'Escape' || e.key === 'Home') {
      chapters = false;
      book.selectedIndex = 0;
      count = reduced.matches ? 6 : 0;
    } else if (e.key === 'End') { chapters = false; count = 6; }
    else if (['ArrowRight','ArrowLeft'].includes(e.key)) {
      if (chapters) book.selectedIndex = 1-book.selectedIndex;
      else count = Math.min(6, Math.max(0,count+(e.key==='ArrowRight'?1:-1)));
    } else return;
    e.preventDefault();
    remember();
    draw();
  };
  $('stage').addEventListener('cd:chart', () => figure.focus({preventScroll:true}));
  const film = $('cd-film');
  if (film) {
    const track = document.createElement('track');
    Object.assign(track,{kind:'captions', label:'English', srclang:'en', src:'narration.vtt'});
    // In the wide cut the bottom of the right column holds the edition and counts.
    // Keep native captions under the title when the player changes aspect ratio.
    function placeCaptions() {
      const wide = film.dataset.cut === 'wide';
      for (const cue of Array.from(track.track.cues || [])) {
        cue.position = wide ? 24 : 50;
        cue.size = wide ? 46 : 100;
      }
    }
    track.addEventListener('load', placeCaptions);
    film.addEventListener('loadedmetadata', placeCaptions);
    film.append(track);
  }

  // Keep the paired words large in a landscape card. Stack the same elements in portrait.
  function drawShare(ctx,x,y,width,height) {
    const wide = width > height;
    const scale = Math.min(width/(wide?1100:850), height/(wide?480:1000));
    ctx.translate(x+width/2,y+height/2);
    ctx.scale(scale,scale);
    ctx.textBaseline = 'middle';
    function label(text,px,py,size,align='left',color=C.ink,mono=false) {
      ctx.textAlign = align;
      ctx.fillStyle = color;
      ctx.font = mono ? `400 ${size}px ${C.mono}` : `500 ${size}px ${C.sans}`;
      ctx.fillText(text,px,py);
    }
    const w = words();
    if (wide) {
      label('A CHRISTMAS CAROL',-548,-164,23,'left',C.ink2,true);
      ['Scrooge’s bells','read the same','backwards.'].forEach((line,i) => label(line,-550,-80+i*58,54));
      label(edition().name,-548,158,23,'left',C.ink2,true);
      ctx.translate(242,0);
    } else {
      label('A CHRISTMAS CAROL',0,-466,28,'center',C.ink2,true);
      label('Scrooge’s bells read',0,-367,74,'center');
      label('the same backwards.',0,-289,74,'center');
      label(edition().name,0,470,28,'center',C.ink2,true);
      ctx.translate(0,92);
      ctx.scale(1.33,1.33);
    }
    label('FIRST SIX ↓',-305,-213,21,'left',C.ink2,true);
    label('↑ LAST SIX',305,-213,21,'right',C.ink2,true);
    for (let i=0; i<6; i++) {
      const py = -154 + i*72, hot = i+1 === differences[0];
      const color = hot ? C.red : C.ink;
      label(number(i+1),-305,py,21,'left',C.ink2,true);
      label(w[i],-255,py,49,'left',color);
      label(w[11-i],255,py,49,'right',color);
      label(number(12-i),305,py,21,'right',C.ink2,true);
      ctx.fillStyle = hot ? C.red : C.rule;
      ctx.fillRect(-46,py-1,92,hot?3:2);
      ctx.fillStyle = hot ? C.red : C.ink3;
      for (const px of [-46,46]) {
        ctx.beginPath();
        ctx.arc(px,py,6,0,Math.PI*2);
        ctx.fill();
      }
    }
  }

  draw();
  $('tools').hidden = choices.hidden = false;
  new ResizeObserver(() => {
    $('peal').classList.toggle('tile', getComputedStyle(document.querySelector('.cd-head')).display === 'none');
  }).observe($('stage'));
  if (!reduced.matches && !chapters && !count) {
    rows.querySelectorAll('.pair i').forEach((line,i) =>
      line.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:230,delay:i*90,fill:'backwards'}));
  }
  CD.exporter = {ready:()=>fonts, draw:drawShare, readout:()=>[edition().name]};
})();
