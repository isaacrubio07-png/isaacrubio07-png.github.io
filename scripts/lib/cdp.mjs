// Minimal Chrome DevTools Protocol client with no dependencies (Node ≥ 22 has a global WebSocket).
// Used by the QA, CV and social-image scripts. It drives a headless Chrome with a throwaway profile.
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CHROME = process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

export async function launch() {
  const profile = mkdtempSync(join(tmpdir(), 'hir-chrome-'));
  const proc = spawn(
    CHROME,
    [
      '--headless=new',
      '--remote-debugging-port=0',
      `--user-data-dir=${profile}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--hide-scrollbars',
      '--disable-extensions',
      '--mute-audio',
      'about:blank',
    ],
    { stdio: ['ignore', 'ignore', 'pipe'] },
  );

  const endpoint = await new Promise((resolve, reject) => {
    let buffer = '';
    const timer = setTimeout(() => reject(new Error('Chrome did not start within 20 s')), 20000);
    proc.stderr.on('data', (chunk) => {
      buffer += chunk.toString();
      const match = buffer.match(/DevTools listening on (ws:\/\/\S+)/);
      if (match) {
        clearTimeout(timer);
        resolve(match[1]);
      }
    });
    proc.once('exit', (code) => reject(new Error(`Chrome exited early (${code})`)));
  });

  const socket = new WebSocket(endpoint);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });

  let nextId = 0;
  const pending = new Map();
  const listeners = new Set();
  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.id !== undefined && pending.has(message.id)) {
      const { resolve, reject } = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) reject(new Error(`${message.error.message} (${message.error.code})`));
      else resolve(message.result);
    } else if (message.method) {
      for (const listener of listeners) listener(message);
    }
  });

  const send = (method, params = {}, sessionId) =>
    new Promise((resolve, reject) => {
      const id = ++nextId;
      pending.set(id, { resolve, reject });
      socket.send(JSON.stringify({ id, method, params, sessionId }));
    });

  async function newPage() {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    const call = (method, params) => send(method, params, sessionId);
    const events = [];
    const listener = (message) => {
      if (message.sessionId === sessionId) events.push(message);
    };
    listeners.add(listener);
    await call('Page.enable');
    await call('Runtime.enable');
    await call('Log.enable');
    await call('Network.enable');

    const waitFor = (method, timeout = 20000) =>
      new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          listeners.delete(once);
          reject(new Error(`Timed out waiting for ${method}`));
        }, timeout);
        const once = (message) => {
          if (message.sessionId === sessionId && message.method === method) {
            clearTimeout(timer);
            listeners.delete(once);
            resolve(message.params);
          }
        };
        listeners.add(once);
      });

    return {
      call,
      events,
      waitFor,
      async goto(url) {
        events.length = 0;
        const loaded = waitFor('Page.loadEventFired');
        const result = await call('Page.navigate', { url });
        if (result.errorText) throw new Error(`${url}: ${result.errorText}`);
        await loaded;
        // Fonts and lazy images settle shortly after the load event.
        await this.evaluate('document.fonts.ready.then(() => new Promise((r) => setTimeout(r, 250)))');
      },
      async evaluate(expression) {
        const { result, exceptionDetails } = await call('Runtime.evaluate', {
          expression,
          awaitPromise: true,
          returnByValue: true,
        });
        if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
        return result.value;
      },
      async viewport(width, height, { mobile = width < 700, scale = 1 } = {}) {
        await call('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile });
      },
      async reducedMotion(on) {
        await call('Emulation.setEmulatedMedia', {
          features: [{ name: 'prefers-reduced-motion', value: on ? 'reduce' : 'no-preference' }],
        });
      },
      async screenshot({ fullPage = false, format = 'png', quality } = {}) {
        const params = { format, captureBeyondViewport: fullPage };
        if (quality) params.quality = quality;
        if (fullPage) {
          // Grow the viewport to the document so that lazy images load, then capture the whole page.
          const before = await call('Page.getLayoutMetrics');
          const width = Math.round(before.cssVisualViewport.clientWidth);
          await call('Emulation.setDeviceMetricsOverride', {
            width, height: Math.ceil(before.cssContentSize.height), deviceScaleFactor: 1, mobile: width < 700,
          });
          await this.evaluate(
            `Promise.all(Array.from(document.images, (img) => { img.loading = 'eager'; return img.complete ? null : new Promise((r) => { img.onload = img.onerror = r; }); })).then(() => new Promise((r) => setTimeout(r, 300)))`,
          );
          const { cssContentSize } = await call('Page.getLayoutMetrics');
          params.clip = { x: 0, y: 0, width: cssContentSize.width, height: cssContentSize.height, scale: 1 };
        }
        const { data } = await call('Page.captureScreenshot', params);
        return Buffer.from(data, 'base64');
      },
      async pdf(options = {}) {
        const { data } = await call('Page.printToPDF', options);
        return Buffer.from(data, 'base64');
      },
      async close() {
        listeners.delete(listener);
        await send('Target.closeTarget', { targetId });
      },
    };
  }

  async function close() {
    try {
      await send('Browser.close');
    } catch {
      proc.kill();
    }
    await new Promise((resolve) => setTimeout(resolve, 300));
    rmSync(profile, { recursive: true, force: true });
  }

  return { newPage, close };
}
