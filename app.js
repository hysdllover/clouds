/* ============================================
   Study Hub v2 — clouds-style task manager
   ============================================ */

const STORAGE_KEY = 'studyHubV2_data';
const STATUSES = ['todo', 'doing', 'done'];
const STATUS_LABEL = { todo: 'To do', doing: 'In progress', done: 'Done' };

const PALETTE = [
  { id: 'navy',       label: '네이비' },
  { id: 'olive',      label: '올리브' },
  { id: 'violet',     label: '바이올렛' },
  { id: 'rose',       label: '로즈' },
  { id: 'sand',       label: '샌드' },
  { id: 'terracotta', label: '테라코타' },
  { id: 'sage',       label: '세이지' },
  { id: 'teal',       label: '틸' },
  { id: 'mauve',      label: '모브' },
  { id: 'plum',       label: '플럼' },
  { id: 'clay',       label: '클레이' },
  { id: 'slate',      label: '슬레이트' }
];

const DEFAULT_DATA = {
  subjects: [
    { id: 's-mij', name: '미적', color: 'navy' },
    { id: 's-htg', name: '확통', color: 'olive' },
    { id: 's-eom', name: '언매', color: 'violet' },
    { id: 's-smm', name: '사문', color: 'rose' },
    { id: 's-tam', name: '과탐', color: 'olive' },
    { id: 's-eng', name: '영어', color: 'violet' }
  ],
  schedules: [
    { id: 'sch-6p',  name: '6평',  date: '2026-06-04' },
    { id: 'sch-km',  name: '기말', date: '2026-06-29' },
    { id: 'sch-7m',  name: '7모',  date: '2026-07-08' }
  ],
  tasks: [
    /* example tasks omitted for fresh start; populated on first run below */
  ]
};

// ---------- Storage ----------
function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const fresh = structuredClone(DEFAULT_DATA);
      seedExampleTasks(fresh);
      return fresh;
    }
    const parsed = JSON.parse(raw);
    return { ...structuredClone(DEFAULT_DATA), ...parsed };
  } catch (e) {
    return structuredClone(DEFAULT_DATA);
  }
}

function seedExampleTasks(d) {
  const subj = name => d.subjects.find(s => s.name === name)?.id;
  d.tasks = [
    { id: newId('t'), title: '적분 개념정리', status: 'todo', subjectId: subj('미적'), details: null },
    { id: newId('t'), title: '수특 문제풀이 및 정리', status: 'doing', subjectId: subj('미적'),
      details: [
        { id: newId('u'), unit: '05 도함수 활용', progress: 90, review: false },
        { id: newId('u'), unit: '06 적분법',      progress: 0,  review: false },
        { id: newId('u'), unit: '07 정적분 활용',  progress: 0,  review: false }
      ]},
    { id: newId('t'), title: '확률변수 개념정리', status: 'todo', subjectId: subj('확통'), details: null },
    { id: newId('t'), title: '수특 문제풀이 및 정리 (2)', status: 'todo', subjectId: subj('확통'),
      details: [
        { id: newId('u'), unit: '05 이산확률변수 확률분포', progress: 0, review: false },
        { id: newId('u'), unit: '06 연속확률변수 확률분포', progress: 0, review: false },
        { id: newId('u'), unit: '07 통계적 추정',          progress: 0, review: false }
      ]},
    { id: newId('t'), title: '규토N제 문제풀이 및 오답', status: 'doing', subjectId: subj('확통'),
      details: [
        { id: newId('u'), unit: '05 이산확률변수 확률분포', progress: 40, review: false },
        { id: newId('u'), unit: '06 연속확률변수 확률분포', progress: 40, review: false },
        { id: newId('u'), unit: '07 통계적 추정',          progress: 0,  review: false }
      ]},
    { id: newId('t'), title: '강기분 문장성분 인강', status: 'todo', subjectId: subj('언매'), details: null },
    { id: newId('t'), title: '자이스토리 문제풀이 및 오답', status: 'doing', subjectId: subj('확통'),
      details: [
        { id: newId('u'), unit: '01 순열',                progress: 50, review: false },
        { id: newId('u'), unit: '02 중복조합, 이항정리',    progress: 0,  review: false },
        { id: newId('u'), unit: '03 확률',                progress: 0,  review: false },
        { id: newId('u'), unit: '04 조건부확률',           progress: 0,  review: false },
        { id: newId('u'), unit: '05 이산확률변수 확률분포', progress: 0,  review: false },
        { id: newId('u'), unit: '06 연속확률변수 확률분포', progress: 0,  review: false },
        { id: newId('u'), unit: '07 통계적 추정',          progress: 0,  review: false }
      ]},
    { id: newId('t'), title: '수능특강 지문정리', status: 'doing', subjectId: subj('영어'), details: null }
  ];
}

function saveData() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(DATA)); }
  catch (e) { alert('저장 실패. 저장공간을 확인해 주세요.'); }
}

let DATA = loadData();
let UI = { expanded: new Set(), filterStatus: '', filterSubject: '' };

function newId(p = 'x') {
  return p + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

function escapeHtml(s) {
  if (s == null) return '';
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
                  .replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}

function daysUntil(dateStr) {
  const t = new Date(dateStr + 'T00:00:00');
  const now = new Date(); now.setHours(0,0,0,0);
  return Math.round((t - now) / 86400000);
}
function formatDDay(dateStr) {
  const d = daysUntil(dateStr);
  if (d === 0) return 'D-DAY';
  return d > 0 ? `D-${d}` : `D+${-d}`;
}
function formatDate(s) {
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const d = new Date(s + 'T00:00:00');
  return `${months[d.getMonth()]} ${d.getDate()} ${d.getFullYear()}`;
}

// ---------- Subjects ----------
function getSubject(id) { return DATA.subjects.find(s => s.id === id); }
function subjectColor(id) { return getSubject(id)?.color || 'empty'; }
function subjectName(id) { return getSubject(id)?.name || '미지정'; }

// ============================================
//   RENDER
// ============================================

function renderAll() {
  renderSchedules();
  renderFilters();
  renderTasks();
}

function renderSchedules() {
  const mount = document.getElementById('sched-mount');
  const sorted = [...DATA.schedules].sort((a,b) => new Date(a.date) - new Date(b.date));

  let html = `
    <table class="sched-table">
      <thead><tr>
        <th style="width: 30%;">sche</th>
        <th>date</th>
        <th style="width: 90px; text-align:right;">D-day</th>
        <th style="width: 32px;"></th>
      </tr></thead>
      <tbody>`;

  if (sorted.length === 0) {
    html += `<tr><td colspan="4" class="empty" style="padding: 1.5rem;">일정 없음</td></tr>`;
  } else {
    html += sorted.map(s => {
      const d = daysUntil(s.date);
      const cls = d < 0 ? 'past' : (d <= 30 ? 'urgent' : '');
      return `
        <tr class="sched-row">
          <td class="sched-name">${escapeHtml(s.name)}</td>
          <td class="sched-date">${formatDate(s.date)}</td>
          <td class="sched-dday ${cls}">${formatDDay(s.date)}</td>
          <td><button class="row-del" onclick="deleteSchedule('${s.id}')" title="삭제">×</button></td>
        </tr>`;
    }).join('');
  }
  html += `</tbody></table>
    <div class="add-row">
      <input class="add-input" id="sch-name"  placeholder="이름 (예: 9평)"  style="max-width: 30%;">
      <input class="add-input" id="sch-date"  type="date">
      <button class="btn btn-sm" onclick="addSchedule()">+ 추가</button>
    </div>`;
  mount.innerHTML = html;
}

function renderFilters() {
  const sMount = document.getElementById('filter-status');
  sMount.innerHTML = `
    <div class="filter-chip ${!UI.filterStatus ? 'active' : ''}" onclick="setStatusFilter('')">전체</div>
    ${STATUSES.map(s => `
      <div class="filter-chip ${UI.filterStatus === s ? 'active' : ''}" onclick="setStatusFilter('${s}')">
        ${STATUS_LABEL[s]}
      </div>`).join('')}
  `;

  const subMount = document.getElementById('filter-subject');
  subMount.innerHTML = `
    <div class="filter-chip ${!UI.filterSubject ? 'active' : ''}" onclick="setSubjectFilter('')">전체</div>
    ${DATA.subjects.map(s => `
      <div class="filter-chip ${UI.filterSubject === s.id ? 'active' : ''}" onclick="setSubjectFilter('${s.id}')">
        ${escapeHtml(s.name)}
      </div>`).join('')}
  `;
}

function setStatusFilter(s) { UI.filterStatus = s; renderFilters(); renderTasks(); }
function setSubjectFilter(s) { UI.filterSubject = s; renderFilters(); renderTasks(); }

function filteredTasks() {
  return DATA.tasks.filter(t => {
    if (UI.filterStatus && t.status !== UI.filterStatus) return false;
    if (UI.filterSubject && t.subjectId !== UI.filterSubject) return false;
    return true;
  });
}

function renderTasks() {
  const mount = document.getElementById('task-mount');
  const items = filteredTasks();

  if (DATA.tasks.length === 0) {
    mount.innerHTML = `
      <div class="empty"><div class="empty-mark">·</div>작업이 없습니다.<br>아래에서 추가해 보세요.</div>
      ${renderAddTaskRow()}`;
    return;
  }

  if (items.length === 0) {
    mount.innerHTML = `
      <div class="empty"><div class="empty-mark">·</div>필터 조건에 맞는 작업이 없습니다.</div>
      ${renderAddTaskRow()}`;
    return;
  }

  let html = '<div class="task-list" id="task-list">';
  items.forEach(t => { html += renderTaskRow(t); });
  html += '</div>';
  html += renderAddTaskRow();
  mount.innerHTML = html;
  attachDragHandlers();
}

function renderTaskRow(t) {
  const sub = getSubject(t.subjectId);
  const hasDetails = Array.isArray(t.details) && t.details.length > 0;
  const expanded = UI.expanded.has(t.id);
  const hasAnyDetails = t.details !== null; // null = never had; [] = empty; [...] = items

  return `
    <div class="task-row ${expanded ? 'expanded' : ''}" draggable="true" data-id="${t.id}">
      <span class="drag-handle" title="끌어서 순서 변경">⋮⋮</span>
      <div class="task-title-wrap">
        <input type="text" class="task-title ${hasDetails ? 'has-detail' : ''} ${t.status === 'done' ? 'done' : ''}"
               value="${escapeHtml(t.title)}"
               onchange="updateTaskTitle('${t.id}', this.value)">
        <button class="task-toggle-detail" onclick="toggleDetail('${t.id}')" title="단원 진도">
          ${expanded ? '▾ 닫기' : (hasDetails ? `▸ 단원 ${t.details.length}` : '▸ 단원')}
        </button>
      </div>
      <span class="status-pill status-${t.status}" onclick="cycleStatus('${t.id}')" title="클릭해 상태 변경">
        ${STATUS_LABEL[t.status]}
      </span>
      <span class="subj-tag tag-${sub ? sub.color : 'empty'}" onclick="openSubjectPicker('${t.id}')" title="과목 변경">
        ${sub ? `<span class="subj-dot dot-${sub.color}"></span>${escapeHtml(sub.name)}` : '+ 과목'}
      </span>
      <button class="row-del" onclick="deleteTask('${t.id}')" title="삭제">×</button>
      ${expanded ? renderDetail(t) : ''}
    </div>`;
}

function renderDetail(t) {
  const rows = (t.details || []).map(u => {
    const pct = Math.max(0, Math.min(100, u.progress || 0));
    return `
      <tr class="detail-tr">
        <td><input class="detail-unit" value="${escapeHtml(u.unit)}"
                   onchange="updateUnit('${t.id}','${u.id}','unit', this.value)"></td>
        <td class="progress-cell">
          <div class="progress-bar-bg"><div class="progress-bar-fill" style="width:${pct}%"></div></div>
        </td>
        <td class="right">
          <input type="number" class="progress-input" min="0" max="100" value="${pct}"
                 onchange="updateUnit('${t.id}','${u.id}','progress', this.value)">%
        </td>
        <td class="center">
          <input type="checkbox" class="review-check" ${u.review ? 'checked' : ''}
                 onchange="updateUnit('${t.id}','${u.id}','review', this.checked)">
        </td>
        <td><button class="row-del" onclick="deleteUnit('${t.id}','${u.id}')">×</button></td>
      </tr>`;
  }).join('');

  return `
    <div class="task-detail">
      <table class="detail-table">
        <thead><tr>
          <th>단원</th>
          <th>진도</th>
          <th class="right">%</th>
          <th class="center">복습</th>
          <th style="width:28px;"></th>
        </tr></thead>
        <tbody>
          ${rows || `<tr><td colspan="5" class="empty" style="padding: 0.8rem;">단원 없음</td></tr>`}
        </tbody>
      </table>
      <div class="detail-add-row">
        <input class="detail-add-input" id="unit-add-${t.id}" placeholder="+ 단원 이름 (예: 08 미분방정식)"
               onkeydown="if(event.key==='Enter') addUnit('${t.id}', this)">
        <button class="btn btn-sm" onclick="addUnit('${t.id}', document.getElementById('unit-add-${t.id}'))">추가</button>
      </div>
    </div>`;
}

function renderAddTaskRow() {
  return `
    <div class="add-row">
      <input class="add-input" id="new-task-title" placeholder="+ 새 작업 추가 (Enter)"
             onkeydown="if(event.key==='Enter') addTask()">
      <button class="btn btn-sm btn-primary" onclick="addTask()">추가</button>
    </div>`;
}

// ============================================
//   ACTIONS — Tasks
// ============================================

function addTask() {
  const input = document.getElementById('new-task-title');
  const title = input.value.trim();
  if (!title) { input.focus(); return; }
  DATA.tasks.push({
    id: newId('t'),
    title,
    status: 'todo',
    subjectId: DATA.subjects[0]?.id || null,
    details: null
  });
  saveData();
  input.value = '';
  renderTasks();
  setTimeout(() => document.getElementById('new-task-title')?.focus(), 30);
}

function updateTaskTitle(id, value) {
  const t = DATA.tasks.find(x => x.id === id);
  const v = value.trim();
  if (!v) return;
  t.title = v;
  saveData();
}

function cycleStatus(id) {
  const t = DATA.tasks.find(x => x.id === id);
  const i = STATUSES.indexOf(t.status);
  t.status = STATUSES[(i + 1) % STATUSES.length];
  saveData();
  renderTasks();
}

function deleteTask(id) {
  const t = DATA.tasks.find(x => x.id === id);
  if (!confirm(`'${t.title}' 작업을 삭제할까요?`)) return;
  DATA.tasks = DATA.tasks.filter(x => x.id !== id);
  UI.expanded.delete(id);
  saveData();
  renderTasks();
}

function toggleDetail(id) {
  const t = DATA.tasks.find(x => x.id === id);
  if (UI.expanded.has(id)) {
    UI.expanded.delete(id);
  } else {
    UI.expanded.add(id);
    if (!Array.isArray(t.details)) t.details = [];
    saveData();
  }
  renderTasks();
}

// ============================================
//   ACTIONS — Units
// ============================================

function addUnit(taskId, inputEl) {
  const v = inputEl.value.trim();
  if (!v) return;
  const t = DATA.tasks.find(x => x.id === taskId);
  if (!Array.isArray(t.details)) t.details = [];
  t.details.push({ id: newId('u'), unit: v, progress: 0, review: false });
  saveData();
  inputEl.value = '';
  renderTasks();
  setTimeout(() => document.getElementById(`unit-add-${taskId}`)?.focus(), 30);
}

function updateUnit(taskId, unitId, key, value) {
  const t = DATA.tasks.find(x => x.id === taskId);
  const u = t.details.find(x => x.id === unitId);
  if (key === 'progress') value = Math.max(0, Math.min(100, Number(value) || 0));
  if (key === 'unit') value = String(value).trim() || u.unit;
  u[key] = value;
  saveData();
  if (key === 'progress') renderTasks(); // refresh bar
}

function deleteUnit(taskId, unitId) {
  const t = DATA.tasks.find(x => x.id === taskId);
  t.details = t.details.filter(x => x.id !== unitId);
  saveData();
  renderTasks();
}

// ============================================
//   ACTIONS — Schedule
// ============================================

function addSchedule() {
  const name = document.getElementById('sch-name').value.trim();
  const date = document.getElementById('sch-date').value;
  if (!name || !date) { alert('이름과 날짜를 모두 입력해 주세요.'); return; }
  DATA.schedules.push({ id: newId('sch'), name, date });
  saveData();
  renderSchedules();
}

function deleteSchedule(id) {
  if (!confirm('이 일정을 삭제할까요?')) return;
  DATA.schedules = DATA.schedules.filter(s => s.id !== id);
  saveData();
  renderSchedules();
}

// ============================================
//   Subject picker (modal)
// ============================================

function openSubjectPicker(taskId) {
  const t = DATA.tasks.find(x => x.id === taskId);
  const html = `
    <div class="modal-backdrop" onclick="if(event.target===this) closeModal()">
      <div class="modal">
        <div class="modal-title">과목 선택</div>
        <div class="modal-row">
          <div class="subj-manager">
            ${DATA.subjects.map(s => `
              <div class="subj-chip tag-${s.color}" onclick="setTaskSubject('${taskId}','${s.id}')">
                <span class="subj-dot dot-${s.color}"></span>${escapeHtml(s.name)}
                ${t.subjectId === s.id ? '✓' : ''}
              </div>`).join('')}
            ${t.subjectId ? `<div class="subj-chip tag-empty" onclick="setTaskSubject('${taskId}','')">제거</div>` : ''}
          </div>
        </div>
        <div class="modal-actions">
          <button class="btn btn-sm" onclick="openSubjectsManager(); closeModal();">+ 과목 관리</button>
          <button class="btn btn-sm" onclick="closeModal()">닫기</button>
        </div>
      </div>
    </div>`;
  document.getElementById('modal-mount').innerHTML = html;
}

function setTaskSubject(taskId, subjectId) {
  const t = DATA.tasks.find(x => x.id === taskId);
  t.subjectId = subjectId || null;
  saveData();
  closeModal();
  renderTasks();
}

function closeModal() {
  document.getElementById('modal-mount').innerHTML = '';
}

// ============================================
//   Subjects manager (modal)
// ============================================

function openSubjectsManager() {
  const html = `
    <div class="modal-backdrop" onclick="if(event.target===this) closeModal()">
      <div class="modal modal-wide">
        <div class="modal-title">과목 관리</div>
        <div class="subj-edit-list">
          ${DATA.subjects.map(s => `
            <div class="subj-edit-row">
              <div class="subj-edit-head">
                <span class="subj-dot dot-${s.color}" style="width:8px;height:8px;"></span>
                <input class="subj-edit-name" value="${escapeHtml(s.name)}"
                       onchange="renameSubject('${s.id}', this.value)">
                <button class="row-del" onclick="deleteSubject('${s.id}')" title="삭제">×</button>
              </div>
              <div class="subj-edit-palette">
                ${PALETTE.map(p => `
                  <div class="swatch swatch-sm s-${p.id} ${s.color === p.id ? 'active' : ''}"
                       title="${p.label}"
                       onclick="changeSubjectColor('${s.id}','${p.id}')"></div>
                `).join('')}
              </div>
            </div>`).join('')}
        </div>

        <div class="modal-row" style="margin-top: 1.25rem; padding-top: 1rem; border-top: 1px solid var(--line);">
          <label>새 과목 이름</label>
          <input class="input" id="new-subj-name" placeholder="예: 한국지리" style="width:100%;"
                 onkeydown="if(event.key==='Enter') addSubject()">
        </div>
        <div class="modal-row">
          <label>색상</label>
          <div class="color-swatches" id="new-subj-colors">
            ${PALETTE.map((p, i) => `
              <div class="swatch s-${p.id} ${i === 0 ? 'active' : ''}" data-c="${p.id}" title="${p.label}"></div>
            `).join('')}
          </div>
        </div>
        <div class="modal-actions">
          <button class="btn btn-sm btn-primary" onclick="addSubject()">+ 추가</button>
          <button class="btn btn-sm" onclick="closeModal(); renderAll();">닫기</button>
        </div>
      </div>
    </div>`;
  document.getElementById('modal-mount').innerHTML = html;

  document.querySelectorAll('#new-subj-colors .swatch').forEach(sw => {
    sw.addEventListener('click', () => {
      document.querySelectorAll('#new-subj-colors .swatch').forEach(x => x.classList.remove('active'));
      sw.classList.add('active');
    });
  });
}

function changeSubjectColor(id, color) {
  const s = DATA.subjects.find(x => x.id === id);
  if (!s) return;
  s.color = color;
  saveData();
  openSubjectsManager(); // re-render modal with new color
}

function addSubject() {
  const name = document.getElementById('new-subj-name').value.trim();
  const c = document.querySelector('#new-subj-colors .swatch.active')?.dataset.c || 'navy';
  if (!name) { alert('이름을 입력해 주세요.'); return; }
  if (DATA.subjects.some(s => s.name === name)) { alert('이미 있는 과목입니다.'); return; }
  DATA.subjects.push({ id: newId('s'), name, color: c });
  saveData();
  openSubjectsManager(); // re-render modal
}

function renameSubject(id, value) {
  const s = DATA.subjects.find(x => x.id === id);
  const v = value.trim();
  if (!v || v === s.name) return;
  s.name = v;
  saveData();
}

function deleteSubject(id) {
  const s = DATA.subjects.find(x => x.id === id);
  if (!confirm(`'${s.name}' 과목을 삭제할까요?\n(연결된 작업은 미지정으로 표시됩니다.)`)) return;
  DATA.subjects = DATA.subjects.filter(x => x.id !== id);
  DATA.tasks.forEach(t => { if (t.subjectId === id) t.subjectId = null; });
  saveData();
  openSubjectsManager();
}

// ============================================
//   JSON I/O
// ============================================

function exportJSON() {
  const blob = new Blob([JSON.stringify(DATA, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `study-hub-${new Date().toISOString().slice(0,10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function importJSON(file) {
  const r = new FileReader();
  r.onload = e => {
    try {
      const parsed = JSON.parse(e.target.result);
      if (!parsed.tasks || !parsed.subjects) throw new Error('형식 오류');
      if (!confirm('현재 데이터를 덮어씁니다. 계속할까요?')) return;
      DATA = { ...structuredClone(DEFAULT_DATA), ...parsed };
      saveData();
      renderAll();
    } catch (err) { alert('파일 형식이 올바르지 않습니다.'); }
  };
  r.readAsText(file);
}

// ============================================
//   Drag & drop reordering
// ============================================

let dragId = null;

function attachDragHandlers() {
  const rows = document.querySelectorAll('.task-row');
  rows.forEach(row => {
    row.addEventListener('dragstart', e => {
      dragId = row.dataset.id;
      row.classList.add('dragging');
      e.dataTransfer.effectAllowed = 'move';
      // Firefox needs setData to actually fire drag events
      try { e.dataTransfer.setData('text/plain', dragId); } catch (_) {}
    });
    row.addEventListener('dragend', () => {
      row.classList.remove('dragging');
      document.querySelectorAll('.task-row').forEach(r => {
        r.classList.remove('drag-over-top','drag-over-bot');
      });
      dragId = null;
    });
    row.addEventListener('dragover', e => {
      e.preventDefault();
      if (!dragId || row.dataset.id === dragId) return;
      const rect = row.getBoundingClientRect();
      const before = (e.clientY - rect.top) < rect.height / 2;
      row.classList.toggle('drag-over-top', before);
      row.classList.toggle('drag-over-bot', !before);
    });
    row.addEventListener('dragleave', () => {
      row.classList.remove('drag-over-top','drag-over-bot');
    });
    row.addEventListener('drop', e => {
      e.preventDefault();
      if (!dragId || row.dataset.id === dragId) return;
      const targetId = row.dataset.id;
      const rect = row.getBoundingClientRect();
      const before = (e.clientY - rect.top) < rect.height / 2;
      moveTask(dragId, targetId, before);
    });
  });
}

function moveTask(fromId, toId, before) {
  const from = DATA.tasks.findIndex(t => t.id === fromId);
  if (from < 0) return;
  const [moved] = DATA.tasks.splice(from, 1);
  let to = DATA.tasks.findIndex(t => t.id === toId);
  if (!before) to += 1;
  DATA.tasks.splice(to, 0, moved);
  saveData();
  renderTasks();
}

// ============================================
//   Init
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  renderAll();

  // file import wiring
  const fileInput = document.getElementById('file-input');
  if (fileInput) {
    fileInput.addEventListener('change', e => {
      const f = e.target.files[0];
      if (f) importJSON(f);
      e.target.value = '';
    });
  }
});

// PWA service worker
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./service-worker.js').catch(() => {});
  });
}
