import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const clientSource = fs.readFileSync(path.join(root, 'client.js'), 'utf8');

let loaded;
const sandbox = {
  window: { __ModuleLoader__: { load(definition) { loaded = definition; } } },
  setTimeout,
  clearTimeout,
  console,
};
vm.runInNewContext(clientSource, sandbox, { filename: 'client.js' });
assert.equal(loaded.id, 'appearance-studio', 'module id matches the installed bundle');
const fakeReact = {
  createElement() {}, useEffect() {}, useId() {}, useRef() {}, useState() {}, useSyncExternalStore() {},
};
const plugin = loaded.factory((name) => {
  assert.equal(name, 'react', 'the browser bundle imports only baseline React');
  return fakeReact;
});
assert.deepEqual([...plugin.inject].sort(), ['configForms', 'locale', 'slots', 'theme']);
const api = plugin.__test;

let passed = 0;
async function test(name, run) {
  await run();
  passed += 1;
  process.stdout.write(`PASS ${name}\n`);
}

await test('manifest exports, bundle patch, and locale metadata are complete', async () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.equal(manifest.name, 'appearance-studio');
  assert.equal(manifest.dsh.bundle.patch, './cordis.patch.yml');
  assert.equal(manifest.dsh.client.platform, 'web');
  assert.equal(manifest.engines.dsh, '^0.4.0-rc.1');
  for (const target of ['.', './client', './icon', './package.json']) {
    const exported = manifest.exports[target];
    assert.ok(typeof exported === 'string', `${target} is exported`);
    assert.ok(fs.statSync(path.resolve(root, exported)).isFile(), `${target} target exists`);
  }
  assert.equal(manifest.exports['./locale/*.json'], './locale/*.json');
  assert.ok(fs.statSync(path.join(root, 'icon.svg')).size <= 262144);
  assert.ok(fs.existsSync(path.join(root, manifest.dsh.bundle.patch)));
  for (const language of ['en', 'zh']) {
    const locale = JSON.parse(fs.readFileSync(path.join(root, 'locale', `${language}.json`), 'utf8'));
    assert.ok(locale.meta.title.length > 0 && locale.meta.description.length > 20);
  }
});

await test('host Config is volatile and defaults to the documented Soft gray palette', async () => {
  const host = await import('../index.js');
  const value = host.Config({});
  assert.deepEqual({
    enabled: value.enabled.get(),
    textColor: value.textColor.get(),
    backgroundColor: value.backgroundColor.get(),
  }, {
    enabled: true, textColor: '#DEDFE1', backgroundColor: '#222325',
  });
  const json = host.Config.toJSON();
  const rootNode = json.refs[json.uid];
  for (const field of ['enabled', 'textColor', 'backgroundColor']) {
    assert.equal(json.refs[rootNode.dict[field]].meta.volatile, true, `${field} is live-editable`);
  }
});

await test('hex normalization and conversions round-trip', async () => {
  assert.equal(api.normalizeHex('#dedfe1'), '#DEDFE1');
  assert.equal(api.normalizeHex('dedfe1'), '#DEDFE1');
  assert.equal(api.normalizeHex('  #AbCdEf '), '#ABCDEF');
  for (const invalid of ['', '#fff', 'red', '#GGGGGG', '#1234567', null, 42]) {
    assert.equal(api.normalizeHex(invalid), null);
  }
  for (const hex of ['#DEDFE1', '#222325', '#CFD0D3', '#1C1D1F', '#E2DBD2', '#242220', '#7D8CFF']) {
    assert.equal(api.rgbToHex(api.hexToRgb(hex)), hex);
  }
  assert.equal(api.mixColors('#000000', '#FFFFFF', 0.5), '#808080');
  assert.equal(api.withAlpha('#DEDFE1', 0.5), 'rgba(222, 223, 225, 0.5)');
  const atLightness = (hex, lightness) => {
    const hsl = api.rgbToHsl(api.hexToRgb(hex));
    return api.rgbToHex(api.hslToRgb({ h: hsl.h, s: hsl.s, l: lightness }));
  };
  assert.equal(api.lightnessPercent(atLightness('#DEDFE1', 0.8)), 80);
  assert.equal(api.lightnessPercent(atLightness('#DEDFE1', 0.6)), 60);
  const red = api.rgbToHsl(api.hexToRgb('#FF0000'));
  assert.equal(api.rgbToHex(api.hslToRgb({ h: red.h, s: red.s, l: 0 })), '#000000');
  assert.equal(api.rgbToHex(api.hslToRgb({ h: red.h, s: red.s, l: 0.5 })), '#FF0000');
  assert.equal(api.rgbToHex(api.hslToRgb({ h: red.h, s: red.s, l: 1 })), '#FFFFFF');
});

await test('default palette dims text and lifts the background off pure black', async () => {
  const { textColor, backgroundColor } = api.DEFAULTS;
  const ratio = api.contrastRatio(textColor, backgroundColor);
  const stock = api.contrastRatio('#F9FAFB', '#151517');
  assert.ok(ratio > 10 && ratio < 13, `default contrast ${ratio.toFixed(2)}`);
  assert.ok(ratio < stock, 'default text is less harsh than native dark');
  assert.ok(api.contrastRatio('#000000', '#FFFFFF') > 20.9);
  assert.ok(api.luminance('#222325') > api.luminance('#151517'), 'default background is grayer than native dark');
  assert.ok(api.luminance('#222325') < api.luminance('#444444'), 'default background remains dark');
  assert.ok(api.luminance('#DEDFE1') < api.luminance('#F9FAFB'), 'default text is dimmer than native white');
});

await test('derived surfaces stay ordered and every override has a light fallback', async () => {
  const tokens = api.buildDarkTokens(api.DEFAULTS.textColor, api.DEFAULTS.backgroundColor);
  const names = Object.keys(tokens).sort();
  assert.deepEqual(Object.keys(api.LIGHT_FALLBACKS).sort(), names, 'light fallback map covers exactly the dark tokens');
  const overrides = api.buildTokenOverrides(api.DEFAULTS.textColor, api.DEFAULTS.backgroundColor);
  for (const name of names) {
    assert.match(tokens[name], /^(#[0-9A-F]{6}|rgba\(\d+, \d+, \d+, [\d.]+\))$/, `${name} is a concrete color`);
    assert.equal(overrides[name].dark, tokens[name]);
    assert.equal(overrides[name].light, api.LIGHT_FALLBACKS[name]);
    assert.notEqual(overrides[name].light, 'revert-layer');
  }
  const lum = (token) => api.luminance(tokens[token]);
  assert.ok(lum('--dsw-alias-bg-base') < lum('--dsw-specific-sidebar-fill'));
  assert.ok(lum('--dsw-specific-sidebar-fill') < lum('--dsw-alias-bg-layer-1'));
  assert.ok(lum('--dsw-alias-bg-layer-1') < lum('--dsw-alias-bg-layer-2'));
  assert.ok(lum('--dsw-alias-bg-layer-2') < lum('--dsw-alias-bg-layer-3'));
  assert.ok(lum('--dsw-alias-bg-layer-3') < lum('--dsw-alias-bg-overlay'));
  assert.equal(tokens['--dsw-alias-label-primary'], api.DEFAULTS.textColor);
  assert.equal(tokens['--dsw-alias-bg-base'], api.DEFAULTS.backgroundColor);
  assert.equal(tokens['--dsw-alias-brand-primary'], api.DEFAULTS.textColor);
  assert.equal(tokens['--dsw-alias-label-primary-foreground'], api.DEFAULTS.backgroundColor);
  assert.ok(api.luminance(tokens['--dsw-alias-border-selected']) > api.luminance(tokens['--dsw-alias-appearance-selected-border']));
  assert.equal(tokens['--dsw-specific-menu'], tokens['--dsw-alias-bg-overlay']);
  assert.ok(api.contrastRatio(tokens['--dsw-alias-label-secondary'], tokens['--dsw-alias-bg-base']) > 4.5);
  assert.equal(api.LIGHT_FALLBACKS['--dsw-alias-illustration-inset'], '#edf0f4');
  assert.equal(api.LIGHT_FALLBACKS['--dsw-alias-illustration-shadow'], '#edf0f4');
  assert.equal(api.LIGHT_FALLBACKS['--dsw-alias-illustration-surface'], '#edf0f4');
});

await test('contrast verdicts use one rounded value and warn when derived secondary text fails', async () => {
  const soft = api.evaluateContrast(api.DEFAULTS.textColor, api.DEFAULTS.backgroundColor);
  assert.equal(soft.primary, 11.8);
  assert.equal(soft.primaryClear, true);
  assert.equal(soft.primaryLow, false);
  assert.equal(soft.secondary, 5.7);
  assert.equal(soft.secondaryLow, false, 'the default Soft gray palette keeps cards readable');

  const dim = api.evaluateContrast('#8A8B8E', '#222325');
  assert.equal(dim.primary, 4.6);
  assert.equal(dim.primaryLow, false);
  assert.ok(dim.secondary < 4.5);
  assert.equal(dim.secondaryLow, true, 'primary can pass while secondary text still needs a warning');

  const threshold = api.evaluateContrast('#898989', '#222325');
  assert.ok(api.contrastRatio('#898989', '#222325') < 4.5);
  assert.equal(threshold.primary, 4.5);
  assert.equal(threshold.primaryLow, false, 'the verdict and the displayed one-decimal ratio agree');

  const low = api.evaluateContrast('#808080', '#222325');
  assert.equal(low.primaryLow, true);
  assert.equal(low.secondaryLow, true);
});

await test('translations are complete and placeholders match across languages', async () => {
  assert.deepEqual(Object.keys(api.STRINGS.zh).sort(), Object.keys(api.STRINGS.en).sort());
  for (const key of Object.keys(api.STRINGS.en)) {
    const a = [...api.STRINGS.en[key].matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
    const b = [...api.STRINGS.zh[key].matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
    assert.deepEqual(a, b, `placeholders for ${key}`);
    assert.ok(api.STRINGS.en[key].trim().length > 0 && api.STRINGS.zh[key].trim().length > 0);
  }
  const referenced = [...clientSource.matchAll(/\bt\('([A-Za-z0-9]+)'(?=\s*[,)])/g)].map((match) => match[1]);
  assert.ok(referenced.length > 40);
  for (const key of referenced) {
    assert.ok(Object.hasOwn(api.STRINGS.en, key), `referenced copy key ${key} exists`);
  }
  for (const preset of api.PRESETS) {
    assert.ok(Object.hasOwn(api.STRINGS.en, 'preset' + preset.id), `preset copy ${preset.id} exists`);
  }
  for (const role of api.FONT_ROLES) {
    assert.ok(Object.hasOwn(api.STRINGS.en, role.titleKey) && Object.hasOwn(api.STRINGS.en, role.descKey));
  }
  const cssMatch = clientSource.match(/const CSS = `([\s\S]*?)`;/);
  assert.ok(cssMatch, 'page stylesheet is present');
  const css = cssMatch[1];
  assert.equal((css.match(/{/g) ?? []).length, (css.match(/}/g) ?? []).length, 'CSS blocks are balanced');
  assert.ok(!/#[0-9a-fA-F]{3,8}\b|rgba?\(/.test(css), 'page chrome uses theme tokens, not literal colors');
  assert.ok(!clientSource.includes("require('@deepseek-ai"), 'client bundle imports no Harness Client package');
  assert.ok(!clientSource.includes('document.body.appendChild'), 'plugin never appends to document.body');
});

class FakeTheme {
  constructor(options = {}) {
    this.scheme = options.scheme ?? 'dark';
    this.fontSizes = { text: 14, code: 11, terminal: 13 };
    this.fontFamilies = { text: '', code: '', terminal: '' };
    this.overrides = new Map();
    this.listeners = new Set();
    this.revision = 0;
    this.overrideCalls = 0;
  }
  getTheme() {
    return {
      preference: this.scheme, revision: this.revision,
      active: { id: this.scheme, colorScheme: this.scheme, tokens: {} },
      fontSizes: { ...this.fontSizes }, fontFamilies: { ...this.fontFamilies }, themes: [],
    };
  }
  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
  emit() {
    this.revision += 1;
    const snapshot = this.getTheme();
    for (const listener of [...this.listeners]) listener(snapshot);
  }
  overrideTokens(source, tokens) {
    this.overrideCalls += 1;
    this.overrides.set(source, tokens);
    this.emit();
    return () => {
      if (this.overrides.get(source) === tokens) {
        this.overrides.delete(source);
        this.emit();
      }
    };
  }
  setTheme(scheme) {
    this.scheme = scheme;
    this.emit();
  }
  setFontSize(role, px) {
    this.fontSizes[role] = px;
    this.emit();
  }
  setFontFamily(role, value) {
    this.fontFamilies[role] = value;
    this.emit();
  }
}

class FakeForm {
  constructor(value) {
    this.value = { ...value };
    this.status = 'ready';
    this.writable = true;
    this.revision = 0;
    this.listeners = new Set();
    this.writes = [];
    this.failWrites = false;
    this.failNextWrites = 0;
    this.rejectNext = false;
  }
  getSnapshot() {
    return { status: this.status, value: this.status === 'ready' ? { ...this.value } : undefined, writable: this.writable, revision: this.revision };
  }
  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
  notify() {
    for (const listener of [...this.listeners]) listener();
  }
  async mutate(ops) {
    this.writes.push(ops.map((op) => ({ op: op.op, path: [...op.path], value: op.value })));
    await Promise.resolve();
    if (this.failWrites || this.failNextWrites > 0) {
      if (this.failNextWrites > 0) this.failNextWrites -= 1;
      throw new Error('simulated transport failure');
    }
    if (!this.writable) return false;
    if (this.rejectNext) {
      this.rejectNext = false;
      return false;
    }
    const next = { ...this.value };
    for (const op of ops) next[op.path[0]] = op.value;
    this.value = next;
    this.revision += 1;
    this.notify();
    return true;
  }
}

function makeHarness(options = {}) {
  const theme = new FakeTheme(options);
  const form = new FakeForm(options.config ?? api.DEFAULTS);
  if (options.formStatus) form.status = options.formStatus;
  const controller = api.createController(theme, form, {
    debounceMs: options.debounceMs ?? 5,
    subscribeTheme: (listener) => theme.subscribe(listener),
    fontForm: options.fontForm ?? null,
  });
  const stop = controller.start();
  return { theme, form, controller, stop };
}

const tick = (ms = 12) => new Promise((resolve) => setTimeout(resolve, ms));

await test('controller applies only in enabled dark mode and releases its layer on toggle and unload', async () => {
  const { theme, controller, stop } = makeHarness();
  assert.equal(theme.overrides.size, 1);
  assert.equal(theme.overrides.get('appearance-studio')['--dsw-alias-bg-base'].dark, '#222325');
  controller.update({ enabled: false });
  assert.equal(theme.overrides.size, 0, 'toggle off immediately removes the override');
  assert.equal(controller.getSnapshot().saveState, 'saving');
  await controller.flushNow();
  assert.equal(controller.getSnapshot().saveState, 'saved');
  controller.update({ enabled: true });
  assert.equal(theme.overrides.size, 1);
  await controller.flushNow();
  theme.setTheme('light');
  assert.equal(theme.overrides.size, 0, 'light mode never keeps the dark override');
  assert.equal(controller.getSnapshot().theme.active.colorScheme, 'light');
  theme.setTheme('dark');
  assert.equal(theme.overrides.size, 1, 'returning to dark restores the layer');
  stop();
  assert.equal(theme.overrides.size, 0, 'unload removes the override');
  controller.update({ textColor: '#AAAAAA' });
  assert.equal(theme.overrides.size, 0, 'disposed controller ignores edits');
});

await test('starting in light mode or with saved disabled config layers nothing', async () => {
  const light = makeHarness({ scheme: 'light' });
  assert.equal(light.theme.overrides.size, 0);
  light.stop();
  const disabled = makeHarness({ config: { ...api.DEFAULTS, enabled: false } });
  assert.equal(disabled.theme.overrides.size, 0);
  disabled.controller.update({ enabled: true });
  assert.equal(disabled.theme.overrides.size, 1);
  await disabled.controller.flushNow();
  disabled.stop();
});

await test('initial loading waits for the Host namespace before accepting edits or layering colors', async () => {
  const { form, controller, theme, stop } = makeHarness({ formStatus: 'loading' });
  let snapshot = controller.getSnapshot();
  assert.equal(snapshot.status, 'loading');
  assert.equal(snapshot.saveState, 'idle');
  assert.equal(theme.overrides.size, 0);
  controller.update({ textColor: '#C0C1C2' });
  assert.equal(controller.getSnapshot().config.textColor, api.DEFAULTS.textColor);
  assert.equal(form.writes.length, 0);

  form.status = 'ready';
  form.notify();
  snapshot = controller.getSnapshot();
  assert.equal(snapshot.status, 'ready');
  assert.equal(snapshot.config.textColor, api.DEFAULTS.textColor);
  assert.equal(theme.overrides.size, 1, 'the default palette applies only once the namespace is ready');
  controller.update({ textColor: '#C0C1C2' });
  assert.equal(theme.overrides.get('appearance-studio')['--dsw-alias-label-primary'].dark, '#C0C1C2');
  await controller.flushNow();
  assert.equal(controller.getSnapshot().saveState, 'saved');
  stop();
});

await test('rapid edits are coalesced and persisted as one atomic three-field mutation', async () => {
  const { theme, form, controller, stop } = makeHarness({ debounceMs: 25 });
  controller.update({ textColor: '#C0C1C2' });
  controller.update({ textColor: '#B0B1B2' });
  controller.update({ backgroundColor: '#303134' });
  assert.equal(form.writes.length, 0);
  assert.equal(theme.overrides.get('appearance-studio')['--dsw-alias-bg-base'].dark, '#303134', 'preview is optimistic');
  assert.equal(controller.getSnapshot().saveState, 'saving');
  await tick(60);
  assert.equal(form.writes.length, 1);
  assert.deepEqual(JSON.parse(JSON.stringify(form.writes[0])), [
    { op: 'set', path: ['enabled'], value: true },
    { op: 'set', path: ['textColor'], value: '#B0B1B2' },
    { op: 'set', path: ['backgroundColor'], value: '#303134' },
  ]);
  assert.equal(controller.getSnapshot().saveState, 'saved');
  assert.equal(controller.getSnapshot().config.textColor, '#B0B1B2');
  assert.equal(form.writes[0].length, 3, 'all fields save atomically');
  stop();
});

await test('invalid edits are ignored and host-side external updates are adopted when idle', async () => {
  const { form, controller, theme, stop } = makeHarness();
  const before = controller.getSnapshot().config;
  controller.update({ textColor: '#12' });
  controller.update({ backgroundColor: 'not-a-color' });
  controller.update({ enabled: 'yes' });
  assert.deepEqual(controller.getSnapshot().config, before);
  assert.equal(form.writes.length, 0);
  form.value = { enabled: true, textColor: '#C8D0DC', backgroundColor: '#1B2028' };
  form.notify();
  assert.equal(controller.getSnapshot().config.textColor, '#C8D0DC');
  assert.equal(theme.overrides.get('appearance-studio')['--dsw-alias-label-primary'].dark, '#C8D0DC');
  stop();
});

await test('a refused save rolls back preview and reports rejection', async () => {
  const { form, controller, theme, stop } = makeHarness();
  controller.update({ textColor: '#C2C3C4', backgroundColor: '#2A2B2E' });
  assert.equal(theme.overrides.get('appearance-studio')['--dsw-alias-label-primary'].dark, '#C2C3C4');
  form.rejectNext = true;
  const ok = await controller.flushNow();
  assert.equal(ok, false);
  const snapshot = controller.getSnapshot();
  assert.equal(snapshot.saveState, 'error');
  assert.equal(snapshot.error, 'rejected');
  assert.equal(snapshot.config.textColor, api.DEFAULTS.textColor, 'rejected draft is discarded');
  assert.equal(theme.overrides.get('appearance-studio')['--dsw-alias-label-primary'].dark, api.DEFAULTS.textColor);
  stop();
});

await test('a transport failure keeps the draft and Retry completes the save', async () => {
  const { form, controller, theme, stop } = makeHarness({ debounceMs: 1000 });
  controller.update({ textColor: '#C6C7C8' });
  form.failWrites = true;
  const first = await controller.flushNow();
  assert.equal(first, false);
  let snapshot = controller.getSnapshot();
  assert.equal(snapshot.saveState, 'error');
  assert.equal(snapshot.error, 'network');
  assert.equal(snapshot.config.textColor, '#C6C7C8', 'optimistic draft remains after a transport error');
  assert.equal(theme.overrides.get('appearance-studio')['--dsw-alias-label-primary'].dark, '#C6C7C8');
  form.failWrites = false;
  controller.retry();
  await tick(20);
  snapshot = controller.getSnapshot();
  assert.equal(snapshot.saveState, 'saved');
  assert.equal(snapshot.config.textColor, '#C6C7C8');
  assert.equal(form.value.textColor, '#C6C7C8');
  stop();
});

await test('a newer edit is not stranded when the earlier in-flight write fails', async () => {
  const { form, controller, theme, stop } = makeHarness({ debounceMs: 1000 });
  form.failNextWrites = 1;
  controller.update({ textColor: '#C1C2C3' });
  const firstFlush = controller.flushNow();
  controller.update({ textColor: '#D1D2D3', backgroundColor: '#2F3033' });
  await firstFlush;
  await tick(10);
  const snapshot = controller.getSnapshot();
  assert.equal(form.writes.length, 2, 'the superseding edit receives a second write');
  assert.equal(form.writes[1][1].value, '#D1D2D3');
  assert.equal(form.writes[1][2].value, '#2F3033');
  assert.equal(snapshot.saveState, 'saved');
  assert.equal(snapshot.config.textColor, '#D1D2D3');
  assert.equal(theme.overrides.get('appearance-studio')['--dsw-alias-bg-base'].dark, '#2F3033');
  stop();
});

await test('an accepted write immediately continues with a newer edit made in flight', async () => {
  const { form, controller, theme, stop } = makeHarness({ debounceMs: 1000 });
  controller.update({ textColor: '#C1C2C3' });
  const pending = controller.flushNow();
  controller.update({ textColor: '#D1D2D3', backgroundColor: '#2F3033' });
  await pending;
  await tick(10);
  const snapshot = controller.getSnapshot();
  assert.equal(form.writes.length, 2);
  assert.equal(form.writes[1][1].value, '#D1D2D3');
  assert.equal(form.writes[1][2].value, '#2F3033');
  assert.equal(form.value.textColor, '#D1D2D3');
  assert.equal(snapshot.saveState, 'saved');
  assert.equal(snapshot.config.backgroundColor, '#2F3033');
  assert.equal(theme.overrides.get('appearance-studio')['--dsw-alias-bg-base'].dark, '#2F3033');
  stop();
});

await test('a refused write superseded by a newer edit resolves as the newer accepted save', async () => {
  const { form, controller, theme, stop } = makeHarness({ debounceMs: 1000 });
  form.rejectNext = true;
  controller.update({ textColor: '#C1C2C3' });
  const pending = controller.flushNow();
  controller.update({ textColor: '#D1D2D3' });
  await pending;
  await tick(10);
  const snapshot = controller.getSnapshot();
  assert.equal(form.writes.length, 2);
  assert.equal(snapshot.saveState, 'saved');
  assert.equal(snapshot.error, null);
  assert.equal(snapshot.config.textColor, '#D1D2D3');
  assert.equal(form.value.textColor, '#D1D2D3');
  assert.equal(theme.overrides.get('appearance-studio')['--dsw-alias-label-primary'].dark, '#D1D2D3');
  stop();
});

await test('losing the settings namespace clears pending state and recovery adopts Host values', async () => {
  const { form, controller, theme, stop } = makeHarness({ debounceMs: 1000 });
  controller.update({ textColor: '#C4C5C6' });
  form.status = 'unavailable';
  form.notify();
  let snapshot = controller.getSnapshot();
  assert.equal(snapshot.status, 'unavailable');
  assert.equal(snapshot.saveState, 'idle');
  controller.update({ textColor: '#B8B9BA' });
  assert.equal(controller.getSnapshot().config.textColor, '#C4C5C6', 'unavailable forms reject edits');
  form.status = 'ready';
  form.value = { ...api.DEFAULTS, textColor: '#CACBCB' };
  form.notify();
  snapshot = controller.getSnapshot();
  assert.equal(snapshot.status, 'ready');
  assert.equal(snapshot.saveState, 'idle', 'no stuck saving indicator after reconnection');
  assert.equal(snapshot.config.textColor, '#CACBCB');
  assert.equal(theme.overrides.get('appearance-studio')['--dsw-alias-label-primary'].dark, '#CACBCB');
  stop();
});

await test('a pending draft is discarded when the settings form becomes read-only', async () => {
  const { form, controller, theme, stop } = makeHarness({ debounceMs: 5 });
  controller.update({ textColor: '#C0C1C2' });
  assert.equal(controller.getSnapshot().saveState, 'saving');
  form.writable = false;
  form.notify();
  let snapshot = controller.getSnapshot();
  assert.equal(snapshot.writable, false);
  assert.equal(snapshot.config.textColor, api.DEFAULTS.textColor, 'an unsaveable draft is rolled back');
  assert.equal(snapshot.saveState, 'idle', 'no saving state remains while read-only');
  assert.equal(theme.overrides.get('appearance-studio')['--dsw-alias-label-primary'].dark, api.DEFAULTS.textColor);
  await tick(20);
  assert.equal(form.writes.length, 0, 'a read-only form is never written');
  form.writable = true;
  form.notify();
  snapshot = controller.getSnapshot();
  assert.equal(snapshot.writable, true);
  assert.equal(snapshot.saveState, 'idle');
  assert.equal(snapshot.config.textColor, api.DEFAULTS.textColor);
  controller.update({ textColor: '#B8B9BA' });
  assert.equal(controller.getSnapshot().saveState, 'saving');
  await controller.flushNow();
  assert.equal(controller.getSnapshot().saveState, 'saved');
  assert.equal(form.value.textColor, '#B8B9BA');
  stop();
});

await test('an in-flight write refused by a read-only transition leaves no inert error state', async () => {
  const { form, controller, theme, stop } = makeHarness({ debounceMs: 1000 });
  controller.update({ textColor: '#C0C1C2' });
  const pending = controller.flushNow();
  form.writable = false;
  form.notify();
  await pending;
  const snapshot = controller.getSnapshot();
  assert.equal(snapshot.writable, false);
  assert.equal(snapshot.saveState, 'idle');
  assert.equal(snapshot.error, null);
  assert.equal(snapshot.config.textColor, api.DEFAULTS.textColor);
  assert.equal(theme.overrides.get('appearance-studio')['--dsw-alias-label-primary'].dark, api.DEFAULTS.textColor);
  assert.equal(form.writes.length, 1, 'the already-dispatched write was refused by the Host');
  form.writable = true;
  form.notify();
  assert.equal(controller.getSnapshot().saveState, 'idle');
  controller.update({ textColor: '#B8B9BA' });
  await controller.flushNow();
  assert.equal(controller.getSnapshot().saveState, 'saved');
  stop();
});

await test('the shared ui-theme form reports font read-only and unavailable states live', async () => {
  const fontForm = new FakeForm({});
  const { controller, stop } = makeHarness({ fontForm });
  let snapshot = controller.getSnapshot();
  assert.equal(snapshot.fontStatus, 'ready');
  assert.equal(snapshot.fontWritable, true);
  fontForm.writable = false;
  fontForm.notify();
  snapshot = controller.getSnapshot();
  assert.equal(snapshot.fontWritable, false, 'font controls can mirror Host read-only state');
  fontForm.writable = true;
  fontForm.status = 'unavailable';
  fontForm.notify();
  snapshot = controller.getSnapshot();
  assert.equal(snapshot.fontStatus, 'unavailable');
  fontForm.status = 'ready';
  fontForm.notify();
  snapshot = controller.getSnapshot();
  assert.equal(snapshot.fontStatus, 'ready');
  assert.equal(snapshot.fontWritable, true);
  stop();
});

await test('font size and family changes use the native theme service and do not re-layer colors', async () => {
  const { theme, controller, stop } = makeHarness();
  const before = theme.overrideCalls;
  theme.setFontSize('text', 16);
  theme.setFontSize('code', 13);
  theme.setFontFamily('terminal', '"Cascadia Mono", Consolas');
  const snapshot = controller.getSnapshot();
  assert.equal(snapshot.theme.fontSizes.text, 16);
  assert.equal(snapshot.theme.fontSizes.code, 13);
  assert.equal(snapshot.theme.fontFamilies.terminal, '"Cascadia Mono", Consolas');
  assert.equal(theme.overrideCalls, before, 'font changes keep the existing palette layer');
  assert.equal(theme.overrides.size, 1);
  assert.equal(controller.getSnapshot().saveState, 'idle');
  stop();
});

process.stdout.write(`\n${passed} test groups passed.\n`);
