// Page logic. API addresses have no leading slash, so they work inside a preview at a sub-address.
const list = document.getElementById('tasks');
const form = document.getElementById('add-form');
const clearButton = document.getElementById('clear-finished');
const input = document.getElementById('title');
const message = document.getElementById('message');
const summary = document.getElementById('summary');

async function call(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || 'Something went wrong');
  return body;
}

function render(tasks) {
  list.innerHTML = '';
  for (const task of tasks) {
    const item = document.createElement('li');
    if (task.done) item.classList.add('done');

    const box = document.createElement('input');
    box.type = 'checkbox';
    box.checked = task.done;
    box.id = `task-${task.id}`;
    box.addEventListener('change', () => toggle(task.id));

    const label = document.createElement('label');
    label.htmlFor = box.id;
    label.textContent = task.title;

    const remove = document.createElement('button');
    remove.className = 'remove';
    remove.type = 'button';
    remove.title = 'Remove';
    remove.textContent = '×';
    remove.addEventListener('click', () => removeTask(task.id));

    item.append(box, label, remove);
    list.append(item);
  }
  const done = tasks.filter((t) => t.done).length;
  summary.textContent = tasks.length ? `${done} of ${tasks.length} done` : 'No tasks yet.';
}

async function load() {
  render(await call('api/tasks'));
}

async function toggle(id) {
  await call(`api/tasks/${id}`, { method: 'PATCH' });
  await load();
}

async function removeTask(id) {
  await call(`api/tasks/${id}`, { method: 'DELETE' });
  await load();
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  message.textContent = '';
  try {
    await call('api/tasks', { method: 'POST', body: JSON.stringify({ title: input.value }) });
    input.value = '';
    await load();
  } catch (err) {
    message.textContent = err.message;
  }
});

clearButton.addEventListener('click', async () => {
  message.textContent = '';
  try {
    await call('api/tasks/clear', { method: 'POST' });
    await load();
  } catch (err) {
    message.textContent = err.message;
  }
});

load().catch((err) => {
  message.textContent = err.message;
});
