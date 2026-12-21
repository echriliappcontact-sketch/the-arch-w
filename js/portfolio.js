/* =====================================================================
   THE W ARCHITECTURE & DESIGN — REAL PORTFOLIO + BEFORE/AFTER SLIDER
   Synced with Firebase Firestore (portfolio_projects) & Supabase Storage
   ===================================================================== */

const PF_STORAGE_KEY = 'tw_portfolio_cache';

const PF_CATEGORIES = [
  { id: 'villa', label: 'Villa & Maison', ar: 'فيلات ومنازل', en: 'Villa & House', devis: 'Conception architecturale' },
  { id: 'interieur', label: 'Design Intérieur', ar: 'تصميم داخلي', en: 'Interior Design', devis: 'Design intérieur' },
  { id: 'facade', label: 'Façades & Extérieur', ar: 'واجهات وخارجي', en: 'Façades & Exterior', devis: 'Design extérieur & Façades' },
  { id: 'landscape', label: 'Landscape', ar: 'حدائق ومناظر طبيعية', en: 'Landscape', devis: 'Landscape' },
  { id: 'renovation', label: 'Rénovation', ar: 'تجديد وترميم', en: 'Renovation', devis: 'Rénovation & Réaménagement' },
  { id: 'commercial', label: 'Commercial', ar: 'تجاري ومكاتب', en: 'Commercial', devis: 'Design intérieur' },
  { id: '3d', label: 'Visualisation 3D', ar: 'تصورات 3D', en: '3D Visualization', devis: 'Modélisation 3D & Rendu' }
];

function getPfCatMeta(id) {
  return PF_CATEGORIES.find(c => c.id === id) || PF_CATEGORIES[0];
}

function loadPfCache() {
  try {
    const raw = JSON.parse(localStorage.getItem(PF_STORAGE_KEY) || '[]');
    return Array.isArray(raw) ? raw : [];
  } catch { return []; }
}

function savePfCache(list) {
  try { localStorage.setItem(PF_STORAGE_KEY, JSON.stringify(list)); } catch {}
}

function sortPfProjects(list) {
  return [...(list || [])].sort((a, b) => {
    const oa = Number.isFinite(Number(a.order)) ? Number(a.order) : 999;
    const ob = Number.isFinite(Number(b.order)) ? Number(b.order) : 999;
    if (oa !== ob) return oa - ob;
    return String(b.clientCreatedAt || '').localeCompare(String(a.clientCreatedAt || ''));
  });
}

function hasBA(p) {
  return Boolean(safeUrl(p?.beforeImage) && safeUrl(p?.afterImage));
}

function getPfCover(p) {
  return safeUrl(p?.coverImage) || safeUrl(p?.afterImage) || safeUrl(p?.beforeImage) || (Array.isArray(p?.gallery) ? safeUrl(p.gallery[0]) : '');
}

let pfPublicProjects = sortPfProjects(loadPfCache().filter(p => p.status === 'published'));
let pfAdminProjects = sortPfProjects(loadPfCache());
let pfUnsubscribeAdmin = null;
let pfCloudLoadError = '';
let pfPublicLoaded = false;

let pfFilter = 'all';
let pfOnlyBA = false;
let pfModalProjectId = null;
let pfModalMediaTab = 'ba';
let pfModalGalleryIdx = 0;

// Admin state
let pfAdminFilter = 'all';
let pfAdminSearch = '';
let pfEditing = null;
let pfEditorSaving = false;

/* ---------- BEFORE / AFTER COMPONENT ---------- */
function renderBASliderHTML(p, extraClass = '') {
  const bef = safeUrl(p.beforeImage);
  const aft = safeUrl(p.afterImage);
  if (!bef || !aft) return '';
  const _tpf = k => (typeof twUI === 'function' ? twUI(k) : k);
  const bLbl = (!p.beforeLabel || p.beforeLabel === 'Avant • قبل') ? _tpf('pf.baDefaultBefore') : p.beforeLabel;
  const aLbl = (!p.afterLabel || p.afterLabel === 'Après • بعد') ? _tpf('pf.baDefaultAfter') : p.afterLabel;
  return `
    <div class="ba-stage ${extraClass}" style="--pos:50%">
      <img class="ba-img ba-after" src="${esc(aft)}" alt="${esc(aLbl)}" draggable="false">
      <img class="ba-img ba-before" src="${esc(bef)}" alt="${esc(bLbl)}" draggable="false">
      <span class="ba-lbl ba-lbl-before">${esc(bLbl)}</span>
      <span class="ba-lbl ba-lbl-after">${esc(aLbl)}</span>
      <div class="ba-line"></div>
      <div class="ba-handle" aria-hidden="true">
        <svg viewBox="0 0 24 24"><polyline points="9 18 3 12 9 6"/><polyline points="15 6 21 12 15 18"/></svg>
      </div>
      <input type="range" min="0" max="100" value="50" class="ba-range"
        aria-label="مقارنة ${esc(bLbl)} و ${esc(aLbl)}"
        oninput="this.closest('.ba-stage').style.setProperty('--pos', this.value + '%')">
    </div>`;
}

/* ---------- PUBLIC STOREFRONT FETCH ---------- */
async function loadPublicPortfolio() {
  if (pfPublicLoaded) return;
  const fb = window.TWFirebase;
  if (!fb || !fb.isConfigured() || typeof fb.fetchPortfolioProjects !== 'function') return;
  pfPublicLoaded = true;
  try {
    const rows = await fb.fetchPortfolioProjects();
    pfPublicProjects = sortPfProjects(rows);
    if (typeof authed === 'undefined' || !authed) {
      savePfCache(pfPublicProjects);
    }
    renderPortfolioViews();
  } catch (err) {
    console.warn('Portfolio public fetch failed:', err?.code || err);
  }
}

window.addEventListener('tw-firebase-ready', loadPublicPortfolio);

/* ---------- PUBLIC VIEWS (HOME + PORTFOLIO PAGE) ---------- */
function renderPfCardHTML(p) {
  const cat = getPfCatMeta(p.category);
  const cover = getPfCover(p);
  const isBA = hasBA(p);
  return `
    <button type="button" class="pf-card rv" data-id="${esc(p.id)}" onclick="openPortfolioModal(this.dataset.id)">
      <div class="pf-card-media">
        ${cover ? `<img src="${esc(cover)}" alt="${esc(p.title)}" loading="lazy">` : ''}
        <div class="pf-card-badges">
          <span class="pf-pill">${esc(typeof twPfCatLabel === 'function' ? twPfCatLabel(cat) : cat.label)}</span>
          ${isBA ? `<span class="pf-pill ba">${esc(typeof twUI === 'function' ? twUI('pf.baBadge') : 'Avant / Après')}</span>` : ''}
        </div>
        <span class="pf-card-overlay-cta">${esc(typeof twUI === 'function' ? twUI('pf.viewProject') : 'Voir le projet →')}</span>
      </div>
      <div class="pf-card-body">
        <h3>${esc(p.title)}</h3>
        ${p.subtitle ? `<div class="pf-card-sub">${esc(p.subtitle)}</div>` : ''}
        <div class="pf-card-meta">
          ${p.location ? `<span>📍 ${esc(p.location)}</span>` : ''}
          ${p.area ? `<span>📐 ${esc(p.area)}</span>` : ''}
          ${p.year ? `<span>${esc(p.year)}</span>` : ''}
        </div>
      </div>
    </button>`;
}

function renderHomePortfolio() {
  const slot = document.getElementById('home-portfolio-slot');
  if (!slot) return;
  const list = pfPublicProjects;
  if (!list.length) {
    slot.innerHTML = `
      <div class="portfolio-soon rv" id="portfolio-block">
        <div class="icon-big"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg></div>
        <h2>${esc(typeof twUI === 'function' ? twUI('pf.soonH2') : 'Nos projets arrivent bientôt')}</h2>
        <p>${esc(typeof twUI === 'function' ? twUI('pf.soonP') : '')}</p>
        <button type="button" class="btn btn-dark" onclick="goPage('devis')">${esc(typeof twUI === 'function' ? twUI('pf.soonBtn') : 'Soumettre mon projet')}</button>
      </div>`;
    return;
  }

  const featuredBA = list.find(p => p.featured && hasBA(p)) || list.find(p => hasBA(p));
  const featured = list.filter(p => p.featured);
  const gridSource = (featured.length ? featured : list).filter(p => !featuredBA || p.id !== featuredBA.id).slice(0, 3);
  const catSpot = featuredBA ? getPfCatMeta(featuredBA.category) : null;

  slot.innerHTML = `
    <span class="sec-label rv">${esc(typeof twUI === 'function' ? twUI('pf.label') : 'Réalisations')}</span>
    <h2 class="sec-title rv">${esc(typeof twUI === 'function' ? twUI('pf.homeTitle') : 'Notre Portfolio')}</h2>
    <div class="sec-rule rv"><span></span></div>
    ${featuredBA ? `
      <div class="pf-home-spotlight rv">
        <div>
          ${renderBASliderHTML(featuredBA)}
          <div class="pf-home-spot-hint">${esc(typeof twUI === 'function' ? twUI('pf.baHint') : '')}</div>
        </div>
        <div class="pf-home-spot-copy">
          <span class="pf-cat-badge ba">${esc(typeof twPfCatLabel === 'function' ? twPfCatLabel(catSpot) : catSpot.label)} • ${esc(typeof twUI === 'function' ? twUI('pf.baBadge') : 'Avant / Après')}</span>
          <h3>${esc(featuredBA.title)}</h3>
          <div class="pf-meta-row">
            ${featuredBA.location ? `<span>📍 ${esc(featuredBA.location)}</span>` : ''}
            ${featuredBA.area ? `<span>📐 ${esc(featuredBA.area)}</span>` : ''}
            ${featuredBA.year ? `<span>${esc(featuredBA.year)}</span>` : ''}
          </div>
          <p>${esc((featuredBA.description || featuredBA.subtitle || '').slice(0, 240))}${(featuredBA.description || '').length > 240 ? '...' : ''}</p>
          <div style="display:flex;gap:.75rem;flex-wrap:wrap">
            <button type="button" class="btn btn-dark btn-sm" data-id="${esc(featuredBA.id)}" onclick="openPortfolioModal(this.dataset.id)">${esc(typeof twUI === 'function' ? twUI('pf.viewDetails') : 'Voir les détails')}</button>
            <button type="button" class="btn btn-outline-dark btn-sm" data-svc="${esc(featuredBA.devisService || catSpot.devis)}" onclick="goDevisWithService(this.dataset.svc)">${esc(typeof twUI === 'function' ? twUI('pf.similar') : 'Projet similaire')}</button>
          </div>
        </div>
      </div>` : ''}
    ${gridSource.length ? `<div class="pf-grid">${gridSource.map(renderPfCardHTML).join('')}</div>` : ''}
    <div style="text-align:center;margin-top:2.4rem" class="rv">
      <button type="button" class="btn btn-dark btn-sm" onclick="goPage('portfolio')">${esc(typeof twUI === 'function' ? twUI('pf.viewAll') : 'Voir tout le portfolio')} (${list.length})</button>
    </div>`;
}

function setPfFilter(cat) {
  pfFilter = cat;
  renderPortfolioPage();
}

function togglePfOnlyBA() {
  pfOnlyBA = !pfOnlyBA;
  renderPortfolioPage();
}

function renderPortfolioPage() {
  const slot = document.getElementById('portfolio-page-slot');
  if (!slot) return;
  const list = pfPublicProjects;

  if (!list.length) {
    slot.innerHTML = `
      <div class="portfolio-soon rv">
        <div class="icon-big"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg></div>
        <h2>${esc(typeof twUI === 'function' ? twUI('pf.soonH2') : 'Nos projets arrivent bientôt')}</h2>
        <p>${esc(typeof twUI === 'function' ? twUI('pf.soonP') : '')}</p>
        <div style="display:flex;gap:.8rem;justify-content:center;flex-wrap:wrap">
          <button type="button" class="btn btn-dark" onclick="goPage('devis')">${esc(typeof twUI === 'function' ? twUI('nav.devis') : 'Demander un devis')}</button>
          <button type="button" class="btn btn-outline-dark" onclick="openWA()">${esc(typeof twUI === 'function' ? twUI('nav.contact') : 'Contact')}</button>
        </div>
      </div>`;
    if (typeof initIO === 'function') setTimeout(initIO, 40);
    return;
  }

  const usedCats = PF_CATEGORIES.filter(c => list.some(p => p.category === c.id));
  const baCount = list.filter(hasBA).length;
  const filtered = list.filter(p => {
    if (pfFilter !== 'all' && p.category !== pfFilter) return false;
    if (pfOnlyBA && !hasBA(p)) return false;
    return true;
  });

  slot.innerHTML = `
    <div class="pf-filter-bar">
      <button type="button" class="pf-fbtn ${pfFilter === 'all' ? 'on' : ''}" onclick="setPfFilter('all')">${esc(typeof twUI === 'function' ? twUI('pf.all') : 'Tous')} (${list.length})</button>
      ${usedCats.map(c => {
        const cnt = list.filter(p => p.category === c.id).length;
        return `<button type="button" class="pf-fbtn ${pfFilter === c.id ? 'on' : ''}" onclick="setPfFilter('${c.id}')">${esc(typeof twPfCatLabel === 'function' ? twPfCatLabel(c) : c.label)} (${cnt})</button>`;
      }).join('')}
      ${baCount ? `<button type="button" class="pf-fbtn ba-toggle ${pfOnlyBA ? 'on' : ''}" onclick="togglePfOnlyBA()">${esc(typeof twUI === 'function' ? twUI('pf.baBadge') : 'Avant / Après')} (${baCount})</button>` : ''}
    </div>
    ${filtered.length
      ? `<div class="pf-grid">${filtered.map(renderPfCardHTML).join('')}</div>`
      : `<div class="pf-empty-state">${esc(typeof twUI === 'function' ? twUI('pf.noMatch') : '')} <button type="button" style="text-decoration:underline;background:none;border:none;cursor:pointer;font-weight:700;color:var(--dark)" onclick="pfFilter='all';pfOnlyBA=false;renderPortfolioPage()">${esc(typeof twUI === 'function' ? twUI('pf.showAll') : 'Afficher tout')}</button></div>`}`;
  if (typeof initIO === 'function') setTimeout(initIO, 40);
}

function renderPortfolioViews() {
  renderHomePortfolio();
  renderPortfolioPage();
  if (typeof initIO === 'function') setTimeout(initIO, 50);
}

/* ---------- PROJECT DETAIL MODAL ---------- */
function getProjectGalleryAll(p) {
  const arr = [];
  const push = u => { const s = safeUrl(u); if (s && !arr.includes(s)) arr.push(s); };
  push(p.coverImage);
  push(p.afterImage);
  push(p.beforeImage);
  if (Array.isArray(p.gallery)) p.gallery.forEach(push);
  return arr;
}

function openPortfolioModal(id) {
  const p = pfPublicProjects.find(x => x.id === id);
  if (!p) return;
  pfModalProjectId = id;
  pfModalMediaTab = hasBA(p) ? 'ba' : 'gallery';
  pfModalGalleryIdx = 0;
  renderPfModal();
  const m = document.getElementById('pf-modal');
  if (m) {
    m.classList.add('open');
    m.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
}

function closePortfolioModal() {
  const m = document.getElementById('pf-modal');
  if (m) {
    m.classList.remove('open');
    m.setAttribute('aria-hidden', 'true');
  }
  pfModalProjectId = null;
  if (window.location.hash.toLowerCase() !== '#admin') {
    document.body.style.overflow = '';
  }
}

function setPfModalTab(tab) {
  pfModalMediaTab = tab;
  renderPfModal();
}

function setPfGalleryIdx(idx) {
  pfModalGalleryIdx = idx;
  renderPfModal();
}

function navigatePfModal(dir) {
  if (!pfPublicProjects.length || !pfModalProjectId) return;
  const idx = pfPublicProjects.findIndex(x => x.id === pfModalProjectId);
  if (idx === -1) return;
  const nextIdx = (idx + dir + pfPublicProjects.length) % pfPublicProjects.length;
  openPortfolioModal(pfPublicProjects[nextIdx].id);
}

function requestSimilarProject(serviceName) {
  closePortfolioModal();
  if (typeof goDevisWithService === 'function') {
    goDevisWithService(serviceName);
  } else {
    goPage('devis');
  }
}

function renderPfModal() {
  const modal = document.getElementById('pf-modal');
  if (!modal || !pfModalProjectId) return;
  const p = pfPublicProjects.find(x => x.id === pfModalProjectId);
  if (!p) return;
  const cat = getPfCatMeta(p.category);
  const gallery = getProjectGalleryAll(p);
  const isBA = hasBA(p);
  const curImg = gallery[pfModalGalleryIdx] || gallery[0] || '';
  const targetSvc = p.devisService || cat.devis;

  modal.innerHTML = `
    <div class="pf-modal-dialog" role="dialog" aria-modal="true" aria-label="${esc(p.title)}">
      <button type="button" class="pf-modal-close" onclick="closePortfolioModal()" aria-label="إغلاق">×</button>
      <div class="pf-modal-scroll">
        ${(isBA && gallery.length) ? `
          <div class="pf-modal-tabs">
            <button type="button" class="pf-mtab ${pfModalMediaTab === 'ba' ? 'on' : ''}" onclick="setPfModalTab('ba')">${esc(typeof twUI === 'function' ? twUI('pf.tabBA') : 'Avant / Après')}</button>
            <button type="button" class="pf-mtab ${pfModalMediaTab === 'gallery' ? 'on' : ''}" onclick="setPfModalTab('gallery')">${esc(typeof twUI === 'function' ? twUI('pf.tabGallery') : 'Galerie')} (${gallery.length})</button>
          </div>` : ''}

        ${(pfModalMediaTab === 'ba' && isBA)
          ? `${renderBASliderHTML(p, 'tall')}<p style="text-align:center;font-size:.8rem;color:var(--taupe-dark);margin-top:.5rem">${esc(typeof twUI === 'function' ? twUI('pf.modalHint') : '')}</p>`
          : `
            <div class="pf-gallery-main">${curImg ? `<img src="${esc(curImg)}" alt="${esc(p.title)}">` : ''}</div>
            ${gallery.length > 1 ? `<div class="pf-gallery-thumbs">${gallery.map((u, i) => `<button type="button" class="pf-gthumb ${i === pfModalGalleryIdx ? 'on' : ''}" onclick="setPfGalleryIdx(${i})"><img src="${esc(u)}" alt=""></button>`).join('')}</div>` : ''}`}

        <div class="pf-modal-info">
          <div>
            <span class="pf-cat-badge ${isBA ? 'ba' : ''}">${esc(typeof twPfCatLabel === 'function' ? twPfCatLabel(cat) : cat.label)}</span>
            <h2>${esc(p.title)}</h2>
            ${p.subtitle ? `<div class="pf-modal-sub">${esc(p.subtitle)}</div>` : ''}
            ${p.description ? `<div class="pf-modal-desc">${esc(p.description)}</div>` : ''}
            ${Array.isArray(p.tags) && p.tags.length ? `<div class="pf-modal-tags">${p.tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>` : ''}
          </div>
          <div>
            <div class="pf-specs-card">
              ${p.location ? `<div class="pf-spec-row"><span>${esc(typeof twUI === 'function' ? twUI('pf.specLoc') : 'Localisation')}</span><strong>${esc(p.location)}</strong></div>` : ''}
              ${p.area ? `<div class="pf-spec-row"><span>${esc(typeof twUI === 'function' ? twUI('pf.specArea') : 'Surface')}</span><strong dir="ltr">${esc(p.area)}</strong></div>` : ''}
              ${p.year ? `<div class="pf-spec-row"><span>${esc(typeof twUI === 'function' ? twUI('pf.specYear') : 'Année')}</span><strong dir="ltr">${esc(p.year)}</strong></div>` : ''}
              ${p.clientType ? `<div class="pf-spec-row"><span>${esc(typeof twUI === 'function' ? twUI('pf.specCat') : 'Catégorie')}</span><strong>${esc(p.clientType)}</strong></div>` : ''}
              <div class="pf-spec-row"><span>${esc(typeof twUI === 'function' ? twUI('pf.specSvc') : 'Service')}</span><strong>${esc(typeof twOptLabel === 'function' ? twOptLabel(targetSvc) : targetSvc)}</strong></div>
              <div class="pf-modal-cta">
                <button type="button" class="btn btn-dark btn-sm" style="width:100%" data-svc="${esc(targetSvc)}" onclick="requestSimilarProject(this.dataset.svc)">${esc(typeof twUI === 'function' ? twUI('pf.reqSimilar') : 'Demander un projet similaire')}</button>
                <button type="button" class="btn btn-wa btn-sm" style="width:100%" onclick="openWA('${esc(typeof twUI === 'function' ? twUI('pf.waMsg') : 'Bonjour THE W: ')}${esc(p.title).replace(/'/g, '')}')">${esc(typeof twUI === 'function' ? twUI('pf.waConsult') : 'WhatsApp')}</button>
              </div>
            </div>
          </div>
        </div>
      </div>
      ${pfPublicProjects.length > 1 ? `
        <div class="pf-modal-nav">
          <button type="button" class="btn btn-outline-dark btn-sm" onclick="navigatePfModal(-1)">${esc(typeof twUI === 'function' ? twUI('pf.prev') : '← Précédent')}</button>
          <button type="button" class="btn btn-outline-dark btn-sm" onclick="navigatePfModal(1)">${esc(typeof twUI === 'function' ? twUI('pf.next') : 'Suivant →')}</button>
        </div>` : ''}
    </div>`;
}

document.addEventListener('click', e => {
  const m = document.getElementById('pf-modal');
  if (m && e.target === m) closePortfolioModal();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && pfModalProjectId) closePortfolioModal();
  if (pfModalProjectId && e.key === 'ArrowRight') navigatePfModal(1);
  if (pfModalProjectId && e.key === 'ArrowLeft') navigatePfModal(-1);
});

/* ---------- ADMIN REAL-TIME LISTENER ---------- */
function startPortfolioAdminListener() {
  const fb = window.TWFirebase;
  if (!fb || !fb.isConfigured() || typeof fb.subscribePortfolio !== 'function' || pfUnsubscribeAdmin) return;
  pfCloudLoadError = '';
  pfUnsubscribeAdmin = fb.subscribePortfolio(
    rows => {
      pfAdminProjects = sortPfProjects(rows);
      pfPublicProjects = sortPfProjects(rows.filter(p => p.status === 'published'));
      savePfCache(pfPublicProjects);
      pfCloudLoadError = '';
      renderPortfolioViews();
      if (typeof currentAdmSec !== 'undefined' && currentAdmSec === 'pf' && !pfEditing) {
        goSec('pf');
      }
    },
    err => {
      console.error('Portfolio admin listener error:', err);
      pfCloudLoadError = err?.code === 'permission-denied'
        ? 'تم رفض الوصول إلى portfolio_projects (permission-denied): حدّث قواعد Firestore Rules بإضافة قسم portfolio_projects ثم اضغط Publish.'
        : `تعذر تحميل المشاريع من Firestore (${err?.code || 'unknown'}).`;
      if (typeof currentAdmSec !== 'undefined' && currentAdmSec === 'pf') goSec('pf');
    }
  );
}

function stopPortfolioAdminListener() {
  if (pfUnsubscribeAdmin) { pfUnsubscribeAdmin(); pfUnsubscribeAdmin = null; }
}

/* ---------- ADMIN UI: LIST & EDITOR ---------- */
function pfBlankProject() {
  return {
    id: null,
    title: '',
    subtitle: '',
    category: 'villa',
    location: '',
    year: String(new Date().getFullYear()),
    area: '',
    clientType: 'B2C',
    status: 'published',
    featured: false,
    order: pfAdminProjects.length + 1,
    devisService: 'Conception architecturale',
    description: '',
    tags: [],
    coverImage: '',
    beforeImage: '',
    afterImage: '',
    beforeLabel: 'Avant • قبل',
    afterLabel: 'Après • بعد',
    gallery: [],
    clientCreatedAt: new Date().toISOString()
  };
}

function pfStartNewProject() {
  pfEditing = pfBlankProject();
  goSec('pf');
}

function pfEditProject(id) {
  const found = pfAdminProjects.find(x => x.id === id);
  if (!found) return;
  pfEditing = {
    ...pfBlankProject(),
    ...found,
    tags: Array.isArray(found.tags) ? [...found.tags] : [],
    gallery: Array.isArray(found.gallery) ? [...found.gallery] : []
  };
  goSec('pf');
}

function pfCancelEdit() {
  pfEditing = null;
  goSec('pf');
}

function pfStashEditorInputs() {
  if (!pfEditing) return;
  const g = id => document.getElementById(id);
  if (!g('pf-title')) return;
  pfEditing.title = g('pf-title').value;
  pfEditing.subtitle = g('pf-subtitle').value;
  pfEditing.category = g('pf-category').value;
  pfEditing.devisService = g('pf-devis-svc').value;
  pfEditing.location = g('pf-location').value;
  pfEditing.year = g('pf-year').value;
  pfEditing.area = g('pf-area').value;
  pfEditing.clientType = g('pf-client-type').value;
  pfEditing.order = Number(g('pf-order').value) || 1;
  pfEditing.status = g('pf-status').checked ? 'published' : 'draft';
  pfEditing.featured = Boolean(g('pf-featured').checked);
  pfEditing.description = g('pf-desc').value;
  pfEditing.beforeLabel = g('pf-before-lbl').value;
  pfEditing.afterLabel = g('pf-after-lbl').value;
}

function pfAddTag() {
  if (!pfEditing) return;
  pfStashEditorInputs();
  const inp = document.getElementById('pf-tag-new');
  const val = inp ? inp.value.trim() : '';
  if (!val) return;
  if (!pfEditing.tags.includes(val)) pfEditing.tags.push(val);
  goSec('pf');
}

function pfRemoveTag(idx) {
  if (!pfEditing) return;
  pfStashEditorInputs();
  pfEditing.tags.splice(idx, 1);
  goSec('pf');
}

function pfSetSlotProgress(slotKey, label, pct, errText = '') {
  const el = document.getElementById(`pf-up-${slotKey}`);
  if (!el) return;
  if (errText) { el.innerHTML = `<div class="img-up-err">⚠ ${esc(errText)}</div>`; return; }
  if (!label) { el.innerHTML = ''; return; }
  el.innerHTML = `<div class="img-up-prog"><div class="img-up-prog-top"><span>${esc(label)}</span><span>${pct}%</span></div><div class="img-up-prog-bar"><i style="width:${pct}%"></i></div></div>`;
}

async function pfUploadSingle(file, field, maxDim = 1600) {
  if (!pfEditing || !file) return;
  const fb = window.TWFirebase;
  if (!fb || !fb.isStorageConfigured()) {
    pfSetSlotProgress(field, '', 0, 'Supabase Storage غير مهيأ في js/firebase.js');
    return;
  }
  pfStashEditorInputs();
  try {
    pfSetSlotProgress(field, 'جاري ضغط ورفع الصورة...', 5);
    const meta = await fb.uploadSiteImage(file, 'portfolio', maxDim, pct => {
      pfSetSlotProgress(field, 'جاري الرفع إلى Supabase Storage...', pct);
    });
    pfEditing[field] = meta.url;
    if (field === 'afterImage' && !pfEditing.coverImage) pfEditing.coverImage = meta.url;
    toast('تم رفع الصورة بنجاح');
    goSec('pf');
  } catch (err) {
    console.error('Portfolio upload error:', err);
    pfSetSlotProgress(field, '', 0, typeof mapImgUploadErr === 'function' ? mapImgUploadErr(err) : 'تعذر رفع الصورة');
  }
}

function pfPickSingle(input, field, maxDim) {
  const f = input.files && input.files[0];
  input.value = '';
  if (f) pfUploadSingle(f, field, maxDim);
}

function pfClearSingle(field) {
  if (!pfEditing) return;
  pfStashEditorInputs();
  pfEditing[field] = '';
  goSec('pf');
}

async function pfUploadGallery(fileList) {
  if (!pfEditing) return;
  const files = Array.from(fileList || []);
  if (!files.length) return;
  const fb = window.TWFirebase;
  if (!fb || !fb.isStorageConfigured()) {
    pfSetSlotProgress('gallery', '', 0, 'Supabase Storage غير مهيأ في js/firebase.js');
    return;
  }
  pfStashEditorInputs();
  try {
    for (let i = 0; i < files.length; i++) {
      pfSetSlotProgress('gallery', `رفع الصورة ${i + 1} من ${files.length}...`, 0);
      const meta = await fb.uploadSiteImage(files[i], 'portfolio', 1600, pct => {
        pfSetSlotProgress('gallery', `رفع الصورة ${i + 1} من ${files.length}...`, pct);
      });
      pfEditing.gallery.push(meta.url);
    }
    toast(`تم رفع ${files.length} صورة إلى المعرض`);
    goSec('pf');
  } catch (err) {
    console.error('Portfolio gallery upload error:', err);
    pfSetSlotProgress('gallery', '', 0, 'تعذر رفع إحدى الصور إلى Supabase Storage');
  }
}

function pfPickGallery(input) {
  const files = input.files;
  pfUploadGallery(files);
  input.value = '';
}

function pfRemoveGalleryImg(idx) {
  if (!pfEditing) return;
  pfStashEditorInputs();
  pfEditing.gallery.splice(idx, 1);
  goSec('pf');
}

async function pfSaveEditingProject() {
  if (!pfEditing || pfEditorSaving) return;
  pfStashEditorInputs();
  if (!pfEditing.title.trim()) {
    toast('اكتب عنوان المشروع أولاً');
    document.getElementById('pf-title')?.focus();
    return;
  }
  if (!pfEditing.coverImage && !pfEditing.afterImage && !pfEditing.beforeImage && !pfEditing.gallery.length) {
    toast('ارفع صورة واحدة على الأقل للمشروع');
    return;
  }
  if (!pfEditing.coverImage) {
    pfEditing.coverImage = pfEditing.afterImage || pfEditing.gallery[0] || pfEditing.beforeImage || '';
  }

  const id = pfEditing.id || ('pf_' + Date.now().toString(36));
  const record = {
    ...pfEditing,
    id,
    title: pfEditing.title.trim(),
    subtitle: pfEditing.subtitle.trim(),
    location: pfEditing.location.trim(),
    year: pfEditing.year.trim(),
    area: pfEditing.area.trim(),
    description: pfEditing.description.trim(),
    beforeLabel: pfEditing.beforeLabel.trim() || 'Avant • قبل',
    afterLabel: pfEditing.afterLabel.trim() || 'Après • بعد',
    clientCreatedAt: pfEditing.clientCreatedAt || new Date().toISOString()
  };

  pfEditorSaving = true;
  const fb = window.TWFirebase;
  try {
    if (fb?.isConfigured() && typeof authed !== 'undefined' && authed && !localPreviewMode) {
      await fb.savePortfolioProject(id, record);
      toast('تم حفظ المشروع ومزامنته في Firestore بنجاح');
    } else {
      const idx = pfAdminProjects.findIndex(x => x.id === id);
      if (idx > -1) pfAdminProjects[idx] = record;
      else pfAdminProjects.push(record);
      pfAdminProjects = sortPfProjects(pfAdminProjects);
      pfPublicProjects = sortPfProjects(pfAdminProjects.filter(x => x.status === 'published'));
      savePfCache(pfAdminProjects);
      renderPortfolioViews();
      toast('تم حفظ المشروع محلياً');
    }
    pfEditing = null;
    goSec('pf');
  } catch (err) {
    console.error('Save portfolio project error:', err);
    toast(err?.code === 'permission-denied'
      ? 'تم رفض الحفظ: حدّث قواعد Firestore Rules لقسم portfolio_projects'
      : 'تعذر حفظ المشروع في Firestore');
  } finally {
    pfEditorSaving = false;
  }
}

async function pfToggleField(id, field) {
  const proj = pfAdminProjects.find(x => x.id === id);
  if (!proj) return;
  const updated = { ...proj };
  if (field === 'status') updated.status = proj.status === 'published' ? 'draft' : 'published';
  else if (field === 'featured') updated.featured = !proj.featured;
  const fb = window.TWFirebase;
  try {
    if (fb?.isConfigured() && typeof authed !== 'undefined' && authed && !localPreviewMode) {
      await fb.savePortfolioProject(id, updated);
    } else {
      const idx = pfAdminProjects.findIndex(x => x.id === id);
      if (idx > -1) pfAdminProjects[idx] = updated;
      pfPublicProjects = sortPfProjects(pfAdminProjects.filter(x => x.status === 'published'));
      savePfCache(pfAdminProjects);
      renderPortfolioViews();
      goSec('pf');
    }
    toast(field === 'status'
      ? (updated.status === 'published' ? 'تم نشر المشروع للزوار' : 'تم إخفاء المشروع كمسودة')
      : (updated.featured ? 'تم تثبيت المشروع بالصفحة الرئيسية' : 'تمت إزالة التثبيت من الرئيسية'));
  } catch {
    toast('تعذر تحديث المشروع');
  }
}

async function pfDeleteProject(id) {
  if (!confirm('حذف هذا المشروع نهائياً من معرض المشاريع؟')) return;
  const fb = window.TWFirebase;
  try {
    if (fb?.isConfigured() && typeof authed !== 'undefined' && authed && !localPreviewMode) {
      await fb.deletePortfolioProject(id);
    }
    pfAdminProjects = pfAdminProjects.filter(x => x.id !== id);
    pfPublicProjects = pfPublicProjects.filter(x => x.id !== id);
    savePfCache(pfAdminProjects);
    renderPortfolioViews();
    goSec('pf');
    toast('تم حذف المشروع');
  } catch {
    toast('تعذر حذف المشروع من Firestore');
  }
}

function pfRenderUploader(field, label, hint, maxDim = 1600, compact = false) {
  const url = safeUrl(pfEditing[field]);
  const inpId = `pf-file-${field}`;
  return `
    <div class="img-up-card ${url ? 'has-img' : ''}" data-pf-drop="${field}" data-pf-maxdim="${maxDim}">
      <input type="file" id="${inpId}" accept="image/png,image/jpeg,image/webp,image/*" style="display:none"
        onchange="pfPickSingle(this, '${field}', ${maxDim})">
      <div class="img-up-preview ${compact ? 'compact' : 'tall'}" onclick="document.getElementById('${inpId}').click()">
        ${url
          ? `<img src="${esc(url)}" alt="${esc(label)}">`
          : `<div class="img-up-empty">${ADM_IC.upload}<strong>${esc(label)}</strong><span>${esc(hint)}</span></div>`}
      </div>
      <div class="img-up-actions">
        <button type="button" class="adm-btn adm-btn-primary adm-btn-sm" onclick="document.getElementById('${inpId}').click()">
          ${url ? ADM_IC.refresh : ADM_IC.upload}<span>${url ? 'تغيير الصورة' : 'رفع من الجهاز'}</span>
        </button>
        ${url ? `<button type="button" class="adm-btn adm-btn-danger adm-btn-sm" onclick="pfClearSingle('${field}')">${ADM_IC.trash}<span>إزالة</span></button>` : ''}
      </div>
      <div id="pf-up-${field}"></div>
    </div>`;
}

function bindPortfolioAdminDropzones() {
  document.querySelectorAll('#a-main [data-pf-drop]').forEach(zone => {
    const field = zone.dataset.pfDrop;
    const maxDim = parseInt(zone.dataset.pfMaxdim, 10) || 1600;
    ['dragenter', 'dragover'].forEach(ev => zone.addEventListener(ev, e => { e.preventDefault(); e.stopPropagation(); zone.classList.add('drag'); }));
    ['dragleave', 'drop'].forEach(ev => zone.addEventListener(ev, e => { e.preventDefault(); e.stopPropagation(); zone.classList.remove('drag'); }));
    zone.addEventListener('drop', e => {
      const files = e.dataTransfer?.files;
      if (!files || !files.length) return;
      if (field === 'gallery') pfUploadGallery(files);
      else pfUploadSingle(files[0], field, maxDim);
    });
  });
}

function renderPortfolioEditorHTML() {
  const p = pfEditing;
  const devisServices = (typeof DEVIS_OPTIONS !== 'undefined' && Array.isArray(DEVIS_OPTIONS.services))
    ? DEVIS_OPTIONS.services
    : ['Conception architecturale', 'Design intérieur', 'Design extérieur & Façades', 'Landscape', 'Rénovation & Réaménagement', 'Modélisation 3D & Rendu'];
  const showBA = hasBA(p);

  return `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:.8rem;margin-bottom:1.1rem">
      <button type="button" class="adm-btn adm-btn-soft adm-btn-sm" onclick="pfCancelEdit()">→ العودة لقائمة المشاريع</button>
      <button type="button" class="adm-btn adm-btn-primary" onclick="pfSaveEditingProject()">${ADM_IC.save}<span>${p.id ? 'حفظ تعديلات المشروع' : 'حفظ ونشر المشروع'}</span></button>
    </div>

    <div class="adm-card">
      <div class="adm-card-head"><h3>معلومات المشروع الأساسية</h3></div>
      <div class="pf-switch-row">
        <label><input type="checkbox" id="pf-status" ${p.status === 'published' ? 'checked' : ''}> منشور للزوار (إلغاء التفعيل = مسودة)</label>
        <label><input type="checkbox" id="pf-featured" ${p.featured ? 'checked' : ''}> تثبيت كمروع مميز في الصفحة الرئيسية</label>
      </div>
      <div class="adm-grid-2">
        <div class="adm-field"><label for="pf-title">عنوان المشروع *</label><input id="pf-title" dir="ltr" placeholder="Ex: Villa Minimaliste — Alger" value="${esc(p.title)}"></div>
        <div class="adm-field"><label for="pf-subtitle">وصف سطري مختصر</label><input id="pf-subtitle" dir="ltr" placeholder="Ex: Architecture complète & Rendus 3D" value="${esc(p.subtitle)}"></div>
        <div class="adm-field"><label for="pf-category">التصنيف</label>
          <select id="pf-category">
            ${PF_CATEGORIES.map(c => `<option value="${c.id}" ${p.category === c.id ? 'selected' : ''}>${c.ar} — ${c.label}</option>`).join('')}
          </select>
        </div>
        <div class="adm-field"><label for="pf-devis-svc">الخدمة المرتبطة في الاستمارة (#devis)</label>
          <select id="pf-devis-svc">
            ${devisServices.map(s => `<option value="${esc(s)}" ${p.devisService === s ? 'selected' : ''}>${esc(s)}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="adm-grid-4">
        <div class="adm-field"><label for="pf-location">الموقع / الولاية</label><input id="pf-location" placeholder="مثال: الجزائر العاصمة" value="${esc(p.location)}"></div>
        <div class="adm-field"><label for="pf-area">المساحة</label><input id="pf-area" dir="ltr" placeholder="240 m²" value="${esc(p.area)}"></div>
        <div class="adm-field"><label for="pf-year">السنة</label><input id="pf-year" dir="ltr" placeholder="2026" value="${esc(p.year)}"></div>
        <div class="adm-field"><label for="pf-client-type">نوع العميل</label>
          <select id="pf-client-type">
            <option value="B2C" ${p.clientType === 'B2C' ? 'selected' : ''}>B2C • فرد</option>
            <option value="B2B" ${p.clientType === 'B2B' ? 'selected' : ''}>B2B • محترف</option>
          </select>
        </div>
      </div>
      <div class="adm-grid-2">
        <div class="adm-field"><label for="pf-order">ترتيب الظهور (الأصغر يظهر أولاً)</label><input id="pf-order" type="number" min="1" value="${esc(p.order)}"></div>
      </div>
      <div class="adm-field"><label for="pf-desc">تفاصيل المشروع والفكرة التصميمية</label><textarea id="pf-desc" rows="4" placeholder="اشرح فكرة المشروع، المواد المستخدمة، أو التحول المنجز...">${esc(p.description)}</textarea></div>
      <div class="adm-field">
        <label>الوسوم (Tags)</label>
        <div class="kw-tag-editor" style="margin-bottom:.65rem;padding:.75rem">
          ${p.tags.length ? p.tags.map((t, i) => `<span class="kw-tag-chip">${esc(t)} <button type="button" onclick="pfRemoveTag(${i})">×</button></span>`).join('') : '<span style="font-size:.8rem;color:#8A8075">لا توجد وسوم بعد</span>'}
        </div>
        <div class="kw-add-row">
          <input id="pf-tag-new" dir="ltr" style="padding:.62rem .9rem;border:1.5px solid #DED5C8;border-radius:10px;background:#FCFAF7" placeholder="Minimal, Bois, Béton..." onkeydown="if(event.key==='Enter'){event.preventDefault();pfAddTag();}">
          <button type="button" class="adm-btn adm-btn-soft" onclick="pfAddTag()">+ إضافة وسم</button>
        </div>
      </div>
    </div>

    <div class="adm-card">
      <div class="adm-card-head"><h3>صورة الغلاف الرئيسية (Cover)</h3><p>تظهر في بطاقة المشروع — تُضغط تلقائياً قبل الرفع</p></div>
      ${pfRenderUploader('coverImage', 'ارفع صورة الغلاف من الهاتف أو الحاسوب', 'JPG, PNG, WEBP — يفضّل صورة أفقية 4:3 أو 16:9', 1600, false)}
    </div>

    <div class="adm-card">
      <div class="adm-card-head"><h3>مقارنة قبل وبعد (Before / After) — اختيارية</h3><p>ممتازة لمقارنة مخطط 2D مع رندر 3D أو المساحة قبل الترميم وبعده</p></div>
      <div class="adm-grid-2">
        <div>
          <div class="adm-field"><label for="pf-before-lbl">تسمية صورة «قبل»</label><input id="pf-before-lbl" value="${esc(p.beforeLabel)}" placeholder="Avant • قبل / Plan 2D"></div>
          ${pfRenderUploader('beforeImage', 'ارفع صورة قبل (Avant)', 'مثلاً: قبل الترميم أو مخطط 2D', 1600, false)}
        </div>
        <div>
          <div class="adm-field"><label for="pf-after-lbl">تسمية صورة «بعد»</label><input id="pf-after-lbl" value="${esc(p.afterLabel)}" placeholder="Après • بعد / Rendu 3D"></div>
          ${pfRenderUploader('afterImage', 'ارفع صورة بعد (Après)', 'مثلاً: النتيجة النهائية أو رندر 3D', 1600, false)}
        </div>
      </div>
      ${showBA ? `<div class="pf-ba-preview-box"><strong>معاينة حيّة لشريط المقارنة (اسحب للتجربة):</strong>${renderBASliderHTML(p)}</div>` : ''}
    </div>

    <div class="adm-card">
      <div class="adm-card-head"><h3>معرض صور إضافية للمشروع (${p.gallery.length})</h3><p>يمكنك اختيار عدة صور دفعة واحدة من الهاتف أو الحاسوب</p></div>
      <div class="img-up-card" data-pf-drop="gallery" data-pf-maxdim="1600">
        <input type="file" id="pf-file-gallery" multiple accept="image/png,image/jpeg,image/webp,image/*" style="display:none" onchange="pfPickGallery(this)">
        <div class="multi-img-grid">
          ${p.gallery.map((u, idx) => safeUrl(u) ? `
            <div class="multi-img-tile" style="background:#EAE3DA;padding:0">
              <img src="${esc(safeUrl(u))}" alt="صورة ${idx + 1}" style="width:100%;height:100%;object-fit:cover">
              <button type="button" class="multi-img-del" onclick="pfRemoveGalleryImg(${idx})" title="حذف">×</button>
            </div>` : '').join('')}
          <button type="button" class="multi-img-add" onclick="document.getElementById('pf-file-gallery').click()">
            ${ADM_IC.plus}<span>إضافة صور للمعرض</span>
          </button>
        </div>
        <div id="pf-up-gallery"></div>
      </div>
    </div>

    <div style="display:flex;justify-content:flex-end;gap:.75rem;flex-wrap:wrap">
      <button type="button" class="adm-btn adm-btn-soft" onclick="pfCancelEdit()">إلغاء</button>
      <button type="button" class="adm-btn adm-btn-primary" onclick="pfSaveEditingProject()">${ADM_IC.save}<span>${p.id ? 'حفظ التعديلات' : 'حفظ ونشر المشروع'}</span></button>
    </div>`;
}

function renderPortfolioAdminSection() {
  if (pfEditing) return renderPortfolioEditorHTML();

  const total = pfAdminProjects.length;
  const pubCount = pfAdminProjects.filter(x => x.status === 'published').length;
  const draftCount = total - pubCount;
  const baCount = pfAdminProjects.filter(hasBA).length;
  const fbReady = Boolean(window.TWFirebase?.isConfigured() && (typeof localPreviewMode === 'undefined' || !localPreviewMode));

  const q = pfAdminSearch.trim().toLowerCase();
  const filtered = pfAdminProjects.filter(p => {
    if (pfAdminFilter === 'published' && p.status !== 'published') return false;
    if (pfAdminFilter === 'draft' && p.status !== 'draft') return false;
    if (pfAdminFilter === 'ba' && !hasBA(p)) return false;
    if (!q) return true;
    return [p.title, p.subtitle, p.location, p.category].join(' ').toLowerCase().includes(q);
  });

  return `
    ${pfCloudLoadError
      ? `<div class="adm-notice-bar err"><span>${esc(pfCloudLoadError)}</span></div>`
      : (fbReady
        ? '<div class="adm-notice-bar"><span>متزامن مباشرة مع Firebase Firestore (portfolio_projects) وSupabase Storage.</span></div>'
        : '<div class="adm-notice-bar warn"><span>وضع المعاينة المحلية المؤقتة.</span></div>')}

    <div class="kpi-grid">
      <button type="button" class="kpi-card ${pfAdminFilter === 'all' ? 'on' : ''}" onclick="pfAdminFilter='all';goSec('pf')"><span>إجمالي المشاريع</span><strong>${total}</strong></button>
      <button type="button" class="kpi-card done ${pfAdminFilter === 'published' ? 'on' : ''}" onclick="pfAdminFilter='published';goSec('pf')"><span>منشورة للزوار</span><strong>${pubCount}</strong></button>
      <button type="button" class="kpi-card new ${pfAdminFilter === 'draft' ? 'on' : ''}" onclick="pfAdminFilter='draft';goSec('pf')"><span>مسودات</span><strong>${draftCount}</strong></button>
      <button type="button" class="kpi-card review ${pfAdminFilter === 'ba' ? 'on' : ''}" onclick="pfAdminFilter='ba';goSec('pf')"><span>مقارنة قبل / بعد</span><strong>${baCount}</strong></button>
    </div>

    <div class="req-toolbar">
      <input class="req-search" placeholder="ابحث باسم المشروع أو الموقع..." value="${esc(pfAdminSearch)}" oninput="pfAdminSearch=this.value;goSec('pf')">
      <button type="button" class="adm-btn adm-btn-gold" onclick="pfStartNewProject()">${ADM_IC.plus}<span>إضافة مشروع جديد</span></button>
    </div>

    ${filtered.length ? `
      <div class="pf-adm-grid">
        ${filtered.map(p => {
          const cat = getPfCatMeta(p.category);
          const cov = getPfCover(p);
          return `
            <div class="pf-adm-card">
              <div class="pf-adm-thumb">
                ${cov ? `<img src="${esc(cov)}" alt="${esc(p.title)}" loading="lazy">` : ''}
                <div class="pf-adm-badges">
                  <span class="pf-adm-badge ${p.status === 'published' ? 'pub' : 'draft'}">${p.status === 'published' ? 'منشور' : 'مسودة'}</span>
                  ${p.featured ? '<span class="pf-adm-badge feat">مميز بالرئيسية</span>' : ''}
                  ${hasBA(p) ? '<span class="pf-adm-badge">قبل / بعد</span>' : ''}
                </div>
              </div>
              <div class="pf-adm-body">
                <h4>${esc(p.title)}</h4>
                <div class="pf-adm-meta">${esc(cat.ar)} ${p.location ? `· ${esc(p.location)}` : ''} ${p.area ? `· ${esc(p.area)}` : ''} · الترتيب: ${esc(p.order ?? 1)}</div>
                <div class="pf-adm-actions">
                  <button type="button" class="adm-btn adm-btn-primary adm-btn-sm" data-id="${esc(p.id)}" onclick="pfEditProject(this.dataset.id)">تعديل</button>
                  <button type="button" class="adm-btn adm-btn-soft adm-btn-sm" data-id="${esc(p.id)}" onclick="pfToggleField(this.dataset.id, 'status')">${p.status === 'published' ? 'إخفاء' : 'نشر'}</button>
                  <button type="button" class="adm-btn adm-btn-soft adm-btn-sm" data-id="${esc(p.id)}" onclick="pfToggleField(this.dataset.id, 'featured')">${p.featured ? 'إزالة التثبيت' : 'تثبيت'}</button>
                  <button type="button" class="adm-btn adm-btn-danger adm-btn-sm" data-id="${esc(p.id)}" onclick="pfDeleteProject(this.dataset.id)">${ADM_IC.trash}</button>
                </div>
              </div>
            </div>`;
        }).join('')}
      </div>`
      : `<div class="adm-card" style="text-align:center;padding:3rem 1.5rem;color:#7C7368">لا توجد مشاريع هنا بعد. اضغط <strong>إضافة مشروع جديد</strong> لرفع أول مشروع مع صور قبل وبعد.</div>`}`;
}

document.addEventListener('DOMContentLoaded', () => {
  renderPortfolioViews();
  loadPublicPortfolio();
});
