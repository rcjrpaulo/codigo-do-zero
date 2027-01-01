// Web Worker (module): loads Pyodide from the site itself and runs the student's code.
// Nothing here touches the page: the worker only exchanges text/JSON messages with the tab.
let pyodide = null;
let executeJson = null;
let currentId = 0;
let queue = [];
let size = 0;
let lastFlush = 0;

function flush() {
  if (queue.length) {
    self.postMessage({ type: 'events', id: currentId, events: queue });
    queue = [];
    size = 0;
  }
  lastFlush = Date.now();
}

// Called by Python for each piece of output. Joins and sends in batches so as not to flood the tab.
function emit(type, text) {
  const last = queue[queue.length - 1];
  if (last && last[0] === type) last[1] += text;
  else queue.push([String(type), String(text)]);
  size += text.length;
  if (size > 4000 || Date.now() - lastFlush > 80) flush();
}

// Once Python has loaded, the worker no longer needs network or storage.
// Removing these functions from the scope is one more barrier against code pasted from third parties
// (it is not a vault: see "Student code" in NOTES.md).
function closeDoors() {
  const names = [
    'fetch',
    'XMLHttpRequest',
    'WebSocket',
    'WebSocketStream',
    'WebTransport',
    'EventSource',
    'RTCPeerConnection',
    'indexedDB',
    'caches',
    'cookieStore',
    'Worker',
    'SharedWorker',
    'BroadcastChannel',
    'importScripts',
  ];
  for (const name of names) {
    for (let target = self; target; target = Object.getPrototypeOf(target)) {
      try {
        if (Object.hasOwn(target, name))
          Object.defineProperty(target, name, { value: undefined, writable: false, configurable: false });
      } catch {
        /* property that the browser does not let us change */
      }
    }
  }
}

async function prepare(config) {
  self.postMessage({ type: 'loading' });
  const { loadPyodide } = await import(`${config.pyodide}pyodide.mjs`);
  pyodide = await loadPyodide({ indexURL: config.pyodide });
  const answer = await fetch(config.harness);
  if (!answer.ok) throw new Error('could not download the harness');
  pyodide.runPython(await answer.text());
  executeJson = pyodide.globals.get('execute_json');
  closeDoors();
  self.postMessage({ type: 'ready' });
}

self.onmessage = async ev => {
  const msg = ev.data;
  try {
    if (!pyodide) await prepare(msg.config);
    currentId = msg.id;
    if (msg.type === 'run') {
      self.postMessage({ type: 'start', id: msg.id, index: 0 });
      lastFlush = Date.now();
      const text = executeJson(JSON.stringify(msg.request), emit);
      flush();
      self.postMessage({ type: 'end', id: msg.id, result: JSON.parse(text) });
    } else if (msg.type === 'test') {
      for (let i = 0; i < msg.requests.length; i += 1) {
        self.postMessage({ type: 'start', id: msg.id, index: i });
        const text = executeJson(JSON.stringify(msg.requests[i]));
        self.postMessage({ type: 'testCase', id: msg.id, index: i, result: JSON.parse(text) });
      }
      self.postMessage({ type: 'end', id: msg.id });
    }
  } catch (e) {
    self.postMessage({ type: 'failure', id: msg.id, message: String(e && e.message ? e.message : e).slice(0, 300) });
  }
};
