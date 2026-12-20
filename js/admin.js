const PW = 'Thew2026';
let authed = false;

function checkHash() {
  const h = (window.location.hash || '').replace('#', '').toLowerCase();
  if (h === 'admin') {
    document.getElementById('adm-overlay').classList.add('open');
    document.body.style.overflow = 'hidden';
    if (!authed) {
      document.getElementById('a-login').style.display = 'flex';
      document.getElementById('a-dash').classList.remove('show');
    } else {
      showDash();
    }
  } else {
    document.getElementById('adm-overlay').classList.remove('open');
    document.body.style.overflow = '';
    if (PAGES.includes(h)) goPage(h, false);
  }
}

window.addEventListener('hashchange', checkHash);
document.getElementById('pw-btn').onclick = tryLogin;
document.getElementById('pw-in').addEventListener('keydown', e => {
  if (e.key === 'Enter') tryLogin();
});

function tryLogin() {
  if (document.getElementById('pw-in').value === PW) {
    authed = true;
    document.getElementById('pw-in').value = '';
    showDash();
  } else {
    const err = document.getElementById('pw-err');
    err.style.display = 'block';
    document.getElementById('pw-in').value = '';
    setTimeout(() => err.style.display = 'none', 3000);
  }
}

function showDash() {
  document.getElementById('a-login').style.display = 'none';
  document.getElementById('a-dash').classList.add('show');
  buildNav();
  goSec('req');
}

function closeAdm() {
  window.location.hash = '#home';
  authed = false;
  document.getElementById('a-dash').classList.remove('show');
  document.getElementById('a-login').style.display = 'flex';
  document.getElementById('a-side').classList.remove('open');
  document.getElementById('adm-backdrop').classList.remove('open');
  renderAll();
}

document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && window.location.hash === '#admin') closeAdm();
});

const NAV = [
  { id: 'req', label: 'Demandes', icon: 'inbox' },
  { id: 'gen', label: 'Général', icon: 'gear' },
  { id: 'hdr', label: 'Hero', icon: 'star' },
  { id: 'srv', label: 'Services', icon: 'building' },
  { id: 'why', label: 'Pourquoi nous', icon: 'award' },
  { id: 'proc', label: 'Processus', icon: 'grid' },
  { id: 'test', label: 'Témoignages', icon: 'msg' },
  { id: 'faq', label: 'FAQ', icon: 'file' },
  { id: 'ab', label: 'À Propos', icon: 'eye' },
  { id: 'val', label: 'Valeurs', icon: 'heart' },
  { id: 'kw', label: 'Mots-clés', icon: 'layers' },
  { id: 'logo', label: 'Logos', icon: 'star' },
  { id: 'col', label: 'Couleurs', icon: 'home' },
  { id: 'pk', label: 'Packs', icon: 'cube' },
  { id: 'ct', label: 'Contact', icon: 'mail' }
];

function buildNav(activeId = 'req') {
  const reqCount = loadRequests().filter(r => r.status === 'new').length;
  const ul = document.getElementById('s-nav');
  ul.innerHTML = NAV.map(n => `
    <li>
      <a href="#" data-s="${n.id}" class="${n.id === activeId ? 'on' : ''}">
        ${SVG[n.icon]}${n.label}
        ${n.id === 'req' && reqCount ? `<span class="nav-badge">${reqCount}</span>` : ''}
      </a>
    </li>`).join('') + `<li class="lo"><a href="#" id="lo-btn">${SVG.logout}Retour au site</a></li>`;
  ul.querySelectorAll('a[data-s]').forEach(a => {
    a.onclick = e => {
      e.preventDefault();
      ul.querySelectorAll('a').forEach(x => x.classList.remove('on'));
      a.classList.add('on');
      document.getElementById('a-side').classList.remove('open');
      document.getElementById('adm-backdrop').classList.remove('open');
      goSec(a.dataset.s);
    };
  });
  document.getElementById('lo-btn').onclick = e => { e.preventDefault(); closeAdm(); };
}

document.getElementById('mob-menu').onclick = () => {
  document.getElementById('a-side').classList.toggle('open');
  document.getElementById('adm-backdrop').classList.toggle('open');
};

document.getElementById('adm-backdrop').onclick = () => {
  document.getElementById('a-side').classList.remove('open');
  document.getElementById('adm-backdrop').classList.remove('open');
};

function v(id) { return (document.getElementById(id) || {}).value?.trim() || ''; }
function mkI(l, val, id) { return `<div class="fg"><label>${l}</label><input id="${id}" value="${esc(val)}"></div>`; }
function mkT(l, val, id, r = 4) { return `<div class="fg"><label>${l}</label><textarea id="${id}" rows="${r}">${esc(val)}</textarea></div>`; }

function renderRequestsSec() {
  const list = loadRequests();
  if (!list.length) {
    return `<h2>Demandes reçues (Formulaire)</h2>
      <p class="sub-h">الطلبات المسجلة من المتصفح الحالي</p>
      <div class="se" style="text-align:center;padding:3rem 1.5rem;color:var(--text-muted)">
        لا توجد طلبات مسجلة في هذا المتصفح حالياً. يمكنك اختبار الاستبيان من الرابط <strong>#devis</strong>.
      </div>`;
  }
  return `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:1rem;margin-bottom:1.2rem">
      <div>
        <h2>Demandes reçues (${list.length})</h2>
        <p class="sub-h" style="margin-bottom:0">إدارة الطلبات المرسلة عبر استمارة الموقع في هذا المتصفح</p>
      </div>
      <button type="button" class="bsv" onclick="exportRequestsCSV()">تصدير CSV</button>
    </div>
    ${list.map((r, i) => `
      <div class="req-card">
        <div class="req-top">
          <div>
            <div class="req-title">${esc(r.fullName)} — <span dir="ltr" style="color:var(--taupe-dark);font-size:.82rem">${esc(r.id)}</span></div>
            <div class="req-meta">${new Date(r.createdAt).toLocaleString('ar-DZ')} · ${esc(r.commPref)}</div>
          </div>
          <select class="req-status" onchange="updateReqStatus(${i}, this.value)">
            <option value="new" ${r.status === 'new' ? 'selected' : ''}>جديد</option>
            <option value="review" ${r.status === 'review' ? 'selected' : ''}>قيد المراجعة</option>
            <option value="done" ${r.status === 'done' ? 'selected' : ''}>تم الرد</option>
          </select>
        </div>
        <div class="req-grid">
          <div><strong>الهاتف:</strong> <span dir="ltr">${esc(r.phone)}</span></div>
          <div><strong>البريد:</strong> <span dir="ltr">${esc(r.email || '—')}</span></div>
          <div><strong>الصفة:</strong> ${esc(r.clientRole)}</div>
          <div><strong>نوع المشروع:</strong> <span dir="ltr">${esc(r.projectType)}</span></div>
          <div><strong>الموقع:</strong> ${esc(r.location)}</div>
          <div><strong>الوضعية:</strong> ${esc(r.projectStatus)}</div>
          <div><strong>الخدمات:</strong> ${esc((r.services || []).join(' • '))}</div>
          <div><strong>النطاق:</strong> ${esc(r.serviceScope)}</div>
          <div><strong>الوثائق:</strong> ${esc(r.hasDocs)} ${r.files?.length ? `(${esc(r.files.join('، '))})` : ''}</div>
          <div><strong>موعد البدء / الأجل:</strong> ${esc(r.startWhen)} · ${esc(r.deadline)}</div>
          <div><strong>المصدر:</strong> ${esc(r.source)}</div>
        </div>
        <div class="req-desc"><strong>شرح الطلب:</strong> ${esc(r.description)}</div>
        <div class="req-actions">
          <a class="btn btn-wa btn-sm" style="font-family:var(--ar);letter-spacing:0;text-transform:none" href="https://wa.me/${formatClientWA(r.phone)}?text=${encodeURIComponent(`مرحباً ${r.fullName}، معكم فريق THE W Architecture & Design بخصوص طلبكم رقم ${r.id}.`)}" target="_blank" rel="noopener noreferrer">رد عبر WhatsApp</a>
          <button type="button" class="brst" style="padding:.45rem 1rem" onclick="deleteReq(${i})">حذف</button>
        </div>
      </div>`).join('')}`;
}

function updateReqStatus(i, status) {
  const list = loadRequests();
  if (list[i]) { list[i].status = status; saveRequests(list); buildNav('req'); toast('تم تحديث الحالة'); }
}

function deleteReq(i) {
  if (!confirm('حذف هذا الطلب نهائياً؟')) return;
  const list = loadRequests();
  list.splice(i, 1);
  saveRequests(list);
  buildNav('req');
  goSec('req');
  toast('تم حذف الطلب');
}

function exportRequestsCSV() {
  const list = loadRequests();
  const headers = ['ID', 'Date', 'Status', 'Full Name', 'Phone', 'Email', 'Role', 'Project Type', 'Location', 'Project Status', 'Services', 'Scope', 'Description', 'Documents', 'Files', 'Start', 'Deadline', 'Preferred Contact', 'Source'];
  const q = x => `"${String(x ?? '').replace(/"/g, '""')}"`;
  const rows = list.map(r => [
    r.id, r.createdAt, r.status, r.fullName, r.phone, r.email, r.clientRole, r.projectType, r.location,
    r.projectStatus, (r.services || []).join(' | '), r.serviceScope, r.description, r.hasDocs,
    (r.files || []).join(' | '), r.startWhen, r.deadline, r.commPref, r.source
  ].map(q).join(','));
  const csv = '\uFEFF' + [headers.map(q).join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'the-w-demandes.csv'; a.click();
  URL.revokeObjectURL(url);
  toast('تم تصدير ملف CSV');
}

function goSec(id) {
  const m = document.getElementById('a-main');
  const S = {
    req: () => renderRequestsSec(),
    gen: () => `<h2>Général</h2><p class="sub-h">Paramètres principaux</p>${mkI('Nom entreprise', D.company, 'e-c')}${mkI('Slogan', D.slogan, 'e-s')}${mkI('URL Logo', D.logoUrl, 'e-l')}${mkI('Numéro WhatsApp (sans +)', D.whatsapp, 'e-wa-num')}<div class="fbtns"><button type="button" class="bsv" onclick="sGen()">Enregistrer</button><button type="button" class="brst" onclick="if(confirm('Réinitialiser tout?'))rst()">Réinitialiser</button></div>`,
    hdr: () => `<h2>Hero</h2><p class="sub-h">Bannière d'accueil</p>${mkI('Titre', D.hero.title, 'e-ht')}${mkI('Sous-titre', D.hero.subtitle, 'e-hs')}${mkI('Bouton Portfolio', D.hero.cta1, 'e-hc1')}${mkI('Bouton Formulaire', D.hero.cta2, 'e-hc2')}${mkI('Image fond (URL)', D.hero.bg, 'e-hb')}<div class="fbtns"><button type="button" class="bsv" onclick="sHdr()">Enregistrer</button></div>`,
    srv: () => `<h2>Services</h2><p class="sub-h">6 services</p>${D.services.map((s, i) => `<div class="se"><h4>Service ${i + 1}</h4><div class="fr">${mkI('Titre', s.title, `e-st${i}`)}${mkI('Titre AR', s.ar, `e-sa${i}`)}</div>${mkI('Icône', s.icon, `e-si${i}`)}${mkT('Description', s.desc, `e-sd${i}`, 3)}${mkT('Sous-services (un par ligne)', s.items.join('\n'), `e-sl${i}`, 5)}</div>`).join('')}<div class="fbtns"><button type="button" class="bsv" onclick="sSrv()">Enregistrer</button></div>`,
    why: () => `<h2>Pourquoi nous</h2>${D.whyUs.map((w, i) => `<div class="se"><h4>${i + 1}</h4><div class="fr">${mkI('Titre', w.title, `e-wt${i}`)}${mkI('Icône', w.icon, `e-wi${i}`)}</div>${mkI('Description', w.desc, `e-wd${i}`)}</div>`).join('')}<div class="fbtns"><button type="button" class="bsv" onclick="sWhy()">Enregistrer</button></div>`,
    proc: () => `<h2>Processus</h2>${D.process.map((p, i) => mkI(`Étape ${i + 1}`, p.title + ' ||| ' + p.desc, `e-p${i}`)).join('')}<p style="font-size:.68rem;color:var(--taupe-dark)">Format: Titre ||| Description</p><div class="fbtns"><button type="button" class="bsv" onclick="sProc()">Enregistrer</button></div>`,
    test: () => `<h2>Témoignages</h2>${D.testimonials.map((t, i) => `<div class="se"><h4>Témoignage ${i + 1}</h4><div class="fr">${mkI('Nom', t.name, `e-tn${i}`)}${mkI('Rôle', t.role, `e-tr${i}`)}</div>${mkI('Étoiles (1-5)', t.stars, `e-ts${i}`)}${mkT('Texte', t.text, `e-tx${i}`, 3)}</div>`).join('')}<div class="fbtns"><button type="button" class="bsv" onclick="sTest()">Enregistrer</button></div>`,
    faq: () => `<h2>FAQ</h2>${D.faq.map((f, i) => `<div class="se"><h4>Q${i + 1}</h4>${mkI('Question', f.q, `e-fq${i}`)}${mkT('Réponse', f.a, `e-fa${i}`, 3)}</div>`).join('')}<div class="fbtns"><button type="button" class="bsv" onclick="sFaq()">Enregistrer</button></div>`,
    ab: () => `<h2>À Propos</h2>${mkT('Texte', D.about.text, 'e-at')}${mkT('Mission', D.about.mission, 'e-am', 3)}${mkT('Vision', D.about.vision, 'e-av', 3)}<div class="fbtns"><button type="button" class="bsv" onclick="sAb()">Enregistrer</button></div>`,
    val: () => `<h2>Valeurs</h2>${D.values.map((vl, i) => `<div class="fr">${mkI(`V${i + 1} Titre`, vl.title, `e-vt${i}`)}${mkI('Icône', vl.icon, `e-vi${i}`)}</div>`).join('')}<div class="fbtns"><button type="button" class="bsv" onclick="sVal()">Enregistrer</button></div>`,
    kw: () => `<h2>Mots-clés</h2>${mkT('Un par ligne', D.keywords.join('\n'), 'e-kw', 8)}<div class="fbtns"><button type="button" class="bsv" onclick="sKw()">Enregistrer</button></div>`,
    logo: () => { const L = D.logos; return `<h2>Logos</h2>${mkI('Principal titre', L.principal.title, 'e-lpt')}${mkI('Principal URL', L.principal.url, 'e-lpu')}${mkI('Secondaire titre', L.secondary.title, 'e-lst')}${mkI('Secondaire URL', L.secondary.url, 'e-lsu')}${mkI('Icônes titre', L.icons.title, 'e-lit')}${mkT('Icônes URLs', L.icons.urls.join('\n'), 'e-liu')}${mkI('Mono titre', L.mono.title, 'e-lmt')}${mkT('Mono URLs', L.mono.urls.join('\n'), 'e-lmu')}<div class="fbtns"><button type="button" class="bsv" onclick="sLogos()">Enregistrer</button></div>`; },
    col: () => `<h2>Couleurs</h2>${D.palette.map((c, i) => `<div class="fr" style="align-items:end"><div class="fg"><label>Nom</label><input id="e-cf${i}" value="${esc(c.fr)}"></div><div class="fg"><label>Hex</label><div style="display:flex;gap:.4rem;align-items:center"><input type="color" value="${esc(c.hex)}" style="width:42px;height:36px;padding:2px;border:1px solid var(--beige);border-radius:4px" onchange="document.getElementById('e-ch${i}').value=this.value"><input id="e-ch${i}" value="${esc(c.hex)}"></div></div></div>`).join('')}<div class="fbtns"><button type="button" class="bsv" onclick="sCol()">Enregistrer</button></div>`,
    pk: () => `<h2>Packs</h2>${D.packs.map((p, i) => `<div class="se"><h4>Pack ${i + 1}</h4><div class="fr">${mkI('Titre', p.title, `e-pt${i}`)}${mkI('Emoji', p.emoji || '', `e-pe${i}`)}</div>${mkT('Items (un par ligne)', p.items.join('\n'), `e-pi${i}`, 4)}</div>`).join('')}<div class="fbtns"><button type="button" class="bsv" onclick="sPk()">Enregistrer</button></div>`,
    ct: () => { const c = D.contact; return `<h2>Contact</h2>${mkI('Email', c.email, 'e-em')}${mkI('Instagram', c.instagram, 'e-ig')}${mkI('Facebook', c.facebook, 'e-fb')}${mkI('TikTok', c.tiktok, 'e-tk')}${mkI('Téléphone', c.phone, 'e-ph')}${mkT('Message localisation', c.location, 'e-loc', 3)}${mkI('Copyright', D.footer.copyright, 'e-fc')}${mkI('Tagline', D.footer.tagline, 'e-ft')}<div class="fbtns"><button type="button" class="bsv" onclick="sCt()">Enregistrer</button></div>`; }
  };
  m.innerHTML = S[id] ? S[id]() : '';
}

function sGen() {
  D.company = v('e-c'); D.slogan = v('e-s'); D.logoUrl = v('e-l');
  const w = cleanDigits(v('e-wa-num'));
  if (w) D.whatsapp = w;
  save(D); renderAll(); toast('Paramètres enregistrés');
}
function sHdr() { D.hero = { title: v('e-ht'), subtitle: v('e-hs'), cta1: v('e-hc1'), cta2: v('e-hc2'), bg: v('e-hb') }; save(D); renderAll(); toast('Hero enregistré'); }
function sSrv() {
  D.services.forEach((s, i) => {
    s.title = v(`e-st${i}`); s.ar = v(`e-sa${i}`); s.icon = v(`e-si${i}`);
    s.desc = v(`e-sd${i}`); s.items = v(`e-sl${i}`).split('\n').map(x => x.trim()).filter(Boolean);
  });
  save(D); renderAll(); toast('Services enregistrés');
}
function sWhy() {
  D.whyUs.forEach((w, i) => { w.title = v(`e-wt${i}`); w.icon = v(`e-wi${i}`); w.desc = v(`e-wd${i}`); });
  save(D); renderAll(); toast('Enregistré');
}
function sProc() {
  D.process.forEach((p, i) => {
    const parts = v(`e-p${i}`).split('|||').map(x => x.trim());
    p.title = parts[0] || ''; p.desc = parts[1] || '';
  });
  save(D); renderAll(); toast('Processus enregistré');
}
function sTest() {
  D.testimonials.forEach((t, i) => {
    t.name = v(`e-tn${i}`); t.role = v(`e-tr${i}`);
    t.stars = parseInt(v(`e-ts${i}`), 10) || 5; t.text = v(`e-tx${i}`);
  });
  save(D); renderAll(); toast('Témoignages enregistrés');
}
function sFaq() {
  D.faq.forEach((f, i) => { f.q = v(`e-fq${i}`); f.a = v(`e-fa${i}`); });
  save(D); renderAll(); toast('FAQ enregistrée');
}
function sAb() { D.about = { text: v('e-at'), mission: v('e-am'), vision: v('e-av') }; save(D); renderAll(); toast('À Propos enregistré'); }
function sVal() {
  D.values.forEach((vl, i) => { vl.title = v(`e-vt${i}`); vl.icon = v(`e-vi${i}`); });
  save(D); renderAll(); toast('Valeurs enregistrées');
}
function sKw() { D.keywords = v('e-kw').split('\n').map(x => x.trim()).filter(Boolean); save(D); renderAll(); toast('Mots-clés enregistrés'); }
function sLogos() {
  D.logos.principal = { title: v('e-lpt'), url: v('e-lpu') };
  D.logos.secondary = { title: v('e-lst'), url: v('e-lsu') };
  D.logos.icons = { title: v('e-lit'), urls: v('e-liu').split('\n').map(x => x.trim()).filter(Boolean) };
  D.logos.mono = { title: v('e-lmt'), urls: v('e-lmu').split('\n').map(x => x.trim()).filter(Boolean) };
  save(D); renderAll(); toast('Logos enregistrés');
}
function sCol() {
  D.palette.forEach((c, i) => { c.fr = v(`e-cf${i}`); c.hex = v(`e-ch${i}`); });
  save(D); renderAll(); toast('Couleurs enregistrées');
}
function sPk() {
  D.packs.forEach((p, i) => {
    p.title = v(`e-pt${i}`); p.emoji = v(`e-pe${i}`);
    p.items = v(`e-pi${i}`).split('\n').map(x => x.trim()).filter(Boolean);
  });
  save(D); renderAll(); toast('Packs enregistrés');
}
function sCt() {
  D.contact = {
    email: v('e-em'), instagram: v('e-ig'), facebook: v('e-fb'),
    tiktok: v('e-tk'), phone: v('e-ph'), location: v('e-loc')
  };
  D.footer = { copyright: v('e-fc'), tagline: v('e-ft') };
  save(D); renderAll(); toast('Contact enregistré');
}
