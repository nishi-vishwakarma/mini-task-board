# Mini Task Board

A tiny to-do list for the web: add tasks, tick them off, remove them.

- Plain Node.js, **no dependencies** to download.
- Tasks are kept in memory, so they reset when the server restarts.

## Run it

```
npm start
```

Then open http://localhost:3000. Set `PORT` to use another port.

## Test it

```
npm test
```

## Files

| File | What it does |
|---|---|
| `server.js` | The web server: serves the page and the task API |
| `tasks.js` | Adding, ticking and removing tasks |
| `public/index.html` | The page |
| `public/style.css` | The look |
| `public/app.js` | What happens when you click |
| `test/tasks.test.js` | Tests for `tasks.js` |
