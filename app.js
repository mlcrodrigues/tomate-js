/* app.js
  Funcionalidade:
  - listas.html: navegação estática (links)
  - compras.html & tarefas.html:
    - adicionar item
    - marcar/desmarcar (checkbox)
    - remover item (com toast)
    - persistência no localStorage (chaves: 'pomodoro_compras' e 'pomodoro_tarefas')
    - tarefas.html mostra contadores criadas/concluídas
*/

(function () {
  // helpers
  const qs = (s, el = document) => el.querySelector(s);
  const qsa = (s, el = document) => Array.from(el.querySelectorAll(s));
  const STORAGE_PREFIX = 'pomodoro_';

  // detect page: listas is static; other pages contain data-list attribute
  const listName = document.body.dataset.list; // 'compras' or 'tarefas' or undefined

  if (!listName) return; // nothing to init on listas.html

  const STORAGE_KEY = STORAGE_PREFIX + listName;
  const form = qs('#form-add');
  const input = qs('#input-item');
  const btnAdd = qs('#btn-add');
  const listEl = qs('#list');
  const toast = qs('#toast');
  const toastText = qs('#toast-text');
  const toastClose = qs('#toast-close');

  // Tarefas-specific counters
  const countCreatedEl = qs('#count-created');
  const countDoneEl = qs('#count-done');

  // initial state load
  let items = load();

  // render initial
  render();

  // form handlers
  btnAdd.addEventListener('click', handleAdd);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleAdd();
  });

  function handleAdd() {
    const text = input.value && input.value.trim();
    if (!text) return;
    const newItem = {
      id: Date.now().toString(),
      text,
      done: false
    };
    items.unshift(newItem); // newest on top
    save();
    render();
    input.value = '';
    input.focus();
  }

  // render list
  function render() {
    listEl.innerHTML = '';
    if (!items.length) {
      const empty = document.createElement('div');
      empty.className = 'empty';
      empty.style.color = '#6b7378';
      empty.style.padding = '20px 0';
      empty.textContent = 'Nenhum item ainda.';
      listEl.appendChild(empty);
    } else {
      items.forEach(item => {
        const li = document.createElement('li');
        li.className = 'item' + (item.done ? ' done' : '');
        li.dataset.id = item.id;

        const left = document.createElement('div');
        left.className = 'left';

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = !!item.done;
        checkbox.addEventListener('change', () => toggleDone(item.id));

        const txt = document.createElement('div');
        txt.className = 'text';
        txt.textContent = item.text;

        left.appendChild(checkbox);
        left.appendChild(txt);

        const btnDelete = document.createElement('button');
        btnDelete.className = 'delete';
        btnDelete.title = 'Remover';
        btnDelete.innerHTML = '🗑️';
        btnDelete.addEventListener('click', () => removeItem(item.id));

        li.appendChild(left);
        li.appendChild(btnDelete);

        listEl.appendChild(li);
      });
    }

    // update counters if tarefas page
    if (listName === 'tarefas') {
      const created = items.length;
      const done = items.filter(i => i.done).length;
      if (countCreatedEl) countCreatedEl.textContent = created;
      if (countDoneEl) countDoneEl.textContent = done;
    }
  }

  function toggleDone(id) {
    const idx = items.findIndex(i => i.id === id);
    if (idx === -1) return;
    items[idx].done = !items[idx].done;
    save();
    render();
  }

  function removeItem(id) {
    const idx = items.findIndex(i => i.id === id);
    if (idx === -1) return;
    const removed = items.splice(idx, 1)[0];
    save();
    render();
    showToast(`"${truncate(removed.text, 40)}" removido.`);
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      console.warn('Não foi possível salvar no localStorage', e);
    }
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : defaultItems();
    } catch (e) {
      return defaultItems();
    }
  }

  function defaultItems() {
    // provide some starter items for demo (optional)
    if (listName === 'compras') {
      return [
        { id: 'c1', text: 'Pão de forma', done: false },
        { id: 'c2', text: 'Café preto', done: false },
        { id: 'c3', text: 'Suco de laranja', done: false },
        { id: 'c4', text: 'Bolacha', done: false }
      ];
    }
    if (listName === 'tarefas') {
      return [
        { id: 't1', text: 'Integre urna interdum massa', done: false },
        { id: 't2', text: 'Revisar relatório semanal', done: false },
        { id: 't3', text: 'Enviar e-mail para o time', done: false },
        { id: 't4', text: 'Organizar pastas do projeto', done: true }
      ];
    }
    return [];
  }

  // TOAST UI
  function showToast(msg) {
    if (!toast) return;
    toastText.textContent = msg;
    toast.classList.remove('hidden');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
      toast.classList.add('hidden');
    }, 4200);
  }
  if (toastClose) toastClose.addEventListener('click', () => {
    toast.classList.add('hidden');
    clearTimeout(toast._timer);
  });

  // small util
  function truncate(str, max) {
    if (!str) return str;
    return str.length > max ? str.slice(0, max - 1) + '…' : str;
  }
})();