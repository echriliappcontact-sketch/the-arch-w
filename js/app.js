const PAGES = ['home', 'about', 'services', 'portfolio', 'devis', 'contact'];

function mergeSiteData(raw) {
  const def = defaults();
  if (!raw || typeof raw !== 'object') return def;
  const p = { ...raw };
  delete p.updatedAt;
  delete p.updatedBy;
  const merged = {
    ...def, ...p,
    hero: { ...def.hero, ...(p.hero || {}) },
    about: { ...def.about, ...(p.about || {}) },
    contact: { ...def.contact, ...(p.contact || {}) },
    footer: { ...def.footer, ...(p.footer || {}) },
    logos: {
      principal: { ...def.logos.principal, ...(p.logos?.principal || {}) },
      secondary: { ...def.logos.secondary, ...(p.logos?.secondary || {}) },
      icons: { ...def.logos.icons, ...(p.logos?.icons || {}) },
      mono: { ...def.logos.mono, ...(p.logos?.mono || {}) }
    }
  };
  ['services', 'whyUs', 'process', 'testimonials', 'faq', 'values', 'keywords', 'palette', 'packs'].forEach(k => {
    if (!Array.isArray(merged[k])) merged[k] = def[k];
  });
  if (!Array.isArray(merged.logos.icons.urls)) merged.logos.icons.urls = def.logos.icons.urls;
  if (!Array.isArray(merged.logos.mono.urls)) merged.logos.mono.urls = def.logos.mono.urls;
  return merged;
}
window.mergeSiteData = mergeSiteData;

let siteSettingsLoadedFromCloud = false;
async function loadPublicSiteSettings() {
  if (siteSettingsLoadedFromCloud) return;
  const fb = window.TWFirebase;
  if (!fb || !fb.isConfigured() || typeof fb.fetchSiteSettings !== 'function') return;
  siteSettingsLoadedFromCloud = true;
  try {
    const cloud = await fb.fetchSiteSettings();
    if (cloud) {
      D = mergeSiteData(cloud);
      save(D);
      renderAll();
      if (typeof window.onCloudSiteSettingsLoaded === 'function') {
        window.onCloudSiteSettingsLoaded('synced', cloud);
      }
    } else if (typeof window.onCloudSiteSettingsLoaded === 'function') {
      window.onCloudSiteSettingsLoaded('missing', null);
    }
  } catch (err) {
    console.warn('Could not load site_settings from Firestore:', err?.code || err);
    if (typeof window.onCloudSiteSettingsLoaded === 'function') {
      window.onCloudSiteSettingsLoaded('error', err);
    }
  }
}

window.addEventListener('tw-firebase-ready', loadPublicSiteSettings);

function _t(key) {
  return typeof twUI === 'function' ? twUI(key) : key;
}
function _td(val) {
  return typeof twDataText === 'function' ? twDataText(val) : String(val ?? '');
}
function _lang() {
  return typeof getLang === 'function' ? getLang() : 'fr';
}

function goPage(p, updateHash = true) {
  if (!PAGES.includes(p)) p = 'home';
  document.querySelectorAll('.page').forEach(pg => pg.classList.remove('on'));
  document.getElementById('page-' + p).classList.add('on');
  document.querySelectorAll('.nav-links a[data-p]').forEach(a => a.classList.toggle('on', a.dataset.p === p));
  const nl = document.getElementById('nav-links');
  const mt = document.getElementById('mob-toggle');
  nl.classList.remove('open');
  mt.classList.remove('active');
  mt.setAttribute('aria-expanded', 'false');
  if (updateHash && window.location.hash !== '#admin') {
    history.replaceState(null, '', p === 'home' ? '#home' : '#' + p);
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (p === 'devis') renderDevis();
  if (p === 'portfolio' && typeof renderPortfolioPage === 'function') renderPortfolioPage();
  setTimeout(initIO, 80);
}

document.querySelectorAll('.nav-links a[data-p]').forEach(a => {
  a.addEventListener('click', e => {
    e.preventDefault();
    goPage(a.dataset.p);
  });
});

document.getElementById('mob-toggle').addEventListener('click', function () {
  const nl = document.getElementById('nav-links');
  const open = nl.classList.toggle('open');
  this.classList.toggle('active', open);
  this.setAttribute('aria-expanded', String(open));
});

function handleContactSubmit(e) {
  e.preventDefault();
  const name = document.getElementById('cf-name').value.trim();
  const email = document.getElementById('cf-email').value.trim();
  const phone = document.getElementById('cf-phone').value.trim();
  const subj = document.getElementById('cf-subj').value.trim();
  const msg = document.getElementById('cf-msg').value.trim();
  const lang = _lang();
  const head = lang === 'ar' ? 'مرحباً THE W Architecture & Design،' : (lang === 'en' ? 'Hello THE W Architecture & Design,' : 'Bonjour THE W Architecture & Design,');
  const lines = [
    head,
    '',
    `${lang === 'ar' ? 'الاسم' : (lang === 'en' ? 'Name' : 'Nom')} : ${name}`,
    email ? `${lang === 'ar' ? 'البريد' : 'Email'} : ${email}` : '',
    phone ? `${lang === 'ar' ? 'الهاتف' : (lang === 'en' ? 'Phone' : 'Téléphone')} : ${phone}` : '',
    subj ? `${lang === 'ar' ? 'الموضوع' : (lang === 'en' ? 'Subject' : 'Sujet')} : ${subj}` : '',
    '',
    `${lang === 'ar' ? 'الرسالة' : 'Message'} :`,
    msg
  ].filter((v, idx, arr) => v !== '' || (idx > 0 && arr[idx - 1] !== ''));
  openWA(lines.join('\n'));
  toast(_t('contact.toastWa'));
  e.target.reset();
}

function renderAll() {
  if (typeof twApplyStaticDOM === 'function') twApplyStaticDOM();
  const logoSrc = safeUrl(D.logoUrl);
  const navImg = document.getElementById('nav-logo-img');
  if (navImg) navImg.src = logoSrc || defaults().logoUrl;
  rHero(); rHomeSrv(); rWhy(); rProcess(); rPortfolio(); rTestimonials();
  rFAQ(); rAbout(); rAllSrv(); rPacks(); rContactInfo(); rFooter(); rWAFloat();
  document.querySelectorAll('.wa-ic-slot, #cta-wa-ic').forEach(el => { el.innerHTML = SVG.wa; });
  initIO();
}

function rHero() {
  const bg = safeUrl(D.hero.bg) || defaults().hero.bg;
  const logo = safeUrl(D.logoUrl);
  document.getElementById('hero-sec').innerHTML = `
    <div class="hero-bg"><img src="${bg}" alt="${esc(D.company)}"></div>
    <div class="hero-grid-overlay"></div>
    <div class="hero-content">
      ${logo ? `<img class="logo-hero" src="${logo}" alt="${esc(D.company)}">` : ''}
      <div class="pre">${esc(_td(D.slogan))}</div>
      <h1 dir="ltr">${esc(D.hero.title)}</h1>
      <div class="sub">${esc(_td(D.hero.subtitle))}</div>
      <div class="hero-btns">
        <button type="button" class="btn btn-primary" onclick="goPage('devis')">${esc(_td(D.hero.cta2))}</button>
        <button type="button" class="btn btn-outline" onclick="goPage('portfolio')">${esc(_td(D.hero.cta1))}</button>
      </div>
    </div>
    <button type="button" class="hero-scroll" onclick="document.getElementById('home-srv').scrollIntoView({behavior:'smooth'})">${esc(_t('hero.scroll'))}</button>`;
}

function srvCard(s, i, full) {
  const bg = safeUrl(s.image) || SRV_BG[i % SRV_BG.length];
  const items = (s.items || []).slice(0, full ? 99 : 4);
  const mappedService = SRV_TO_DEVIS[i] || s.title;
  const lang = _lang();
  const title = lang === 'ar' ? (s.ar || _td(s.title)) : _td(s.title);
  return `
    <div class="srv-card rv">
      <div class="srv-card-img">
        <img src="${bg}" alt="${esc(title)}" loading="lazy">
        <span class="srv-card-num">${String(i + 1).padStart(2, '0')}</span>
        <div class="ic-wrap">${SVG[s.icon] || SVG.building}</div>
      </div>
      <div class="srv-card-body">
        <h3>${esc(title)}</h3>
        ${lang === 'fr' && s.ar ? `<div class="ar">${esc(s.ar)}</div>` : ''}
        <p class="desc">${esc(_td(s.desc))}</p>
        <ul>${items.map(it => `<li>${esc(_td(it))}</li>`).join('')}</ul>
        <button type="button" class="btn btn-dark btn-sm" data-preselect="${esc(mappedService)}" onclick="goDevisWithService(this.dataset.preselect)">${esc(_t('srv.requestBtn'))}</button>
      </div>
    </div>`;
}

function rHomeSrv() {
  document.getElementById('home-srv-grid').innerHTML = D.services.slice(0, 3).map((s, i) => srvCard(s, i, false)).join('');
}

function rAllSrv() {
  document.getElementById('all-srv-grid').innerHTML = D.services.map((s, i) => srvCard(s, i, true)).join('');
}

function rWhy() {
  document.getElementById('why-grid').innerHTML = D.whyUs.map((w, i) => `
    <div class="why-card rv rv${i % 3}">
      <div class="why-icon">${SVG[w.icon] || SVG.check}</div>
      <h4>${esc(_td(w.title))}</h4>
      <p>${esc(_td(w.desc))}</p>
    </div>`).join('');
}

function rProcess() {
  document.getElementById('process-steps').innerHTML = D.process.map((p, i) => `
    <div class="process-step rv rv${i % 3}">
      <h4>${esc(_td(p.title))}</h4>
      <p>${esc(_td(p.desc))}</p>
    </div>`).join('');
}

function rPortfolio() {
  if (typeof renderPortfolioViews === 'function') { renderPortfolioViews(); return; }
  const block = document.getElementById('portfolio-block');
  if (!block) return;
  block.innerHTML = `
    <div class="icon-big"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg></div>
    <h2>${esc(_t('pf.soonH2'))}</h2>
    <p>${esc(_t('pf.soonP'))}</p>
    <button type="button" class="btn btn-dark" onclick="goPage('devis')">${esc(_t('pf.soonBtn'))}</button>`;
}

function rTestimonials() {
  document.getElementById('test-grid').innerHTML = D.testimonials.map(t => {
    const stars = Math.max(1, Math.min(5, Number(t.stars) || 5));
    return `
      <div class="test-card rv">
        <div class="test-stars">${'★'.repeat(stars)}${'☆'.repeat(5 - stars)}</div>
        <blockquote>${esc(_td(t.text))}</blockquote>
        <div class="test-author">
          <div class="test-avatar">${esc((t.name || 'C').charAt(0))}</div>
          <div class="test-author-info"><div class="name">${esc(t.name)}</div><div class="role">${esc(_td(t.role))}</div></div>
        </div>
      </div>`;
  }).join('');
}

function rFAQ() {
  document.getElementById('faq-list').innerHTML = D.faq.map(f => `
    <div class="faq-item">
      <button type="button" class="faq-q" onclick="toggleFaq(this)">
        <span>${esc(_td(f.q))}</span>${SVG.plus}
      </button>
      <div class="faq-a"><div class="faq-a-inner">${esc(_td(f.a))}</div></div>
    </div>`).join('');
}

function toggleFaq(btn) {
  const item = btn.parentElement;
  const ans = btn.nextElementSibling;
  const isOpen = item.classList.toggle('open');
  ans.style.maxHeight = isOpen ? ans.scrollHeight + 'px' : null;
}

function rAbout() {
  const lang = _lang();
  document.getElementById('about-text').innerHTML = `<p style="font-size:1rem;line-height:2;color:var(--text-muted);font-weight:300;text-align:center">${esc(_td(D.about.text))}</p>`;
  document.getElementById('mv-grid').innerHTML = `
    <div style="background:#fff;padding:2rem;border-radius:var(--radius-lg);box-shadow:var(--shadow);border:1px solid rgba(178,163,142,.15)">
      <h3 style="font-size:.86rem;letter-spacing:.12em;margin-bottom:.75rem;color:var(--taupe-dark)">${esc(_t('about.mission'))}</h3>
      <p style="font-size:.86rem;color:var(--text-muted);line-height:1.9;font-weight:300">${esc(_td(D.about.mission))}</p>
    </div>
    <div style="background:#fff;padding:2rem;border-radius:var(--radius-lg);box-shadow:var(--shadow);border:1px solid rgba(178,163,142,.15)">
      <h3 style="font-size:.86rem;letter-spacing:.12em;margin-bottom:.75rem;color:var(--taupe-dark)">${esc(_t('about.vision'))}</h3>
      <p style="font-size:.86rem;color:var(--text-muted);line-height:1.9;font-weight:300">${esc(_td(D.about.vision))}</p>
    </div>`;
  document.getElementById('val-grid').innerHTML = D.values.map((v, i) => `
    <div class="val-card rv rv${i % 3}">
      <div class="val-icon">${SVG[v.icon] || SVG.heart}</div>
      <h4>${esc(_td(v.title))}</h4>
      <p>${esc(_td(v.desc))}</p>
    </div>`).join('');
  document.getElementById('kw-pills').innerHTML = D.keywords.map(k => `<span class="pill" dir="ltr">${esc(k)}</span>`).join('');
  const L = D.logos;
  const pUrl = safeUrl(L.principal.url);
  const sUrl = safeUrl(L.secondary.url);
  document.getElementById('brand-grid').innerHTML = `
    <div class="brand-card rv"><div class="label">${esc(_td(L.principal.title))}</div>${pUrl ? `<img src="${pUrl}" alt="Logo principal" onerror="this.style.opacity='.2'">` : '<p style="font-size:.75rem;color:var(--taupe-dark)">—</p>'}</div>
    <div class="brand-card rv rv1"><div class="label">${esc(_td(L.secondary.title))}</div>${sUrl ? `<img src="${sUrl}" alt="Logo secondaire" onerror="this.style.opacity='.2'">` : '<p style="font-size:.75rem;color:var(--taupe-dark)">—</p>'}</div>
    <div class="brand-card rv rv2"><div class="label">${esc(_td(L.icons.title))}</div><div class="icons-row">${(L.icons.urls || []).map(u => safeUrl(u) ? `<img src="${safeUrl(u)}" alt="Icône" onerror="this.style.opacity='.2'">` : '').join('')}</div></div>
    <div class="brand-card rv rv3"><div class="label">${esc(_td(L.mono.title))}</div><div class="mono-row">${(L.mono.urls || []).map(u => safeUrl(u) ? `<img src="${safeUrl(u)}" alt="Monogramme" onerror="this.style.opacity='.2'">` : '').join('')}</div></div>`;
  document.getElementById('identity-bottom').innerHTML = `
    <div class="rv">
      <div class="sec-label" style="margin-bottom:1.4rem">${esc(_t('about.palette'))}</div>
      <div class="pal-row">${D.palette.map(c => {
        const cname = lang === 'ar' ? (c.ar || _td(c.fr)) : _td(c.fr);
        return `
        <button type="button" class="pal-item" data-hex="${esc(c.hex)}" onclick="copyText(this.dataset.hex, '${esc(_t('about.copiedColor'))}' + this.dataset.hex)">
          <div class="pal-circle" style="background:${esc(c.hex)};${c.hex.toUpperCase() === '#FBF6F2' ? 'border-color:#ccc' : ''}"></div>
          <div class="pal-hex" dir="ltr">${esc(c.hex)}</div>
          <div class="pal-name">${esc(cname)}</div>
        </button>`;
      }).join('')}
      </div>
    </div>
    <div class="rv rv1">
      <div class="sec-label" style="margin-bottom:1.4rem">${esc(_t('about.typo'))}</div>
      <div class="type-block"><div class="type-label">${esc(_t('about.typoCinzel'))}</div><p style="font-family:var(--heading);font-size:1.35rem;letter-spacing:.06em" dir="ltr">Aa Bb Cc Dd 0123</p></div>
      <div class="type-block"><div class="type-label">${esc(_t('about.typoMont'))}</div><p style="font-family:var(--body);font-size:.9rem;font-weight:300;color:var(--text-muted)" dir="ltr">Light · Regular · Medium · SemiBold · Bold</p></div>
      <div class="type-block"><div class="type-label">${esc(_t('about.typoTaj'))}</div><p style="font-family:var(--ar);font-size:1.05rem;direction:rtl;text-align:${lang === 'ar' ? 'right' : 'left'};color:var(--text-muted)">${esc(_t('about.typoTajSample'))}</p></div>
    </div>`;
}

function rPacks() {
  document.getElementById('packs-grid').innerHTML = D.packs.map(p => `
    <div class="pack-card rv">
      <h3>${esc(p.emoji || '')} ${esc(_td(p.title))}</h3>
      <ul>${(p.items || []).map(it => `<li>${esc(_td(it))}</li>`).join('')}</ul>
      <button type="button" class="btn btn-dark btn-sm" data-preselect="${esc(p.devisKey || 'Pack complet')}" onclick="goDevisWithService(this.dataset.preselect)">${esc(_t('packs.btn'))}</button>
    </div>`).join('');
}

function rContactInfo() {
  const c = D.contact;
  const ig = c.instagram.replace('@', '');
  document.getElementById('contact-info').innerHTML = `
    <h3>${esc(_t('contact.cardH3'))}</h3>
    <p class="sub">${esc(_t('contact.cardSub'))}</p>
    <div class="c-item">${SVG.mail}<div><div class="c-label">${esc(_t('contact.email'))}</div><div class="c-value"><a href="mailto:${esc(c.email)}">${esc(c.email)}</a></div></div></div>
    <div class="c-item">${SVG.ig}<div><div class="c-label">Instagram</div><div class="c-value"><a href="https://instagram.com/${esc(ig)}" target="_blank" rel="noopener noreferrer" dir="ltr">${esc(c.instagram)}</a></div></div></div>
    <div class="c-item">${SVG.fb}<div><div class="c-label">Facebook</div><div class="c-value"><a href="https://facebook.com/${esc(c.facebook)}" target="_blank" rel="noopener noreferrer" dir="ltr">${esc(c.facebook)}</a></div></div></div>
    <div class="c-item">${SVG.tik}<div><div class="c-label">TikTok</div><div class="c-value"><a href="https://tiktok.com/${esc(c.tiktok)}" target="_blank" rel="noopener noreferrer" dir="ltr">${esc(c.tiktok)}</a></div></div></div>
    <div class="c-item">${SVG.phone}<div><div class="c-label">${esc(_t('contact.phoneLbl'))}</div><div class="c-value"><a href="tel:${esc(c.phone.replace(/\s/g, ''))}">${esc(c.phone)}</a></div></div></div>
    <div class="c-item">${SVG.map}<div><div class="c-label">${esc(_t('contact.locLbl'))}</div><div class="c-value">${esc(_t('contact.remote'))}</div></div></div>
    <div class="loc-note">📍 ${esc(_td(c.location))}</div>
    <div style="margin-top:1.4rem;display:flex;flex-direction:column;gap:.65rem">
      <button type="button" class="btn btn-dark btn-sm" style="width:100%" onclick="goPage('devis')">${esc(_t('contact.btnForm'))}</button>
      <button type="button" class="btn btn-wa btn-sm" style="width:100%" onclick="openWA()">${SVG.wa}${esc(_t('contact.btnWa'))}</button>
    </div>`;
}

function rFooter() {
  const c = D.contact, f = D.footer;
  const logo = safeUrl(D.logoUrl) || defaults().logoUrl;
  const aboutPreview = _td(D.about.text).substring(0, 125);
  document.getElementById('footer').innerHTML = `
    <div class="footer-top">
      <div class="footer-inner">
        <div class="footer-brand">
          <img src="${logo}" alt="${esc(D.company)}">
          <h3>${esc(D.company)}</h3>
          <div class="tagline" dir="ltr" style="text-align:${_lang() === 'ar' ? 'right' : 'left'}">${esc(f.tagline)}</div>
          <p>${esc(aboutPreview)}...</p>
        </div>
        <div class="footer-col">
          <h4>${esc(_t('footer.nav'))}</h4>
          <ul>
            <li><a onclick="goPage('home')">${esc(_t('nav.home'))}</a></li>
            <li><a onclick="goPage('about')">${esc(_t('nav.about'))}</a></li>
            <li><a onclick="goPage('services')">${esc(_t('nav.services'))}</a></li>
            <li><a onclick="goPage('portfolio')">${esc(_t('nav.portfolio'))}</a></li>
            <li><a onclick="goPage('devis')">${esc(_t('nav.devis'))}</a></li>
            <li><a onclick="goPage('contact')">${esc(_t('nav.contact'))}</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4>${esc(_t('footer.contact'))}</h4>
          <ul>
            <li><a href="mailto:${esc(c.email)}">${esc(c.email)}</a></li>
            <li><a href="https://instagram.com/${esc(c.instagram.replace('@', ''))}" target="_blank" rel="noopener noreferrer">Instagram</a></li>
            <li><a href="https://facebook.com/${esc(c.facebook)}" target="_blank" rel="noopener noreferrer">Facebook</a></li>
            <li><a href="https://tiktok.com/${esc(c.tiktok)}" target="_blank" rel="noopener noreferrer">TikTok</a></li>
            <li><a href="tel:${esc(c.phone.replace(/\s/g, ''))}">${esc(c.phone)}</a></li>
          </ul>
        </div>
      </div>
    </div>
    <div class="footer-bottom">
      <div class="footer-bottom-inner">
        <p dir="ltr">${esc(f.copyright)}</p>
        <div class="footer-bottom-links">
          <a onclick="goPage('devis')">${esc(_t('footer.devis'))}</a>
          <a onclick="window.scrollTo({top:0,behavior:'smooth'})">${esc(_t('footer.top'))}</a>
        </div>
      </div>
    </div>
    <div class="footer-botanical">
      <svg width="300" height="300" viewBox="0 0 300 300" fill="none">
        <path d="M280 300C280 300 260 240 220 200C180 160 140 170 120 190C100 210 110 250 130 270C150 290 200 280 220 260" stroke="white" stroke-width="1"/>
        <ellipse cx="180" cy="210" rx="35" ry="14" transform="rotate(-35 180 210)" stroke="white" stroke-width=".7"/>
        <ellipse cx="230" cy="240" rx="30" ry="12" transform="rotate(-25 230 240)" stroke="white" stroke-width=".7"/>
      </svg>
    </div>`;
}

function rWAFloat() {
  const f = document.getElementById('wa-float');
  f.href = getWAUrl(_t('wa.default'));
  f.innerHTML = SVG.wa;
}

let io;
function initIO() {
  if (io) io.disconnect();
  io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('vis'); io.unobserve(en.target); }
    });
  }, { threshold: .08, rootMargin: '0px 0px -25px 0px' });
  document.querySelectorAll('.rv:not(.vis)').forEach(el => io.observe(el));
}

window.addEventListener('scroll', () => {
  document.getElementById('nav').classList.toggle('scrolled', window.scrollY > 50);
});

document.addEventListener('DOMContentLoaded', () => {
  renderAll();
  renderDevis();
  checkHash();
  loadPublicSiteSettings();
});
