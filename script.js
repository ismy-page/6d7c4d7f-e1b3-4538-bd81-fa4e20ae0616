/* Family & Kinship Explorer — Interactions */
(function(){
  'use strict';

  // Data model for terms. Each key maps to details used across map, cards, and glossary.
  /** @type {Record<string, {zh:string, pin:string, en:string, cat:'immediate'|'siblings'|'grandparents'|'inlaws', note:string}>} */
  const TERMS = {
    father: { zh:'爸爸', pin:'bàba', en:'father', cat:'immediate', note:'Informal and common. Formal: 父亲 (fùqīn).' },
    mother: { zh:'妈妈', pin:'māma', en:'mother', cat:'immediate', note:'Informal and common. Formal: 母亲 (mǔqīn).' },
    son: { zh:'儿子', pin:"érzi", en:'son', cat:'immediate', note:'儿 (ér) child + 子 (zi) noun suffix.' },
    daughter: { zh:"女儿", pin:"nǚ’ér", en:'daughter', cat:'immediate', note:'女 (nǚ) female + 儿 (ér) diminutive.' },

    older_brother: { zh:'哥哥', pin:'gēge', en:'older brother', cat:'siblings', note:'Reduplication for familiarity.' },
    younger_brother: { zh:'弟弟', pin:'dìdi', en:'younger brother', cat:'siblings', note:'Reduplication for familiarity.' },
    older_sister: { zh:'姐姐', pin:'jiějie', en:'older sister', cat:'siblings', note:'Tone 3 on 姐 (jiě).' },
    younger_sister: { zh:'妹妹', pin:'mèimei', en:'younger sister', cat:'siblings', note:'Tone 4 on 妹 (mèi).' },

    paternal_grandfather: { zh:'爷爷', pin:'yéye', en:'grandfather (paternal)', cat:'grandparents', note:'Father’s father.' },
    paternal_grandmother: { zh:'奶奶', pin:'nǎinai', en:'grandmother (paternal)', cat:'grandparents', note:'Father’s mother.' },
    maternal_grandfather: { zh:'外公', pin:'wàigōng', en:'grandfather (maternal)', cat:'grandparents', note:'Mother’s father. Also: 外爷 in some regions.' },
    maternal_grandmother: { zh:'外婆', pin:'wàipó', en:'grandmother (maternal)', cat:'grandparents', note:'Mother’s mother.' },

    husband: { zh:'丈夫', pin:'zhàngfu', en:'husband', cat:'inlaws', note:'Spouse term. 先生 (xiānsheng) also common in address.' },
    wife: { zh:'妻子', pin:'qīzi', en:'wife', cat:'inlaws', note:'Spouse term. 太太 (tàitai) is another common term.' },
    father_in_law_wife: { zh:'岳父', pin:'yuèfù', en:'father‑in‑law (wife’s father)', cat:'inlaws', note:'Used by a husband to refer to his wife’s father.' },
    mother_in_law_wife: { zh:'岳母', pin:'yuèmǔ', en:'mother‑in‑law (wife’s mother)', cat:'inlaws', note:'Used by a husband to refer to his wife’s mother.' },
    father_in_law_husband: { zh:'公公', pin:'gōnggong', en:'father‑in‑law (husband’s father)', cat:'inlaws', note:'Used by a wife to refer to her husband’s father.' },
    mother_in_law_husband: { zh:'婆婆', pin:'pópo', en:'mother‑in‑law (husband’s mother)', cat:'inlaws', note:'Used by a wife to refer to her husband’s mother.' }
  };

  // Utility: create element
  const el = (tag, cls, html) => { const n = document.createElement(tag); if(cls) n.className = cls; if(html!=null) n.innerHTML = html; return n; };

  // Populate info panel when clicking a map node
  const info = document.getElementById('info');
  const radial = document.querySelector('.radial');
  const nodes = radial ? Array.from(radial.querySelectorAll('.node')) : [];

  function selectNode(key){
    const data = TERMS[key];
    if(!data || !info) return;

    // clear selected visual state
    nodes.forEach(b=>b.setAttribute('aria-pressed','false'));
    const activeBtn = radial.querySelector(`.node[data-key="${key}"]`);
    if(activeBtn) activeBtn.setAttribute('aria-pressed','true');

    // rebuild info content
    const wrap = el('div','info__content');
    const row = el('div','info__row');

    const zh = el('div','info__zh', data.zh);
    zh.setAttribute('lang','zh-Hans');
    const pin = el('div','info__pin', `<span class="badge badge--cat-${data.cat}">${labelForCat(data.cat)}</span> <strong>${data.pin}</strong>`);
    const en = el('div','info__en', `<strong>${data.en}</strong>`);
    const note = el('p','info__note', data.note);

    row.appendChild(zh);
    row.appendChild(pin);
    row.appendChild(en);

    const actions = el('div','info__actions', `<button class="btn btn--ghost" type="button" aria-disabled="true" title="Audio placeholder"><span class="icon-sound" aria-hidden="true"></span> Audio</button>`);

    wrap.appendChild(row);
    wrap.appendChild(note);
    wrap.appendChild(actions);

    const content = info.querySelector('.info__content');
    if(content) content.remove();
    info.appendChild(wrap);
  }

  function labelForCat(cat){
    switch(cat){
      case 'immediate': return 'Immediate family';
      case 'siblings': return 'Siblings';
      case 'grandparents': return 'Grandparents';
      case 'inlaws': return 'In‑laws & spouse';
      default: return 'Family';
    }
  }

  // Bind events on nodes
  nodes.forEach(btn => {
    btn.setAttribute('aria-pressed','false');
    btn.addEventListener('click', () => selectNode(btn.dataset.key));
    btn.addEventListener('keydown', (e) => {
      if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); selectNode(btn.dataset.key); }
    });
  });

  // Category grid: select featured examples per category
  const CATEGORY_FEATURES = [
    'father','mother','son','daughter',
    'older_brother','younger_brother','older_sister','younger_sister',
    'paternal_grandfather','paternal_grandmother','maternal_grandfather','maternal_grandmother',
    'husband','wife','father_in_law_wife','mother_in_law_wife'
  ];

  const grid = document.getElementById('category-grid');
  if(grid){
    CATEGORY_FEATURES.forEach(key => {
      const t = TERMS[key]; if(!t) return;
      const card = el('article','card reveal-on-scroll');
      const title = el('h3','card__title');
      const zh = el('span','card__zh', t.zh); zh.setAttribute('lang','zh-Hans');
      const pin = el('span','card__pin', `&nbsp;·&nbsp;${t.pin}`);
      const en = el('div','card__en', t.en);
      const meta = el('div','card__meta', `<span class="badge badge--cat-${t.cat}">${labelForCat(t.cat)}</span> <span class="card__cat">Example: <em>这是我的${t.zh}</em> (This is my ${t.en}).</span>`);
      title.appendChild(zh); title.appendChild(pin);
      card.appendChild(title); card.appendChild(en); card.appendChild(meta);
      grid.appendChild(card);
    });
  }

  // Glossary build (all terms)
  const gl = document.getElementById('glossary-list');
  if(gl){
    const list = el('dl','');
    Object.keys(TERMS).forEach(key => {
      const t = TERMS[key];
      const item = el('div','glossary__item');
      const dt = el('dt','', `${t.zh} <small>(${t.pin})</small>`); dt.setAttribute('lang','zh-Hans');
      const dd = el('dd','', `${t.en} — ${labelForCat(t.cat)}. ${t.note}`);
      item.appendChild(dt); item.appendChild(dd); list.appendChild(item);
    });
    gl.appendChild(list);
  }

  // Reveal on scroll
  const io = ('IntersectionObserver' in window) ? new IntersectionObserver((entries)=>{
    entries.forEach(e => { if(e.isIntersecting){ e.target.classList.add('is-visible'); io.unobserve(e.target);} });
  }, { threshold: .15 }) : null;
  document.querySelectorAll('.reveal-on-scroll').forEach(elm => { if(io) io.observe(elm); else elm.classList.add('is-visible'); });

  // Smooth-scroll support for browsers lacking CSS smooth behavior on anchor (fallback)
  document.querySelectorAll('a[data-scroll]').forEach(a => {
    a.addEventListener('click', (e)=>{
      const href = a.getAttribute('href') || '';
      if(href.startsWith('#')){
        const target = document.querySelector(href);
        if(target){ e.preventDefault(); target.scrollIntoView({behavior:'smooth', block:'start'}); }
      }
    });
  });

  // Initialize with a default selection for demonstration
  if(nodes.length) selectNode('father');
})();

