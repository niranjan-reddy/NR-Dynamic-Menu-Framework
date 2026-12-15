export interface MenuItem {
  id: string;
  label: string;
  href?: string;
  icon?: string;
  children?: MenuItem[];
}

export interface MenuMap {
  version: string;
  items: MenuItem[];
}

export interface MenuConfig {
  version: string;
  layout?: 'sidebar' | 'header' | 'hamburger';
  language?: string;
  webFramework?: string;
  colors?: { background?: string; text?: string; accent?: string };
  size?: string;
}

export interface MenuOptions {
  mapUrl?: string;
  configUrl?: string;
  onNavigate?: (item: MenuItem, event: MouseEvent) => void;
}

export interface MenuController {
  destroy(): void;
}

type RecordValue = { [key: string]: unknown };

function object(value: unknown, name: string): RecordValue {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error(`Invalid ${name}: expected an object`);
  }
  return value as RecordValue;
}

function string(value: unknown, name: string, nonempty = false): string {
  if (typeof value !== 'string' || (nonempty && !value.trim())) {
    throw new Error(`Invalid ${name}: expected ${nonempty ? 'a non-empty' : 'a'} string`);
  }
  return value;
}

function optionalString(value: unknown, name: string): string | undefined {
  return value === undefined ? undefined : string(value, name);
}

function validateHref(value: unknown, base: string): string {
  const href = string(value, 'href', true);
  if (/[\u0000-\u0020\u007f\\]/.test(href)) throw new Error('Invalid href: whitespace, control characters and backslashes are not allowed');
  try {
    const url = new URL(href, base);
    if (!['http:', 'https:', 'mailto:', 'tel:'].includes(url.protocol)) throw new Error();
  } catch (_) {
    throw new Error('Invalid href: unsupported or malformed URL');
  }
  return href;
}

function validateMap(value: unknown, base: string): MenuMap {
  const map = object(value, 'menu map');
  const version = string(map.version, 'map version', true);
  const ids = new Set<string>();
  function items(value: unknown): MenuItem[] {
    if (!Array.isArray(value)) throw new Error('Invalid menu items: expected an array');
    return value.map((entry: unknown): MenuItem => {
      const item = object(entry, 'menu item');
      const id = string(item.id, 'item id', true);
      if (ids.has(id)) throw new Error(`Duplicate menu item id: ${id}`);
      ids.add(id);
      const result: MenuItem = { id, label: string(item.label, 'item label', true) };
      if (item.href !== undefined) result.href = validateHref(item.href, base);
      if (item.icon !== undefined) result.icon = string(item.icon, 'item icon');
      if (item.children !== undefined) result.children = items(item.children);
      return result;
    });
  }
  return { version, items: items(map.items) };
}

function validateConfig(value: unknown, doc: Document): MenuConfig {
  const input = object(value, 'menu config');
  const config: MenuConfig = { version: string(input.version, 'config version', true) };
  if (input.layout !== undefined) {
    if (input.layout !== 'sidebar' && input.layout !== 'header' && input.layout !== 'hamburger') {
      throw new Error('Invalid layout');
    }
    config.layout = input.layout;
  }
  config.language = optionalString(input.language, 'language');
  config.webFramework = optionalString(input.webFramework, 'webFramework');
  if (input.colors !== undefined) {
    const colors = object(input.colors, 'colors');
    config.colors = {};
    for (const key of ['background', 'text', 'accent'] as const) {
      if (colors[key] !== undefined) {
        const color = string(colors[key], `color ${key}`, true);
        // Restrict the grammar before asking the browser to parse it.
        if (!/^(?:#[0-9a-fA-F]{3,8}|[a-zA-Z]+|(?:rgb|rgba|hsl|hsla)\([0-9.,%+\-\s/]+\))$/.test(color)) {
          throw new Error(`Invalid color ${key}`);
        }
        const probe = doc.createElement('span').style;
        probe.color = color;
        if (!probe.color) throw new Error(`Invalid color ${key}`);
        config.colors[key] = color;
      }
    }
  }
  if (input.size !== undefined) {
    const size = string(input.size, 'size', true);
    if (!/^(?:small|medium|large|(?:\d+(?:\.\d+)?|\.\d+)(?:px|em|rem|%))$/.test(size)) {
      throw new Error('Invalid size: expected small, medium, large, or a CSS length in px, em, rem, or %');
    }
    config.size = size;
  }
  return config;
}

async function load(url: string, description: string): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(url);
  } catch (error) {
    throw new Error(`Failed to fetch ${description} from ${url}: ${String(error)}`);
  }
  if (!response.ok) throw new Error(`Failed to fetch ${description} from ${url}: HTTP ${response.status}`);
  try {
    return await response.json() as unknown;
  } catch (error) {
    throw new Error(`Invalid JSON in ${description} from ${url}: ${String(error)}`);
  }
}

let nextInstance = 0;

export async function createMenu(container: HTMLElement, options: MenuOptions = {}): Promise<MenuController> {
  if (!container || container.nodeType !== 1 || !container.ownerDocument) throw new Error('Invalid menu container');
  if (options.onNavigate !== undefined && typeof options.onNavigate !== 'function') throw new Error('Invalid onNavigate callback');
  const doc = container.ownerDocument;
  const [mapData, configData] = await Promise.all([
    load(options.mapUrl === undefined ? '/dynamic-menu-map.json' : options.mapUrl, 'menu map'),
    load(options.configUrl === undefined ? '/dynamic-menu-config.json' : options.configUrl, 'menu config')
  ]);
  const map = validateMap(mapData, doc.baseURI);
  const config = validateConfig(configData, doc);
  if (map.version !== config.version) throw new Error(`Menu version mismatch: map ${map.version}, config ${config.version}`);

  const root = doc.createElement('nav');
  const scope = `dynamic-menu-${++nextInstance}`;
  root.setAttribute('data-dynamic-menu', scope);
  root.setAttribute('aria-label', 'Navigation');
  if (config.language) root.lang = config.language;
  const selector = `[data-dynamic-menu="${scope}"]`;
  const style = doc.createElement('style');
  style.textContent = `${selector}{background:var(--dm-background,#fff);color:var(--dm-text,#222);font-size:var(--dm-size,1rem)}
${selector} ul{list-style:none;margin:0;padding:0}
${selector} li{margin:0}
${selector} a,${selector} button,${selector} span{color:inherit;font:inherit}
${selector} a,${selector} button{padding:.5em;display:inline-block}
${selector} button{background:transparent;border:0;cursor:pointer}
${selector} a:focus-visible,${selector} button:focus-visible{outline:2px solid var(--dm-accent,#2563eb);outline-offset:2px}
${selector} ul ul{padding-inline-start:1.25em}
${selector} [hidden]{display:none!important}
${selector}[data-layout="header"] > ul{display:flex;flex-wrap:wrap}`;
  root.appendChild(style);
  root.dataset.layout = config.layout || 'sidebar';
  if (config.colors) {
    if (config.colors.background) root.style.setProperty('--dm-background', config.colors.background);
    if (config.colors.text) root.style.setProperty('--dm-text', config.colors.text);
    if (config.colors.accent) root.style.setProperty('--dm-accent', config.colors.accent);
  }
  if (config.size) root.style.setProperty('--dm-size', config.size);
  const removers: Array<() => void> = [];
  let nextTarget = 0;
  function listen(element: HTMLElement, handler: (event: MouseEvent) => void): void {
    element.addEventListener('click', handler);
    removers.push(() => element.removeEventListener('click', handler));
  }
  function label(element: HTMLElement, item: MenuItem): void {
    if (item.icon) {
      const icon = doc.createElement('span');
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = item.icon + ' ';
      element.appendChild(icon);
    }
    element.appendChild(doc.createTextNode(item.label));
  }
  function toggle(button: HTMLButtonElement, target: HTMLElement): void {
    button.type = 'button';
    target.id = `${scope}-panel-${++nextTarget}`;
    button.setAttribute('aria-controls', target.id);
    button.setAttribute('aria-expanded', 'false');
    target.hidden = true;
    listen(button, () => {
      const expanded = button.getAttribute('aria-expanded') === 'true';
      button.setAttribute('aria-expanded', String(!expanded));
      target.hidden = expanded;
    });
  }
  function renderItems(items: MenuItem[]): HTMLUListElement {
    const list = doc.createElement('ul');
    for (const item of items) {
      const li = doc.createElement('li');
      const hasChildren = !!item.children && item.children.length > 0;
      if (item.href !== undefined) {
        const link = doc.createElement('a');
        link.setAttribute('href', item.href);
        label(link, item);
        if (options.onNavigate) listen(link, event => options.onNavigate!(item, event));
        li.appendChild(link);
      }
      if (hasChildren) {
        const children = renderItems(item.children!);
        const button = doc.createElement('button');
        if (item.href !== undefined) {
          button.textContent = '▾';
          button.setAttribute('aria-label', `Toggle ${item.label}`);
        } else {
          label(button, item);
        }
        toggle(button, children);
        li.appendChild(button);
        li.appendChild(children);
      } else if (item.href === undefined) {
        const text = doc.createElement('span');
        label(text, item);
        li.appendChild(text);
      }
      list.appendChild(li);
    }
    return list;
  }
  const list = renderItems(map.items);
  if (config.layout === 'hamburger') {
    const button = doc.createElement('button');
    button.textContent = 'Menu';
    toggle(button, list);
    root.appendChild(button);
  }
  root.appendChild(list);
  container.appendChild(root);
  return {
    destroy(): void {
      removers.splice(0).forEach(remove => remove());
      root.remove();
    }
  };
}
