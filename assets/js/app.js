window.DATA_READY.then(() => {
(() => {
  'use strict';
  const original = { SITE: window.SITE, STORIES: window.STORIES, BOOKS: window.BOOKS, INTERVIEWS: window.INTERVIEWS, AUDIOBOOKS: window.AUDIOBOOKS, PAPER_PUBLICATIONS: window.PAPER_PUBLICATIONS, YOUTUBE_LINKS: window.YOUTUBE_LINKS };
  let lang = getStored("aksharayana-lang") === "en" ? "en" : "kn";
  let SITE, STORIES, BOOKS, INTERVIEWS, AUDIOBOOKS, PAPER_PUBLICATIONS, YOUTUBE_LINKS, page, params, active, nav, types, sortedStories, sortedAudio;
  const ui = value => lang === "en" ? value.replace(/Amazon ನಲ್ಲಿ ಖರೀದಿಸಿ|YouTube ನಲ್ಲಿ ವೀಕ್ಷಿಸಿ|ಕನ್ನಡ ಸಾಹಿತ್ಯ · Kannada literature|[\u0c80-\u0cff]+(?:[ \u200c\u200d·….,!?–—-]*[\u0c80-\u0cff]+)*[.…]?/gu, text => window.UI_EN[text] ?? text) : value;
  function localized(value) {
    if (Array.isArray(value)) return value.map(localized);
    if (!value || typeof value !== "object") return value;
    const result = Object.fromEntries(Object.entries(value).filter(([key])=>key!=="en").map(([key,v])=>[key,localized(v)]));
    if (lang === "en" && value.en) for (const [key,v] of Object.entries(value.en)) if (typeof v === "string" && v.trim() || Array.isArray(v) && v.length) result[key]=localized(v);
    return result;
  }
  const main = document.querySelector('#main');
  const e = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const svg = (body, size=24) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  const bookIcon = svg('<path d="M3 4c3-1 6 0 9 2 3-2 6-3 9-2v15c-3-1-6 0-9 2-3-2-6-3-9-2zM12 6v15"/>');
  const sun = svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>');
  const moon = svg('<path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11z"/>');
  const menu = svg('<path d="M4 6h16M4 12h16M4 18h16"/>');
  const detailUrl = (type,id) => `detail.html?type=${encodeURIComponent(type)}&id=${encodeURIComponent(id)}`;
  const safeLink = (value) => { try { const u=new URL(value); return ['https:','http:'].includes(u.protocol) ? u.href : ''; } catch { return ''; } };
  const audioPath = (value) => {
    if (typeof value !== 'string' || !value.trim()) return '';
    if (/^assets\/audio\/[\w\p{L}./ -]+$/u.test(value) && !value.includes('..')) return value;
    return safeLink(value);
  };
  const imagePath = (value, fallback) => { if(typeof value !== 'string' || !value.trim()) return fallback; if(/^assets\/images\/[\w\p{L}./ -]+$/u.test(value) && !value.includes('..')) return value; return safeLink(value) || fallback; };
  const img = (value, fallback, alt, cls='', lazy=true) => `<img class="${cls}" src="${e(imagePath(value,fallback))}" data-fallback="${e(fallback)}" alt="${e(alt)}" ${lazy?'loading="lazy"':''} decoding="async">`;
  const date = value => { if(!value) return ''; const d=new Date(`${value}T00:00:00Z`); return Number.isNaN(d.valueOf()) ? e(value) : e(new Intl.DateTimeFormat(lang==='en'?'en-IN':'kn-IN',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(d)); };
  const dateTag = value => value ? `<time datetime="${e(value)}">${date(value)}</time>` : '';
  const count = item => (item.comments || []).length;
  const meta = parts => parts.filter(Boolean).join('<span aria-hidden="true">·</span>');
  const action = (label,url,style='') => safeLink(url) ? `<a class="btn ${style}" href="${e(safeLink(url))}" target="_blank" rel="noopener noreferrer">${e(label)} ↗</a>` : `<span class="btn disabled" aria-disabled="true">${ui("ಲಿಂಕ್ ಶೀಘ್ರದಲ್ಲೇ")}</span>`;
  const downloadAction = (label,path) => { const href=imagePath(path,''); return href ? `<a class="btn secondary" href="${e(href)}" download>${e(label)} ↓</a>` : ''; };
  const link = (label,href,style='') => `<a class="btn ${style}" href="${e(href)}">${e(label)} <span aria-hidden="true">→</span></a>`;
  const textLink = (label,href) => `<a class="textlink" href="${e(href)}">${e(label)} <span aria-hidden="true">↗</span></a>`;
  const section = (en,title,description,href,content) => `<section class="section"><div class="wrap"><div class="sectionhead"><div><div class="eyebrow">${en}</div><h2>${title}</h2>${description?`<p>${description}</p>`:''}</div>${href?textLink(ui('ಎಲ್ಲವನ್ನೂ ನೋಡಿ'),href):''}</div>${content}</div></section>`;
  const pageHead = (en,title,desc) => `<div class="pagehead"><div class="eyebrow">${en}</div><h1>${title}</h1><p>${desc}</p></div>`;
  const empty = (message=ui('ಇನ್ನೂ ಯಾವುದೇ ಮಾಹಿತಿ ಸೇರಿಸಲಾಗಿಲ್ಲ.')) => `<div class="empty">${e(message)}</div>`;
  const grid = (items,card,extra='') => items.length ? `<div class="grid ${extra}">${items.map(card).join('')}</div>` : empty();
  const ytId = value => { try { const u=new URL(value); if(!['https:','http:'].includes(u.protocol))return ''; const host=u.hostname.toLowerCase(); let id=''; if(host==='youtu.be')id=u.pathname.split('/')[1]; else if(['youtube.com','www.youtube.com','m.youtube.com'].includes(host))id=u.searchParams.get('v') || (/^\/(shorts|live|embed)\//.test(u.pathname)?u.pathname.split('/')[2]:''); return /^[a-zA-Z0-9_-]{11}$/.test(id||'')?id:''; }catch{return '';} };
  const videoImage = item => item.image || (ytId(item.url)?`https://i.ytimg.com/vi/${ytId(item.url)}/hqdefault.jpg`:'assets/images/video.svg');
  const storyCard = s => `<a class="card" href="${detailUrl('story',s.id)}">${img(s.image,'assets/images/path.svg','', 'cover')}<div class="cardbody"><div class="meta">${meta([e(s.category),dateTag(s.date),s.minutes?`${e(s.minutes)} ${ui("ನಿಮಿಷ")}`:''])}</div><h3>${e(s.title)}</h3><p>${e(s.excerpt)}</p><div class="cardfoot"><span class="textlink">${ui("ಕಥೆಯನ್ನು ಓದಿ")} →</span><span>${count(s)} ${ui("ಅಭಿಪ್ರಾಯ")}</span></div></div></a>`;
  const paperPublicationCard = p => {
    const url = safeLink(p.url);
    return `<article class="card">${img(p.image,'assets/images/path.svg',p.title,'cover')}<div class="cardbody"><div class="meta">${meta([e(p.category),e(p.publication),p.writer?`${ui('ಲೇಖಕರು')}: ${e(p.writer)}`:'',dateTag(p.date)])}</div><h3>${e(p.title)}</h3><p>${e(p.excerpt)}</p><div class="cardfoot">${url?`<a class="textlink" href="${e(url)}" target="_blank" rel="noopener noreferrer">${ui('ಪ್ರಕಟಿತ ಬರಹವನ್ನು ಓದಿ')} ↗</a>`:''}${p.storyId?textLink(ui('ಕಥೆಯನ್ನು ಓದಿ'),detailUrl('story',p.storyId)):''}${!url&&!p.storyId?`<span>${ui('ಪ್ರಕಟಣೆಯ ಕೊಂಡಿ ಸೇರಿಸಿ')}</span>`:''}</div></div></article>`;
  };
  const bookSubtitle = value => typeof value==='string'&&value.trim()?`<p class="book-subtitle">${e(value.trim())}</p>`:'';
  const bookCard = b => `<article class="feature">${img(b.image,'assets/images/book.svg',`${b.title} — ${lang==='en'?'Cover':'ಮುಖಪುಟ'}`,'bookcover')}<div><div class="eyebrow">${e(b.genre || ui('ಪುಸ್ತಕ'))}</div>${bookSubtitle(b.subtitle1)}<h2>${e(b.title)}</h2>${bookSubtitle(b.subtitle2)}<p>${e(b.excerpt)}</p><div class="actions">${link(ui('ಪುಸ್ತಕದ ವಿವರ'),detailUrl('book',b.id))}${action(ui('Amazon ನಲ್ಲಿ ಖರೀದಿಸಿ'),b.purchaseUrl,'gold')}</div></div></article>`;
  const interviewCard = v => `<article class="card"><a href="${detailUrl('interview',v.id)}" class="playoverlay ${v.url?'':'placeholder'}" aria-label="${e(v.title)}">${img(videoImage(v),'assets/images/video.svg','','cover videoimg')}</a><div class="cardbody"><div class="meta">${meta([e(v.category),e(v.channel),dateTag(v.date)])}</div><h3><a href="${detailUrl('interview',v.id)}">${e(v.title)}</a></h3><p>${e(v.excerpt)}</p><div class="cardfoot">${textLink(ui('ವಿವರ ಮತ್ತು ಅಭಿಪ್ರಾಯ'),detailUrl('interview',v.id))}${safeLink(v.url)?`<a class="textlink" href="${e(safeLink(v.url))}" target="_blank" rel="noopener noreferrer">YouTube ↗</a>`:ui('<span>ಶೀಘ್ರದಲ್ಲೇ</span>')}</div></div></article>`;
  const youtubeLinkCard = v => `<article class="card"><a href="${e(safeLink(v.url))}" class="playoverlay" target="_blank" rel="noopener noreferrer" aria-label="${e(v.title)}">${img(videoImage(v),'assets/images/video.svg',v.title,'cover videoimg')}</a><div class="cardbody"><div class="meta">${meta([e(v.category),e(v.channel),dateTag(v.date)])}</div><h3><a href="${e(safeLink(v.url))}" target="_blank" rel="noopener noreferrer">${e(v.title)}</a></h3><div class="cardfoot"><a class="textlink" href="${e(safeLink(v.url))}" target="_blank" rel="noopener noreferrer">YouTube ↗</a></div></div></article>`;
  const audioTile = a => `<article class="audio-tile"><span class="audio-num">${e(String(a.number).padStart(2,'0'))}</span><div class="audio-info"><h3><a href="${detailUrl('audio',a.id)}">${e(a.title)}</a></h3><small>${meta([e(a.duration || ui('ಅಧ್ಯಾಯ ')+a.number),a.reader?`${lang==='en'?'Reader':'ಓದುಗರು'}: ${e(a.reader)}`:'',a.launchDate?`${lang==='en'?'Launched':'ಪ್ರಾರಂಭ ದಿನಾಂಕ'}: ${date(a.launchDate)}`:''])}</small><div>${textLink(ui('ವಿವರಗಳು'),detailUrl('audio',a.id))}</div></div>${audioPath(a.url)?`<a class="audio-icon" href="${detailUrl('audio',a.id)}" aria-label="${e(a.title)} ${ui("ಆಲಿಸಿ")}">▷</a>`:ui('<span class="audio-icon" title="ಲಿಂಕ್ ಶೀಘ್ರದಲ್ಲೇ" aria-label="ಲಿಂಕ್ ಶೀಘ್ರದಲ್ಲೇ">▷</span>')}</article>`;
  const audioGrid = items => items.length ? `<div class="audio-grid">${items.map(audioTile).join('')}</div>` : empty();
  
  const inlineText = text => text.split(/(\*\*[^*]+\*\*)/g).map(part => {
    const bold = /^\*\*([^*]+)\*\*$/.exec(part);
    return bold ? `<strong>${e(bold[1])}</strong>` : e(part);
  }).join('');
  const paragraphs = body => {
    let html = '';
    for (let index = 0; index < (body || []).length;) {
      if (body[index] === '---') {
        html += '<hr class="story-divider">';
        index++;
        continue;
      }
      const image = /^__IMAGE__:(.+)$/.exec(body[index]);
      if (image) {
        html += `<figure class="story-photo">${img(image[1],'assets/images/path.svg','','',true)}<figcaption>${e(image[1].split('/').pop().replace(/\.[^.]+$/, '').replace(/[-_]/g,' '))}</figcaption></figure>`;
        index++;
        continue;
      }
      if (/^>\s/.test(body[index])) {
        const quotedParagraphs = [];
        while (index < body.length && /^>\s/.test(body[index])) {
          quotedParagraphs.push(`<p>${inlineText(body[index].slice(2))}</p>`);
          index++;
        }
        html += `<blockquote class="story-quote">${quotedParagraphs.join('')}</blockquote>`;
        continue;
      }
      const heading = /^\*\*(.+)\*\*$/.exec(body[index]);
      const numbered = /^(\d+)\.\s*(.+)$/.exec(body[index]);
      if (heading) {
        html += `<h2 class="story-heading">${e(heading[1])}</h2>`;
        index++;
      } else if (numbered) {
        const items = [];
        while (index < body.length) {
          const item = /^(\d+)\.\s*(.+)$/.exec(body[index]);
          if (!item) break;
          items.push(`<li>${inlineText(item[2])}</li>`);
          index++;
        }
        html += `<ol class="story-list">${items.join('')}</ol>`;
      } else {
        html += `<p>${inlineText(body[index])}</p>`;
        index++;
      }
    }
    return html;
  };
  function getStored(key){try{return localStorage.getItem(key);}catch{return null;}}
  function store(key,val){try{localStorage.setItem(key,val);}catch{}}
  function theme(value){document.documentElement.dataset.theme=value;store('aksharayana-theme',value);const button=document.querySelector('#theme');if(button){button.innerHTML=value==='dark'?sun:moon;button.setAttribute('aria-label',value==='dark'?'Light mode':'Dark mode');}}
  const localizedCache = {};
  function render() {
    ({SITE, STORIES, BOOKS, INTERVIEWS, AUDIOBOOKS, PAPER_PUBLICATIONS, YOUTUBE_LINKS} = (localizedCache[lang] ||= localized(original)));
    page = location.pathname.split('/').pop().replace(/\.html$/, '') || 'index';
    if (!Object.hasOwn(renderers,page)) page = '404';
    document.body.dataset.page = page;
    document.documentElement.lang = lang;
    document.querySelector('.skip').textContent = ui('ಮುಖ್ಯ ವಿಷಯಕ್ಕೆ ಹೋಗಿ');
  nav = [['index',ui('ಮುಖಪುಟ')],['about',ui('ಲೇಖಕರ ಪರಿಚಯ')],['stories',ui('ಸಣ್ಣ ಕಥೆಗಳು')],['library',ui('ಪುಸ್ತಕಗಳು')],['paper-publications',ui('ಪತ್ರಿಕೆ ಪ್ರಕಟಣೆಗಳು')],['interviews',ui('ಸಂದರ್ಶನಗಳು')],['youtube-links',ui('ಯೂಟ್ಯೂಬ್ ಲಿಂಕ್‌ಗಳು')],['audiobooks',ui('ಧ್ವನಿ ಪುಸ್ತಕಗಳು')],['photo-gallery',ui('ಫೋಟೋ ಗ್ಯಾಲರಿ')]];
  types = {
    story:{items:STORIES,page:'stories',label:ui('ಸಣ್ಣ ಕಥೆಗಳು')},book:{items:BOOKS,page:'library',label:ui('ಪುಸ್ತಕ ಭಂಡಾರ')},
    interview:{items:INTERVIEWS,page:'interviews',label:ui('ಸಂದರ್ಶನಗಳು')},audio:{items:AUDIOBOOKS,page:'audiobooks',label:ui('ಧ್ವನಿ ಪುಸ್ತಕಗಳು')}
  };
  params = new URLSearchParams(location.search);
  active = page === 'detail' ? (types[params.get('type')]?.page || '') : page;
    sortedStories = [...STORIES].sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
    sortedAudio = [...AUDIOBOOKS].sort((a,b)=>a.number-b.number);
    document.title = `${nav.find(([key])=>key===active)?.[1] || (page==='contact'?ui('ಸಂಪರ್ಕ'):'404')} | ${SITE.name}`;
    document.querySelector('meta[name=description]').content=SITE.tagline;
  document.querySelector('#header').innerHTML=`<div class="topbar"><div class="wrap nav"><a class="brand" href="index.html">${bookIcon}<span><strong>${e(SITE.name)}</strong><small>${e(lang==='en'?original.SITE.name:SITE.englishName)}</small></span></a><nav id="navlinks" class="navlinks" aria-label="${ui("ಮುಖ್ಯ ಸಂಚರಣೆ")}">${nav.map(([key,label])=>`<a href="${key}.html" ${active===key?'aria-current="page"':''}>${label}</a>`).join('')}</nav><div class="navtools"><button id="language" class="langbtn" type="button" aria-label="${lang==='en'?'Switch to Kannada':'Switch to English'}">${lang==='en'?'ಕನ್ನಡ':'English'}</button><button id="theme" class="iconbtn" type="button" aria-label="Dark mode">${moon}</button><button id="menu" class="iconbtn menu" type="button" aria-label="${ui("ಸಂಚರಣೆ")}" aria-expanded="false" aria-controls="navlinks">${menu}</button></div></div></div>`;
  theme(getStored('aksharayana-theme')==='dark'?'dark':'light');
  document.querySelector('#theme').addEventListener('click',()=>theme(document.documentElement.dataset.theme==='dark'?'light':'dark'));
  const menuButton=document.querySelector('#menu');
  menuButton.addEventListener('click',()=>{const open=document.querySelector('#navlinks').classList.toggle('open');menuButton.setAttribute('aria-expanded',String(open));});
  document.querySelector('#language').onclick=()=>{lang=lang==='en'?'kn':'en';store('aksharayana-lang',lang);const y=scrollY;render();scrollTo(0,y);document.querySelector('#language').focus({preventScroll:true});};
  document.querySelector('#footer').innerHTML=`<div class="footer"><div class="wrap"><div class="footgrid"><div><h2>${e(SITE.name)}</h2><p>${e(SITE.footer)}</p></div><nav class="footlinks" aria-label="${ui("ಇತರ ಪುಟಗಳು")}"><a href="about.html">${ui("ಲೇಖಕರ ಪರಿಚಯ")}</a><a href="stories.html">${ui("ಕಥೆಗಳು")}</a><a href="library.html">${ui("ಪುಸ್ತಕಗಳು")}</a><a href="paper-publications.html">${ui("ಪತ್ರಿಕೆ ಪ್ರಕಟಣೆಗಳು")}</a><a href="photo-gallery.html">${ui("ಫೋಟೋ ಗ್ಯಾಲರಿ")}</a><a href="contact.html">${ui("ಸಂಪರ್ಕ")}</a></nav></div><div class="footbottom"><span>© ${new Date().getFullYear()} ${e(SITE.author.name)}</span><span>${ui("ಕನ್ನಡ ಸಾಹಿತ್ಯ · Kannada literature")}</span></div></div></div>`;
  main.innerHTML=(renderers[page]||notFound)();
  if(lang==='en') {
    const walker=document.createTreeWalker(main,NodeFilter.SHOW_TEXT); let node, missing=false;
    while((node=walker.nextNode())) if(/[\u0c80-\u0cff]/u.test(node.nodeValue)){missing=true;break;}
    if(missing){const note=document.createElement('p');note.className='translation-note wrap';note.textContent='Some content is shown in the original Kannada because an English translation has not been added.';main.prepend(note);}
  }
  if(page==='stories'){const search=document.querySelector('#search'),cat=document.querySelector('#category');const update=()=>{const query=search.value.trim().normalize('NFC').toLocaleLowerCase(lang);const results=sortedStories.filter(s=>(!cat.value||s.category===cat.value)&&[s.title,s.excerpt,s.category,...(s.body||[])].join(' ').normalize('NFC').toLocaleLowerCase(lang).includes(query));document.querySelector('#results').innerHTML=results.length?grid(results,storyCard):empty(ui('ಹುಡುಕಾಟಕ್ಕೆ ಹೊಂದುವ ಕಥೆಗಳು ಸಿಗಲಿಲ್ಲ.'));};search.addEventListener('input',update);cat.addEventListener('change',update);}
  if(page==='interviews'){const search=document.querySelector('#search'),cat=document.querySelector('#category');const update=()=>{const query=search.value.trim().normalize('NFC').toLocaleLowerCase(lang);const results=INTERVIEWS.filter(v=>(!cat.value||v.category===cat.value)&&[v.title,v.channel,v.excerpt,v.category,...(v.body||[])].join(' ').normalize('NFC').toLocaleLowerCase(lang).includes(query));document.querySelector('#results').innerHTML=results.length?grid(results,interviewCard):empty(ui('ಹುಡುಕಾಟಕ್ಕೆ ಹೊಂದುವ ಸಂದರ್ಶನಗಳು ಸಿಗಲಿಲ್ಲ.'));};search.addEventListener('input',update);cat.addEventListener('change',update);}
  if(page==='youtube-links'){const search=document.querySelector('#search'),cat=document.querySelector('#category');const update=()=>{const query=search.value.trim().normalize('NFC').toLocaleLowerCase(lang);const results=YOUTUBE_LINKS.filter(v=>(!cat.value||v.category===cat.value)&&[v.title,v.channel,v.category].join(' ').normalize('NFC').toLocaleLowerCase(lang).includes(query));document.querySelector('#results').innerHTML=results.length?grid(results,youtubeLinkCard):empty(ui('ಹುಡುಕಾಟಕ್ಕೆ ಹೊಂದುವ ಯೂಟ್ಯೂಬ್ ವೀಡಿಯೊಗಳು ಸಿಗಲಿಲ್ಲ.'));};search.addEventListener('input',update);cat.addEventListener('change',update);}
  if(page==='paper-publications'){const search=document.querySelector('#search'),cat=document.querySelector('#category');const update=()=>{const query=search.value.trim().normalize('NFC').toLocaleLowerCase(lang);const results=PAPER_PUBLICATIONS.filter(p=>(!cat.value||p.category===cat.value)&&[p.title,p.excerpt,p.writer,p.publication,p.category].join(' ').normalize('NFC').toLocaleLowerCase(lang).includes(query));document.querySelector('#results').innerHTML=results.length?grid(results,paperPublicationCard):empty(ui('ಹುಡುಕಾಟಕ್ಕೆ ಹೊಂದುವ ಪ್ರಕಟಣೆಗಳು ಸಿಗಲಿಲ್ಲ.'));};search.addEventListener('input',update);cat.addEventListener('change',update);}
  if(document.querySelector('#larger')){let size=Math.max(0.9,Math.min(1.65,Number(getStored('aksharayana-reading-size'))||1.12));const apply=()=>{document.documentElement.style.setProperty('--read',`${size}rem`);store('aksharayana-reading-size',String(size));};apply();document.querySelector('#larger').onclick=()=>{size=Math.min(1.65,size+.1);apply();};document.querySelector('#smaller').onclick=()=>{size=Math.max(.9,size-.1);apply();};document.querySelector('#share').onclick=async()=>{const status=document.querySelector('#share-status');try{await navigator.clipboard.writeText(location.href);status.textContent=ui('ಲಿಂಕ್ ನಕಲಿಸಲಾಗಿದೆ');}catch{status.textContent=ui('ಬ್ರೌಸರ್‌ನ ವಿಳಾಸ ಪಟ್ಟಿಯಿಂದ ಲಿಂಕ್ ನಕಲಿಸಿ.');}};}
  }
  function home(){return `<div class="wrap hero"><div><div class="eyebrow">${e(SITE.tagline)}</div><h1>${e(SITE.hero.title)}</h1><p>${e(SITE.hero.description)}</p><div class="actions">${link(ui('ಕಥೆಗಳನ್ನು ಓದಿ'),'stories.html')}${link(ui('ಪುಸ್ತಕಗಳನ್ನು ನೋಡಿ'),'library.html','secondary')}</div></div><div class="heroart">${img(SITE.hero.image,'assets/images/hero.svg',ui('ಬೆಟ್ಟಗಳ ನಡುವೆ ಸಾಗುವ ಹಾದಿಯ ಚಿತ್ರ'),'',false)}<div class="artcaption">01 / JOURNEYS IN WORDS</div></div></div>`+
    section('01 / Stories',lang==='en'?'Small Stories':'ಸಣ್ಣ ಕಥೆಗಳು',ui('ಬದುಕಿನ ಸಣ್ಣ ಕ್ಷಣಗಳು, ದೊಡ್ಡ ಅನುಭವಗಳು.'),'stories.html',grid(sortedStories.slice(0,3),storyCard))+
    section('02 / Library',ui('ಪುಸ್ತಕ ಭಂಡಾರ'),ui('ಲೇಖಕರ ಪ್ರಕಟಿತ ಕೃತಿಗಳು.'),'library.html',BOOKS.length?bookCard(BOOKS[0]):empty())+
    section('03 / Paper Publications',ui('ಪತ್ರಿಕೆ ಪ್ರಕಟಣೆಗಳು'),ui('ಪತ್ರಿಕೆಗಳಲ್ಲಿ ಪ್ರಕಟವಾದ ಬರಹಗಳ ಸಂಗ್ರಹ.'),'paper-publications.html',grid(PAPER_PUBLICATIONS.slice(0,3),paperPublicationCard))+
    section('04 / Conversations',ui('ಸಂದರ್ಶನಗಳು'),ui('ಲೇಖಕರೊಂದಿಗೆ ಮಾತುಕತೆಗಳು.'),'interviews.html',grid(INTERVIEWS.slice(0,3),interviewCard))+
    section('05 / YouTube Links',ui('ಯೂಟ್ಯೂಬ್ ಲಿಂಕ್‌ಗಳು'),ui('ಆಯ್ದ ಯೂಟ್ಯೂಬ್ ವೀಡಿಯೊಗಳು.'),'youtube-links.html',grid(YOUTUBE_LINKS.slice(0,3),youtubeLinkCard))+
    section('06 / Listen',ui('ಧ್ವನಿ ಪುಸ್ತಕಗಳು'),ui('ಕಥೆಗಳನ್ನು ಕೇಳುವ ಹೊಸ ಅನುಭವ.'),'audiobooks.html',audioGrid(sortedAudio.slice(0,4)))+
    section('07 / About',ui('ಲೇಖಕರ ಪರಿಚಯ'),'', 'about.html',`<div class="about">${img(SITE.author.photo,'assets/images/author.svg',ui('ಲೇಖಕರ ಭಾವಚಿತ್ರ'))}<div><h3>${e(SITE.author.name)}</h3><p class="meta">${e(SITE.author.subtitle)}</p><div class="prose"><p>${e(SITE.author.intro)}</p></div><div class="actions">${link(ui('ಇನ್ನಷ್ಟು ತಿಳಿಯಿರಿ'),'about.html','secondary')}</div></div></div>`);}
  function stories(){return `<div class="wrap pagebody">${pageHead('Stories',ui('ಸಣ್ಣ ಕಥೆಗಳು'),ui('ಪ್ರವಾಸ, ಜೀವನ ಮತ್ತು ನೆನಪುಗಳ ಕುರಿತ ಬರಹಗಳ ಸಂಗ್ರಹ.'))}<div class="filterbar"><input id="search" type="search" placeholder="${ui("ಕಥೆಗಳನ್ನು ಹುಡುಕಿ…")}" aria-label="${ui("ಕಥೆಗಳನ್ನು ಹುಡುಕಿ")}"><select id="category" aria-label="${ui("ವರ್ಗ")}"><option value="">${ui("ಎಲ್ಲ ವರ್ಗಗಳು")}</option>${[...new Set(STORIES.map(s=>s.category).filter(Boolean))].map(c=>`<option value="${e(c)}">${e(c)}</option>`).join('')}</select></div><div id="results" aria-live="polite">${grid(sortedStories,storyCard)}</div></div>`;}
  function about(){return `<div class="wrap pagebody">${pageHead('About the author',ui('ಲೇಖಕರ ಪರಿಚಯ'),ui('ಅಕ್ಷರಗಳ ಹಿಂದಿರುವ ವ್ಯಕ್ತಿ ಮತ್ತು ಅವರ ಪಯಣ.'))}<div class="about">${img(SITE.author.photo,'assets/images/author.svg',ui('ಲೇಖಕರ ಭಾವಚಿತ್ರ'),'',false)}<div><div class="eyebrow">${e(SITE.author.subtitle)}</div><h2>${e(SITE.author.name)}</h2><div class="prose"><p>${e(SITE.author.intro)}</p>${paragraphs(SITE.author.biography)}</div><div class="actions">${link(ui('ಸಂಪರ್ಕಿಸಿ'),'contact.html','secondary')}</div></div></div></div>`;}
  function library(){return `<div class="wrap pagebody">${pageHead('Library',ui('ಪುಸ್ತಕ ಭಂಡಾರ'),ui('ಲೇಖಕರ ಪ್ರಕಟಿತ ಪುಸ್ತಕಗಳು ಮತ್ತು ಅವುಗಳ ಪರಿಚಯ.'))}<div class="group">${BOOKS.length?BOOKS.map(b=>`<div class="group">${bookCard(b)}</div>`).join(''):empty()}</div></div>`;}
  function interviews(){return `<div class="wrap pagebody">${pageHead('Interviews',ui('ಸಂದರ್ಶನಗಳು'),ui('ಸಾಹಿತ್ಯ, ಪ್ರವಾಸ ಮತ್ತು ಬರವಣಿಗೆ ಕುರಿತ ಮಾತುಕತೆಗಳು.'))}<div class="filterbar"><input id="search" type="search" placeholder="${ui('ಸಂದರ್ಶನಗಳನ್ನು ಹುಡುಕಿ…')}" aria-label="${ui('ಸಂದರ್ಶನಗಳನ್ನು ಹುಡುಕಿ')}"><select id="category" aria-label="${ui('ವರ್ಗ')}"><option value="">${ui('ಎಲ್ಲ ವರ್ಗಗಳು')}</option>${[...new Set(INTERVIEWS.map(v=>v.category).filter(Boolean))].map(c=>`<option value="${e(c)}">${e(c)}</option>`).join('')}</select></div><div id="results" aria-live="polite">${grid(INTERVIEWS,interviewCard)}</div></div>`;}
  function youtubeLinks(){return `<div class="wrap pagebody">${pageHead('YouTube Links',ui('ಯೂಟ್ಯೂಬ್ ಲಿಂಕ್‌ಗಳು'),ui('ಆಯ್ದ ಯೂಟ್ಯೂಬ್ ವೀಡಿಯೊಗಳು.'))}<div class="filterbar"><input id="search" type="search" placeholder="${ui('ವೀಡಿಯೊಗಳನ್ನು ಹುಡುಕಿ…')}" aria-label="${ui('ವೀಡಿಯೊಗಳನ್ನು ಹುಡುಕಿ')}"><select id="category" aria-label="${ui('ವರ್ಗ')}"><option value="">${ui('ಎಲ್ಲ ವರ್ಗಗಳು')}</option>${[...new Set(YOUTUBE_LINKS.map(v=>v.category).filter(Boolean))].map(c=>`<option value="${e(c)}">${e(c)}</option>`).join('')}</select></div><div id="results" aria-live="polite">${grid(YOUTUBE_LINKS,youtubeLinkCard)}</div></div>`;}
  function audiobooks(){const groups=new Map();sortedAudio.forEach(a=>{const key=a.book||ui('ಧ್ವನಿ ಪುಸ್ತಕ');if(!groups.has(key))groups.set(key,[]);groups.get(key).push(a);});const purchaseUrl=AUDIOBOOKS.find(a=>a.purchaseUrl)?.purchaseUrl;return `<div class="wrap pagebody">${pageHead('Audiobooks',ui('ಧ್ವನಿ ಪುಸ್ತಕಗಳು'),ui('ಅಧ್ಯಾಯಗಳನ್ನು ಆಯ್ಕೆ ಮಾಡಿ, ಆಲಿಸಿ ಮತ್ತು ಓದುಗರ ಅಭಿಪ್ರಾಯಗಳನ್ನು ನೋಡಿ.'))}${purchaseUrl?`<div class="actions" style="margin-top:-12px;margin-bottom:28px">${action(lang==='en'?'Purchase Full Audiobook':'ಪೂರ್ಣ ಆಡಿಯೋ ಪುಸ್ತಕವನ್ನು ಖರೀದಿಸಿ',purchaseUrl,'gold')}</div>`:''}${groups.size?[...groups].map(([title,items])=>`<section class="group"><h2>${e(title)}</h2>${audioGrid(items)}</section>`).join(''):empty()}</div>`;}
  function photoGallery(){
    const photos=[];
    const add=(src,title,category)=>{if(typeof src==='string'&&src&&src!== 'assets/images/path.svg'&&!photos.some(p=>p.src===src))photos.push({src,title,category});};
    const categoryName={
      Home: lang==='en'?'Home':'ಮುಖಪುಟ',
      About: lang==='en'?'About':'ಲೇಖಕರ ಪರಿಚಯ',
      Stories: lang==='en'?'Stories':'ಸಣ್ಣ ಕಥೆಗಳು',
      Books: lang==='en'?'Books':'ಪುಸ್ತಕಗಳು',
      Interviews: lang==='en'?'Interviews':'ಸಂದರ್ಶನಗಳು',
      Publications: lang==='en'?'Publications':'ಪ್ರಕಟಣೆಗಳು'
    };
    const collectBodyImages=(body,storyTitle)=>{
      (body||[]).forEach(entry=>{
        if(typeof entry==='string'){
          const image=/^__IMAGE__:(.+)$/.exec(entry);
          if(image)add(image[1],storyTitle,categoryName.Stories);
        }else if(Array.isArray(entry)){
          collectBodyImages(entry,storyTitle);
        }else if(entry&&typeof entry==='object'){
          Object.values(entry).forEach(value=>{
            if(Array.isArray(value))collectBodyImages(value,storyTitle);
          });
        }
      });
    };
    add(SITE.hero.image,lang==='en'?'Journey':'ಪಯಣ',categoryName.Home);
    add(SITE.author.photo,lang==='en'?'Author':'ಲೇಖಕ',categoryName.About);
    STORIES.forEach(s=>{
      add(s.image,s.title,categoryName.Stories);
      collectBodyImages(s.body,s.title);
    });
    BOOKS.forEach(b=>add(b.image,b.title,categoryName.Books));
    INTERVIEWS.forEach(v=>add(v.image,v.title,categoryName.Interviews));
    PAPER_PUBLICATIONS.forEach(p=>add(p.image,p.title,categoryName.Publications));
    const gallery=photos.map(p=>`<figure class="gallery-item"><a href="${e(p.src)}" target="_blank" rel="noopener noreferrer" aria-label="${e(p.title)}">${img(p.src,'assets/images/hero.svg',p.title,'gallery-image',true)}</a><figcaption><span>${e(p.category)}</span><strong>${e(p.title)}</strong></figcaption></figure>`).join('');
    return `<div class="wrap pagebody">${pageHead('Photo Gallery',ui('ಫೋಟೋ ಗ್ಯಾಲರಿ'),ui('ಸಾಹಿತ್ಯ, ಪಯಣ ಮತ್ತು ಪ್ರಕಟಣೆಗಳಲ್ಲಿ ಬಳಸಿದ ಆಯ್ದ ಫೋಟೋಗಳು.'))}${photos.length?`<div class="gallery-grid">${gallery}</div>`:empty()}</div>`;
  }
  function paperPublications(){return `<div class="wrap pagebody">${pageHead('Paper Publications',ui('ಪತ್ರಿಕೆ ಪ್ರಕಟಣೆಗಳು'),ui('ಪತ್ರಿಕೆಗಳಲ್ಲಿ ಪ್ರಕಟವಾದ ಬರಹಗಳ ಸಂಗ್ರಹ.'))}<div class="filterbar"><input id="search" type="search" placeholder="${ui('ಪ್ರಕಟಣೆಗಳನ್ನು ಹುಡುಕಿ…')}" aria-label="${ui('ಪ್ರಕಟಣೆಗಳನ್ನು ಹುಡುಕಿ')}"><select id="category" aria-label="${ui('ವರ್ಗ')}"><option value="">${ui('ಎಲ್ಲ ವರ್ಗಗಳು')}</option>${[...new Set(PAPER_PUBLICATIONS.map(p=>p.category).filter(Boolean))].map(c=>`<option value="${e(c)}">${e(c)}</option>`).join('')}</select></div><div id="results" aria-live="polite">${grid(PAPER_PUBLICATIONS,paperPublicationCard)}</div></div>`;}
  function contact(){const email=SITE.author.email,mobile=SITE.author.mobile,address=SITE.author.address;return `<div class="wrap pagebody">${pageHead('Contact',ui('ಸಂಪರ್ಕ'),ui('ಲೇಖಕರನ್ನು ಸಂಪರ್ಕಿಸಲು ಮತ್ತು ನಿಮ್ಮ ಅಭಿಪ್ರಾಯಗಳನ್ನು ಹಂಚಿಕೊಳ್ಳಲು.'))}<div class="contactbox"><h2>${e(SITE.author.name)}</h2>${email&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)?`<p><strong>${lang==='en'?'Email':'ಇಮೇಲ್'}:</strong> <a class="textlink" href="mailto:${e(email)}">${e(email)}</a></p>`:''}${mobile?`<p><strong>${lang==='en'?'Mobile':'ಮೊಬೈಲ್'}:</strong> <a class="textlink" href="tel:${e(mobile.replace(/\s+/g,''))}">${e(mobile)}</a></p>`:''}${address?`<p><strong>${lang==='en'?'Address':'ವಿಳಾಸ'}:</strong> ${e(address)}</p>`:''}${!email&&!mobile&&!address?ui('<p>ಸಂಪರ್ಕ ವಿವರಗಳನ್ನು ಶೀಘ್ರದಲ್ಲೇ ಸೇರಿಸಲಾಗುವುದು.</p>'):''}<div class="actions">${(SITE.author.links||[]).filter(l=>safeLink(l.url)).map(l=>action(l.label,l.url,'secondary')).join('')}</div><p>${ui("ಅಭಿಪ್ರಾಯಗಳನ್ನು ಲೇಖಕರ ಅನುಮೋದನೆಯ ನಂತರ ಈ ವೆಬ್‌ಸೈಟ್‌ನಲ್ಲಿ ಪ್ರಕಟಿಸಲಾಗುತ್ತದೆ.")}</p></div></div>`;}
  function comments(item){return `<section class="comments" aria-labelledby="comments-title"><h2 id="comments-title">${ui("ಓದುಗರ ಅಭಿಪ್ರಾಯಗಳು")} (${count(item)})</h2><p>${ui("ಓದುಗರಿಂದ ಸ್ವೀಕರಿಸಿದ ಆಯ್ದ ಅಭಿಪ್ರಾಯಗಳು.")}</p>${count(item)?item.comments.map(c=>{
    const extended=Array.isArray(c.extended)?c.extended.map(part=>e(part)).join('\n\n'):e(c.extended);
    return `<article class="comment"><div class="avatar" aria-hidden="true">${e(Array.from(c.name||ui('ಓ'))[0]||ui('ಓ'))}</div><div><strong>${e(c.name)}</strong>${dateTag(c.date)}<p>${e(c.text)}</p>${c.extended?`<details class="comment-more"><summary>${ui("ಮತ್ತಷ್ಟು ಓದಿ")}</summary><p>${extended}</p></details>`:''}</div></article>`;
  }).join(''):empty(ui('ಇನ್ನೂ ಯಾವುದೇ ಅಭಿಪ್ರಾಯ ಪ್ರಕಟಿಸಲಾಗಿಲ್ಲ.'))}</section>`;}
  function notFound(){return `<div class="wrap pagebody">${pageHead('404',ui('ಪುಟ ಕಂಡುಬಂದಿಲ್ಲ'),ui('ನೀವು ಹುಡುಕುತ್ತಿರುವ ಪುಟ ಲಭ್ಯವಿಲ್ಲ.'))}${link(ui('ಮುಖಪುಟಕ್ಕೆ ಹಿಂತಿರುಗಿ'),'index.html')}</div>`;}
  function detail(){
    const type=params.get('type');
    const conf=Object.hasOwn(types,type)?types[type]:null;
    const item=conf?.items.find(x=>x.id===params.get('id'));
    if(!item)return notFound();
    document.title=`${item.title} | ${SITE.name}`;
    document.querySelector('meta[name=description]').content=item.excerpt||SITE.tagline;
    let media='',details='',buttons='';
    if(type==='story'){
      media=img(item.image,'assets/images/path.svg','','detail-hero',false);
      details=meta([e(item.category),dateTag(item.date),item.minutes?`${e(item.minutes)} ${ui("ನಿಮಿಷ")}`:'']);
    }else if(type==='book'){
      const fields=[[ui('ಪ್ರಕಟಣೆಯ ವರ್ಷ'),item.year],[ui('ಪ್ರಕಾಶಕರು'),item.publisher],[ui('ಪುಟಗಳು'),item.pages],['ISBN',item.isbn],[ui('ಲೇಖಕರ ಸಂಪರ್ಕ'),item.authorContact]].filter(([,v])=>v);
      media=`<div class="detail-book">${img(item.image,'assets/images/book.svg',`${item.title} ${lang==='en'?'Cover':'ಮುಖಪುಟ'}`,'bookcover',false)}<div>${fields.length?`<dl>${fields.map(([k,v])=>`<dt>${k}</dt><dd>${e(v)}</dd>`).join('')}</dl>`:ui('<p class="status">ಪುಸ್ತಕದ ಹೆಚ್ಚಿನ ವಿವರಗಳನ್ನು ಶೀಘ್ರದಲ್ಲೇ ಸೇರಿಸಲಾಗುವುದು.</p>')}<div class="actions">${action(ui('Amazon ನಲ್ಲಿ ಖರೀದಿಸಿ'),item.purchaseUrl,'gold')}${downloadAction(ui('ಮಾದರಿ ಪುಸ್ತಕವನ್ನು ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ'),item.samplePdf)}</div></div></div>`;
      details=e(item.genre);
    }else if(type==='interview'){
      media=img(videoImage(item),'assets/images/video.svg','','detail-hero',false);
      details=meta([e(item.channel),dateTag(item.date)]);
      buttons=action(ui('YouTube ನಲ್ಲಿ ವೀಕ್ಷಿಸಿ'),item.url);
    }else{
      details=meta([e(item.book),`${ui("ಅಧ್ಯಾಯ")} ${e(item.number)}`,e(item.duration),item.reader?`${lang==='en'?'Reader':'ಓದುಗರು'}: ${e(item.reader)}`:'',item.launchDate?`${lang==='en'?'Launched':'ಪ್ರಾರಂಭ ದಿನಾಂಕ'}: ${date(item.launchDate)}`:'']);
      const source=audioPath(item.url);
      media=source?`<audio class="audio-player" controls controlsList="nodownload noplaybackrate" preload="metadata" style="width:100%;margin:24px 0" oncontextmenu="return false"><source src="${e(source)}" type="audio/mpeg">${ui("ಈ ಬ್ರೌಸರ್‌ ಆಡಿಯೋ ಪ್ಲೇಯರ್‌ಗೆ ಬೆಂಬಲಿಸುವುದಿಲ್ಲ.")}</audio>`:'';
      const purchaseUrl=item.purchaseUrl || AUDIOBOOKS.find(a=>a.purchaseUrl)?.purchaseUrl;
      buttons=action(lang==='en'?'Purchase Full Audiobook':'ಪೂರ್ಣ ಆಡಿಯೋ ಪುಸ್ತಕವನ್ನು ಖರೀದಿಸಿ',purchaseUrl,'gold');
    }
    return `<article class="detail"><a class="back" href="${conf.page}.html">← ${conf.label}</a><div class="meta">${details}</div>${type==='book'?bookSubtitle(item.subtitle1):''}<h1 class="${type==='book'?'book-title':''}">${e(item.title)}</h1>${type==='book'?bookSubtitle(item.subtitle2):''}<p class="lead">${e(item.excerpt)}</p>${media}${buttons?`<div class="actions">${buttons}</div>`:''}<div class="controls"><span>${ui("ಅಕ್ಷರ ಗಾತ್ರ")}</span><button id="smaller" type="button" aria-label="Decrease reading font size">A−</button><button id="larger" type="button" aria-label="Increase reading font size">A+</button><button id="share" class="share" type="button">${ui("ಲಿಂಕ್ ನಕಲಿಸಿ")}</button><span id="share-status" role="status"></span></div><div class="prose">${paragraphs(item.body)}</div>${type==='audio'?'':comments(item)}</article>`;}
  const renderers={index:home,stories,about,library,interviews,audiobooks,'paper-publications':paperPublications,'youtube-links':youtubeLinks,'photo-gallery':photoGallery,contact,detail,'404':notFound};
  document.addEventListener('error',ev=>{const el=ev.target;if(el instanceof HTMLImageElement && el.dataset.fallback && !el.dataset.fallbackUsed){el.dataset.fallbackUsed='true';el.src=el.dataset.fallback;}},true);
  // Same-document navigation: data and fonts stay loaded, so cards never blank the entire page.
  const routes = new Set(Object.keys(renderers).map(name=>name+'.html'));
  async function ensurePageData(url) {
    try {
      await window.loadCollections(window.collectionsForUrl(url));
      for (const key of Object.keys(localizedCache)) delete localizedCache[key];
      return true;
    } catch (error) {
      console.error('Unable to load page data.', error);
      main.textContent = 'Page data could not be loaded. Please refresh the page.';
      return false;
    }
  }
  function canRoute(a) {
    if (!a || a.hasAttribute('download') || (a.target && a.target !== '_self')) return false;
    const u = new URL(a.href,location.href);
    return u.protocol === location.protocol && u.origin === location.origin && !u.hash &&
      u.pathname.slice(0,u.pathname.lastIndexOf('/')+1) === location.pathname.slice(0,location.pathname.lastIndexOf('/')+1) && routes.has(u.pathname.split('/').pop());
  }
  if ('scrollRestoration' in history) history.scrollRestoration='manual';
  function saveScroll(){try{history.replaceState({...history.state,scrollY:scrollY,query:document.querySelector('#search')?.value||'',category:document.querySelector('#category')?.value||'',lang},'');}catch{}}
  document.addEventListener('click',async ev=>{
    if(ev.defaultPrevented || ev.button!==0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    const a=ev.target.closest('a[href]'); if(!canRoute(a)) return;
    ev.preventDefault();
    if(a.href===location.href)return;
    try { saveScroll();history.pushState({scrollY:0},'',a.href); } catch { location.href=a.href; return; }
    if (!await ensurePageData(a.href)) return;
    render();scrollTo(0,0);main.focus({preventScroll:true});
  });
  window.addEventListener('popstate',async()=>{if(!await ensurePageData(location.href))return;render();if((page==='stories'||page==='interviews'||page==='paper-publications'||page==='youtube-links')&&history.state?.lang===lang){const search=document.querySelector('#search'),cat=document.querySelector('#category');search.value=history.state.query||'';cat.value=history.state.category||'';search.dispatchEvent(new Event('input'));}scrollTo(0,history.state?.scrollY||0);});
  window.addEventListener('pagehide',saveScroll);
  document.addEventListener('keydown',ev=>{if(ev.key==='Escape'){document.querySelector('#navlinks').classList.remove('open');document.querySelector('#menu').setAttribute('aria-expanded','false');}});
  render();
})();
}).catch(error => {
  console.error('Unable to initialize page data.', error);
  const main = document.querySelector('#main');
  if (main) main.textContent = 'Page data could not be loaded. Please refresh the page.';
});
