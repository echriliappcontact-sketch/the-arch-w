const MAX_UPLOAD_FILES = 10;
const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024;
const ALLOWED_EXT_RE = /\.(pdf|jpg|jpeg|png|webp|dwg|dxf|zip|rar|doc|docx)$/i;

function _dt(key, vars = null) {
  return typeof twUI === 'function' ? twUI(key, vars) : key;
}
function _dOpt(val) {
  return typeof twOptLabel === 'function' ? twOptLabel(val) : String(val ?? '');
}
function _dLang() {
  return typeof getLang === 'function' ? getLang() : 'fr';
}

function blankDraft() {
  return {
    step: 1,
    submitted: false,
    fullName: '', phone: '', email: '',
    clientRole: '', clientRoleOther: '',
    projectType: '', projectTypeOther: '',
    country: '', wilaya: '', commune: '',
    projectStatus: '',
    services: [], serviceScope: '', description: '',
    hasDocs: '',
    startWhen: '', hasDeadline: '', deadlineDetails: '',
    commPref: '', source: '', sourceOther: ''
  };
}

function loadDraft() {
  try {
    const raw = localStorage.getItem('tw_draft');
    if (!raw) return blankDraft();
    const p = JSON.parse(raw);
    return {
      ...blankDraft(),
      ...p,
      submitted: false,
      services: Array.isArray(p.services) ? p.services : []
    };
  } catch (e) {
    return blankDraft();
  }
}

let formState = loadDraft();
let selectedFiles = [];
let maxStepReached = formState.step || 1;
let lastSubmitted = null;
let isSubmittingDevis = false;
let submitErrorMsg = '';

function saveDraft() {
  try {
    const toSave = { ...formState, submitted: false };
    localStorage.setItem('tw_draft', JSON.stringify(toSave));
  } catch (e) {}
}

function goDevisWithService(svc) {
  if (svc && DEVIS_OPTIONS.services.includes(svc)) {
    if (!formState.services.includes(svc)) formState.services.push(svc);
    if (svc === 'Pack complet') formState.serviceScope = 'Pack complet';
    saveDraft();
  }
  formState.submitted = false;
  formState.step = 1;
  submitErrorMsg = '';
  goPage('devis');
  toast(_dt('devis.preselected'));
}

function optLabelHTML(rawOpt) {
  const txt = _dOpt(rawOpt);
  return isLatinOption(txt) ? `<span class="opt-fr">${esc(txt)}</span>` : `<span>${esc(txt)}</span>`;
}

function renderRadioGroup(field, options, cols3 = false) {
  return `
    <div class="opt-grid ${cols3 ? 'cols-3' : ''}" role="radiogroup">
      ${options.map(opt => {
        const sel = formState[field] === opt ? 'selected' : '';
        return `<button type="button" class="opt-card ${sel}" data-field="${field}" data-val="${esc(opt)}" onclick="selectSingle(this.dataset.field, this.dataset.val)">
          <span class="opt-mark"></span>${optLabelHTML(opt)}
        </button>`;
      }).join('')}
    </div>`;
}

function renderMultiGroup(field, options) {
  return `
    <div class="opt-grid" role="group">
      ${options.map(opt => {
        const sel = formState[field].includes(opt) ? 'selected' : '';
        return `<button type="button" class="opt-card multi ${sel}" data-field="${field}" data-val="${esc(opt)}" onclick="toggleMulti(this.dataset.field, this.dataset.val)">
          <span class="opt-mark"></span>${optLabelHTML(opt)}
        </button>`;
      }).join('')}
    </div>`;
}

function renderDevis() {
  const shell = document.getElementById('devis-shell');
  if (!shell) return;

  if (formState.submitted && lastSubmitted) {
    shell.innerHTML = renderDevisDone(lastSubmitted);
    return;
  }

  const stepNum = formState.step;
  const pct = Math.round((stepNum / 6) * 100);
  const hasDraftContent = Boolean(formState.fullName || formState.phone || formState.services.length || formState.description);
  const curTitle = _dt(`devis.s${stepNum}.t`);
  const subLabel = _dLang() === 'ar' ? (DEVIS_STEPS[stepNum - 1]?.fr || '') : `0${stepNum} / 06`;

  shell.innerHTML = `
    <div class="devis-head">
      <div class="devis-head-top">
        <div>
          <span class="devis-brand-tag">THE W – ARCHITECTURE & DESIGN</span>
          <h2>${esc(_dt('devis.title'))}</h2>
          <span class="fr-title">${esc(_dt('devis.subTitle'))}</span>
        </div>
        ${hasDraftContent ? `<span class="devis-draft-badge">${esc(_dt('devis.draft'))}</span>` : ''}
      </div>
      <div class="devis-intro">${_dt('devis.intro')}</div>
      <div class="devis-stepper">
        ${DEVIS_STEPS.map(s => {
          const cls = s.id === stepNum ? 'active' : (s.id < stepNum ? 'done' : '');
          const shortLbl = _dt(`devis.s${s.id}.short`);
          return `<button type="button" class="step-dot ${cls}" ${isSubmittingDevis ? 'disabled' : ''} onclick="jumpStep(${s.id})" aria-label="${esc(shortLbl)}">
            <span class="num">${s.id < stepNum ? '✓' : s.id}</span>
            <span class="lbl">${esc(shortLbl)}</span>
          </button>`;
        }).join('')}
      </div>
      <div class="devis-progress-track"><div class="devis-progress-fill" style="width:${pct}%"></div></div>
    </div>
    <div class="devis-body">
      <div class="devis-step-header">
        <h3>${stepNum}. ${esc(curTitle)}</h3>
        <span>${esc(subLabel)}</span>
      </div>
      ${renderStepFields(stepNum)}
      <div id="dq-upload-status"></div>
    </div>
    ${submitErrorMsg ? `
      <div class="submit-err-box">
        <strong>${esc(_dt('devis.errHead'))}</strong>
        <p>${esc(submitErrorMsg)}</p>
        <div class="submit-err-actions">
          <button type="button" class="btn btn-dark" onclick="submitDevis(false)">${esc(_dt('devis.retry'))}</button>
          ${selectedFiles.length ? `<button type="button" class="btn btn-outline-dark" onclick="submitDevis(true)">${esc(_dt('devis.sendNoFiles'))}</button>` : ''}
        </div>
      </div>` : ''}
    <div class="devis-foot">
      <div>
        ${stepNum > 1
          ? `<button type="button" class="btn btn-outline-dark" ${isSubmittingDevis ? 'disabled' : ''} onclick="prevStep()">${esc(_dt('devis.prev'))}</button>`
          : `<button type="button" class="text-link-btn" ${isSubmittingDevis ? 'disabled' : ''} onclick="resetDevis()">${esc(_dt('devis.clear'))}</button>`}
      </div>
      <div class="devis-step-count">${esc(_dt('devis.stepOf', { cur: stepNum }))}</div>
      <div>
        ${stepNum < 6
          ? `<button type="button" class="btn btn-dark" onclick="nextStep()">${esc(_dt('devis.next'))}</button>`
          : `<button type="button" class="btn btn-taupe" id="dq-submit-btn" ${isSubmittingDevis ? 'disabled' : ''} onclick="submitDevis(false)">${esc(isSubmittingDevis ? _dt('devis.submitting') : _dt('devis.submit'))}</button>`}
      </div>
    </div>`;

  if (stepNum === 4) bindDropzone();
}

function renderStepFields(step) {
  const isAr = _dLang() === 'ar';
  const alignTel = isAr ? 'text-align:right' : 'text-align:left';

  if (step === 1) {
    return `
      <div class="dq-row-2">
        <div class="dq-field" id="f-fullName">
          <label class="dq-label" for="i-fullName"><span class="dq-num">1</span> ${esc(_dt('devis.q1'))} <span class="dq-req">*</span></label>
          <input id="i-fullName" class="dq-input" placeholder="${esc(_dt('devis.q1.ph'))}" value="${esc(formState.fullName)}" oninput="setVal('fullName', this.value)">
          <div class="dq-err">${esc(_dt('devis.q1.err'))}</div>
        </div>
        <div class="dq-field" id="f-phone">
          <label class="dq-label" for="i-phone"><span class="dq-num">2</span> ${esc(_dt('devis.q2'))} <span class="dq-req">*</span></label>
          <input id="i-phone" class="dq-input" type="tel" dir="ltr" style="${alignTel}" placeholder="${esc(_dt('devis.q2.ph'))}" value="${esc(formState.phone)}" oninput="setVal('phone', this.value)">
          <div class="dq-err">${esc(_dt('devis.q2.err'))}</div>
        </div>
      </div>
      <div class="dq-field" id="f-email">
        <label class="dq-label" for="i-email"><span class="dq-num">3</span> ${esc(_dt('devis.q3'))} <span class="dq-opt">${esc(_dt('devis.opt'))}</span></label>
        <input id="i-email" class="dq-input" type="email" dir="ltr" style="${alignTel}" placeholder="${esc(_dt('devis.q3.ph'))}" value="${esc(formState.email)}" oninput="setVal('email', this.value)">
        <div class="dq-err">${esc(_dt('devis.q3.err'))}</div>
      </div>
      <div class="dq-field" id="f-clientRole">
        <div class="dq-label"><span class="dq-num">4</span> ${esc(_dt('devis.q4'))} <span class="dq-req">*</span></div>
        ${renderRadioGroup('clientRole', DEVIS_OPTIONS.roles)}
        <div class="opt-conditional ${formState.clientRole === 'أخرى' ? 'show' : ''}" id="cond-clientRole">
          <input class="dq-input" placeholder="${esc(_dt('devis.q4.otherPh'))}" value="${esc(formState.clientRoleOther)}" oninput="setVal('clientRoleOther', this.value)">
        </div>
        <div class="dq-err">${esc(_dt('devis.q4.err'))}</div>
      </div>`;
  }

  if (step === 2) {
    return `
      <div class="dq-field" id="f-projectType">
        <div class="dq-label"><span class="dq-num">5</span> ${esc(_dt('devis.q5'))} <span class="dq-req">*</span></div>
        ${renderRadioGroup('projectType', DEVIS_OPTIONS.projectTypes, true)}
        <div class="opt-conditional ${formState.projectType === 'Autre' ? 'show' : ''}" id="cond-projectType">
          <input class="dq-input" placeholder="${esc(_dt('devis.q5.otherPh'))}" value="${esc(formState.projectTypeOther)}" oninput="setVal('projectTypeOther', this.value)">
        </div>
        <div class="dq-err">${esc(_dt('devis.q5.err'))}</div>
      </div>
      <div class="dq-field" id="f-location">
        <div class="dq-label"><span class="dq-num">6</span> ${esc(_dt('devis.q6'))} <span class="dq-req">*</span></div>
        <div class="dq-row-3">
          <input class="dq-input" placeholder="${esc(_dt('devis.q6.country'))}" value="${esc(formState.country)}" oninput="setVal('country', this.value)">
          <input class="dq-input" placeholder="${esc(_dt('devis.q6.wilaya'))}" value="${esc(formState.wilaya)}" oninput="setVal('wilaya', this.value)">
          <input class="dq-input" placeholder="${esc(_dt('devis.q6.commune'))}" value="${esc(formState.commune)}" oninput="setVal('commune', this.value)">
        </div>
        <div class="dq-err">${esc(_dt('devis.q6.err'))}</div>
      </div>
      <div class="dq-field" id="f-projectStatus">
        <div class="dq-label"><span class="dq-num">7</span> ${esc(_dt('devis.q7'))} <span class="dq-req">*</span></div>
        ${renderRadioGroup('projectStatus', DEVIS_OPTIONS.statuses)}
        <div class="dq-err">${esc(_dt('devis.q7.err'))}</div>
      </div>`;
  }

  if (step === 3) {
    return `
      <div class="dq-field" id="f-services">
        <div class="dq-label"><span class="dq-num">8</span> ${esc(_dt('devis.q8'))} <span class="dq-opt">${esc(_dt('devis.multi'))}</span> <span class="dq-req">*</span></div>
        ${renderMultiGroup('services', DEVIS_OPTIONS.services)}
        <div class="dq-err">${esc(_dt('devis.q8.err'))}</div>
      </div>
      <div class="dq-field" id="f-serviceScope">
        <div class="dq-label"><span class="dq-num">9</span> ${esc(_dt('devis.q9'))} <span class="dq-req">*</span></div>
        ${renderRadioGroup('serviceScope', DEVIS_OPTIONS.scopes)}
        <div class="dq-err">${esc(_dt('devis.q9.err'))}</div>
      </div>
      <div class="dq-field" id="f-description">
        <label class="dq-label" for="i-desc"><span class="dq-num">10</span> ${esc(_dt('devis.q10'))} <span class="dq-req">*</span></label>
        <textarea id="i-desc" class="dq-textarea" maxlength="1500" placeholder="${esc(_dt('devis.q10.ph'))}" oninput="setVal('description', this.value);document.getElementById('desc-count').textContent=this.value.length+' / 1500'">${esc(formState.description)}</textarea>
        <div class="dq-char" id="desc-count">${formState.description.length} / 1500</div>
        <div class="dq-err">${esc(_dt('devis.q10.err'))}</div>
      </div>`;
  }

  if (step === 4) {
    const canUpload = Boolean(window.TWFirebase?.isStorageConfigured());
    return `
      <div class="dq-field" id="f-hasDocs">
        <div class="dq-label"><span class="dq-num">11</span> ${esc(_dt('devis.q11'))} <span class="dq-req">*</span></div>
        ${renderRadioGroup('hasDocs', DEVIS_OPTIONS.hasDocs, true)}
        <div class="dq-err">${esc(_dt('devis.q11.err'))}</div>
      </div>
      <div class="dq-field">
        <div class="dq-label"><span class="dq-num">12</span> ${esc(_dt('devis.q12'))} <span class="dq-opt">${esc(_dt('devis.opt'))}</span></div>
        <div class="dropzone" id="dq-dropzone" tabindex="0" role="button" onclick="document.getElementById('dq-file-input').click()">
          ${SVG.upload}
          <p>${esc(_dt('devis.dropTitle'))}</p>
          <small>${esc(_dt('devis.dropSub', { max: MAX_UPLOAD_FILES, size: formatBytes(MAX_FILE_SIZE_BYTES) }))}</small>
          <input type="file" id="dq-file-input" multiple accept=".pdf,.jpg,.jpeg,.png,.webp,.dwg,.dxf,.zip,.rar,.doc,.docx" style="display:none" onchange="addFiles(this.files);this.value=''">
        </div>
        <div class="file-list" id="dq-file-list">${renderFileList()}</div>
        <div class="file-note">${canUpload ? _dt('devis.fileNoteUp') : _dt('devis.fileNoteMan')}</div>
      </div>`;
  }

  if (step === 5) {
    return `
      <div class="dq-field" id="f-startWhen">
        <div class="dq-label"><span class="dq-num">13</span> ${esc(_dt('devis.q13'))} <span class="dq-req">*</span></div>
        ${renderRadioGroup('startWhen', DEVIS_OPTIONS.startWhen)}
        <div class="dq-err">${esc(_dt('devis.q13.err'))}</div>
      </div>
      <div class="dq-field" id="f-hasDeadline">
        <div class="dq-label"><span class="dq-num">14</span> ${esc(_dt('devis.q14'))} <span class="dq-req">*</span></div>
        ${renderRadioGroup('hasDeadline', DEVIS_OPTIONS.hasDeadline, true)}
        <div class="opt-conditional ${formState.hasDeadline === 'نعم' ? 'show' : ''}" id="cond-hasDeadline">
          <input class="dq-input" placeholder="${esc(_dt('devis.q14.ph'))}" value="${esc(formState.deadlineDetails)}" oninput="setVal('deadlineDetails', this.value)">
        </div>
        <div class="dq-err">${esc(_dt('devis.q14.err'))}</div>
      </div>`;
  }

  const canUpload = Boolean(window.TWFirebase?.isStorageConfigured());
  return `
    <div class="dq-field" id="f-commPref">
      <div class="dq-label"><span class="dq-num">15</span> ${esc(_dt('devis.q15'))} <span class="dq-req">*</span></div>
      ${renderRadioGroup('commPref', DEVIS_OPTIONS.commPrefs, true)}
      <div class="dq-err">${esc(_dt('devis.q15.err'))}</div>
    </div>
    <div class="dq-field" id="f-source">
      <div class="dq-label"><span class="dq-num">16</span> ${esc(_dt('devis.q16'))} <span class="dq-req">*</span></div>
      ${renderRadioGroup('source', DEVIS_OPTIONS.sources, true)}
      <div class="opt-conditional ${formState.source === 'أخرى' ? 'show' : ''}" id="cond-source">
        <input class="dq-input" placeholder="${esc(_dt('devis.q16.otherPh'))}" value="${esc(formState.sourceOther)}" oninput="setVal('sourceOther', this.value)">
      </div>
      <div class="dq-err">${esc(_dt('devis.q16.err'))}</div>
    </div>
    ${selectedFiles.length
      ? `<div class="file-note">${_dt(canUpload ? 'devis.pendingFilesUp' : 'devis.pendingFilesMan', { n: selectedFiles.length })}</div>`
      : ''}`;
}

function setVal(key, val) {
  formState[key] = val;
  saveDraft();
  const fld = document.getElementById('f-' + key) || (['country', 'wilaya'].includes(key) ? document.getElementById('f-location') : null);
  if (fld) fld.classList.remove('error');
}

function selectSingle(field, val) {
  formState[field] = val;
  saveDraft();
  document.querySelectorAll(`.opt-card[data-field="${field}"]`).forEach(btn => {
    btn.classList.toggle('selected', btn.dataset.val === val);
  });
  const condMap = { clientRole: 'أخرى', projectType: 'Autre', hasDeadline: 'نعم', source: 'أخرى' };
  if (condMap[field]) {
    const el = document.getElementById('cond-' + field);
    if (el) el.classList.toggle('show', val === condMap[field]);
  }
  const fld = document.getElementById('f-' + field);
  if (fld) fld.classList.remove('error');
}

function toggleMulti(field, val) {
  const idx = formState[field].indexOf(val);
  if (idx > -1) formState[field].splice(idx, 1);
  else formState[field].push(val);
  saveDraft();
  document.querySelectorAll(`.opt-card[data-field="${field}"]`).forEach(btn => {
    btn.classList.toggle('selected', formState[field].includes(btn.dataset.val));
  });
  const fld = document.getElementById('f-' + field);
  if (fld) fld.classList.remove('error');
}

function renderFileList() {
  if (!selectedFiles.length) return '';
  return selectedFiles.map((f, idx) => `
    <div class="file-chip">
      <span>📎 ${esc(f.name)}</span>
      <div style="display:flex;align-items:center;gap:.5rem">
        <small>${esc(formatBytes(f.size))}</small>
        <button type="button" onclick="removeFile(${idx})" aria-label="×">×</button>
      </div>
    </div>`).join('');
}

function addFiles(fileList) {
  const incoming = Array.from(fileList || []);
  let rejected = 0;
  for (const f of incoming) {
    if (selectedFiles.length >= MAX_UPLOAD_FILES) {
      toast(_dt('devis.maxFiles', { max: MAX_UPLOAD_FILES }));
      break;
    }
    if (!ALLOWED_EXT_RE.test(f.name) || f.size === 0 || f.size > MAX_FILE_SIZE_BYTES) {
      rejected++;
      continue;
    }
    if (!selectedFiles.some(x => x.name === f.name && x.size === f.size)) {
      selectedFiles.push(f);
    }
  }
  if (rejected) toast(_dt('devis.rejectedFiles', { n: rejected }));
  const el = document.getElementById('dq-file-list');
  if (el) el.innerHTML = renderFileList();
}

function removeFile(idx) {
  selectedFiles.splice(idx, 1);
  const el = document.getElementById('dq-file-list');
  if (el) el.innerHTML = renderFileList();
}

function bindDropzone() {
  const dz = document.getElementById('dq-dropzone');
  if (!dz) return;
  ['dragenter', 'dragover'].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.add('drag'); }));
  ['dragleave', 'drop'].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.remove('drag'); }));
  dz.addEventListener('drop', e => addFiles(e.dataTransfer.files));
}

function validateStep(step, silent = false) {
  let ok = true;
  const markErr = (id) => {
    ok = false;
    if (!silent) {
      const el = document.getElementById(id);
      if (el) el.classList.add('error');
    }
  };
  if (step === 1) {
    if (formState.fullName.trim().length < 2) markErr('f-fullName');
    if (cleanDigits(formState.phone).length < 8) markErr('f-phone');
    if (formState.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formState.email.trim())) markErr('f-email');
    if (!formState.clientRole) markErr('f-clientRole');
  } else if (step === 2) {
    if (!formState.projectType) markErr('f-projectType');
    if (!formState.country.trim() || !formState.wilaya.trim()) markErr('f-location');
    if (!formState.projectStatus) markErr('f-projectStatus');
  } else if (step === 3) {
    if (!formState.services.length) markErr('f-services');
    if (!formState.serviceScope) markErr('f-serviceScope');
    if (formState.description.trim().length < 10) markErr('f-description');
  } else if (step === 4) {
    if (!formState.hasDocs) markErr('f-hasDocs');
  } else if (step === 5) {
    if (!formState.startWhen) markErr('f-startWhen');
    if (!formState.hasDeadline) markErr('f-hasDeadline');
  } else if (step === 6) {
    if (!formState.commPref) markErr('f-commPref');
    if (!formState.source) markErr('f-source');
  }
  if (!ok && !silent) {
    const first = document.querySelector('#devis-shell .dq-field.error');
    if (first) first.scrollIntoView({ behavior: 'smooth', block: 'center' });
    toast(_dt('devis.fixErrors'));
  }
  return ok;
}

function nextStep() {
  if (!validateStep(formState.step)) return;
  if (formState.step < 6) {
    formState.step++;
    if (formState.step > maxStepReached) maxStepReached = formState.step;
    saveDraft();
    renderDevis();
    document.getElementById('devis-shell').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function prevStep() {
  if (formState.step > 1) {
    formState.step--;
    submitErrorMsg = '';
    saveDraft();
    renderDevis();
    document.getElementById('devis-shell').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function jumpStep(target) {
  if (target < formState.step) {
    formState.step = target;
    submitErrorMsg = '';
    saveDraft();
    renderDevis();
  } else if (target <= maxStepReached && validateStep(formState.step)) {
    formState.step = target;
    saveDraft();
    renderDevis();
  }
}

// Values stay canonical in Firestore so admin panel + invoice mapping remain consistent across languages
function buildPayload(requestCode, attachments = []) {
  const role = formState.clientRole === 'أخرى' && formState.clientRoleOther.trim()
    ? `أخرى (${formState.clientRoleOther.trim()})` : formState.clientRole;
  const pType = formState.projectType === 'Autre' && formState.projectTypeOther.trim()
    ? `Autre (${formState.projectTypeOther.trim()})` : formState.projectType;
  const deadline = formState.hasDeadline === 'نعم' && formState.deadlineDetails.trim()
    ? `نعم — ${formState.deadlineDetails.trim()}` : formState.hasDeadline;
  const src = formState.source === 'أخرى' && formState.sourceOther.trim()
    ? `أخرى (${formState.sourceOther.trim()})` : formState.source;
  const locParts = [formState.country, formState.wilaya, formState.commune].map(s => s.trim()).filter(Boolean);
  return {
    requestCode,
    clientCreatedAt: new Date().toISOString(),
    status: 'new',
    fullName: formState.fullName.trim(),
    phone: formState.phone.trim(),
    email: formState.email.trim(),
    clientRole: role,
    projectType: pType,
    location: locParts.join(', '),
    projectStatus: formState.projectStatus,
    services: [...formState.services],
    serviceScope: formState.serviceScope,
    description: formState.description.trim(),
    hasDocs: formState.hasDocs,
    attachments,
    startWhen: formState.startWhen,
    deadline,
    commPref: formState.commPref,
    source: src
  };
}

function formatAttachmentNames(r) {
  if (Array.isArray(r.attachments) && r.attachments.length) {
    return r.attachments
      .map(a => `${a.name} (${formatBytes(a.size || 0)})${a.url ? ` — ${a.url}` : ''}`)
      .join(' | ');
  }
  if (Array.isArray(r.files) && r.files.length) return r.files.join(' | ');
  return _dt('devis.filesNone');
}

function formatDevisMessage(r) {
  const code = r.requestCode || r.id || 'TW';
  const lang = _dLang();
  const titleLine = lang === 'ar'
    ? '*طلب خدمة جديد — THE W Architecture & Design*'
    : (lang === 'en' ? '*New Service Request — THE W Architecture & Design*' : '*Nouvelle demande de service — THE W Architecture & Design*');
  return [
    titleLine,
    `${_dt('devis.doneCode')} ${code}`,
    '',
    `• ${_dt('sum.name')}: ${r.fullName}`,
    `• ${_dt('sum.phone')}: ${r.phone}`,
    r.email ? `• ${_dt('sum.email')}: ${r.email}` : '',
    `• ${_dt('sum.role')}: ${_dOpt(r.clientRole)}`,
    `• ${_dt('sum.type')}: ${_dOpt(r.projectType)}`,
    `• ${_dt('sum.loc')}: ${r.location}`,
    `• ${_dt('sum.status')}: ${_dOpt(r.projectStatus)}`,
    `• ${_dt('sum.services')}: ${(r.services || []).map(_dOpt).join(' / ')}`,
    `• ${_dt('sum.scope')}: ${_dOpt(r.serviceScope)}`,
    `• ${_dt('sum.desc')}: ${r.description}`,
    `• ${_dt('sum.docs')}: ${_dOpt(r.hasDocs)} — ${formatAttachmentNames(r)}`,
    `• ${_dt('sum.start')}: ${_dOpt(r.startWhen)}`,
    `• ${_dt('sum.deadline')}: ${_dOpt(r.deadline)}`,
    `• ${_dt('sum.comm')}: ${_dOpt(r.commPref)}`,
    `• ${_dt('sum.source')}: ${_dOpt(r.source)}`
  ].filter(Boolean).join('\n');
}

function setUploadUI(title, pct, sub) {
  const box = document.getElementById('dq-upload-status');
  if (!box) return;
  if (!title) { box.innerHTML = ''; return; }
  box.innerHTML = `
    <div class="upload-box">
      <div class="upload-box-title"><span>${esc(title)}</span><span>${pct}%</span></div>
      <div class="upload-track"><div class="upload-fill" style="width:${pct}%"></div></div>
      <div class="upload-sub">${esc(sub || '')}</div>
    </div>`;
}

function mapSubmitError(err) {
  const code = err?.code || '';
  const lang = _dLang();
  if (code === 'storage/unauthorized' || code === 'permission-denied') {
    return lang === 'ar' ? 'رفضت قاعدة البيانات أو التخزين حفظ الطلب.' : (lang === 'en' ? 'Database or storage rejected the request.' : "La base de données ou le stockage a refusé l'enregistrement.");
  }
  if (code === 'storage/too-large') {
    return lang === 'ar' ? 'حجم أحد الملفات يتجاوز الحد المسموح به (15MB).' : (lang === 'en' ? 'A file exceeds the 15 MB limit.' : 'Un fichier dépasse la limite de 15 Mo.');
  }
  if (code === 'storage/network' || code === 'unavailable' || code === 'auth/network-request-failed') {
    return lang === 'ar' ? 'انقطع الاتصال بالإنترنت أثناء الإرسال. يرجى إعادة المحاولة.' : (lang === 'en' ? 'Network connection interrupted. Please try again.' : 'Connexion interrompue. Veuillez réessayer.');
  }
  return lang === 'ar' ? 'حدث خطأ أثناء إرسال الطلب. يمكنك إعادة المحاولة أو الإرسال عبر WhatsApp.' : (lang === 'en' ? 'An error occurred. Please retry or send via WhatsApp.' : "Une erreur s'est produite. Réessayez ou envoyez via WhatsApp.");
}

async function submitDevis(skipFiles = false) {
  if (isSubmittingDevis) return;
  for (let s = 1; s <= 6; s++) {
    if (!validateStep(s, s !== formState.step)) {
      formState.step = s;
      renderDevis();
      validateStep(s, false);
      return;
    }
  }

  submitErrorMsg = '';
  const fb = window.TWFirebase;
  const requestCode = 'TW-' + Date.now().toString().slice(-6);

  if (!fb || !fb.isConfigured()) {
    const localRec = {
      docId: requestCode,
      ...buildPayload(requestCode, selectedFiles.map(f => ({ name: f.name, size: f.size, path: '', url: '', provider: 'manual' }))),
      localOnly: true
    };
    const all = loadRequests();
    all.unshift(localRec);
    saveRequests(all);
    lastSubmitted = localRec;
    formState.submitted = true;
    localStorage.removeItem('tw_draft');
    renderDevis();
    toast(_dt('devis.toastLocal'));
    return;
  }

  isSubmittingDevis = true;
  renderDevis();

  try {
    const { id: docId, ref: docRef } = fb.createRequestRef();
    const uploadedAttachments = [];
    const storageReady = fb.isStorageConfigured();
    let filesPendingManually = false;

    if (!skipFiles && selectedFiles.length) {
      if (storageReady) {
        for (let i = 0; i < selectedFiles.length; i++) {
          const f = selectedFiles[i];
          setUploadUI(_dt('devis.uploadTitle', { i: i + 1, n: selectedFiles.length }), 0, f.name);
          const meta = await fb.uploadFile(docId, f, i, pct => {
            setUploadUI(_dt('devis.uploadTitle', { i: i + 1, n: selectedFiles.length }), pct, f.name);
          });
          uploadedAttachments.push(meta);
        }
      } else {
        filesPendingManually = true;
        selectedFiles.forEach(f => {
          uploadedAttachments.push({
            name: f.name,
            size: f.size,
            contentType: f.type || 'application/octet-stream',
            path: '',
            url: '',
            provider: 'manual'
          });
        });
      }
    }

    setUploadUI(_dt('devis.saving'), 100, requestCode);
    const payload = buildPayload(requestCode, uploadedAttachments);
    await fb.saveRequest(docRef, payload);

    lastSubmitted = {
      docId,
      ...payload,
      localOnly: false,
      skippedFiles: (skipFiles && selectedFiles.length > 0) || filesPendingManually
    };
    selectedFiles = [];
    formState.submitted = true;
    isSubmittingDevis = false;
    localStorage.removeItem('tw_draft');
    renderDevis();
    document.getElementById('devis-shell').scrollIntoView({ behavior: 'smooth', block: 'start' });
    toast(_dt('devis.toastOk'));
  } catch (err) {
    console.error('Submit error:', err);
    isSubmittingDevis = false;
    submitErrorMsg = mapSubmitError(err);
    renderDevis();
  }
}

function renderDevisDone(r) {
  const code = r.requestCode || r.id;
  const isLocal = Boolean(r.localOnly);
  const uploadedCount = (r.attachments || []).filter(a => a.url || a.path).length;
  const attText = uploadedCount
    ? `${_dt('devis.filesCount', { n: uploadedCount })} (${r.attachments.filter(a => a.url || a.path).map(a => a.name).join(', ')})`
    : (r.skippedFiles ? _dt('devis.filesSkip') : _dt('devis.filesNone'));
  const isAr = _dLang() === 'ar';
  const dirAlign = isAr ? 'text-align:right' : 'text-align:left';

  return `
    <div class="devis-head" style="padding:1.6rem 2.2rem">
      <span class="devis-brand-tag">THE W – ARCHITECTURE & DESIGN</span>
      <div style="font-size:.82rem;color:var(--taupe-light)">${esc(_dt('devis.doneCode'))} <strong dir="ltr">${esc(code)}</strong></div>
    </div>
    <div class="devis-done">
      <div class="done-icon">${SVG.check}</div>
      <h3>${esc(_dt(isLocal ? 'devis.doneH3Local' : 'devis.doneH3Ok'))}</h3>
      <div class="devis-closing">${_dt(isLocal ? 'devis.doneMsgLocal' : 'devis.doneMsgOk', { code: esc(code) })}</div>
      ${isLocal ? '' : `<p style="font-size:.82rem;color:var(--taupe-dark);margin:-.6rem 0 .9rem">${esc(_dt('devis.doneOptNote'))}</p>`}
      <div class="done-actions">
        <button type="button" class="btn btn-wa" onclick="openWA(formatDevisMessage(lastSubmitted))">${SVG.wa}${esc(_dt(isLocal ? 'devis.waSend' : 'devis.waShare'))}</button>
        <button type="button" class="btn btn-dark" onclick="sendDevisEmail()">${esc(_dt(isLocal ? 'devis.mailSend' : 'devis.mailShare'))}</button>
        <button type="button" class="btn btn-outline-dark" onclick="copyText(formatDevisMessage(lastSubmitted), '${esc(_dt('devis.copiedSum'))}')">${esc(_dt('devis.copySum'))}</button>
      </div>
      <div class="summary-box">
        <div class="summary-row"><strong>${esc(_dt('sum.name'))}</strong><span>${esc(r.fullName)}</span></div>
        <div class="summary-row"><strong>${esc(_dt('sum.phone'))}</strong><span dir="ltr" style="${dirAlign}">${esc(r.phone)}</span></div>
        ${r.email ? `<div class="summary-row"><strong>${esc(_dt('sum.email'))}</strong><span dir="ltr" style="${dirAlign}">${esc(r.email)}</span></div>` : ''}
        <div class="summary-row"><strong>${esc(_dt('sum.role'))}</strong><span>${esc(_dOpt(r.clientRole))}</span></div>
        <div class="summary-row"><strong>${esc(_dt('sum.type'))}</strong><span>${esc(_dOpt(r.projectType))}</span></div>
        <div class="summary-row"><strong>${esc(_dt('sum.loc'))}</strong><span>${esc(r.location)}</span></div>
        <div class="summary-row"><strong>${esc(_dt('sum.status'))}</strong><span>${esc(_dOpt(r.projectStatus))}</span></div>
        <div class="summary-row"><strong>${esc(_dt('sum.services'))}</strong><span>${esc((r.services || []).map(_dOpt).join(' • '))}</span></div>
        <div class="summary-row"><strong>${esc(_dt('sum.scope'))}</strong><span>${esc(_dOpt(r.serviceScope))}</span></div>
        <div class="summary-row"><strong>${esc(_dt('sum.desc'))}</strong><span>${esc(r.description)}</span></div>
        <div class="summary-row"><strong>${esc(_dt('sum.docs'))}</strong><span>${esc(_dOpt(r.hasDocs))} — ${esc(attText)}</span></div>
        <div class="summary-row"><strong>${esc(_dt('sum.start'))}</strong><span>${esc(_dOpt(r.startWhen))}</span></div>
        <div class="summary-row"><strong>${esc(_dt('sum.deadline'))}</strong><span>${esc(_dOpt(r.deadline))}</span></div>
        <div class="summary-row"><strong>${esc(_dt('sum.comm'))}</strong><span>${esc(_dOpt(r.commPref))}</span></div>
        <div class="summary-row"><strong>${esc(_dt('sum.source'))}</strong><span>${esc(_dOpt(r.source))}</span></div>
      </div>
      <div class="done-secondary">
        <button type="button" class="text-link-btn" onclick="startFreshDevis()">${esc(_dt('devis.newReq'))}</button>
        <button type="button" class="text-link-btn" onclick="goPage('home')">${esc(_dt('devis.backHome'))}</button>
      </div>
    </div>`;
}

function sendDevisEmail() {
  if (!lastSubmitted) return;
  const code = lastSubmitted.requestCode || lastSubmitted.id;
  const subject = `Demande de service ${code} - ${lastSubmitted.fullName}`;
  const body = formatDevisMessage(lastSubmitted).replace(/\*/g, '');
  window.location.href = `mailto:${encodeURIComponent(D.contact.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function startFreshDevis() {
  formState = blankDraft();
  selectedFiles = [];
  maxStepReached = 1;
  lastSubmitted = null;
  submitErrorMsg = '';
  localStorage.removeItem('tw_draft');
  renderDevis();
}

function resetDevis() {
  if (!confirm(_dt('devis.confirmReset'))) return;
  startFreshDevis();
  toast(_dt('devis.cleared'));
}
