/* ============================================
   Taski — Frontend JS
   Communicates with /api/todos REST endpoints
   ============================================ */

const API = '/api/todos';
let todos = [];
let currentFilter = 'all';
let deleteTargetId = null;
let searchTimeout = null;

// ── DOM refs ──────────────────────────────────
const taskList       = document.getElementById('task-list');
const emptyState     = document.getElementById('empty-state');
const modalOverlay   = document.getElementById('modal-overlay');
const confirmOverlay = document.getElementById('confirm-overlay');
const toast          = document.getElementById('toast');

const btnOpenModal   = document.getElementById('btn-open-modal');
const btnCancel      = document.getElementById('btn-cancel');
const modalClose     = document.getElementById('modal-close');
const btnSave        = document.getElementById('btn-save');
const searchInput    = document.getElementById('search-input');

// ── Init ──────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  fetchTodos();
  setupListeners();
});

// ── API calls ─────────────────────────────────
async function fetchTodos(filter = 'all', search = '') {
  try {
    let url = API;
    const params = new URLSearchParams();

    if (search) {
      params.set('search', search);
    } else if (filter === 'pending')   { params.set('completed', 'false'); }
    else if (filter === 'completed') { params.set('completed', 'true'); }
    else if (filter === 'high')      { params.set('priority', 'HIGH'); }
    else if (filter === 'medium')    { params.set('priority', 'MEDIUM'); }
    else if (filter === 'low')       { params.set('priority', 'LOW'); }

    if ([...params].length) url += '?' + params.toString();

    const res = await fetch(url);
    todos = await res.json();
    renderTodos(todos);
    fetchStats();
  } catch (e) {
    showToast('Failed to load tasks.', true);
  }
}

async function fetchStats() {
  try {
    const res = await fetch(API + '/stats');
    const stats = await res.json();
    document.getElementById('stat-total').textContent   = stats.total   || 0;
    document.getElementById('stat-done').textContent    = stats.completed || 0;
    document.getElementById('stat-pending').textContent = stats.pending  || 0;
    document.getElementById('stat-high').textContent    = stats.highPriority || 0;

    document.getElementById('count-all').textContent       = stats.total   || 0;
    document.getElementById('count-pending').textContent   = stats.pending  || 0;
    document.getElementById('count-completed').textContent = stats.completed || 0;
    document.getElementById('count-high').textContent      = stats.highPriority || 0;

    // Progress ring
    const pct = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;
    const circumference = 138.2;
    const offset = circumference - (pct / 100) * circumference;
    document.getElementById('progress-circle').style.strokeDashoffset = offset;
    document.getElementById('progress-pct').textContent = pct + '%';
  } catch (_) {}
}

async function createTodo(data) {
  const res = await fetch(API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Create failed');
  return res.json();
}

async function updateTodo(id, data) {
  const res = await fetch(`${API}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Update failed');
  return res.json();
}

async function toggleTodo(id) {
  const res = await fetch(`${API}/${id}/toggle`, { method: 'PATCH' });
  if (!res.ok) throw new Error('Toggle failed');
  return res.json();
}

async function deleteTodo(id) {
  const res = await fetch(`${API}/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Delete failed');
}

// ── Render ────────────────────────────────────
function renderTodos(list) {
  // Remove existing cards (not the empty state)
  document.querySelectorAll('.task-card').forEach(c => c.remove());

  if (!list || list.length === 0) {
    emptyState.classList.add('visible');
    return;
  }
  emptyState.classList.remove('visible');

  list.forEach((todo, i) => {
    const card = buildCard(todo, i);
    taskList.appendChild(card);
  });
}

function buildCard(todo, i) {
  const card = document.createElement('div');
  card.className = 'task-card' + (todo.completed ? ' is-complete' : '');
  card.dataset.id = todo.id;
  card.style.animationDelay = (i * 30) + 'ms';

  const due = todo.dueDate ? formatDate(todo.dueDate) : null;

  card.innerHTML = `
    <button class="task-check ${todo.completed ? 'checked' : ''}" title="Toggle complete">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <polyline points="20 6 9 17 4 12"/>
      </svg>
    </button>
    <div class="task-body">
      <div class="task-title">${escHtml(todo.title)}</div>
      ${todo.description ? `<div class="task-desc">${escHtml(todo.description)}</div>` : ''}
      <div class="task-meta">
        <span class="badge badge-${todo.priority.toLowerCase()}">${todo.priority}</span>
        ${due ? `<span class="task-due">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/>
            <line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
          </svg>${due}</span>` : ''}
      </div>
    </div>
    <div class="task-actions">
      <button class="btn-icon edit" title="Edit">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
        </svg>
      </button>
      <button class="btn-icon del" title="Delete">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/>
          <path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/>
        </svg>
      </button>
    </div>
  `;

  // Toggle
  card.querySelector('.task-check').addEventListener('click', async () => {
    try {
      await toggleTodo(todo.id);
      fetchTodos(currentFilter, searchInput.value.trim());
      showToast(todo.completed ? 'Marked as pending.' : 'Task completed! ✓');
    } catch { showToast('Could not update task.', true); }
  });

  // Edit
  card.querySelector('.edit').addEventListener('click', () => openEditModal(todo));

  // Delete
  card.querySelector('.del').addEventListener('click', () => {
    deleteTargetId = todo.id;
    confirmOverlay.classList.add('open');
  });

  return card;
}

// ── Modal ─────────────────────────────────────
function openModal(editTodo = null) {
  document.getElementById('edit-id').value     = editTodo ? editTodo.id : '';
  document.getElementById('task-title').value  = editTodo ? editTodo.title : '';
  document.getElementById('task-desc').value   = editTodo ? (editTodo.description || '') : '';
  document.getElementById('task-priority').value = editTodo ? editTodo.priority : 'MEDIUM';
  document.getElementById('task-due').value    = editTodo && editTodo.dueDate
    ? editTodo.dueDate.slice(0, 16) : '';
  document.getElementById('title-error').textContent = '';
  document.getElementById('modal-title').textContent = editTodo ? 'Edit Task' : 'New Task';
  document.getElementById('btn-save').textContent    = editTodo ? 'Save Changes' : 'Create Task';
  modalOverlay.classList.add('open');
  setTimeout(() => document.getElementById('task-title').focus(), 100);
}

function openEditModal(todo) { openModal(todo); }
function closeModal() { modalOverlay.classList.remove('open'); }

btnOpenModal.addEventListener('click', () => openModal());
btnCancel.addEventListener('click', closeModal);
modalClose.addEventListener('click', closeModal);
modalOverlay.addEventListener('click', e => { if (e.target === modalOverlay) closeModal(); });

btnSave.addEventListener('click', async () => {
  const title = document.getElementById('task-title').value.trim();
  if (!title) {
    document.getElementById('title-error').textContent = 'Title is required.';
    document.getElementById('task-title').focus();
    return;
  }
  document.getElementById('title-error').textContent = '';

  const editId  = document.getElementById('edit-id').value;
  const dueRaw  = document.getElementById('task-due').value;

  const payload = {
    title,
    description: document.getElementById('task-desc').value.trim() || null,
    priority:    document.getElementById('task-priority').value,
    dueDate:     dueRaw ? dueRaw + ':00' : null
  };

  try {
    btnSave.disabled = true;
    if (editId) {
      await updateTodo(editId, payload);
      showToast('Task updated.');
    } else {
      await createTodo(payload);
      showToast('Task created.');
    }
    closeModal();
    fetchTodos(currentFilter, searchInput.value.trim());
  } catch { showToast('Something went wrong.', true); }
  finally  { btnSave.disabled = false; }
});

// Enter key in title field
document.getElementById('task-title').addEventListener('keydown', e => {
  if (e.key === 'Enter') btnSave.click();
});

// ── Filters ───────────────────────────────────
document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', () => {
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    item.classList.add('active');
    currentFilter = item.dataset.filter;
    searchInput.value = '';
    updatePageMeta(currentFilter);
    fetchTodos(currentFilter);
  });
});

function updatePageMeta(filter) {
  const titles = {
    all: ['All Tasks', 'Everything on your plate'],
    pending: ['Pending', 'Tasks still in progress'],
    completed: ['Completed', 'Well done!'],
    high: ['High Priority', 'Urgent items first'],
    medium: ['Medium Priority', 'On the radar'],
    low: ['Low Priority', 'When you get to it']
  };
  const [title, sub] = titles[filter] || titles.all;
  document.getElementById('page-title').textContent = title;
  document.getElementById('page-sub').textContent   = sub;
}

// ── Search ────────────────────────────────────
searchInput.addEventListener('input', () => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    const q = searchInput.value.trim();
    if (q) {
      document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
      document.querySelector('[data-filter="all"]').classList.add('active');
      currentFilter = 'all';
      document.getElementById('page-title').textContent = `Results for "${q}"`;
      document.getElementById('page-sub').textContent   = 'Search results';
    } else {
      updatePageMeta(currentFilter);
    }
    fetchTodos(currentFilter, q);
  }, 350);
});

// ── Delete confirm ────────────────────────────
document.getElementById('confirm-cancel').addEventListener('click', () => {
  confirmOverlay.classList.remove('open');
  deleteTargetId = null;
});

document.getElementById('confirm-delete').addEventListener('click', async () => {
  if (!deleteTargetId) return;
  try {
    await deleteTodo(deleteTargetId);
    confirmOverlay.classList.remove('open');
    deleteTargetId = null;
    fetchTodos(currentFilter, searchInput.value.trim());
    showToast('Task deleted.');
  } catch { showToast('Could not delete task.', true); }
});

// ── Toast ─────────────────────────────────────
function showToast(msg, isError = false) {
  toast.textContent = msg;
  toast.style.background = isError ? 'var(--red)' : 'var(--text-1)';
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2800);
}

// ── Helpers ───────────────────────────────────
function escHtml(str) {
  return String(str)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function formatDate(iso) {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' });
  } catch { return ''; }
}

function setupListeners() {
  // Keyboard shortcut: N = new task
  document.addEventListener('keydown', e => {
    if (e.key === 'n' && !modalOverlay.classList.contains('open') &&
        document.activeElement.tagName !== 'INPUT' &&
        document.activeElement.tagName !== 'TEXTAREA') {
      openModal();
    }
    if (e.key === 'Escape') {
      closeModal();
      confirmOverlay.classList.remove('open');
    }
  });
}
