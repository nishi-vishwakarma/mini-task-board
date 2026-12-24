const test = require('node:test');
const assert = require('node:assert');
const { createStore } = require('../tasks');

test('adds a task with a trimmed title', () => {
  const store = createStore();
  const task = store.add('  Buy milk  ');
  assert.deepStrictEqual(task, { id: 1, title: 'Buy milk', done: false });
  assert.strictEqual(store.list().length, 1);
});

test('refuses an empty title', () => {
  const store = createStore();
  assert.throws(() => store.add('   '), /needs a title/);
});

test('ticks a task on and off', () => {
  const store = createStore([{ id: 7, title: 'Write tests', done: false }]);
  assert.strictEqual(store.toggle(7).done, true);
  assert.strictEqual(store.toggle(7).done, false);
  assert.strictEqual(store.toggle(99), null);
});

test('removes a task and gives new ids after the highest one', () => {
  const store = createStore([{ id: 3, title: 'Old', done: true }]);
  assert.strictEqual(store.remove(3), true);
  assert.strictEqual(store.remove(3), false);
  assert.strictEqual(store.add('New').id, 4);
});
