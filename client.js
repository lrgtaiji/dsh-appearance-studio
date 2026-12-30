window.__ModuleLoader__.load({
  id: 'appearance-studio',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useEffect, useId, useRef, useState, useSyncExternalStore } = React;

    const SOURCE = 'appearance-studio';
    const NS = 'appearance-studio';
    const DEFAULTS = Object.freeze({ enabled: true, textColor: '#DEDFE1', backgroundColor: '#222325' });
    const PRESETS = Object.freeze([
      { id: 'Ink', textColor: '#CFD0D3', backgroundColor: '#1C1D1F' },
      { id: 'Soft', textColor: '#DEDFE1', backgroundColor: '#222325' },
      { id: 'Warm', textColor: '#E2DBD2', backgroundColor: '#242220' },
    ]);
    const FONT_ROLES = Object.freeze([
      { id: 'text', titleKey: 'fontRoleText', descKey: 'fontRoleTextDesc', min: 10, max: 22 },
      { id: 'code', titleKey: 'fontRoleCode', descKey: 'fontRoleCodeDesc', min: 10, max: 16 },
      { id: 'terminal', titleKey: 'fontRoleTerminal', descKey: 'fontRoleTerminalDesc', min: 10, max: 20 },
    ]);

    /** @type {Record<string, Record<string, string>>} */
    const STRINGS = {
      en: {
        nav: 'Appearance studio',
        title: 'Appearance studio',
        subtitle: 'Tune dark mode to a softer gray scale: calmer text and a charcoal background instead of pure black.',
        loading: 'Loading settings…',
        unavailable: 'Appearance settings are unavailable. Make sure the Appearance studio plugin is enabled.',
        unavailableShort: 'Unavailable',
        readOnly: 'These settings are read-only right now.',
        saving: 'Saving palette…',
        saved: 'Palette saved',
        synced: 'Palette synced',
        saveFailed: 'Palette save failed',
        saveRejected: 'Palette save failed; the last saved values were restored',
        retry: 'Retry',
        enable: 'Enable tuning',
        lightCalloutTitle: 'Light mode is active',
        lightCalloutBody: 'Palette tuning only applies to dark mode. Font controls are always available.',
        useDark: 'Switch to dark mode',
        paletteTitle: 'Dark palette tuning',
        paletteDesc: 'Overrides dark mode only. Turn it off to restore DSH native dark; light mode always stays unchanged.',
        presetsLabel: 'Quick presets',
        presetInk: 'Charcoal',
        presetSoft: 'Soft gray',
        presetWarm: 'Warm gray',
        previewLabel: 'Dark palette preview',
        previewTitle: 'Appearance preview',
        previewTag: 'Preview',
        previewInactive: 'Not applied',
        previewBody: 'Softer text over a calmer background.',
        previewMeta: 'Secondary and tertiary text soften in proportion.',
        previewButton: 'Primary',
        previewCode: 'const tone = "soft";',
        textTitle: 'Text color',
        textDesc: 'Primary text. Secondary text, borders, and icons are derived from it.',
        bgTitle: 'Background color',
        bgDesc: 'Window base. Cards, sidebar, code blocks, and other surfaces are derived as layers.',
        textBrightness: 'Text brightness',
        bgBrightness: 'Background brightness',
        chooseColor: 'Choose {name}',
        hexLabel: '{name} hex value',
        invalidHex: 'Use #RRGGBB',
        contrast: 'Primary text / background contrast',
        contrastRatio: '{ratio}:1',
        contrastClear: 'Clear',
        contrastReadable: 'Readable',
        contrastLow: 'Low',
        contrastWarning: 'Primary text contrast is below 4.5:1. Text may be hard to read.',
        secondaryContrastWarning: 'Secondary text on card surfaces is {ratio}:1, below 4.5:1. Raise text brightness or lower background brightness.',
        reset: 'Reset colors to Soft gray',
        fontsTitle: 'Typography',
        fontsDesc: 'Font sizes and families apply live through DSH theme services and stay in sync with Settings > General.',
        fontRoleText: 'Conversation text',
        fontRoleTextDesc: 'Size applies to conversation content; the font list applies to the interface and conversation text.',
        fontRoleCode: 'Code',
        fontRoleCodeDesc: 'Code blocks and inline code',
        fontRoleTerminal: 'Terminal',
        fontRoleTerminalDesc: 'Sidebar terminal',
        fontSize: 'Size',
        decreaseSize: 'Decrease {role} font size',
        increaseSize: 'Increase {role} font size',
        fontFamily: 'Font',
        fontFamilyLabel: '{role} font list',
        fontFamilyPlaceholder: 'Default stack, or e.g. Microsoft YaHei',
        fontError: 'Could not apply the font change.',
        fontHint: 'Enter family names separated by commas, then press Enter or leave the field. Leave empty for the built-in stack. Font changes are saved by DSH theme services.',
        fontReadOnly: 'Typography is read-only right now.',
        fontUnavailable: 'Typography settings are unavailable right now.',
      },
      zh: {
        nav: '外观精调',
        title: '外观精调',
        subtitle: '把深色模式调成顺眼的灰阶：文字柔和不刺眼，背景接近炭灰而不是纯黑。',
        loading: '正在载入设置…',
        unavailable: '未找到外观配置。请确认「外观精调」插件已启用。',
        unavailableShort: '不可用',
        readOnly: '当前配置为只读，暂时无法修改。',
        saving: '正在保存配色…',
        saved: '配色已保存',
        synced: '配色已同步',
        saveFailed: '配色保存失败，点击重试',
        saveRejected: '配色保存失败，已恢复上次保存的值',
        retry: '重试',
        enable: '启用精调',
        lightCalloutTitle: '当前为浅色模式',
        lightCalloutBody: '配色精调只作用于深色模式；字体设置始终可用。',
        useDark: '切换到深色模式',
        paletteTitle: '深色配色精调',
        paletteDesc: '只覆盖深色模式。关闭后立即恢复 DSH 原生深色；浅色模式始终保持原样。',
        presetsLabel: '快速方案',
        presetInk: '墨灰',
        presetSoft: '柔灰',
        presetWarm: '暖灰',
        previewLabel: '深色配色预览',
        previewTitle: '外观预览',
        previewTag: '预览',
        previewInactive: '未生效',
        previewBody: '正文更柔和，背景更沉稳。',
        previewMeta: '次级与辅助文字按比例同步变柔。',
        previewButton: '主按钮',
        previewCode: 'const tone = "柔灰";',
        textTitle: '文字颜色',
        textDesc: '主文字颜色；次级文字、边框与图标按比例自动派生。',
        bgTitle: '背景颜色',
        bgDesc: '窗口底色；卡片、侧栏、代码块等表面按层次自动派生。',
        textBrightness: '文字亮度',
        bgBrightness: '背景亮度',
        chooseColor: '选择{name}',
        hexLabel: '{name}的十六进制值',
        invalidHex: '请输入 #RRGGBB',
        contrast: '主文字 / 背景对比度',
        contrastRatio: '{ratio}:1',
        contrastClear: '清晰',
        contrastReadable: '可读',
        contrastLow: '偏低',
        contrastWarning: '主文字对比度低于 4.5:1，文字可能难以辨认。',
        secondaryContrastWarning: '卡片表面上的次级文字对比度为 {ratio}:1，低于 4.5:1；可提高文字亮度或降低背景亮度。',
        reset: '恢复柔灰配色',
        fontsTitle: '字体',
        fontsDesc: '字号与字体通过 DSH 主题服务实时生效，并与「设置 > 通用」中的字体设置保持同步。',
        fontRoleText: '会话正文',
        fontRoleTextDesc: '字号作用于会话内容；字体列表作用于界面与会话正文。',
        fontRoleCode: '代码',
        fontRoleCodeDesc: '代码块与行内代码',
        fontRoleTerminal: '终端',
        fontRoleTerminalDesc: '侧边栏终端',
        fontSize: '字号',
        decreaseSize: '减小{role}字号',
        increaseSize: '增大{role}字号',
        fontFamily: '字体',
        fontFamilyLabel: '{role}字体列表',
        fontFamilyPlaceholder: '默认字体栈，或填如 Microsoft YaHei',
        fontError: '未能应用字体设置。',
        fontHint: '输入字体名，多个用英文逗号分隔；按 Enter 或移开焦点生效，留空恢复内置字体栈。字体由 DSH 主题服务保存。',
        fontReadOnly: '当前字体设置只读，暂时无法修改。',
        fontUnavailable: '当前无法使用字体设置。',
      },
    };

    const LIGHT_FALLBACKS = Object.freeze({
      '--dsw-alias-bg-base': '#ffffff',
      '--dsw-alias-bg-document-preview': '#ebeef2',
      '--dsw-alias-bg-layer-1': '#ffffff',
      '--dsw-alias-bg-layer-2': '#ffffff',
      '--dsw-alias-bg-layer-3': '#ffffff',
      '--dsw-alias-bg-overlay': '#e9ecf2',
      '--dsw-alias-bg-module-platform': '#f5f6f7',
      '--dsw-alias-bg-multi-select': '#f5f6f7',
      '--dsw-specific-sidebar-fill': '#f9fafb',
      '--dsw-specific-sidebar-nav-item-active': '#ebeef2',
      '--dsw-specific-sidebar-nav-item-active-accent': '#e4edfd',
      '--dsw-specific-input-major': '#ffffff',
      '--dsw-specific-bubble': '#edf3fe',
      '--dsw-specific-bubble-highlight': '#d3e2ff',
      '--dsw-specific-selector': '#f5f6f7',
      '--dsw-specific-tip': '#f5f6f7',
      '--dsw-specific-menu': 'rgba(252, 253, 254, 0.7)',
      '--dsw-menu-surface-fill': 'rgba(252, 253, 254, 0.7)',
      '--dsw-alias-menu-group-header-fill': 'rgba(248, 249, 250, 0.94)',
      '--dsw-alias-card-fill': '#fafafa',
      '--dsw-alias-card-fill-hover': '#f5f5f5',
      '--dsw-alias-button-elevated-fill': '#ffffff',
      '--dsw-alias-button-floating-fill': '#ffffff',
      '--dsw-alias-button-floating-hover': '#f1f3f5',
      '--dsw-alias-button-ghost-active-fill': '#ebeef2',
      '--dsw-alias-button-ghost-active-hover': '#e9ecf2',
      '--dsw-alias-button-ghost-active-border': '#979da6',
      '--dsw-alias-button-primary-dimmed': '#ebeef2',
      '--dsw-alias-button-primary-hover': '#43454a',
      '--dsw-alias-button-contrast-fill': '#61666b',
      '--dsw-alias-appearance-selected-fill': '#ebeef2',
      '--dsw-alias-appearance-selected-border': '#61666b',
      '--dsw-alias-border-selected': '#adb2b8',
      '--dsw-alias-markdown-code-block': '#f9fafb',
      '--dsw-alias-markdown-code-block-banner': '#f9fafb',
      '--dsw-alias-markdown-code-segment-selected': '#ffffff',
      '--dsw-alias-markdown-code-segment-unselected': '#f1f3f5',
      '--dsw-alias-markdown-inline-code': '#fafafa',
      '--dsw-alias-markdown-placeholder': '#f5f6f7',
      '--dsw-alias-markdown-tag': '#f1f3f5',
      '--dsw-alias-markdown-citation': '#ebeef2',
      '--dsw-alias-label-primary': '#0f1115',
      '--dsw-alias-label-primary-dimmed': '#151517',
      '--dsw-alias-label-secondary': '#61666b',
      '--dsw-alias-label-tertiary': '#81858c',
      '--dsw-alias-label-caption': '#adb2b8',
      '--dsw-alias-label-dimmed': '#e1e5ee',
      '--dsw-alias-label-primary-bluish': '#0e3074',
      '--dsw-alias-label-primary-inverted': '#ffffff',
      '--dsw-alias-label-primary-foreground': '#ffffff',
      '--dsw-alias-label-document-preview': '#61666b',
      '--dsw-alias-brand-primary': '#0f1115',
      '--dsw-alias-brand-text': '#0f1115',
      '--dsw-alias-menu-icon': '#353638',
      '--dsw-alias-state-idle-primary': '#d4d4d4',
      '--dsw-alias-border-l1': 'rgba(0, 0, 0, 0.04)',
      '--dsw-alias-border-l2': 'rgba(0, 0, 0, 0.10)',
      '--dsw-alias-border-l3': 'rgba(0, 0, 0, 0.12)',
      '--dsw-alias-border-l4': 'rgba(0, 0, 0, 0.16)',
      '--dsw-alias-border-l2-darkmode-thin': 'rgba(0, 0, 0, 0.10)',
      '--dsw-alias-interactive-bg-hover': 'rgba(38, 49, 72, 0.06)',
      '--dsw-alias-interactive-bg-active': 'rgba(38, 49, 72, 0.10)',
      '--dsw-alias-interactive-bg-hover-accent': 'rgba(38, 49, 72, 0.14)',
      '--dsw-alias-interactive-bg-hover-solid': '#f1f3f5',
      '--dsw-alias-scrollbar-bg-l1': '#e5e5e5',
      '--dsw-alias-scrollbar-bg-l2': '#e5e5e5',
      '--dsw-alias-scrollbar-hover-l1': '#d4d4d4',
      '--dsw-alias-scrollbar-hover-l2': '#d4d4d4',
      '--dsw-alias-toast-bg': '#353638',
      '--dsw-alias-tooltip-bg': '#2c2c2e',
      '--dsw-alias-hovercard-bg': '#2c2c2e',
      '--dsw-alias-illustration-background': '#f5f7fa',
      '--dsw-alias-illustration-backing': '#cad2db',
      '--dsw-alias-illustration-detail': '#cad2db',
      '--dsw-alias-illustration-inset': '#edf0f4',
      '--dsw-alias-illustration-shadow': '#edf0f4',
      '--dsw-alias-illustration-surface': '#edf0f4',
    });

    // ---------------------------------------------------------------- colors

    function normalizeHex(value) {
      if (typeof value !== 'string') return null;
      let candidate = value.trim();
      if (/^[0-9a-fA-F]{6}$/.test(candidate)) candidate = '#' + candidate;
      if (!/^#[0-9a-fA-F]{6}$/.test(candidate)) return null;
      return candidate.toUpperCase();
    }

    function hexToRgb(hex) {
      const value = parseInt(hex.slice(1), 16);
      return { r: (value >> 16) & 255, g: (value >> 8) & 255, b: value & 255 };
    }

    function rgbToHex(rgb) {
      const channel = (value) => Math.max(0, Math.min(255, Math.round(value))).toString(16).padStart(2, '0');
      return ('#' + channel(rgb.r) + channel(rgb.g) + channel(rgb.b)).toUpperCase();
    }

    function mixColors(from, to, amount) {
      const a = typeof from === 'string' ? hexToRgb(from) : from;
      const b = typeof to === 'string' ? hexToRgb(to) : to;
      const t = Math.max(0, Math.min(1, amount));
      return rgbToHex({ r: a.r + (b.r - a.r) * t, g: a.g + (b.g - a.g) * t, b: a.b + (b.b - a.b) * t });
    }

    function withAlpha(hex, alpha) {
      const { r, g, b } = hexToRgb(hex);
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }

    function rgbToHsl(rgb) {
      const r = rgb.r / 255;
      const g = rgb.g / 255;
      const b = rgb.b / 255;
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const l = (max + min) / 2;
      if (max === min) return { h: 0, s: 0, l };
      const d = max - min;
      const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      let hue;
      if (max === r) hue = (g - b) / d + (g < b ? 6 : 0);
      else if (max === g) hue = (b - r) / d + 2;
      else hue = (r - g) / d + 4;
      return { h: hue * 60, s, l };
    }

    function hslToRgb(hsl) {
      const h = (((hsl.h % 360) + 360) % 360) / 360;
      const s = hsl.s;
      const l = hsl.l;
      if (s === 0) return { r: l * 255, g: l * 255, b: l * 255 };
      const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      const p = 2 * l - q;
      const hue = (t) => {
        let x = t;
        if (x < 0) x += 1;
        if (x > 1) x -= 1;
        if (x < 1 / 6) return p + (q - p) * 6 * x;
        if (x < 1 / 2) return q;
        if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6;
        return p;
      };
      return { r: hue(h + 1 / 3) * 255, g: hue(h) * 255, b: hue(h - 1 / 3) * 255 };
    }

    function lightnessPercent(hex) {
      return Math.round(rgbToHsl(hexToRgb(hex)).l * 100);
    }

    function channelLuminance(value) {
      const c = value / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    }

    function luminance(hex) {
      const rgb = hexToRgb(hex);
      return 0.2126 * channelLuminance(rgb.r) + 0.7152 * channelLuminance(rgb.g) + 0.0722 * channelLuminance(rgb.b);
    }

    function contrastRatio(a, b) {
      const la = luminance(a);
      const lb = luminance(b);
      const high = Math.max(la, lb);
      const low = Math.min(la, lb);
      return (high + 0.05) / (low + 0.05);
    }

    function buildDarkTokens(textColor, bgColor) {
      const surface1 = mixColors(bgColor, textColor, 0.06);
      const surface2 = mixColors(bgColor, textColor, 0.095);
      const surface3 = mixColors(bgColor, textColor, 0.135);
      const raised = mixColors(bgColor, textColor, 0.155);
      const sidebar = mixColors(bgColor, textColor, 0.035);
      const codeBlock = mixColors(bgColor, textColor, 0.045);
      const secondary = mixColors(textColor, bgColor, 0.25);
      const tertiary = mixColors(textColor, bgColor, 0.38);
      const caption = mixColors(textColor, bgColor, 0.50);
      const dimmed = mixColors(textColor, bgColor, 0.65);
      const primaryDimmed = mixColors(textColor, bgColor, 0.05);
      const menuIcon = mixColors(textColor, bgColor, 0.08);
      const primaryHover = mixColors(textColor, '#FFFFFF', 0.08);
      const idle = mixColors(textColor, bgColor, 0.55);
      const borderMedium = mixColors(bgColor, textColor, 0.36);
      const borderSelected = mixColors(bgColor, textColor, 0.42);
      return {
        '--dsw-alias-bg-base': bgColor,
        '--dsw-alias-bg-document-preview': bgColor,
        '--dsw-alias-bg-layer-1': surface1,
        '--dsw-alias-bg-layer-2': surface2,
        '--dsw-alias-bg-layer-3': surface3,
        '--dsw-alias-bg-overlay': raised,
        '--dsw-alias-bg-module-platform': surface1,
        '--dsw-alias-bg-multi-select': surface2,
        '--dsw-specific-sidebar-fill': sidebar,
        '--dsw-specific-sidebar-nav-item-active': surface3,
        '--dsw-specific-sidebar-nav-item-active-accent': surface2,
        '--dsw-specific-input-major': surface2,
        '--dsw-specific-bubble': surface2,
        '--dsw-specific-bubble-highlight': surface3,
        '--dsw-specific-selector': surface2,
        '--dsw-specific-tip': surface1,
        '--dsw-specific-menu': raised,
        '--dsw-menu-surface-fill': raised,
        '--dsw-alias-menu-group-header-fill': raised,
        '--dsw-alias-card-fill': surface2,
        '--dsw-alias-card-fill-hover': surface3,
        '--dsw-alias-button-elevated-fill': surface3,
        '--dsw-alias-button-floating-fill': surface2,
        '--dsw-alias-button-floating-hover': surface3,
        '--dsw-alias-button-ghost-active-fill': surface3,
        '--dsw-alias-button-ghost-active-hover': raised,
        '--dsw-alias-button-ghost-active-border': borderMedium,
        '--dsw-alias-button-primary-dimmed': surface3,
        '--dsw-alias-button-primary-hover': primaryHover,
        '--dsw-alias-button-contrast-fill': textColor,
        '--dsw-alias-appearance-selected-fill': surface3,
        '--dsw-alias-appearance-selected-border': borderMedium,
        '--dsw-alias-border-selected': borderSelected,
        '--dsw-alias-markdown-code-block': codeBlock,
        '--dsw-alias-markdown-code-block-banner': surface1,
        '--dsw-alias-markdown-code-segment-selected': surface2,
        '--dsw-alias-markdown-code-segment-unselected': surface1,
        '--dsw-alias-markdown-inline-code': surface2,
        '--dsw-alias-markdown-placeholder': surface1,
        '--dsw-alias-markdown-tag': surface1,
        '--dsw-alias-markdown-citation': surface1,
        '--dsw-alias-label-primary': textColor,
        '--dsw-alias-label-primary-dimmed': primaryDimmed,
        '--dsw-alias-label-secondary': secondary,
        '--dsw-alias-label-tertiary': tertiary,
        '--dsw-alias-label-caption': caption,
        '--dsw-alias-label-dimmed': dimmed,
        '--dsw-alias-label-primary-bluish': textColor,
        '--dsw-alias-label-primary-inverted': bgColor,
        '--dsw-alias-label-primary-foreground': bgColor,
        '--dsw-alias-label-document-preview': tertiary,
        '--dsw-alias-brand-primary': textColor,
        '--dsw-alias-brand-text': textColor,
        '--dsw-alias-menu-icon': menuIcon,
        '--dsw-alias-state-idle-primary': idle,
        '--dsw-alias-border-l1': withAlpha(textColor, 0.06),
        '--dsw-alias-border-l2': withAlpha(textColor, 0.11),
        '--dsw-alias-border-l3': withAlpha(textColor, 0.15),
        '--dsw-alias-border-l4': withAlpha(textColor, 0.20),
        '--dsw-alias-border-l2-darkmode-thin': withAlpha(textColor, 0.06),
        '--dsw-alias-interactive-bg-hover': withAlpha(textColor, 0.07),
        '--dsw-alias-interactive-bg-active': withAlpha(textColor, 0.12),
        '--dsw-alias-interactive-bg-hover-accent': withAlpha(textColor, 0.18),
        '--dsw-alias-interactive-bg-hover-solid': surface3,
        '--dsw-alias-scrollbar-bg-l1': mixColors(bgColor, textColor, 0.22),
        '--dsw-alias-scrollbar-bg-l2': mixColors(bgColor, textColor, 0.26),
        '--dsw-alias-scrollbar-hover-l1': mixColors(bgColor, textColor, 0.30),
        '--dsw-alias-scrollbar-hover-l2': mixColors(bgColor, textColor, 0.34),
        '--dsw-alias-toast-bg': raised,
        '--dsw-alias-tooltip-bg': raised,
        '--dsw-alias-hovercard-bg': raised,
        '--dsw-alias-illustration-background': surface1,
        '--dsw-alias-illustration-backing': surface2,
        '--dsw-alias-illustration-detail': caption,
        '--dsw-alias-illustration-inset': surface3,
        '--dsw-alias-illustration-shadow': surface3,
        '--dsw-alias-illustration-surface': raised,
      };
    }

    function buildTokenOverrides(textColor, bgColor) {
      const dark = buildDarkTokens(textColor, bgColor);
      const overrides = {};
      for (const [name, value] of Object.entries(dark)) {
        overrides[name] = { light: LIGHT_FALLBACKS[name] ?? 'revert-layer', dark: value };
      }
      return overrides;
    }

    function buildPreviewPalette(textColor, bgColor) {
      const tokens = buildDarkTokens(textColor, bgColor);
      return {
        base: tokens['--dsw-alias-bg-base'],
        sidebar: tokens['--dsw-specific-sidebar-fill'],
        layer2: tokens['--dsw-alias-bg-layer-2'],
        bubble: tokens['--dsw-specific-bubble'],
        code: tokens['--dsw-alias-markdown-code-block'],
        primary: tokens['--dsw-alias-label-primary'],
        secondary: tokens['--dsw-alias-label-secondary'],
        tertiary: tokens['--dsw-alias-label-tertiary'],
        button: tokens['--dsw-alias-brand-primary'],
        buttonText: tokens['--dsw-alias-label-primary-foreground'],
        border: tokens['--dsw-alias-border-l2'],
      };
    }

    function evaluateContrast(textColor, bgColor) {
      const tokens = buildDarkTokens(textColor, bgColor);
      const primary = Math.round(contrastRatio(textColor, bgColor) * 10) / 10;
      const secondary = Math.round(contrastRatio(
        tokens['--dsw-alias-label-secondary'],
        tokens['--dsw-alias-bg-layer-2'],
      ) * 10) / 10;
      return {
        primary,
        primaryLow: primary < 4.5,
        primaryClear: primary >= 7,
        secondary,
        secondaryLow: secondary < 4.5,
      };
    }

    // ------------------------------------------------------------- controller

    function sanitizeConfig(value) {
      const source = value !== null && typeof value === 'object' ? value : {};
      return {
        enabled: typeof source.enabled === 'boolean' ? source.enabled : DEFAULTS.enabled,
        textColor: normalizeHex(source.textColor) ?? DEFAULTS.textColor,
        backgroundColor: normalizeHex(source.backgroundColor) ?? DEFAULTS.backgroundColor,
      };
    }

    function sameConfig(a, b) {
      return a.enabled === b.enabled && a.textColor === b.textColor && a.backgroundColor === b.backgroundColor;
    }

    /**
     * Owns the optimistic palette draft, debounced Host writes, and the live
     * theme override layer. The page only renders its snapshot and calls
     * update/retry.
     */
    function createController(theme, form, options = {}) {
      const delay = options.debounceMs ?? 160;
      const subscribeTheme = options.subscribeTheme ?? ((listener) => theme.subscribe(listener));
      const fontForm = options.fontForm ?? null;
      const listeners = new Set();
      let disposed = false;
      let started = false;
      let applying = false;
      let overrideDisposer = null;
      let appliedKey = null;
      let themeSnap = theme.getTheme();
      let formSnap = form.getSnapshot();
      let status = formSnap.status;
      let writable = formSnap.writable !== false;
      let config = formSnap.value ? sanitizeConfig(formSnap.value) : { ...DEFAULTS };
      let saveState = 'idle';
      let error = null;
      let dirty = false;
      let revision = 0;
      let timer = null;
      let flushing = false;
      const initialFontSnapshot = fontForm === null ? null : fontForm.getSnapshot();
      let fontStatus = initialFontSnapshot?.status ?? 'ready';
      let fontWritable = initialFontSnapshot === null ? true : initialFontSnapshot.writable !== false;
      let snapshot = makeSnapshot();

      function makeSnapshot() {
        return {
          status, config: { ...config }, saveState, error, writable,
          fontStatus, fontWritable, theme: themeSnap,
        };
      }

      function publish() {
        snapshot = makeSnapshot();
        for (const listener of [...listeners]) listener();
      }

      function reconcile() {
        if (disposed) return;
        const shouldApply = status === 'ready' && config.enabled && themeSnap.active.colorScheme === 'dark';
        if (!shouldApply) {
          if (overrideDisposer !== null) {
            const previous = overrideDisposer;
            overrideDisposer = null;
            appliedKey = null;
            applying = true;
            try {
              previous();
            } finally {
              applying = false;
              themeSnap = theme.getTheme();
            }
          }
          return;
        }
        const key = `${config.textColor}|${config.backgroundColor}`;
        if (overrideDisposer !== null && appliedKey === key) return;
        const overrides = buildTokenOverrides(config.textColor, config.backgroundColor);
        applying = true;
        try {
          const previous = overrideDisposer;
          overrideDisposer = theme.overrideTokens(SOURCE, overrides);
          appliedKey = key;
          if (previous !== null) previous();
        } finally {
          applying = false;
          themeSnap = theme.getTheme();
        }
      }

      function onThemeChange(next) {
        themeSnap = next ?? theme.getTheme();
        if (applying) return;
        reconcile();
        themeSnap = theme.getTheme();
        publish();
      }

      function applyFormSnapshot(forceAdopt = false) {
        const next = form.getSnapshot();
        let changed = false;
        if (next.status !== status) {
          status = next.status;
          changed = true;
        }
        const nextWritable = next.writable !== false;
        if (nextWritable !== writable) {
          writable = nextWritable;
          changed = true;
        }
        if (status === 'ready') {
          const external = next.value ? sanitizeConfig(next.value) : null;
          if (!writable) {
            // A read-only form cannot accept our draft. Drop unsaved edits and
            // expose the Host value again instead of leaving a wedged "saving"
            // state that would never flush.
            if (timer !== null) {
              clearTimeout(timer);
              timer = null;
            }
            if (dirty || saveState !== 'idle' || error !== null) {
              dirty = false;
              saveState = 'idle';
              error = null;
              changed = true;
            }
            if (external !== null && !sameConfig(config, external)) {
              config = external;
              revision += 1;
              changed = true;
            }
          } else if (external !== null && (forceAdopt || (!dirty && !flushing))) {
            if (!sameConfig(config, external)) {
              config = external;
              revision += 1;
              changed = true;
            }
            if (forceAdopt) {
              saveState = 'idle';
              error = null;
              changed = true;
            }
          }
        } else if (status === 'unavailable') {
          if (timer !== null) {
            clearTimeout(timer);
            timer = null;
          }
          dirty = false;
          saveState = 'idle';
          error = null;
          changed = true;
        }
        if (changed) {
          reconcile();
          themeSnap = theme.getTheme();
          publish();
        }
      }

      function onFormChange() {
        if (disposed) return;
        applyFormSnapshot(false);
      }

      function onFontFormChange() {
        if (disposed) return;
        const next = fontForm.getSnapshot();
        let changed = false;
        if (next.status !== fontStatus) {
          fontStatus = next.status;
          changed = true;
        }
        const nextWritable = next.writable !== false;
        if (nextWritable !== fontWritable) {
          fontWritable = nextWritable;
          changed = true;
        }
        if (changed) publish();
      }

      function schedule() {
        if (timer !== null) clearTimeout(timer);
        timer = setTimeout(() => {
          timer = null;
          void flush();
        }, delay);
      }

      async function flush() {
        if (disposed || flushing) return false;
        if (!dirty || status !== 'ready' || !writable) return true;
        flushing = true;
        let result = true;
        try {
          while (dirty && !disposed && status === 'ready' && writable) {
            const version = revision;
            const payload = { ...config };
            saveState = 'saving';
            error = null;
            publish();
            let accepted = false;
            try {
              accepted = await form.mutate([
                { op: 'set', path: ['enabled'], value: payload.enabled },
                { op: 'set', path: ['textColor'], value: payload.textColor },
                { op: 'set', path: ['backgroundColor'], value: payload.backgroundColor },
              ]);
            } catch (_writeError) {
              if (disposed) {
                result = false;
                break;
              }
              if (!dirty) {
                // The draft was discarded while this write was in flight.
                result = false;
                break;
              }
              if (version !== revision) {
                // A newer local edit arrived while this write was in flight;
                // give that edit its own write instead of stranding it.
                continue;
              }
              saveState = 'error';
              error = 'network';
              result = false;
              break;
            }
            if (disposed) {
              result = false;
              break;
            }
            if (accepted) {
              if (version === revision) {
                dirty = false;
                saveState = 'saved';
                error = null;
              }
            } else {
              if (!dirty) {
                result = false;
                break;
              }
              if (version === revision) {
                dirty = false;
                saveState = 'error';
                error = 'rejected';
                const acceptedValue = form.getSnapshot();
                if (acceptedValue.status === 'ready' && acceptedValue.value) {
                  config = sanitizeConfig(acceptedValue.value);
                  revision += 1;
                }
                reconcile();
                themeSnap = theme.getTheme();
              } else {
                // The refused payload was already superseded by a newer edit.
                continue;
              }
              result = false;
              break;
            }
          }
        } finally {
          flushing = false;
        }
        if (!disposed) publish();
        return result;
      }

      function update(patch) {
        if (disposed || status !== 'ready' || !writable) return;
        const next = { ...config };
        if (Object.prototype.hasOwnProperty.call(patch, 'enabled')) {
          if (typeof patch.enabled !== 'boolean') return;
          next.enabled = patch.enabled;
        }
        if (Object.prototype.hasOwnProperty.call(patch, 'textColor')) {
          const normalized = normalizeHex(patch.textColor);
          if (normalized === null) return;
          next.textColor = normalized;
        }
        if (Object.prototype.hasOwnProperty.call(patch, 'backgroundColor')) {
          const normalized = normalizeHex(patch.backgroundColor);
          if (normalized === null) return;
          next.backgroundColor = normalized;
        }
        if (sameConfig(next, config)) return;
        config = next;
        dirty = true;
        revision += 1;
        saveState = 'saving';
        error = null;
        reconcile();
        themeSnap = theme.getTheme();
        publish();
        schedule();
      }

      function retry() {
        if (disposed || flushing || !dirty) return;
        if (timer !== null) {
          clearTimeout(timer);
          timer = null;
        }
        void flush();
      }

      function start() {
        if (started) return () => {};
        started = true;
        const offTheme = subscribeTheme(onThemeChange);
        const offForm = form.subscribe(onFormChange);
        const offFontForm = fontForm === null ? null : fontForm.subscribe(onFontFormChange);
        formSnap = form.getSnapshot();
        status = formSnap.status;
        writable = formSnap.writable !== false;
        if (status === 'ready' && formSnap.value) config = sanitizeConfig(formSnap.value);
        const currentFontSnapshot = fontForm === null ? null : fontForm.getSnapshot();
        fontStatus = currentFontSnapshot?.status ?? 'ready';
        fontWritable = currentFontSnapshot === null ? true : currentFontSnapshot.writable !== false;
        themeSnap = theme.getTheme();
        reconcile();
        themeSnap = theme.getTheme();
        publish();
        return () => {
          disposed = true;
          offForm();
          offTheme();
          if (offFontForm !== null) offFontForm();
          if (timer !== null) {
            clearTimeout(timer);
            timer = null;
          }
          if (overrideDisposer !== null) {
            const previous = overrideDisposer;
            overrideDisposer = null;
            appliedKey = null;
            applying = true;
            try {
              previous();
            } catch (_cleanupError) {
              // The theme service may already be torn down with the Client tree.
            } finally {
              applying = false;
            }
          }
          listeners.clear();
        };
      }

      return {
        start,
        update,
        retry,
        flushNow() {
          if (timer !== null) {
            clearTimeout(timer);
            timer = null;
          }
          return flush();
        },
        getSnapshot() {
          return snapshot;
        },
        subscribe(listener) {
          listeners.add(listener);
          return () => listeners.delete(listener);
        },
      };
    }

    // ------------------------------------------------------------------- copy

    const CSS = `
      .dsh-ap-page { container: appearance-studio / inline-size; display: flex; flex-direction: column; gap: 24px; width: 100%; min-width: 0; padding: 8px 0; color: var(--dsw-alias-label-primary); }
      .dsh-ap-page *, .dsh-ap-page *::before, .dsh-ap-page *::after { box-sizing: border-box; }
      .dsh-ap-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
      .dsh-ap-heading { min-width: 0; flex: 1 1 260px; display: flex; flex-direction: column; gap: 4px; }
      .dsh-ap-title { margin: 0; font-size: 18px; line-height: 28px; font-weight: 500; }
      .dsh-ap-lead { margin: 0; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-tertiary); }
      .dsh-ap-statusWrap { display: flex; align-items: center; gap: 6px; flex: none; padding-top: 4px; }
      .dsh-ap-status { display: inline-flex; align-items: center; gap: 6px; min-height: 24px; padding: 2px 9px; border-radius: 999px; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-secondary); background: var(--dsw-alias-bg-layer-1); border: 0.5px solid var(--dsw-alias-border-l2); white-space: nowrap; }
      .dsh-ap-status::before { content: ''; width: 6px; height: 6px; border-radius: 50%; background: var(--dsw-alias-state-idle-primary); flex: none; }
      .dsh-ap-status--saved::before { background: var(--dsw-alias-state-success-primary); }
      .dsh-ap-status--saving::before { background: var(--dsw-alias-state-warn-primary); }
      .dsh-ap-status--error { color: var(--dsw-alias-state-error-primary); border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 35%, transparent); }
      .dsh-ap-status--error::before { background: var(--dsw-alias-state-error-primary); }
      .dsh-ap-retry { border: 0; background: transparent; padding: 0; color: var(--dsw-alias-state-business-primary); font: inherit; font-size: 12px; line-height: 18px; cursor: pointer; text-decoration: underline; text-underline-offset: 2px; }
      .dsh-ap-notice { margin: 0; padding: 12px 14px; border-radius: var(--dsw-radius-md); border: 0.5px solid var(--dsw-alias-border-l3); background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; }
      .dsh-ap-callout { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; padding: 12px 14px; border: 0.5px solid var(--dsw-alias-border-l3); border-radius: var(--dsw-radius-md); background: var(--dsw-alias-bg-layer-1); }
      .dsh-ap-calloutText { display: flex; flex-direction: column; gap: 2px; min-width: 0; flex: 1 1 240px; }
      .dsh-ap-calloutTitle { font-size: 13px; line-height: 20px; font-weight: 500; }
      .dsh-ap-calloutBody { margin: 0; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-tertiary); }
      .dsh-ap-section { display: flex; flex-direction: column; gap: 10px; min-width: 0; }
      .dsh-ap-sectionHead { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
      .dsh-ap-sectionTitle { margin: 0; font-size: 13px; line-height: 22px; font-weight: 500; color: var(--dsw-alias-label-primary); }
      .dsh-ap-desc { margin: 2px 0 0; max-width: 450px; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-tertiary); }
      .dsh-ap-card { min-width: 0; padding: 16px; border: 0.5px solid var(--dsw-alias-settings-card-stroke); border-radius: var(--dsw-radius-xl); background: var(--dsw-alias-settings-card-fill); }
      .dsh-ap-paletteCard { display: flex; flex-direction: column; gap: 16px; }
      .dsh-ap-toggle { display: inline-flex; align-items: center; gap: 8px; flex: none; padding: 5px 7px 5px 9px; border: 0; border-radius: 9px; background: transparent; color: inherit; font: inherit; cursor: pointer; }
      .dsh-ap-toggle:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); }
      .dsh-ap-toggleText { font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-secondary); white-space: nowrap; }
      .dsh-ap-switch { position: relative; display: inline-flex; align-items: center; width: 38px; height: 22px; padding: 2px; border-radius: 999px; background: var(--dsw-alias-border-l3); transition: background var(--ds-transition-duration-fast) var(--ds-ease-in-out); }
      .dsh-ap-toggle.is-on .dsh-ap-switch { background: var(--dsw-alias-state-business-primary); }
      .dsh-ap-switchThumb { width: 18px; height: 18px; border-radius: 50%; background: var(--dsw-alias-switch-thumb); transform: translateX(0); transition: transform var(--ds-transition-duration-fast) var(--ds-ease-in-out); }
      .dsh-ap-toggle.is-on .dsh-ap-switchThumb { transform: translateX(16px); background: var(--dsw-alias-label-on-color); }
      .dsh-ap-presetRow { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
      .dsh-ap-miniLabel { font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-tertiary); }
      .dsh-ap-presetChips { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
      .dsh-ap-preset { display: inline-flex; align-items: center; gap: 7px; height: 30px; padding: 0 10px 0 5px; border: 0.5px solid var(--dsw-alias-border-l2); border-radius: 999px; background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 12px; line-height: 18px; cursor: pointer; }
      .dsh-ap-preset:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); }
      .dsh-ap-preset.is-selected { border-color: var(--dsw-alias-appearance-selected-border); background: var(--dsw-alias-appearance-selected-fill); color: var(--dsw-alias-label-primary); }
      .dsh-ap-preset.is-selected.is-inactive { border-style: dashed; }
      .dsh-ap-presetSwatch { display: inline-flex; align-items: center; justify-content: center; width: 24px; height: 20px; border-radius: 999px; background: var(--ap-preset-bg); border: 0.5px solid var(--dsw-alias-border-l3); }
      .dsh-ap-presetAa { font-size: 11px; line-height: 1; font-weight: 600; color: var(--ap-preset-text); }
      .dsh-ap-previewWrap { border-radius: var(--dsw-radius-lg); overflow: hidden; border: 0.5px solid var(--ap-border); background: var(--ap-base); }
      .dsh-ap-preview { display: grid; grid-template-columns: 112px minmax(0, 1fr); min-height: 168px; background: var(--ap-base); color: var(--ap-primary); }
      .dsh-ap-previewSide { display: flex; flex-direction: column; gap: 8px; padding: 12px 10px; background: var(--ap-sidebar); border-right: 0.5px solid var(--ap-border); }
      .dsh-ap-previewBrand { width: 42%; height: 8px; border-radius: 999px; background: var(--ap-primary); opacity: 0.8; margin: 1px 2px 6px; }
      .dsh-ap-previewNav { height: 8px; border-radius: 999px; background: var(--ap-tertiary); opacity: 0.55; }
      .dsh-ap-previewNav.is-short { width: 62%; }
      .dsh-ap-previewNav.is-active { width: 100%; height: 22px; border-radius: 7px; background: var(--ap-layer2); opacity: 1; border: 0.5px solid var(--ap-border); }
      .dsh-ap-previewMain { display: flex; flex-direction: column; gap: 10px; padding: 14px 16px; min-width: 0; }
      .dsh-ap-previewHeader { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
      .dsh-ap-previewTitle { font-size: 13px; line-height: 20px; font-weight: 500; color: var(--ap-primary); }
      .dsh-ap-previewBadge { font-size: 10px; line-height: 16px; padding: 1px 7px; border-radius: 999px; background: var(--ap-layer2); color: var(--ap-secondary); border: 0.5px solid var(--ap-border); }
      .dsh-ap-previewBadge.is-inactive { color: var(--dsw-alias-state-warn-label); border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 45%, transparent); }
      .dsh-ap-previewBubble { align-self: flex-end; max-width: 100%; padding: 8px 11px; border-radius: 11px 11px 4px 11px; background: var(--ap-bubble); color: var(--ap-primary); font-size: 13px; line-height: 19px; }
      .dsh-ap-previewMeta { font-size: 11px; line-height: 16px; color: var(--ap-secondary); }
      .dsh-ap-previewFooter { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: auto; flex-wrap: wrap; }
      .dsh-ap-previewCode { padding: 6px 9px; border-radius: 8px; background: var(--ap-code); color: var(--ap-secondary); font-family: var(--ds-font-family-code); font-size: 11px; line-height: 16px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
      .dsh-ap-previewButton { flex: none; padding: 5px 12px; border-radius: 8px; background: var(--ap-button); color: var(--ap-buttonText); font-size: 11px; line-height: 16px; font-weight: 500; }
      .dsh-ap-controlGrid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
      .dsh-ap-control { display: flex; flex-direction: column; gap: 10px; min-width: 0; padding: 12px; border-radius: var(--dsw-radius-md); background: var(--dsw-alias-bg-layer-1); border: 0.5px solid var(--dsw-alias-border-l2); }
      .dsh-ap-controlHead { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
      .dsh-ap-controlText { min-width: 0; flex: 1 1 140px; }
      .dsh-ap-controlTitle { font-size: 13px; line-height: 20px; font-weight: 500; color: var(--dsw-alias-label-primary); }
      .dsh-ap-controlDesc { margin: 2px 0 0; font-size: 11px; line-height: 16px; color: var(--dsw-alias-label-tertiary); }
      .dsh-ap-colorCluster { display: flex; align-items: flex-start; gap: 6px; flex: none; margin-left: auto; }
      .dsh-ap-colorWell { position: relative; width: 34px; height: 34px; flex: none; border-radius: 9px; border: 0.5px solid var(--dsw-alias-border-l3); overflow: hidden; cursor: pointer; }
      .dsh-ap-colorWell:not(:has(.dsh-ap-colorInput:disabled)):hover { box-shadow: 0 0 0 2px var(--dsw-alias-interactive-bg-hover); }
      .dsh-ap-colorWell:has(.dsh-ap-colorInput:disabled) { opacity: 0.5; cursor: default; }
      .dsh-ap-colorInput { position: absolute; inset: -4px; width: calc(100% + 8px); height: calc(100% + 8px); padding: 0; border: 0; background: transparent; cursor: pointer; opacity: 0; }
      .dsh-ap-colorInput:disabled { cursor: default; }
      .dsh-ap-hexField { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
      .dsh-ap-hex { width: 86px; height: 34px; padding: 0 9px; border: 0.5px solid var(--dsw-alias-border-l3); border-radius: 9px; background: var(--dsw-specific-input-major); color: var(--dsw-alias-label-primary); font-family: var(--ds-font-family-code); font-size: 12px; line-height: 18px; text-transform: uppercase; }
      .dsh-ap-hex.is-invalid { border-color: var(--dsw-alias-state-error-primary); }
      .dsh-ap-fieldError { font-size: 11px; line-height: 15px; color: var(--dsw-alias-state-error-primary); }
      .dsh-ap-sliderHead { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
      .dsh-ap-sliderLabel { font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-secondary); }
      .dsh-ap-sliderValue { font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-tertiary); font-variant-numeric: tabular-nums; }
      .dsh-ap-range { -webkit-appearance: none; appearance: none; width: 100%; height: 18px; margin: 0; background: transparent; cursor: pointer; }
      .dsh-ap-range::-webkit-slider-runnable-track { height: 4px; border-radius: 999px; background: linear-gradient(to right, var(--dsw-alias-state-business-primary) 0 var(--ap-pct), var(--dsw-alias-border-l3) var(--ap-pct) 100%); }
      .dsh-ap-range::-webkit-slider-thumb { -webkit-appearance: none; appearance: none; width: 16px; height: 16px; margin-top: -6px; border-radius: 50%; background: var(--dsw-alias-label-primary); border: 2px solid var(--dsw-alias-bg-layer-1); }
      .dsh-ap-range::-moz-range-track { height: 4px; border-radius: 999px; background: var(--dsw-alias-border-l3); }
      .dsh-ap-range::-moz-range-progress { height: 4px; border-radius: 999px; background: var(--dsw-alias-state-business-primary); }
      .dsh-ap-range::-moz-range-thumb { width: 12px; height: 12px; border-radius: 50%; background: var(--dsw-alias-label-primary); border: 2px solid var(--dsw-alias-bg-layer-1); }
      .dsh-ap-contrast { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; font-size: 12px; line-height: 18px; }
      .dsh-ap-contrastMain { display: flex; align-items: center; gap: 8px; color: var(--dsw-alias-label-secondary); }
      .dsh-ap-contrastPill { padding: 1px 8px; border-radius: 999px; background: var(--dsw-alias-bg-layer-1); border: 0.5px solid var(--dsw-alias-border-l2); font-size: 11px; line-height: 17px; color: var(--dsw-alias-label-secondary); }
      .dsh-ap-contrast.is-low .dsh-ap-contrastPill { color: var(--dsw-alias-state-error-primary); border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 35%, transparent); }
      .dsh-ap-warning { margin: 0; font-size: 12px; line-height: 18px; color: var(--dsw-alias-state-error-primary); }
      .dsh-ap-actions { display: flex; align-items: center; justify-content: flex-end; gap: 8px; flex-wrap: wrap; }
      .dsh-ap-btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; height: 32px; padding: 0 12px; border: 0.5px solid var(--dsw-alias-border-l3); border-radius: 9px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font: inherit; font-size: 12px; line-height: 18px; cursor: pointer; white-space: nowrap; }
      .dsh-ap-btn:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); }
      .dsh-ap-btn--primary { background: var(--dsw-alias-brand-primary); color: var(--dsw-alias-label-primary-foreground); border-color: transparent; }
      .dsh-ap-btn--primary:hover:not(:disabled) { background: var(--dsw-alias-button-primary-hover); }
      .dsh-ap-fontCard { display: flex; flex-direction: column; padding-top: 4px; padding-bottom: 4px; }
      .dsh-ap-fontRole { display: flex; flex-direction: column; gap: 10px; padding: 14px 0; }
      .dsh-ap-fontRole + .dsh-ap-fontRole { border-top: 0.5px solid var(--dsw-alias-border-l2); }
      .dsh-ap-fontHead { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
      .dsh-ap-fontInfo { min-width: 0; }
      .dsh-ap-fontName { font-size: 13px; line-height: 20px; font-weight: 500; color: var(--dsw-alias-label-primary); }
      .dsh-ap-fontDesc { margin: 1px 0 0; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-tertiary); }
      .dsh-ap-stepper { display: inline-flex; align-items: center; flex: none; height: 32px; border-radius: 9px; background: var(--dsw-alias-bg-module-platform); border: 0.5px solid var(--dsw-alias-border-l2); overflow: hidden; }
      .dsh-ap-stepperBtn { display: inline-flex; align-items: center; justify-content: center; width: 30px; height: 100%; padding: 0; border: 0; background: transparent; color: var(--dsw-alias-label-primary); font: inherit; font-size: 16px; line-height: 1; cursor: pointer; }
      .dsh-ap-stepperBtn:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); }
      .dsh-ap-stepperValue { min-width: 46px; text-align: center; font-size: 13px; line-height: 20px; font-variant-numeric: tabular-nums; color: var(--dsw-alias-label-primary); }
      .dsh-ap-stepperUnit { margin-left: 3px; color: var(--dsw-alias-label-tertiary); font-size: 11px; }
      .dsh-ap-fontFamilyRow { display: flex; align-items: center; gap: 10px; min-width: 0; }
      .dsh-ap-fontFamilyLabel { flex: none; width: 42px; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-secondary); }
      .dsh-ap-fontFamilyField { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
      .dsh-ap-fontInput { width: 100%; height: 34px; padding: 0 10px; border: 0.5px solid var(--dsw-alias-border-l3); border-radius: 9px; background: var(--dsw-specific-input-major); color: var(--dsw-alias-label-primary); font: inherit; font-size: 12px; line-height: 18px; }
      .dsh-ap-fontInput::placeholder { color: var(--dsw-alias-label-tertiary); opacity: 1; }
      .dsh-ap-fontHint { margin: 0; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-tertiary); }
      .dsh-ap-toggle:disabled, .dsh-ap-btn:disabled, .dsh-ap-range:disabled, .dsh-ap-hex:disabled, .dsh-ap-preset:disabled, .dsh-ap-stepperBtn:disabled, .dsh-ap-fontInput:disabled { opacity: 0.5; cursor: default; }
      .dsh-ap-toggle:focus-visible, .dsh-ap-btn:focus-visible, .dsh-ap-preset:focus-visible, .dsh-ap-stepperBtn:focus-visible, .dsh-ap-retry:focus-visible, .dsh-ap-hex:focus-visible, .dsh-ap-fontInput:focus-visible, .dsh-ap-range:focus-visible { outline: 2px solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)); outline-offset: 2px; }
      .dsh-ap-colorWell:focus-within { outline: 2px solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)); outline-offset: 2px; }
      @container appearance-studio (max-width: 500px) { .dsh-ap-controlGrid { grid-template-columns: minmax(0, 1fr); } }
      @container appearance-studio (max-width: 420px) { .dsh-ap-preview { grid-template-columns: 82px minmax(0, 1fr); } .dsh-ap-previewSide { padding: 10px 8px; } .dsh-ap-previewMain { padding: 12px; } .dsh-ap-fontHead { align-items: flex-start; flex-wrap: wrap; } .dsh-ap-fontInfo { flex: 1 1 180px; } }
      @container appearance-studio (max-width: 340px) { .dsh-ap-fontFamilyRow { flex-wrap: wrap; } .dsh-ap-fontFamilyLabel { width: 100%; } .dsh-ap-fontFamilyField { flex-basis: 100%; } }
    `;

    // ------------------------------------------------------------------- view

    function SettingsIcon({ size = 16 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': true,
      },
      h('path', {
        d: 'M4 7h16M4 12h16M4 17h16', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round',
      }),
      h('circle', { cx: 15.5, cy: 7, r: 2.1, fill: 'currentColor' }),
      h('circle', { cx: 8, cy: 12, r: 2.1, fill: 'currentColor' }),
      h('circle', { cx: 12.5, cy: 17, r: 2.1, fill: 'currentColor' }));
    }

    function HexInput({ value, onChange, label, errorLabel, disabled }) {
      const [draft, setDraft] = useState(value);
      const [invalid, setInvalid] = useState(false);
      const cancelRef = useRef(false);
      useEffect(() => {
        setDraft(value);
        setInvalid(false);
      }, [value]);
      const commit = () => {
        if (cancelRef.current) {
          cancelRef.current = false;
          setDraft(value);
          setInvalid(false);
          return;
        }
        const normalized = normalizeHex(draft);
        if (normalized === null) {
          setInvalid(true);
          return;
        }
        setInvalid(false);
        setDraft(normalized);
        if (normalized !== value) onChange(normalized);
      };
      return h('div', { className: 'dsh-ap-hexField' },
        h('input', {
          className: 'dsh-ap-hex' + (invalid ? ' is-invalid' : ''),
          type: 'text',
          value: draft,
          placeholder: '#RRGGBB',
          'aria-label': label,
          'aria-invalid': invalid ? 'true' : undefined,
          maxLength: 7,
          spellCheck: false,
          autoComplete: 'off',
          disabled,
          onChange: (event) => {
            setDraft(event.target.value);
            if (invalid) setInvalid(false);
          },
          onBlur: commit,
          onKeyDown: (event) => {
            const native = event.nativeEvent;
            if (native && (native.isComposing || native.keyCode === 229)) return;
            if (event.key === 'Enter') {
              event.preventDefault();
              event.currentTarget.blur();
            } else if (event.key === 'Escape') {
              cancelRef.current = true;
              event.preventDefault();
              event.currentTarget.blur();
            }
          },
        }),
        invalid && h('span', { className: 'dsh-ap-fieldError', role: 'alert' }, errorLabel));
    }

    function ColorControl({ t, name, description, value, minLightness, maxLightness, brightnessLabel, disabled, onChange }) {
      const id = useId();
      const baseHslRef = useRef(rgbToHsl(hexToRgb(value)));
      const sliderResultRef = useRef(null);
      useEffect(() => {
        if (sliderResultRef.current === value) {
          sliderResultRef.current = null;
          return;
        }
        baseHslRef.current = rgbToHsl(hexToRgb(value));
      }, [value]);
      const lightness = lightnessPercent(value);
      const rangeValue = Math.max(minLightness, Math.min(maxLightness, lightness));
      const percent = ((rangeValue - minLightness) / (maxLightness - minLightness)) * 100;
      const chooseColor = (next) => {
        sliderResultRef.current = null;
        onChange(next);
      };
      return h('div', { className: 'dsh-ap-control' },
        h('div', { className: 'dsh-ap-controlHead' },
          h('div', { className: 'dsh-ap-controlText' },
            h('div', { className: 'dsh-ap-controlTitle' }, name),
            h('p', { className: 'dsh-ap-controlDesc' }, description)),
          h('div', { className: 'dsh-ap-colorCluster' },
            h('div', { className: 'dsh-ap-colorWell', style: { backgroundColor: value } },
              h('input', {
                className: 'dsh-ap-colorInput', type: 'color', value: value.toLowerCase(),
                'aria-label': t('chooseColor', { name }), disabled,
                onChange: (event) => {
                  const normalized = normalizeHex(event.target.value);
                  if (normalized !== null) chooseColor(normalized);
                },
              })),
            h(HexInput, {
              value, onChange: chooseColor, label: t('hexLabel', { name }), errorLabel: t('invalidHex'), disabled,
            }))),
        h('div', { className: 'dsh-ap-sliderHead' },
          h('label', { className: 'dsh-ap-sliderLabel', htmlFor: id }, brightnessLabel),
          h('span', { className: 'dsh-ap-sliderValue' }, String(lightness) + '%')),
        h('input', {
          id, className: 'dsh-ap-range', type: 'range',
          min: minLightness, max: maxLightness, step: 1,
          value: rangeValue, disabled,
          style: { '--ap-pct': percent.toFixed(1) + '%' },
          'aria-valuetext': String(lightness) + '%',
          onChange: (event) => {
            const base = baseHslRef.current;
            const next = rgbToHex(hslToRgb({ h: base.h, s: base.s, l: Number(event.target.value) / 100 }));
            sliderResultRef.current = next;
            onChange(next);
          },
        }));
    }

    function Preview({ t, colors, applied }) {
      const style = {
        '--ap-base': colors.base,
        '--ap-sidebar': colors.sidebar,
        '--ap-layer2': colors.layer2,
        '--ap-bubble': colors.bubble,
        '--ap-code': colors.code,
        '--ap-primary': colors.primary,
        '--ap-secondary': colors.secondary,
        '--ap-tertiary': colors.tertiary,
        '--ap-button': colors.button,
        '--ap-buttonText': colors.buttonText,
        '--ap-border': colors.border,
      };
      return h('div', { className: 'dsh-ap-previewWrap', role: 'group', 'aria-label': t('previewLabel'), style },
        h('div', { className: 'dsh-ap-preview', 'aria-hidden': true },
          h('div', { className: 'dsh-ap-previewSide' },
            h('div', { className: 'dsh-ap-previewBrand' }),
            h('div', { className: 'dsh-ap-previewNav is-active' }),
            h('div', { className: 'dsh-ap-previewNav' }),
            h('div', { className: 'dsh-ap-previewNav is-short' })),
          h('div', { className: 'dsh-ap-previewMain' },
            h('div', { className: 'dsh-ap-previewHeader' },
              h('span', { className: 'dsh-ap-previewTitle' }, t('previewTitle')),
              h('span', { className: 'dsh-ap-previewBadge' + (applied ? '' : ' is-inactive') },
                t(applied ? 'previewTag' : 'previewInactive'))),
            h('div', { className: 'dsh-ap-previewBubble' }, t('previewBody')),
            h('div', { className: 'dsh-ap-previewMeta' }, t('previewMeta')),
            h('div', { className: 'dsh-ap-previewFooter' },
              h('code', { className: 'dsh-ap-previewCode' }, t('previewCode')),
              h('span', { className: 'dsh-ap-previewButton' }, t('previewButton'))))));
    }

    function FontRoleRow({ t, role, theme, themeSnap, disabled }) {
      const name = t(role.titleKey);
      const size = themeSnap.fontSizes[role.id];
      const family = themeSnap.fontFamilies[role.id];
      const [draft, setDraft] = useState(family);
      const [fontError, setFontError] = useState(false);
      const inputId = useId();
      useEffect(() => {
        setDraft(family);
      }, [family]);
      const applyFamily = () => {
        if (draft === family) {
          setFontError(false);
          return;
        }
        try {
          theme.setFontFamily(role.id, draft);
          setDraft(theme.getTheme().fontFamilies[role.id]);
          setFontError(false);
        } catch (_error) {
          setFontError(true);
        }
      };
      const changeSize = (delta) => {
        const next = size + delta;
        if (next < role.min || next > role.max) return;
        try {
          theme.setFontSize(role.id, next);
          setFontError(false);
        } catch (_error) {
          setFontError(true);
        }
      };
      return h('div', { className: 'dsh-ap-fontRole' },
        h('div', { className: 'dsh-ap-fontHead' },
          h('div', { className: 'dsh-ap-fontInfo' },
            h('div', { className: 'dsh-ap-fontName' }, name),
            h('p', { className: 'dsh-ap-fontDesc' }, t(role.descKey))),
          h('div', { className: 'dsh-ap-stepper', role: 'group', 'aria-label': name + ' ' + t('fontSize') },
            h('button', {
              type: 'button', className: 'dsh-ap-stepperBtn', disabled: disabled || size <= role.min,
              'aria-label': t('decreaseSize', { role: name }), onClick: () => changeSize(-1),
            }, '−'),
            h('span', { className: 'dsh-ap-stepperValue', 'aria-live': 'polite' },
              String(size), h('span', { className: 'dsh-ap-stepperUnit' }, 'px')),
            h('button', {
              type: 'button', className: 'dsh-ap-stepperBtn', disabled: disabled || size >= role.max,
              'aria-label': t('increaseSize', { role: name }), onClick: () => changeSize(1),
            }, '+'))),
        h('div', { className: 'dsh-ap-fontFamilyRow' },
          h('label', { className: 'dsh-ap-fontFamilyLabel', htmlFor: inputId }, t('fontFamily')),
          h('div', { className: 'dsh-ap-fontFamilyField' },
            h('input', {
              id: inputId, className: 'dsh-ap-fontInput', type: 'text', value: draft,
              placeholder: t('fontFamilyPlaceholder'), 'aria-label': t('fontFamilyLabel', { role: name }),
              spellCheck: false, autoComplete: 'off', maxLength: 400,
              disabled,
              onChange: (event) => setDraft(event.target.value),
              onBlur: applyFamily,
              onKeyDown: (event) => {
                const native = event.nativeEvent;
                if ((native && (native.isComposing || native.keyCode === 229))) return;
                if (event.key === 'Enter') {
                  event.preventDefault();
                  event.currentTarget.blur();
                }
              },
            }),
            fontError && h('span', { className: 'dsh-ap-fieldError', role: 'alert' }, t('fontError')))));
    }

    function makePage(ctx, controller, theme) {
      return function AppearanceStudioPage(props) {
        const t = props.t ?? ctx.locale.bind(NS);
        const snapshot = useSyncExternalStore(controller.subscribe, controller.getSnapshot);
        const { config, status, saveState, error, theme: themeSnap } = snapshot;
        const editable = status === 'ready' && snapshot.writable;
        const fontEditable = snapshot.fontStatus === 'ready' && snapshot.fontWritable;
        const paletteApplied = status === 'ready' && config.enabled && themeSnap.active.colorScheme === 'dark';
        const colorScheme = themeSnap.active.colorScheme;
        const paletteHeadingId = useId();
        const fontsHeadingId = useId();

        let statusKind = '';
        let statusText;
        let retryable = false;
        if (status === 'loading') {
          statusText = t('loading');
          statusKind = 'saving';
        } else if (status === 'unavailable') {
          statusText = t('unavailableShort');
          statusKind = 'error';
        } else if (saveState === 'saving') {
          statusText = t('saving');
          statusKind = 'saving';
        } else if (saveState === 'saved') {
          statusText = t('saved');
          statusKind = 'saved';
        } else if (saveState === 'error') {
          statusText = error === 'network' ? t('saveFailed') : t('saveRejected');
          statusKind = 'error';
          retryable = error === 'network';
        } else {
          statusText = t('synced');
        }

        const contrast = evaluateContrast(config.textColor, config.backgroundColor);
        const ratioLabel = t(contrast.primaryClear ? 'contrastClear' : contrast.primaryLow ? 'contrastLow' : 'contrastReadable');
        const previewColors = buildPreviewPalette(config.textColor, config.backgroundColor);

        return h('div', { className: 'dsh-ap-page', 'aria-busy': status === 'loading' ? 'true' : undefined },
          h('header', { className: 'dsh-ap-head' },
            h('div', { className: 'dsh-ap-heading' },
              h('h2', { className: 'dsh-ap-title' }, t('title')),
              h('p', { className: 'dsh-ap-lead' }, t('subtitle'))),
            h('div', { className: 'dsh-ap-statusWrap', 'aria-live': 'polite' },
              h('span', { className: 'dsh-ap-status' + (statusKind ? ' dsh-ap-status--' + statusKind : '') }, statusText),
              retryable && editable && h('button', {
                type: 'button', className: 'dsh-ap-retry', onClick: () => controller.retry(),
              }, t('retry')))),

          colorScheme !== 'dark' && h('div', { className: 'dsh-ap-callout', role: 'status' },
            h('div', { className: 'dsh-ap-calloutText' },
              h('span', { className: 'dsh-ap-calloutTitle' }, t('lightCalloutTitle')),
              h('p', { className: 'dsh-ap-calloutBody' }, t('lightCalloutBody'))),
            h('button', {
              type: 'button', className: 'dsh-ap-btn dsh-ap-btn--primary',
              onClick: () => theme.setTheme('dark'),
            }, t('useDark'))),

          (status === 'unavailable' || (status === 'ready' && !snapshot.writable)) && h('p', {
            className: 'dsh-ap-notice', role: status === 'unavailable' ? 'alert' : undefined,
          }, status === 'unavailable' ? t('unavailable') : t('readOnly')),

          h('section', { className: 'dsh-ap-section', 'aria-labelledby': paletteHeadingId },
            h('div', { className: 'dsh-ap-sectionHead' },
              h('div', null,
                h('h3', { id: paletteHeadingId, className: 'dsh-ap-sectionTitle' }, t('paletteTitle')),
                h('p', { className: 'dsh-ap-desc' }, t('paletteDesc'))),
              h('button', {
                type: 'button', role: 'switch', className: 'dsh-ap-toggle' + (config.enabled ? ' is-on' : ''),
                'aria-checked': config.enabled, disabled: !editable,
                onClick: () => controller.update({ enabled: !config.enabled }),
              },
              h('span', { className: 'dsh-ap-toggleText' }, t('enable')),
              h('span', { className: 'dsh-ap-switch', 'aria-hidden': true },
                h('span', { className: 'dsh-ap-switchThumb' })))),
            h('div', { className: 'dsh-ap-card dsh-ap-paletteCard' },
              h('div', { className: 'dsh-ap-presetRow' },
                h('span', { className: 'dsh-ap-miniLabel' }, t('presetsLabel')),
                h('div', { className: 'dsh-ap-presetChips' },
                  PRESETS.map((preset) => {
                    const selected = config.textColor === preset.textColor && config.backgroundColor === preset.backgroundColor;
                    return h('button', {
                      key: preset.id, type: 'button', disabled: !editable,
                      className: 'dsh-ap-preset' + (selected ? ' is-selected' : '') + (selected && !paletteApplied ? ' is-inactive' : ''),
                      'aria-pressed': selected,
                      onClick: () => controller.update({ textColor: preset.textColor, backgroundColor: preset.backgroundColor }),
                    },
                    h('span', {
                      className: 'dsh-ap-presetSwatch', 'aria-hidden': true,
                      style: { '--ap-preset-bg': preset.backgroundColor, '--ap-preset-text': preset.textColor },
                    }, h('span', { className: 'dsh-ap-presetAa' }, 'Aa')),
                    h('span', null, t('preset' + preset.id)));
                  }))),
              h(Preview, { t, colors: previewColors, applied: paletteApplied }),
              h('div', { className: 'dsh-ap-controlGrid' },
                h(ColorControl, {
                  t, name: t('textTitle'), description: t('textDesc'), value: config.textColor,
                  minLightness: 0, maxLightness: 100, brightnessLabel: t('textBrightness'),
                  disabled: !editable, onChange: (textColor) => controller.update({ textColor }),
                }),
                h(ColorControl, {
                  t, name: t('bgTitle'), description: t('bgDesc'), value: config.backgroundColor,
                  minLightness: 0, maxLightness: 100, brightnessLabel: t('bgBrightness'),
                  disabled: !editable, onChange: (backgroundColor) => controller.update({ backgroundColor }),
                })),
              h('div', { className: 'dsh-ap-contrast' + (contrast.primaryLow ? ' is-low' : '') },
                h('div', { className: 'dsh-ap-contrastMain' },
                  h('span', null, t('contrast')),
                  h('span', { className: 'dsh-ap-contrastPill' },
                    t('contrastRatio', { ratio: contrast.primary.toFixed(1) }) + ' · ' + ratioLabel))),
              contrast.primaryLow && h('p', { className: 'dsh-ap-warning', role: 'status' }, t('contrastWarning')),
              !contrast.primaryLow && contrast.secondaryLow && h('p', { className: 'dsh-ap-warning', role: 'status' },
                t('secondaryContrastWarning', { ratio: contrast.secondary.toFixed(1) })),
              h('div', { className: 'dsh-ap-actions' },
                h('button', {
                  type: 'button', className: 'dsh-ap-btn', disabled: !editable,
                  onClick: () => controller.update({ textColor: DEFAULTS.textColor, backgroundColor: DEFAULTS.backgroundColor }),
                }, t('reset'))))),

          h('section', { className: 'dsh-ap-section', 'aria-labelledby': fontsHeadingId },
            h('div', { className: 'dsh-ap-sectionHead' },
              h('div', null,
                h('h3', { id: fontsHeadingId, className: 'dsh-ap-sectionTitle' }, t('fontsTitle')),
                h('p', { className: 'dsh-ap-desc' }, t('fontsDesc')))),
            (snapshot.fontStatus === 'unavailable' || (snapshot.fontStatus === 'ready' && !snapshot.fontWritable)) && h('p', {
              className: 'dsh-ap-notice',
              role: snapshot.fontStatus === 'unavailable' ? 'alert' : undefined,
            }, snapshot.fontStatus === 'unavailable' ? t('fontUnavailable') : t('fontReadOnly')),
            h('div', { className: 'dsh-ap-card dsh-ap-fontCard' },
              FONT_ROLES.map((role) => h(FontRoleRow, {
                key: role.id, t, role, theme, themeSnap, disabled: !fontEditable,
              }))),
            h('p', { className: 'dsh-ap-fontHint' }, t('fontHint'))));
      };
    }

    // ------------------------------------------------------------------ plugin

    return {
      inject: ['slots', 'locale', 'theme', 'configForms'],
      apply(ctx) {
        ctx.effect(() => {
          const style = document.createElement('style');
          style.dataset.dshAppearanceStudio = 'styles';
          style.textContent = CSS;
          document.head.appendChild(style);
          return () => style.remove();
        }, 'appearance-studio: page styles');

        ctx.effect(() => ctx.locale.register(NS, 'en', STRINGS.en), 'appearance-studio: English copy');
        ctx.effect(() => ctx.locale.register(NS, 'zh', STRINGS.zh), 'appearance-studio: Chinese copy');

        const t = ctx.locale.bind(NS);
        const theme = ctx.theme;
        const form = ctx.configForms.get(NS);
        const fontForm = ctx.configForms.get('ui-theme');
        const controller = createController(theme, form, {
          subscribeTheme: (listener) => ctx.on('theme/change', listener),
          fontForm,
        });
        ctx.effect(() => controller.start(), 'appearance-studio: live palette');
        const Page = makePage(ctx, controller, theme);

        ctx.slots.inject('settings.section', () => ctx.slots.register({
          name: 'settings.section', id: NS, order: 5, locale: NS,
          label: () => t('nav'),
        }, Page));

        ctx.slots.inject('settings.section.icon', () => ctx.slots.register({
          name: 'settings.section.icon', id: NS,
        }, SettingsIcon));
      },
      __test: {
        DEFAULTS, LIGHT_FALLBACKS, PRESETS, FONT_ROLES, STRINGS,
        normalizeHex, hexToRgb, rgbToHex, mixColors, withAlpha, rgbToHsl, hslToRgb, lightnessPercent,
        luminance, contrastRatio, buildDarkTokens, buildTokenOverrides, buildPreviewPalette, evaluateContrast,
        sanitizeConfig, sameConfig, createController,
      },
    };
  },
});
