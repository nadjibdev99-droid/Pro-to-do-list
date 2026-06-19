/* Pro To-Do app (works standalone) */
(() => {
  const $ = (sel, p = document) => p.querySelector(sel);
  const $$ = (sel, p = document) => Array.from(p.querySelectorAll(sel));

  const input = $('#taskInput');
  const addBtn = $('#addBtn');
  const list = $('#taskList');
  const itemsLeft = $('#itemsLeft');
  const clearCompletedBtn = $('#clearCompleted');
  const exportBtn = $('#exportTasks');
  const searchInput = $('#searchInput');
  const themeToggle = $('#themeToggle');
  const filterChips = $$('.chip');

  const STORAGE_KEY = 'pro_todo_tasks_v1';
  const THEME_KEY = 'pro_todo_theme_v1';

  let state = {
    tasks: [],
    filter: 'all',
    query: ''
  };

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      state.tasks = raw ? JSON.parse(raw) : [];
    } catch {
      state.tasks = [];
    }
  }
  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.tasks));
  }
  function uid() { return Math.random().toString(36).slice(2, 9); }

  function addTask(text) {
    const t = String(text || '').trim();
    if (!t) return;
    state.tasks.unshift({ id: uid(), text: t, done: false, createdAt: Date.now() });
    input.value = '';
    save();
    render();
  }

  function toggleTask(id) {
    const task = state.tasks.find(t => t.id === id);
    if (!task) return;
    task.done = !task.done;
    save();
    render();
  }

  function deleteTask(id) {
    state.tasks = state.tasks.filter(t => t.id !== id);
    save();
    render();
  }

  function editTask(id) {
    const li = list.querySelector(`[data-id="${id}"]`);
    if (!li) return;
    const label = li.querySelector('.label');
    const old = label.textContent;
    const edit = document.createElement('input');
    edit.type = 'text';
    edit.value = old;
    edit.className = 'edit-input';
    edit.style.width = '100%';
    label.replaceWith(edit);
    edit.focus();
    edit.select();

    function commit() {
      const v = String(edit.value || '').trim();
      const task = state.tasks.find(t => t.id === id);
      if (task) task.text = v || old;
      save();
      render();
    }

    edit.addEventListener('blur', commit);
    edit.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') commit();
      if (e.key === 'Escape') render();
    });
  }

  function clearCompleted() {
    state.tasks = state.tasks.filter(t => !t.done);
    save();
    render();
  }

  function exportTasks() {
    const data = JSON.stringify(state.tasks, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'tasks.json'; a.click();
    URL.revokeObjectURL(url);
  }

  function setFilter(f) {
    state.filter = f;
    filterChips.forEach(c => c.classList.toggle('active', c.dataset.filter === f));
    render();
  }

  function setQuery(q) {
    state.query = (q || '').toLowerCase();
    render();
  }

  function getVisible() {
    let arr = state.tasks.slice();
    if (state.filter === 'active') arr = arr.filter(t => !t.done);
    if (state.filter === 'completed') arr = arr.filter(t => t.done);
    if (state.query) arr = arr.filter(t => t.text.toLowerCase().includes(state.query));
    return arr;
  }

  function updateCounter() {
    const left = state.tasks.filter(t => !t.done).length;
    itemsLeft.textContent = `${left} item${left !== 1 ? 's' : ''} left`;
  }

  function render() {
    list.innerHTML = '';
    const visible = getVisible();
    for (const t of visible) {
      const li = document.createElement('li');
      li.className = 'task' + (t.done ? ' completed' : '');
      li.dataset.id = t.id;

      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.className = 'cb';
      cb.checked = !!t.done;
      cb.addEventListener('change', () => toggleTask(t.id));

      const span = document.createElement('span');
      span.className = 'label';
      span.textContent = t.text;

      const actions = document.createElement('div');
      actions.className = 'actions';

      const editBtn = document.createElement('button');
      editBtn.className = 'icon-btn';
      editBtn.title = 'Edit';
      editBtn.innerText = '✏️';
      editBtn.addEventListener('click', () => editTask(t.id));

      const delBtn = document.createElement('button');
      delBtn.className = 'icon-btn danger';
      delBtn.title = 'Delete';
      delBtn.innerText = '🗑️';
      delBtn.addEventListener('click', () => deleteTask(t.id));

      actions.append(editBtn, delBtn);
      li.append(cb, span, actions);
      list.appendChild(li);
    }
    updateCounter();
  }

  // events
  addBtn.addEventListener('click', () => addTask(input.value));
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') addTask(input.value); });

  list.addEventListener('click', (e) => {
    // clicks handled on individual buttons (edit/delete) already
  });

  clearCompletedBtn.addEventListener('click', clearCompleted);
  exportBtn.addEventListener('click', exportTasks);
  filterChips.forEach(chip => chip.addEventListener('click', () => setFilter(chip.dataset.filter)));
  searchInput.addEventListener('input', (e) => setQuery(e.target.value));

  // theme
  function applyTheme(theme) {
    if (theme === 'light') {
      document.documentElement.style.setProperty('--bg', '#f6f7fb');
      document.documentElement.style.setProperty('--text', '#0f1226');
      document.documentElement.style.setProperty('--panel', 'rgba(0,0,0,0.04)');
      document.documentElement.style.setProperty('--panel-strong', 'rgba(0,0,0,0.08)');
    } else {
      document.documentElement.style.setProperty('--bg', '#0f1226');
      document.documentElement.style.setProperty('--text', '#e9ecf1');
      document.documentElement.style.setProperty('--panel', 'rgba(255,255,255,0.06)');
      document.documentElement.style.setProperty('--panel-strong', 'rgba(255,255,255,0.12)');
    }
  }
  let theme = localStorage.getItem(THEME_KEY) || 'dark';
  applyTheme(theme);
  themeToggle.textContent = theme === 'dark' ? '🌙' : '☀️';
  themeToggle.addEventListener('click', () => {
    theme = theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem(THEME_KEY, theme);
    themeToggle.textContent = theme === 'dark' ? '🌙' : '☀️';
    applyTheme(theme);
  });

  // init
  load();
  render();
})();
