const assert = require("node:assert/strict");
const { EventEmitter } = require("node:events");
const { test } = require("node:test");
const { openBrowserOnListening } = require("../openBrowser");

test("opens the browser only after listening and only once", async () => {
  const server = new EventEmitter();
  server.listening = false;
  const openedUrls = [];

  openBrowserOnListening(server, "http://localhost:5000", {
    opener: async (url) => openedUrls.push(url),
    logger: { error: assert.fail },
  });
  assert.deepEqual(openedUrls, []);

  server.listening = true;
  server.emit("listening");
  server.listening = false;
  server.emit("close");
  server.listening = true;
  server.emit("listening");
  await new Promise(setImmediate);

  assert.deepEqual(openedUrls, ["http://localhost:5000"]);
});

test("does not reopen if the listener is already running", async () => {
  const server = new EventEmitter();
  server.listening = true;
  const openedUrls = [];

  openBrowserOnListening(server, "http://localhost:5000", {
    opener: async (url) => openedUrls.push(url),
    logger: { error: assert.fail },
  });
  server.emit("listening");
  await new Promise(setImmediate);

  assert.deepEqual(openedUrls, ["http://localhost:5000"]);
});
