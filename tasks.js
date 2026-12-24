// The task list, kept in memory while the server runs.

function createStore(initial = []) {
  let tasks = initial.map((t) => ({ ...t }));
  let nextId = tasks.reduce((max, t) => Math.max(max, t.id), 0) + 1;

  return {
    list() {
      return tasks.map((t) => ({ ...t }));
    },
    add(title) {
      const text = String(title || '').trim();
      if (!text) throw new Error('A task needs a title');
      if (text.length > 120) throw new Error('Keep the title under 120 characters');
      const task = { id: nextId++, title: text, done: false };
      tasks.push(task);
      return { ...task };
    },
    toggle(id) {
      const task = tasks.find((t) => t.id === id);
      if (!task) return null;
      task.done = !task.done;
      return { ...task };
    },
    remove(id) {
      const before = tasks.length;
      tasks = tasks.filter((t) => t.id !== id);
      return tasks.length < before;
    },
    clearFinished() {
      const before = tasks.length;
      tasks = tasks.filter((t) => !t.done);
      return before - tasks.length;
    },
  };
}

module.exports = { createStore };
