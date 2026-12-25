/* ==========================================================================
 * 岔路口 (Chalukou) · SillyTavern / SillyDroid / TauriTavern 多线手账与开场白导演台
 * Version: 1.1.0
 * v1.1.0 全面真机修复：
 *  1. 彻底移除误判 `.popup` 导致书签、小浮窗、灵动胶囊永久隐身的 `clk-yield` 陷阱
 *  2. 侧边「微光立绘书签」常驻可见（不再因为 showHud=true 被隐藏），点一下开导演台、长按开小浮窗
 *  3. 默认启用「动态酒馆主题融合引擎（ThemeSync）」：实时采样当前酒馆/美化背景色、文字色、强调色并计算明暗对比度
 *  4. 三重稳固入口：侧边常驻书签 + 输入框左下角魔法棒菜单（#extensionsMenu）+ 扩展设置页自绑定可展开面板（修复设置点不开）
 *  5. 修复后台推演在主 API 为空/127.0.0.1:8080 未连接时的报错引导，点击提示条直接打开 API 设置页
 * ========================================================================== */
(function () {
  'use strict';

  const PLUGIN_ID = 'chalukou';
  const PLUGIN_VERSION = '1.1.0';
  const LS_KEY = 'chalukou_store_v1';
  const LS_BAK_KEY = 'chalukou_snapshots_v1';
  const ROOT_ID = 'clk-root';

  const CHANGELOG = [
    {
      version: '1.1.0',
      date: '2026-12-25',
      notes: '全面修复真机隐身与设置打不开问题：移除 .popup 误判隐身陷阱；侧边书签常驻可见；新增输入框魔法棒菜单入口与自绑定扩展设置抽屉；新增动态酒馆主题色彩采样引擎（默认自动融合当前酒馆皮肤）；优化未配置API时的友好引导。'
    },
    {
      version: '1.0.0',
      date: '2026-12-25',
      notes: '首发正式版：微光立绘书签、常驻小浮窗、灵动并行胶囊、拍立得羁绊关系画板、开场白剧场、8重一键切回与5槽时光快照。'
    }
  ];

  /* ==========================================================================
   * 1. 内联手绘 SVG 图标库（100% 禁 emoji，全端统一）
   * ========================================================================== */
  const ICONS = {
    git: '<circle cx="6" cy="5" r="2.2"/><circle cx="6" cy="19" r="2.2"/><circle cx="18" cy="9" r="2.2"/><path d="M6 7.2v9.6M18 11.2c0 4-6 3-11 6"/>',
    net: '<circle cx="12" cy="12" r="3"/><circle cx="5" cy="6" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="19" cy="18" r="2"/><path d="M9.7 10.2 6.6 7.4M14.3 10.2l3.1-2.8M9.7 13.8l-3.1 2.8M14.3 13.8l3.1 2.8"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22V5.5z"/><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>',
    split: '<path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>',
    spark: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/><path d="M19 16l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2z"/>',
    fork: '<circle cx="6" cy="5" r="2"/><circle cx="18" cy="5" r="2"/><circle cx="12" cy="19" r="2"/><path d="M6 7v1a4 4 0 0 0 4 4h4a4 4 0 0 0 4-4V7M12 12v5"/>',
    home: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
    back: '<path d="M15 6l-6 6 6 6"/>',
    fwd: '<path d="M9 6l6 6-6 6"/>',
    corner: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 6 6v5"/>',
    minus: '<path d="M6 12h12"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    send: '<path d="M4 12 20 4l-6 16-3-7-7-1z"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    star: '<path d="M12 3.8l2.5 5 5.5.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.5-.8z"/>',
    eye: '<path d="M2 12s4-6.5 10-6.5S22 12 22 12s-4 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.8"/>',
    eyeoff: '<path d="M3 3l18 18M10.6 6.1A10 10 0 0 1 12 6c6 0 10 6 10 6a17 17 0 0 1-3 3.6M6.6 6.6C3.9 8.3 2 12 2 12s4 6.5 10 6.5a9 9 0 0 0 4.4-1.1"/>',
    save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8M7 3v5h8"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5M12 15V3"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M17 8l-5-5-5 5M12 3v12"/>',
    history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 8v4l3 2"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3h.1a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8v.1a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16v4z"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.6 0l3-3a4 4 0 0 0-5.6-5.6l-1 1"/><path d="M14 10a4 4 0 0 0-5.6 0l-3 3a4 4 0 0 0 5.6 5.6l1-1"/>',
    check: '<path d="M5 12l5 5 9-10"/>',
    shield: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z"/>',
    play: '<polygon points="7 5 19 12 7 19 7 5"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-2.6-6.4L21 8"/><path d="M21 3v5h-5"/>',
    user: '<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20.5c1.5-3.8 4.3-5.5 7.5-5.5s6 1.7 7.5 5.5"/>',
    pip: '<rect x="3" y="4" width="18" height="16" rx="3"/><rect x="11" y="11" width="7" height="6" rx="1.5"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    chevDown: '<path d="M6 9l6 6 6-6"/>',
    chevRight: '<path d="M9 6l6 6-6 6"/>'
  };

  function ico(name, size, color) {
    const s = size || 15;
    const c = color || 'currentColor';
    return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;display:block">${ICONS[name] || ''}</svg>`;
  }

  function esc(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  function shortTxt(str, max) {
    const s = String(str || '').trim();
    const n = max || 10;
    return s.length > n ? s.slice(0, n) + '…' : s;
  }

  function uidGen(prefix) {
    return (prefix || 'c') + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
  }

  function fmtTime(ts) {
    if (!ts) return '未保存';
    const d = new Date(ts);
    const pad = (n) => (n < 10 ? '0' + n : '' + n);
    return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  }

  function fmtDateShort(ts) {
    if (!ts) return '';
    const d = new Date(ts);
    const pad = (n) => (n < 10 ? '0' + n : '' + n);
    return `${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  const PALETTE = ['#D4A46A', '#6C8AE4', '#CF758E', '#5BA897', '#C77A58', '#8B7AE0', '#58A4C4'];

  /* ==========================================================================
   * 2. 动态酒馆主题色彩采样引擎（ThemeSync · 支持半透明毛玻璃叠底合成与壁纸明暗反推）
   * ========================================================================== */
  const ThemeSync = {
    parseColor(raw) {
      if (!raw || typeof raw !== 'string') return null;
      const s = raw.trim();
      if (!s || s === 'transparent' || s === 'inherit' || s === 'initial') return null;
      let m = s.match(/^#([0-9a-f]{3,8})$/i);
      if (m) {
        const hex = m[1];
        if (hex.length === 3 || hex.length === 4) {
          return {
            r: parseInt(hex[0] + hex[0], 16),
            g: parseInt(hex[1] + hex[1], 16),
            b: parseInt(hex[2] + hex[2], 16),
            a: hex.length === 4 ? parseInt(hex[3] + hex[3], 16) / 255 : 1
          };
        }
        if (hex.length === 6 || hex.length === 8) {
          return {
            r: parseInt(hex.slice(0, 2), 16),
            g: parseInt(hex.slice(2, 4), 16),
            b: parseInt(hex.slice(4, 6), 16),
            a: hex.length === 8 ? parseInt(hex.slice(6, 8), 16) / 255 : 1
          };
        }
      }
      m = s.match(/rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+))?\s*\)/i);
      if (m) {
        return {
          r: Math.round(Number(m[1])),
          g: Math.round(Number(m[2])),
          b: Math.round(Number(m[3])),
          a: m[4] !== undefined ? Number(m[4]) : 1
        };
      }
      return null;
    },

    compositeOver(fg, bg) {
      const a = fg.a !== undefined ? Math.max(0, Math.min(1, fg.a)) : 1;
      if (a >= 0.96) return { r: fg.r, g: fg.g, b: fg.b, a: 1 };
      return {
        r: Math.round(fg.r * a + bg.r * (1 - a)),
        g: Math.round(fg.g * a + bg.g * (1 - a)),
        b: Math.round(fg.b * a + bg.b * (1 - a)),
        a: 1
      };
    },

    mix(c1, c2, w) {
      const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
      return {
        r: clamp(c1.r * (1 - w) + c2.r * w),
        g: clamp(c1.g * (1 - w) + c2.g * w),
        b: clamp(c1.b * (1 - w) + c2.b * w)
      };
    },

    lum(c) {
      return (0.299 * c.r + 0.587 * c.g + 0.114 * c.b) / 255;
    },

    rgbStr(c, alpha) {
      if (alpha !== undefined) return `rgba(${c.r}, ${c.g}, ${c.b}, ${alpha})`;
      return `rgb(${c.r}, ${c.g}, ${c.b})`;
    },

    clearInlineVars(root) {
      if (!root) return;
      ['--clk-bg', '--clk-bg2', '--clk-card', '--clk-card-u', '--clk-surface', '--clk-surface-hi',
       '--clk-tx', '--clk-tx2', '--clk-bd', '--clk-rim', '--clk-ac', '--clk-ac2', '--clk-ac-fg', '--clk-ac-soft',
       '--clk-shadow', '--clk-shadow-sm'].forEach((k) => root.style.removeProperty(k));
    },

    apply(root) {
      if (!root) return;
      const theme = (Store.data && Store.data.settings && Store.data.settings.theme) || 'tavern';
      root.setAttribute('data-theme', theme);
      if (theme !== 'tavern') {
        this.clearInlineVars(root);
        return;
      }
      try {
        const docStyle = getComputedStyle(document.documentElement);
        const bodyStyle = document.body ? getComputedStyle(document.body) : docStyle;

        const chatEl = document.getElementById('chat');
        const sheldEl = document.getElementById('sheld');
        const sendForm = document.getElementById('send_form');
        const sendBut = document.getElementById('send_but');
        const topBar = document.getElementById('top-bar') || document.getElementById('top-settings-holder');
        const mesEl = document.querySelector('#chat .mes');
        const qEl = document.querySelector('#chat .mes q');

        const pickColor = (candidates, minAlpha) => {
          const thr = minAlpha !== undefined ? minAlpha : 0.08;
          for (const raw of candidates) {
            const c = this.parseColor(raw);
            if (c && (c.a === undefined || c.a >= thr)) return c;
          }
          return null;
        };

        // 1) 先采样文字颜色，用于当背景是纯图片壁纸时准确反推深/浅色主题
        let txRaw = pickColor([
          docStyle.getPropertyValue('--SmartThemeBodyColor'),
          bodyStyle.getPropertyValue('--SmartThemeBodyColor'),
          docStyle.getPropertyValue('--cw-text'),
          bodyStyle.color,
          chatEl && getComputedStyle(chatEl).color
        ], 0.35);

        // 2) 采样真实不透明底层底色（防止 rgba(255,255,255,0.1) 半透明毛玻璃被误判成纯白亮色主题！）
        const opaqueBackdrop = pickColor([
          docStyle.getPropertyValue('--cw-bg'),
          bodyStyle.backgroundColor,
          docStyle.backgroundColor,
          sheldEl && getComputedStyle(sheldEl).backgroundColor,
          chatEl && getComputedStyle(chatEl).backgroundColor
        ], 0.65) || ((txRaw && this.lum(txRaw) < 0.45) ? { r: 246, g: 243, b: 237, a: 1 } : { r: 20, g: 21, b: 27, a: 1 });

        const rawPanelBg = pickColor([
          docStyle.getPropertyValue('--SmartThemeBlurTintColor'),
          bodyStyle.getPropertyValue('--SmartThemeBlurTintColor'),
          docStyle.getPropertyValue('--cw-surface'),
          docStyle.getPropertyValue('--cw-bg'),
          sendForm && getComputedStyle(sendForm).backgroundColor,
          topBar && getComputedStyle(topBar).backgroundColor,
          chatEl && getComputedStyle(chatEl).backgroundColor,
          bodyStyle.backgroundColor
        ], 0.08);

        const bgC = rawPanelBg ? this.compositeOver(rawPanelBg, opaqueBackdrop) : opaqueBackdrop;
        const isDark = this.lum(bgC) < 0.52;
        const white = { r: 255, g: 255, b: 255 };
        const black = { r: 12, g: 13, b: 18 };

        let txC = txRaw ? this.compositeOver(txRaw, bgC) : (isDark ? { r: 236, g: 238, b: 244 } : { r: 34, g: 32, b: 30 });
        if (Math.abs(this.lum(txC) - this.lum(bgC)) < 0.40) {
          txC = isDark ? { r: 236, g: 238, b: 244 } : { r: 32, g: 29, b: 26 };
        }

        const rawAc = pickColor([
          docStyle.getPropertyValue('--SmartThemeQuoteColor'),
          bodyStyle.getPropertyValue('--SmartThemeQuoteColor'),
          docStyle.getPropertyValue('--cw-accent'),
          docStyle.getPropertyValue('--SmartThemeEmColor'),
          qEl && getComputedStyle(qEl).color,
          sendBut && getComputedStyle(sendBut).color,
          mesEl && getComputedStyle(mesEl).borderLeftColor
        ], 0.35);

        let acC = rawAc ? this.compositeOver(rawAc, bgC) : (isDark ? { r: 212, g: 164, b: 106 } : { r: 184, g: 104, b: 78 });
        const acSat = Math.max(acC.r, acC.g, acC.b) - Math.min(acC.r, acC.g, acC.b);
        if (Math.abs(this.lum(acC) - this.lum(bgC)) < 0.22 || acSat < 18) {
          acC = isDark ? { r: 212, g: 164, b: 106 } : { r: 184, g: 104, b: 78 };
        }

        const bgSolid = isDark ? this.mix(bgC, black, 0.12) : this.mix(bgC, white, 0.14);
        const bg2 = isDark ? this.mix(bgSolid, white, 0.06) : this.mix(bgSolid, black, 0.05);
        const card = isDark ? this.mix(bgSolid, white, 0.09) : this.mix(bgSolid, white, 0.72);
        const cardU = this.mix(card, acC, isDark ? 0.18 : 0.13);
        const tx2 = this.mix(txC, bgSolid, 0.40);
        const ac2 = this.mix(acC, isDark ? white : black, 0.18);
        const acFg = this.lum(acC) > 0.54 ? { r: 20, g: 17, b: 14 } : { r: 255, g: 253, b: 250 };

        root.style.setProperty('--clk-bg', this.rgbStr(bgSolid));
        root.style.setProperty('--clk-bg2', this.rgbStr(bg2));
        root.style.setProperty('--clk-card', this.rgbStr(card));
        root.style.setProperty('--clk-card-u', this.rgbStr(cardU));
        root.style.setProperty('--clk-surface', this.rgbStr(bg2, 0.96));
        root.style.setProperty('--clk-surface-hi', this.rgbStr(card, 0.98));
        root.style.setProperty('--clk-tx', this.rgbStr(txC));
        root.style.setProperty('--clk-tx2', this.rgbStr(tx2));
        root.style.setProperty('--clk-bd', isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(30, 25, 20, 0.13)');
        root.style.setProperty('--clk-rim', isDark ? 'rgba(255, 255, 255, 0.18)' : 'rgba(255, 255, 255, 0.90)');
        root.style.setProperty('--clk-ac', this.rgbStr(acC));
        root.style.setProperty('--clk-ac2', this.rgbStr(ac2));
        root.style.setProperty('--clk-ac-fg', this.rgbStr(acFg));
        root.style.setProperty('--clk-ac-soft', this.rgbStr(acC, isDark ? 0.20 : 0.14));
        root.style.setProperty('--clk-shadow', isDark
          ? '0 16px 38px -4px rgba(0, 0, 0, 0.65), 0 1px 0 rgba(255, 255, 255, 0.10) inset'
          : '0 12px 32px -6px rgba(35, 28, 20, 0.18), 0 1px 0 rgba(255, 255, 255, 0.88) inset');
        root.style.setProperty('--clk-shadow-sm', isDark
          ? '0 4px 14px rgba(0, 0, 0, 0.36)'
          : '0 3px 12px -2px rgba(35, 28, 20, 0.09)');
      } catch (e) {
        console.warn('[Chalukou] ThemeSync warn:', e);
      }
    }
  };

  /* ==========================================================================
   * 3. 多版本酒馆安全适配层（兼容官方 ST 1.11~1.19+ / SillyDroid / TauriTavern）
   * ========================================================================== */
  function clkCtx() {
    try {
      const ctx = (window.SillyTavern && typeof window.SillyTavern.getContext === 'function')
        ? window.SillyTavern.getContext()
        : null;
      return {
        raw: ctx || {},
        chat: (ctx && Array.isArray(ctx.chat)) ? ctx.chat : (Array.isArray(window.chat) ? window.chat : []),
        chatMetadata: (ctx && ctx.chatMetadata) || window.chat_metadata || null,
        characters: (ctx && Array.isArray(ctx.characters)) ? ctx.characters : (Array.isArray(window.characters) ? window.characters : []),
        characterId: (ctx && ctx.characterId !== undefined) ? ctx.characterId : window.this_chid,
        groupId: (ctx && ctx.groupId !== undefined) ? ctx.groupId : window.selected_group,
        groups: (ctx && Array.isArray(ctx.groups)) ? ctx.groups : (Array.isArray(window.groups) ? window.groups : []),
        name1: (ctx && ctx.name1) || window.name1 || '用户',
        name2: (ctx && ctx.name2) || window.name2 || '',
        chatId: (ctx && ctx.chatId) || (typeof window.getCurrentChatId === 'function' ? window.getCurrentChatId() : '') || '',
        eventSource: (ctx && ctx.eventSource) || window.eventSource || null,
        event_types: (ctx && ctx.event_types) || window.event_types || null,
        extensionSettings: (ctx && ctx.extensionSettings) || window.extension_settings || null,
        powerUserSettings: (ctx && ctx.powerUserSettings) || window.power_user || null
      };
    } catch (e) {
      console.warn('[Chalukou] clkCtx error:', e);
      return { raw: {}, chat: [], characters: [], groups: [], name1: '用户', name2: '' };
    }
  }

  function getAuthHeaders() {
    try {
      const ctx = clkCtx().raw;
      if (typeof ctx.getRequestHeaders === 'function') return ctx.getRequestHeaders();
      if (typeof window.getRequestHeaders === 'function') return window.getRequestHeaders();
    } catch (_) {}
    const h = { 'Content-Type': 'application/json' };
    try {
      const meta = document.querySelector('meta[name="csrf-token"]');
      if (meta && meta.content) h['X-CSRF-Token'] = meta.content;
    } catch (_) {}
    return h;
  }

  async function runSlash(cmd) {
    try {
      const ctx = clkCtx().raw;
      if (typeof ctx.executeSlashCommandsWithOptions === 'function') {
        return await ctx.executeSlashCommandsWithOptions(cmd, { handleExecutionErrors: false });
      }
      if (typeof ctx.executeSlashCommands === 'function') {
        return await ctx.executeSlashCommands(cmd);
      }
      if (typeof window.executeSlashCommandsWithOptions === 'function') {
        return await window.executeSlashCommandsWithOptions(cmd, { handleExecutionErrors: false });
      }
      if (typeof window.executeSlashCommands === 'function') {
        return await window.executeSlashCommands(cmd);
      }
    } catch (e) {
      console.warn('[Chalukou] runSlash failed:', cmd, e);
    }
    return null;
  }

  function getCurrentChar() {
    const c = clkCtx();
    if (c.groupId) {
      const g = c.groups.find((x) => String(x.id) === String(c.groupId));
      if (g) {
        return {
          isGroup: true,
          key: 'grp:' + String(g.id),
          name: g.name || '群聊',
          avatar: g.avatar_url || '',
          avatarUrl: g.avatar_url || '',
          raw: g
        };
      }
    }
    const ch = (c.characterId !== undefined && c.characterId !== null) ? c.characters[c.characterId] : null;
    if (!ch) return null;
    const av = ch.avatar || '';
    const avatarUrl = av
      ? (av.startsWith('http') || av.startsWith('data:') || av.startsWith('/') ? av : `/characters/${encodeURIComponent(av)}`)
      : '';
    return {
      isGroup: false,
      key: 'chr:' + (av || ch.name || String(c.characterId)),
      name: ch.name || c.name2 || '未命名角色',
      avatar: av,
      avatarUrl,
      raw: ch
    };
  }

  function getCurrentChatFile() {
    const c = clkCtx();
    if (c.chatId) return String(c.chatId).replace(/\.jsonl$/i, '');
    const ch = getCurrentChar();
    if (ch && !ch.isGroup && ch.raw && ch.raw.chat) {
      return String(ch.raw.chat).replace(/\.jsonl$/i, '');
    }
    return '';
  }

  function getLastAIMsg(chatArr) {
    const arr = Array.isArray(chatArr) ? chatArr : clkCtx().chat;
    for (let i = arr.length - 1; i >= 0; i--) {
      const m = arr[i];
      if (m && !m.is_user && m.role !== 'system') {
        return m.mes || m.content || '';
      }
    }
    return '';
  }

  function getPersonaList() {
    const out = [];
    const seen = new Set();
    try {
      const pu = clkCtx().powerUserSettings || {};
      const personas = pu.personas || {};
      const descMap = pu.persona_descriptions || {};
      Object.keys(personas).forEach((avatarFile) => {
        const name = String(personas[avatarFile] || avatarFile.replace(/\.[^.]+$/, '')).trim();
        if (!name || seen.has(name)) return;
        seen.add(name);
        const dObj = descMap[avatarFile];
        const desc = typeof dObj === 'string' ? dObj : (dObj && dObj.description ? dObj.description : '');
        const avatarUrl = avatarFile
          ? (avatarFile.startsWith('http') || avatarFile.startsWith('data:') || avatarFile.startsWith('/')
            ? avatarFile
            : `/User Avatars/${encodeURIComponent(avatarFile)}`)
          : '';
        out.push({ name, avatarFile, avatarUrl, desc, source: 'st' });
      });
    } catch (e) {
      console.warn('[Chalukou] getPersonaList error:', e);
    }
    const custom = (Store.data && Store.data.customPersonas) || {};
    Object.keys(custom).forEach((nm) => {
      if (seen.has(nm)) return;
      seen.add(nm);
      const cp = custom[nm];
      out.push({ name: nm, avatarFile: cp.avatarFile || '', avatarUrl: cp.avatarUrl || '', desc: cp.desc || '', source: 'custom' });
    });
    const curName = clkCtx().name1 || '用户';
    if (!seen.has(curName)) {
      out.unshift({ name: curName, avatarFile: '', avatarUrl: '', desc: '', source: 'current' });
    }
    return out;
  }

  function getCurrentPersonaName() {
    try {
      const pu = clkCtx().powerUserSettings || {};
      const av = window.user_avatar || pu.default_persona || '';
      if (av && pu.personas && pu.personas[av]) return String(pu.personas[av]);
    } catch (_) {}
    return clkCtx().name1 || '用户';
  }

  async function switchPersona(personaName) {
    if (!personaName) return { ok: false, method: 'none' };
    const list = getPersonaList();
    const target = list.find((p) => p.name === personaName);
    const ctx = clkCtx().raw;
    try {
      if (target && target.avatarFile) {
        if (typeof ctx.setUserAvatar === 'function') {
          await ctx.setUserAvatar(target.avatarFile);
          return { ok: true, method: 'ctx.setUserAvatar' };
        }
        if (typeof window.setUserAvatar === 'function') {
          await window.setUserAvatar(target.avatarFile);
          return { ok: true, method: 'window.setUserAvatar' };
        }
      }
    } catch (e) {
      console.warn('[Chalukou] setUserAvatar failed, fallback to /persona:', e);
    }
    const res = await runSlash(`/persona ${personaName}`);
    if (res !== null) return { ok: true, method: 'slash:/persona' };
    if (target && target.source === 'custom') {
      return { ok: true, method: 'prompt_inject' };
    }
    return { ok: false, method: 'unavailable' };
  }

  async function saveChatFullChain() {
    const ctx = clkCtx().raw;
    const fns = [
      ['ctx.saveChat', ctx && ctx.saveChat],
      ['window.saveChatConditional', window.saveChatConditional],
      ['window.saveChat', window.saveChat],
      ['ctx.saveMetadata', ctx && ctx.saveMetadata],
      ['window.saveMetadata', window.saveMetadata],
      ['window.saveMetadataDebounced', window.saveMetadataDebounced]
    ];
    let anyOk = false;
    for (const [label, fn] of fns) {
      if (typeof fn === 'function') {
        try {
          await fn();
          anyOk = true;
        } catch (e) {
          console.warn('[Chalukou] save chain warn:', label, e);
        }
      }
    }
    return anyOk;
  }

  /* ==========================================================================
   * 4. 双轨存储 + 智能自动快照备份引擎（默认跟随酒馆主题 + 侧边书签永不消失）
   * ========================================================================== */
  const DEFAULT_DATA = {
    version: PLUGIN_VERSION,
    settings: {
      theme: 'tavern',          // 默认自动采样并融合当前酒馆皮肤！(tavern | cream | crystal | sakura | moonlit)
      themeMigrated110: true,
      perfMode: 'smooth',       // smooth | lite
      triggerStyle: 'bookmark', // bookmark | gem | hidden (侧边书签默认永远可见！)
      showIsland: true,
      showHud: false,           // 默认收起大块小浮窗，不挡聊天，点侧边书签或胶囊随时呼出
      showRoadsigns: true,
      autoSwitchPersona: true,
      injectCustomPersona: true,
      autoBackup: true,
      apiMode: 'smart',         // smart | main | sub
      subApi: {
        baseUrl: '',
        apiKey: '',
        model: ''
      },
      trigPos: { side: 'right', y: 240 },
      hudPos: { x: 14, y: 108 }
    },
    chars: {},
    customPersonas: {},
    customGreetings: {},
    lastSavedAt: 0
  };

  const Store = {
    data: null,
    dirty: false,
    memSnapshots: [],

    clone(obj) {
      return JSON.parse(JSON.stringify(obj));
    },

    mergeDefaults(raw) {
      const base = this.clone(DEFAULT_DATA);
      if (!raw || typeof raw !== 'object') return base;
      const incoming = raw.settings || {};
      // v1.0.0 老快照升级自动切换到「跟随酒馆主题」并确保书签可见
      if (!incoming.themeMigrated110) {
        if (!incoming.theme || incoming.theme === 'cream') incoming.theme = 'tavern';
        if (incoming.triggerStyle === 'hidden') incoming.triggerStyle = 'bookmark';
        incoming.themeMigrated110 = true;
      }
      base.settings = Object.assign({}, base.settings, incoming);
      base.settings.subApi = Object.assign({}, DEFAULT_DATA.settings.subApi, incoming.subApi || {});
      base.settings.trigPos = Object.assign({}, DEFAULT_DATA.settings.trigPos, incoming.trigPos || {});
      base.settings.hudPos = Object.assign({}, DEFAULT_DATA.settings.hudPos, incoming.hudPos || {});
      base.chars = (raw.chars && typeof raw.chars === 'object') ? raw.chars : {};
      base.customPersonas = (raw.customPersonas && typeof raw.customPersonas === 'object') ? raw.customPersonas : {};
      base.customGreetings = (raw.customGreetings && typeof raw.customGreetings === 'object') ? raw.customGreetings : {};
      base.lastSavedAt = raw.lastSavedAt || 0;
      return base;
    },

    countEntries(d) {
      if (!d || typeof d !== 'object') return 0;
      let n = Object.keys(d.customPersonas || {}).length;
      Object.values(d.chars || {}).forEach((ch) => {
        n += Object.keys((ch && ch.lines) || {}).length;
        n += Object.keys((ch && ch.bonds) || {}).length;
      });
      return n;
    },

    load() {
      let lsObj = null;
      let stObj = null;
      try {
        const s = localStorage.getItem(LS_KEY);
        if (s) lsObj = JSON.parse(s);
      } catch (e) {
        console.warn('[Chalukou] localStorage load error:', e);
      }
      try {
        const ext = clkCtx().extensionSettings;
        if (ext && ext[PLUGIN_ID]) stObj = ext[PLUGIN_ID];
      } catch (_) {}

      let picked = lsObj || stObj || null;
      let recovered = false;
      const lsCount = this.countEntries(lsObj);
      const stCount = this.countEntries(stObj);
      if (stObj && stCount > lsCount + 2) {
        picked = stObj;
        recovered = true;
      }
      const snaps = this.getSnapshots();
      if (snaps.length) {
        const latestSnap = snaps[0].payload;
        if (this.countEntries(latestSnap) > this.countEntries(picked) + 3) {
          picked = latestSnap;
          recovered = true;
        }
      }
      this.data = this.mergeDefaults(picked);
      if (recovered) {
        try { localStorage.setItem(LS_KEY, JSON.stringify(this.data)); } catch (_) {}
      }
      this.syncToST(recovered);
    },

    syncToST(triggerSave) {
      try {
        const ctx = clkCtx();
        if (ctx.extensionSettings) {
          ctx.extensionSettings[PLUGIN_ID] = this.clone(this.data);
          if (triggerSave) {
            if (typeof ctx.raw.saveSettingsDebounced === 'function') ctx.raw.saveSettingsDebounced();
            else if (typeof window.saveSettingsDebounced === 'function') window.saveSettingsDebounced();
            else if (typeof window.saveSettings === 'function') window.saveSettings();
          }
        }
      } catch (e) {
        console.warn('[Chalukou] syncToST error:', e);
      }
    },

    saveNow(reason, makeSnap) {
      try {
        this.data.lastSavedAt = Date.now();
        this.data.version = PLUGIN_VERSION;
        const json = JSON.stringify(this.data);
        try { localStorage.setItem(LS_KEY, json); } catch (_) {}
        this.syncToST(true);
        this.dirty = false;
        if (makeSnap || (this.data.settings.autoBackup && this.shouldAutoSnap())) {
          this.createSnapshot(reason || '自动备份');
        }
        UI.updateSaveStatus();
        return true;
      } catch (e) {
        console.warn('[Chalukou] saveNow error:', e);
        return false;
      }
    },

    shouldAutoSnap() {
      const snaps = this.getSnapshots();
      if (!snaps.length) return true;
      return (Date.now() - snaps[0].ts) > 5 * 60 * 1000;
    },

    getSnapshots() {
      try {
        const raw = localStorage.getItem(LS_BAK_KEY);
        const arr = raw ? JSON.parse(raw) : null;
        if (Array.isArray(arr) && arr.length) {
          this.memSnapshots = arr;
          return arr;
        }
      } catch (_) {}
      return Array.isArray(this.memSnapshots) ? this.memSnapshots : [];
    },

    createSnapshot(label) {
      try {
        const snaps = this.getSnapshots().slice();
        snaps.unshift({
          id: uidGen('bak'),
          ts: Date.now(),
          label: label || '手动备份',
          count: this.countEntries(this.data),
          payload: this.clone(this.data)
        });
        const trimmed = snaps.slice(0, 5);
        this.memSnapshots = trimmed;
        try { localStorage.setItem(LS_BAK_KEY, JSON.stringify(trimmed)); } catch (_) {}
      } catch (e) {
        console.warn('[Chalukou] createSnapshot error:', e);
      }
    },

    restoreSnapshot(snapId) {
      const snaps = this.getSnapshots();
      const target = snaps.find((s) => s.id === snapId);
      if (!target || !target.payload) return false;
      this.createSnapshot('回滚前自动保护点');
      this.data = this.mergeDefaults(target.payload);
      this.data.settings.theme = target.payload.settings?.theme || 'tavern';
      this.saveNow('从快照恢复', false);
      return true;
    },

    getCharBucket(charKey) {
      if (!charKey) return null;
      if (!this.data.chars[charKey]) {
        this.data.chars[charKey] = { mainKey: '', lines: {}, bonds: {}, hist: [], fwd: [] };
      }
      const b = this.data.chars[charKey];
      b.lines = b.lines || {};
      b.bonds = b.bonds || {};
      b.hist = Array.isArray(b.hist) ? b.hist : [];
      b.fwd = Array.isArray(b.fwd) ? b.fwd : [];
      return b;
    },

    exportJSON() {
      return JSON.stringify({
        plugin: PLUGIN_ID,
        version: PLUGIN_VERSION,
        exportedAt: new Date().toISOString(),
        data: this.data
      }, null, 2);
    },

    importJSON(text) {
      const parsed = JSON.parse(text);
      const payload = parsed && parsed.data ? parsed.data : parsed;
      if (!payload || typeof payload !== 'object' || !payload.settings) {
        throw new Error('文件格式不正确，不是岔路口备份文件');
      }
      this.createSnapshot('导入前自动保护点');
      this.data = this.mergeDefaults(payload);
      this.saveNow('导入备份', true);
      return true;
    },

    resetDefaults() {
      this.createSnapshot('恢复默认前保护点');
      const keepChars = this.data.chars;
      const keepPersonas = this.data.customPersonas;
      const keepGreetings = this.data.customGreetings;
      this.data = this.clone(DEFAULT_DATA);
      this.data.chars = keepChars;
      this.data.customPersonas = keepPersonas;
      this.data.customGreetings = keepGreetings;
      this.saveNow('恢复默认设置', true);
    }
  };

  /* ==========================================================================
   * 5. 聊天扫描、UID 发证、开场白与世界书读取引擎
   * ========================================================================== */
  const TavernIO = {
    chatListCache: {},
    wbCache: [],

    ensureChatMetaUid() {
      try {
        const ctx = clkCtx();
        const ch = getCurrentChar();
        const file = getCurrentChatFile();
        if (!ch || !file) return null;

        let metaUid = '';
        let nativeParent = '';
        if (ctx.chatMetadata) {
          ctx.chatMetadata.extensions = ctx.chatMetadata.extensions || {};
          ctx.chatMetadata.extensions[PLUGIN_ID] = ctx.chatMetadata.extensions[PLUGIN_ID] || {};
          const extMeta = ctx.chatMetadata.extensions[PLUGIN_ID];
          if (!extMeta.uid) {
            extMeta.uid = uidGen('chat');
            saveChatFullChain();
          }
          metaUid = extMeta.uid;
          if (ctx.chatMetadata.main_chat) nativeParent = String(ctx.chatMetadata.main_chat).replace(/\.jsonl$/i, '');
        }

        const bucket = Store.getCharBucket(ch.key);
        const lineKey = file;
        const existing = bucket.lines[lineKey];
        const curPersona = getCurrentPersonaName();
        const mesCount = ctx.chat.length;
        const lastMes = getLastAIMsg(ctx.chat) || (ctx.chat.length ? (ctx.chat[ctx.chat.length - 1].mes || '') : '');

        if (!existing) {
          const idx = Object.keys(bucket.lines).length;
          bucket.lines[lineKey] = {
            uid: metaUid || uidGen('chat'),
            file: lineKey,
            name: idx === 0 ? '主线' : shortTxt(lineKey, 16),
            tag: idx === 0 ? 'main' : (nativeParent ? 'if' : 'none'),
            color: PALETTE[idx % PALETTE.length],
            parentKey: nativeParent || '',
            forkAt: nativeParent ? Math.max(1, mesCount) : null,
            persona: curPersona,
            greetIdx: (ctx.chat[0] && typeof ctx.chat[0].swipe_id === 'number') ? ctx.chat[0].swipe_id + 1 : 1,
            inIsland: idx < 3,
            hidden: false,
            posFloor: Math.max(0, mesCount - 1),
            mesCount,
            lastPreview: shortTxt(lastMes, 46),
            updatedAt: Date.now()
          };
          if (!bucket.mainKey) bucket.mainKey = lineKey;
          try {
            if (typeof window.insertOrAssignVariables === 'function') {
              window.insertOrAssignVariables({ [PLUGIN_ID]: { uid: bucket.lines[lineKey].uid, persona: curPersona } }, { type: 'chat' });
            }
          } catch (_) {}
          Store.saveNow('登记新聊天线', false);
        } else {
          existing.mesCount = mesCount;
          if (lastMes) existing.lastPreview = shortTxt(lastMes, 46);
          if (metaUid && !existing.uid) existing.uid = metaUid;
          if (nativeParent && !existing.parentKey) existing.parentKey = nativeParent;
          existing.updatedAt = Date.now();
        }
        return bucket.lines[lineKey];
      } catch (e) {
        console.warn('[Chalukou] ensureChatMetaUid error:', e);
        return null;
      }
    },

    async fetchCharChats(force) {
      const ch = getCurrentChar();
      if (!ch) return [];
      if (!force && this.chatListCache[ch.key] && (Date.now() - this.chatListCache[ch.key].ts < 15000)) {
        return this.chatListCache[ch.key].list;
      }
      const list = [];
      const seen = new Set();
      const pushFile = (fileName, preview, count, mainChat) => {
        const clean = String(fileName || '').replace(/\.jsonl$/i, '').trim();
        if (!clean || seen.has(clean)) return;
        seen.add(clean);
        list.push({ file: clean, preview: preview || '', count: count || 0, mainChat: mainChat ? String(mainChat).replace(/\.jsonl$/i, '') : '' });
      };

      if (!ch.isGroup && ch.avatar) {
        try {
          const res = await fetch('/api/characters/chats', {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({ avatar_url: ch.avatar })
          });
          if (res.ok) {
            const data = await res.json();
            const arr = Array.isArray(data) ? data : (data && typeof data === 'object' ? Object.values(data) : []);
            arr.forEach((item) => {
              if (!item) return;
              const fn = item.file_name || item.file_id || item.name || '';
              pushFile(fn, item.mes || item.last_mes || '', item.chat_items || 0, item.main_chat || '');
            });
          }
        } catch (_) {}
      }

      const curFile = getCurrentChatFile();
      if (curFile) pushFile(curFile, getLastAIMsg(), clkCtx().chat.length, '');

      const bucket = Store.getCharBucket(ch.key);
      if (bucket) {
        Object.keys(bucket.lines).forEach((k) => {
          const ln = bucket.lines[k];
          pushFile(ln.file || k, ln.lastPreview || '', ln.mesCount || 0, ln.parentKey || '');
        });
        list.forEach((it) => {
          if (!bucket.lines[it.file]) {
            const idx = Object.keys(bucket.lines).length;
            bucket.lines[it.file] = {
              uid: uidGen('chat'),
              file: it.file,
              name: idx === 0 ? '主线' : shortTxt(it.file, 16),
              tag: idx === 0 ? 'main' : (it.mainChat ? 'if' : 'none'),
              color: PALETTE[idx % PALETTE.length],
              parentKey: it.mainChat || '',
              forkAt: null,
              persona: getCurrentPersonaName(),
              greetIdx: 1,
              inIsland: idx < 3,
              hidden: false,
              posFloor: Math.max(0, (it.count || 1) - 1),
              mesCount: it.count || 0,
              lastPreview: shortTxt(it.preview, 46),
              updatedAt: Date.now()
            };
            if (!bucket.mainKey) bucket.mainKey = it.file;
          } else {
            if (it.preview) bucket.lines[it.file].lastPreview = shortTxt(it.preview, 46);
            if (it.count) bucket.lines[it.file].mesCount = it.count;
            if (it.mainChat && !bucket.lines[it.file].parentKey) bucket.lines[it.file].parentKey = it.mainChat;
          }
        });
      }

      this.chatListCache[ch.key] = { ts: Date.now(), list };
      return list;
    },

    async openChatByFile(fileKey) {
      const ctx = clkCtx().raw;
      const ch = getCurrentChar();
      if (!fileKey) return false;
      try {
        if (ch && ch.isGroup && typeof ctx.openGroupChat === 'function') {
          await ctx.openGroupChat(ch.raw.id, fileKey);
          return true;
        }
        if (typeof ctx.openCharacterChat === 'function') {
          await ctx.openCharacterChat(fileKey);
          return true;
        }
        if (typeof window.openCharacterChat === 'function') {
          await window.openCharacterChat(fileKey);
          return true;
        }
      } catch (e) {
        console.warn('[Chalukou] openCharacterChat error, fallback slash:', e);
      }
      const res = await runSlash(`/chat-open ${fileKey}`);
      return res !== null;
    },

    async createBranchAt(mesIndex) {
      const ctx = clkCtx().raw;
      try {
        if (typeof ctx.branchChat === 'function') {
          const newId = await ctx.branchChat(mesIndex);
          if (newId) return { ok: true, file: String(newId).replace(/\.jsonl$/i, ''), method: 'ctx.branchChat' };
        }
        if (typeof window.branchChat === 'function') {
          const newId = await window.branchChat(mesIndex);
          if (newId) return { ok: true, file: String(newId).replace(/\.jsonl$/i, ''), method: 'window.branchChat' };
        }
      } catch (e) {
        console.warn('[Chalukou] branchChat failed, trying slash:', e);
      }
      const before = getCurrentChatFile();
      const res = await runSlash(`/branch-create ${mesIndex}`);
      if (res !== null) {
        const after = getCurrentChatFile();
        return { ok: true, file: (after && after !== before) ? after : '', method: 'slash:/branch-create' };
      }
      return { ok: false, file: '', method: 'manual' };
    },

    async startNewChatWithGreeting(greetingText, personaName) {
      const ctx = clkCtx().raw;
      try {
        if (typeof ctx.doNewChat === 'function') await ctx.doNewChat({ deleteCurrentChat: false });
        else if (typeof window.doNewChat === 'function') await window.doNewChat({ deleteCurrentChat: false });
        else await runSlash('/newchat');
      } catch (e) {
        console.warn('[Chalukou] doNewChat warn:', e);
      }
      await new Promise((r) => setTimeout(r, 380));
      if (personaName) await switchPersona(personaName);
      if (greetingText) await this.replaceFirstGreeting(greetingText, true);
      return getCurrentChatFile();
    },

    async replaceFirstGreeting(text, silent) {
      try {
        const c = clkCtx();
        if (!c.chat || !c.chat.length) return false;
        const m0 = c.chat[0];
        if (!Array.isArray(m0.swipes)) m0.swipes = [m0.mes || ''];
        const existingIdx = m0.swipes.indexOf(text);
        if (existingIdx >= 0) {
          m0.swipe_id = existingIdx;
        } else {
          m0.swipes.push(text);
          m0.swipe_id = m0.swipes.length - 1;
        }
        m0.mes = text;
        await saveChatFullChain();
        if (typeof c.raw.updateMessageBlock === 'function') {
          c.raw.updateMessageBlock(0, m0);
        } else if (typeof window.updateMessageBlock === 'function') {
          window.updateMessageBlock(0, m0);
        } else {
          const dom0 = document.querySelector('#chat .mes[mesid="0"] .mes_text');
          if (dom0) dom0.textContent = text;
        }
        if (!silent) UI.toast('已切换到所选开场白并保存', 'book');
        return true;
      } catch (e) {
        console.warn('[Chalukou] replaceFirstGreeting error:', e);
        return false;
      }
    },

    getGreetingsList() {
      const ch = getCurrentChar();
      const out = [];
      if (ch && !ch.isGroup && ch.raw) {
        const raw = ch.raw;
        const first = raw.first_mes || (raw.data && raw.data.first_mes) || '';
        if (first) {
          out.push({
            id: 'orig_0', idx: 1, source: 'card',
            title: shortTxt(first.replace(/\s+/g, ' '), 18) || '默认开场白',
            mood: '原卡默认开场', words: first.length, text: first
          });
        }
        const alts = (raw.data && Array.isArray(raw.data.alternate_greetings))
          ? raw.data.alternate_greetings
          : (Array.isArray(raw.alternate_greetings) ? raw.alternate_greetings : []);
        alts.forEach((txt, i) => {
          if (!txt) return;
          out.push({
            id: 'orig_' + (i + 1), idx: out.length + 1, source: 'card',
            title: shortTxt(String(txt).replace(/\s+/g, ' '), 18) || `备用开场白 #${i + 1}`,
            mood: `原卡备用 #${i + 1}`, words: String(txt).length, text: String(txt)
          });
        });
      }
      if (ch) {
        const customs = (Store.data.customGreetings && Store.data.customGreetings[ch.key]) || [];
        customs.forEach((cg) => {
          out.push({
            id: cg.id, idx: out.length + 1, source: 'ai',
            title: cg.title || 'AI 定制开场白',
            mood: cg.mood || `融合人设：${cg.persona || ''}`,
            words: (cg.text || '').length, text: cg.text || ''
          });
        });
      }
      return out;
    },

    async fetchWorldInfoEntries() {
      const ch = getCurrentChar();
      const books = new Set();
      try {
        if (ch && !ch.isGroup && ch.raw) {
          const w = (ch.raw.data && ch.raw.data.extensions && ch.raw.data.extensions.world) || ch.raw.world;
          if (w) books.add(String(w));
        }
        if (Array.isArray(window.selected_world_info)) {
          window.selected_world_info.forEach((w) => w && books.add(String(w)));
        }
      } catch (_) {}

      const entries = [];
      for (const name of books) {
        try {
          let data = null;
          const ctx = clkCtx().raw;
          if (typeof ctx.loadWorldInfo === 'function') {
            data = await ctx.loadWorldInfo(name);
          } else {
            const res = await fetch('/api/worldinfo/get', {
              method: 'POST',
              headers: getAuthHeaders(),
              body: JSON.stringify({ name })
            });
            if (res.ok) data = await res.json();
          }
          if (data && data.entries) {
            Object.values(data.entries).forEach((e) => {
              if (!e || e.disable || !e.content) return;
              entries.push({
                id: name + '::' + (e.uid ?? entries.length),
                book: name,
                title: e.comment || (Array.isArray(e.key) ? e.key.join('/') : '') || '世界书条目',
                content: String(e.content),
                on: entries.length < 3
              });
            });
          }
        } catch (err) {
          console.warn('[Chalukou] worldinfo read warn:', name, err);
        }
      }
      this.wbCache = entries;
      return entries;
    }
  };

  /* ==========================================================================
   * 6. 主 / 副 API 双引擎路由器（友好识别 127.0.0.1:8080 未连接并一键跳设置）
   * ========================================================================== */
  const AI = {
    humanizeError(errStr) {
      const s = String(errStr || '');
      if (s.includes('ECONNREFUSED') || s.includes('127.0.0.1:8080') || s.includes('500') || s.includes('Failed to fetch')) {
        return '酒馆主 API 尚未连接（点此配置副 API 或先连接酒馆模型）';
      }
      return shortTxt(s, 36);
    },

    async callSubApi(systemPrompt, userContent, maxTokens) {
      const sub = Store.data.settings.subApi || {};
      const base = String(sub.baseUrl || '').trim().replace(/\/+$/, '');
      if (!base || !sub.apiKey || !sub.model) return { ok: false, error: '未配置副 API（点此打开设置填写）', needConfig: true };

      const urls = base.endsWith('/v1')
        ? [base + '/chat/completions']
        : [base + '/chat/completions', base + '/v1/chat/completions'];

      let lastErr = '';
      for (const url of urls) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 60000);
        try {
          const res = await fetch(url, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': 'Bearer ' + sub.apiKey.trim()
            },
            body: JSON.stringify({
              model: sub.model.trim(),
              temperature: 0.85,
              max_tokens: maxTokens || 900,
              messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userContent }
              ]
            }),
            signal: controller.signal
          });
          if (!res.ok) {
            lastErr = `HTTP ${res.status}`;
            continue;
          }
          const data = await res.json();
          const txt = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
          if (txt) return { ok: true, text: String(txt).trim(), engine: '副 API' };
          lastErr = '返回内容为空';
        } catch (e) {
          lastErr = e.name === 'AbortError' ? '请求超时 (60s)' : String(e.message || e);
        } finally {
          clearTimeout(timer);
        }
      }
      return { ok: false, error: this.humanizeError(lastErr || '副 API 请求失败'), needConfig: true };
    },

    async callMainApi(systemPrompt, userContent) {
      const ctx = clkCtx().raw;
      const merged = `${systemPrompt}\n\n---\n${userContent}`;
      try {
        if (typeof ctx.generateRaw === 'function') {
          const r = await ctx.generateRaw({ prompt: userContent, systemPrompt, quietToLoud: false });
          if (r) return { ok: true, text: String(r).trim(), engine: '主 API' };
        }
        if (typeof window.generateRaw === 'function') {
          const r = await window.generateRaw(userContent, '', false, false, systemPrompt);
          if (r) return { ok: true, text: String(r).trim(), engine: '主 API' };
        }
        if (typeof ctx.generateQuietPrompt === 'function') {
          const r = await ctx.generateQuietPrompt({ quietPrompt: merged });
          if (r) return { ok: true, text: String(r).trim(), engine: '主 API' };
        }
        if (typeof window.generateQuietPrompt === 'function') {
          const r = await window.generateQuietPrompt(merged, false, false);
          if (r) return { ok: true, text: String(r).trim(), engine: '主 API' };
        }
      } catch (e) {
        return { ok: false, error: this.humanizeError(e.message || e), needConfig: true };
      }
      return { ok: false, error: '当前酒馆主 API 未连接（点此打开插件设置配置副 API）', needConfig: true };
    },

    hasSubApi() {
      const sub = Store.data.settings.subApi || {};
      return !!(sub.baseUrl && sub.apiKey && sub.model);
    },

    async ask(taskType, systemPrompt, userContent, maxTokens) {
      const mode = Store.data.settings.apiMode || 'smart';
      const preferSub = mode === 'sub' || (mode === 'smart' && (taskType === 'analysis' || this.hasSubApi()) && this.hasSubApi());
      if (preferSub) {
        const r = await this.callSubApi(systemPrompt, userContent, maxTokens);
        if (r.ok || mode === 'sub') return r;
        return await this.callMainApi(systemPrompt, userContent);
      }
      const rMain = await this.callMainApi(systemPrompt, userContent);
      if (rMain.ok || mode === 'main') return rMain;
      if (this.hasSubApi()) return await this.callSubApi(systemPrompt, userContent, maxTokens);
      return rMain;
    },

    async fetchSubModels() {
      const sub = Store.data.settings.subApi || {};
      const base = String(sub.baseUrl || '').trim().replace(/\/+$/, '');
      if (!base || !sub.apiKey) return { ok: false, error: '请先填写副 API 地址和 Key' };
      const urls = base.endsWith('/v1') ? [base + '/models'] : [base + '/models', base + '/v1/models'];
      for (const url of urls) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 15000);
        try {
          const res = await fetch(url, {
            headers: { 'Authorization': 'Bearer ' + sub.apiKey.trim() },
            signal: controller.signal
          });
          if (!res.ok) continue;
          const data = await res.json();
          const list = Array.isArray(data && data.data) ? data.data.map((m) => m.id).filter(Boolean) : [];
          if (list.length) return { ok: true, models: list };
        } catch (_) {
        } finally {
          clearTimeout(timer);
        }
      }
      return { ok: false, error: '拉取模型列表失败，请检查地址或手动输入模型名' };
    },

    pickTag(text, tag) {
      const re = new RegExp(`<${tag}>([\\s\\S]*?)<\\/${tag}>`, 'i');
      const m = String(text || '').match(re);
      return m ? m[1].trim() : '';
    }
  };

  /* ==========================================================================
   * 7. 8重切回导航 + 后台并行生文
   * ========================================================================== */
  const Nav = {
    pendingFloor: null,
    pendingPersona: null,
    bgTasks: {},

    saveScrollPosition() {
      try {
        const ch = getCurrentChar();
        const file = getCurrentChatFile();
        if (!ch || !file) return;
        const bucket = Store.getCharBucket(ch.key);
        if (!bucket || !bucket.lines[file]) return;
        const chatEl = document.getElementById('chat');
        if (!chatEl) return;
        const rect = chatEl.getBoundingClientRect();
        const midY = rect.top + rect.height * 0.45;
        const nodes = chatEl.querySelectorAll('.mes[mesid]');
        let best = null;
        let bestDist = Infinity;
        for (let i = Math.max(0, nodes.length - 80); i < nodes.length; i++) {
          const r = nodes[i].getBoundingClientRect();
          const d = Math.abs((r.top + r.bottom) / 2 - midY);
          if (d < bestDist) { bestDist = d; best = Number(nodes[i].getAttribute('mesid')); }
        }
        if (best !== null && !Number.isNaN(best)) {
          bucket.lines[file].posFloor = best;
        }
      } catch (_) {}
    },

    scrollToFloor(floorIdx, highlight) {
      try {
        const el = document.querySelector(`#chat .mes[mesid="${floorIdx}"]`);
        if (!el) return false;
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        if (highlight) {
          el.classList.add('clk-flash-mes');
          setTimeout(() => el.classList.remove('clk-flash-mes'), 2200);
        }
        return true;
      } catch (_) {
        return false;
      }
    },

    async jumpTo(lineKey, opts) {
      opts = opts || {};
      const ch = getCurrentChar();
      if (!ch || !lineKey) return;
      const curFile = getCurrentChatFile();
      const bucket = Store.getCharBucket(ch.key);
      const target = bucket.lines[lineKey];

      this.saveScrollPosition();

      if (lineKey === curFile) {
        if (opts.floor != null) {
          this.scrollToFloor(opts.floor, true);
          UI.toast(`已定位到第 ${opts.floor + 1} 楼`, 'corner');
        } else {
          UI.toast('当前已经在这条线了', 'check');
        }
        return;
      }

      if (curFile) {
        if (opts.via === 'back') bucket.fwd.push(curFile);
        else if (opts.via === 'fwd') bucket.hist.push(curFile);
        else { bucket.hist.push(curFile); bucket.fwd = []; }
        if (bucket.hist.length > 30) bucket.hist.shift();
      }

      this.pendingFloor = (opts.floor != null) ? opts.floor : (target && target.posFloor != null ? target.posFloor : null);
      this.pendingPersona = (Store.data.settings.autoSwitchPersona && target && target.persona) ? target.persona : null;

      if (this.bgTasks[lineKey]) this.bgTasks[lineKey].unread = 0;
      Store.saveNow('切线记录', false);

      UI.closeSheet();
      const ok = await TavernIO.openChatByFile(lineKey);
      if (!ok) {
        UI.toast('当前酒馆壳未暴露自动切聊天接口，请在管理聊天中打开：' + lineKey, 'shield');
      } else {
        UI.toast(`正在切入「${shortTxt(target ? target.name : lineKey, 10)}」`, 'arrow');
      }
    },

    async goBack() {
      const ch = getCurrentChar();
      if (!ch) return;
      const bucket = Store.getCharBucket(ch.key);
      if (!bucket.hist.length) return UI.toast('还没有可返回的上一条线', 'back');
      const prev = bucket.hist.pop();
      await this.jumpTo(prev, { via: 'back' });
    },

    async goMain() {
      const ch = getCurrentChar();
      if (!ch) return;
      const bucket = Store.getCharBucket(ch.key);
      const mainKey = bucket.mainKey || Object.keys(bucket.lines)[0];
      if (!mainKey) return UI.toast('请先在「线路树」指定一条主线', 'star');
      await this.jumpTo(mainKey);
    },

    async goForkPoint(lineKey) {
      const ch = getCurrentChar();
      if (!ch) return;
      const bucket = Store.getCharBucket(ch.key);
      const ln = bucket.lines[lineKey || getCurrentChatFile()];
      if (!ln || !ln.parentKey) return UI.toast('这条线不是从别的线岔出来的', 'corner');
      const targetFloor = Math.max(0, (ln.forkAt || 1) - 1);
      await this.jumpTo(ln.parentKey, { floor: targetFloor });
    },

    async onChatChanged() {
      try {
        const curLine = TavernIO.ensureChatMetaUid();
        if (this.pendingPersona) {
          const pName = this.pendingPersona;
          this.pendingPersona = null;
          if (pName !== getCurrentPersonaName()) {
            const sw = await switchPersona(pName);
            if (sw.ok) UI.toast(`人设已自动切回「${pName}」`, 'user');
            else UI.toast(`提示：此线绑定人设为「${pName}」，请手动切换`, 'user');
          }
        }
        if (this.pendingFloor != null) {
          const fl = this.pendingFloor;
          this.pendingFloor = null;
          setTimeout(() => this.scrollToFloor(fl, true), 380);
        }
        MesUI.scheduleEnhance();
        UI.refreshAll();
        return curLine;
      } catch (e) {
        console.warn('[Chalukou] onChatChanged error:', e);
      }
    },

    async runBgParallelLine() {
      const ch = getCurrentChar();
      if (!ch) return UI.toast('请先打开一个角色聊天', 'user');
      await TavernIO.fetchCharChats(false);
      const curFile = getCurrentChatFile();
      const bucket = Store.getCharBucket(ch.key);
      const other = Object.values(bucket.lines).find((l) => l.file !== curFile && l.inIsland && !l.hidden)
        || Object.values(bucket.lines).find((l) => l.file !== curFile && !l.hidden);
      if (!other) {
        UI.openSheet('tree');
        return UI.toast('当前角色只有 1 条聊天线，先点消息「岔路」或开场白新开一条并行线吧！', 'fork');
      }

      this.bgTasks[other.file] = { running: true, unread: 0, lastReply: '' };
      UI.renderIsland();
      UI.toast(`「${shortTxt(other.name, 8)}」正在后台推演回应…`, 'play');

      const sys = `你是角色「${ch.name}」。请严格贴合角色性格，以对话体+动作描写续写一段简短生动的下一句回应（120字以内）。当前对手戏玩家身份是「${other.persona || '用户'}」。`;
      const usr = `该平行线最近剧情片段：${other.lastPreview || '刚刚开启的全新分支。'}\n请自然推进下一句回应。`;
      const res = await AI.ask('analysis', sys, usr, 320);

      if (!res.ok) {
        this.bgTasks[other.file] = { running: false, unread: 0, lastReply: '' };
        UI.renderIsland();
        return UI.toast(res.error, 'settings', res.needConfig ? () => UI.openSheet('settings') : null);
      }
      this.bgTasks[other.file] = { running: false, unread: 1, lastReply: res.text };
      other.lastPreview = shortTxt(res.text, 46);
      UI.renderIsland();
      UI.showNotify(other, res.text);
    }
  };

  /* ==========================================================================
   * 8. 聊天区非侵入式微件（绝不碰 .mes_text 内部，防抖轻量化）
   * ========================================================================== */
  const MesUI = {
    timer: null,
    observer: null,

    scheduleEnhance() {
      clearTimeout(this.timer);
      this.timer = setTimeout(() => this.enhance(), 180);
    },

    enhance() {
      try {
        const chatEl = document.getElementById('chat');
        if (!chatEl) return;
        const ch = getCurrentChar();
        const curFile = getCurrentChatFile();
        const bucket = ch ? Store.getCharBucket(ch.key) : null;
        const curLine = (bucket && curFile) ? bucket.lines[curFile] : null;
        const showRoad = Store.data.settings.showRoadsigns;

        const mesList = chatEl.querySelectorAll('.mes[mesid]');
        const start = Math.max(0, mesList.length - 45);
        for (let i = start; i < mesList.length; i++) {
          const mes = mesList[i];
          const mesId = Number(mes.getAttribute('mesid'));
          if (Number.isNaN(mesId)) continue;

          const btnBar = mes.querySelector('.mes_buttons');
          if (btnBar && !btnBar.querySelector('.clk-mes-fork')) {
            const b = document.createElement('div');
            b.className = 'mes_button clk-mes-fork';
            b.title = '岔路口：从这一楼开启新分支';
            b.setAttribute('data-clk-fork', String(mesId));
            b.innerHTML = ico('fork', 14);
            btnBar.insertBefore(b, btnBar.firstChild);
          }

          const oldRs = mes.querySelector('.clk-roadsign');
          if (!showRoad || !bucket) {
            if (oldRs) oldRs.remove();
            continue;
          }
          const isSplitFloor = curLine && curLine.parentKey && curLine.forkAt === mesId + 1;
          const childBranches = Object.values(bucket.lines).filter((l) => l.parentKey === curFile && l.forkAt === mesId + 1 && !l.hidden);

          if (!isSplitFloor && !childBranches.length) {
            if (oldRs) oldRs.remove();
            continue;
          }

          const sig = `${isSplitFloor ? curLine.parentKey : ''}|${childBranches.map((x) => x.file + x.name).join(',')}`;
          if (oldRs && oldRs.getAttribute('data-sig') === sig) continue;
          if (oldRs) oldRs.remove();

          const rs = document.createElement('div');
          rs.className = 'clk-roadsign';
          rs.setAttribute('data-sig', sig);
          let html = '';
          if (isSplitFloor) {
            const pLine = bucket.lines[curLine.parentKey];
            const pName = pLine ? pLine.name : curLine.parentKey;
            html += `<span>${ico('corner', 12).replace('display:block', 'display:inline;vertical-align:-2px')} 以上 1~${curLine.forkAt} 楼继承自「${esc(shortTxt(pName, 10))}」</span>`;
            html += `<button class="clk-rs-chip" data-clk-jump="${esc(curLine.parentKey)}" data-clk-floor="${mesId}">回原线 #${mesId + 1}</button>`;
          }
          if (childBranches.length) {
            html += `<span>${ico('git', 12).replace('display:block', 'display:inline;vertical-align:-2px')} 此楼岔出：</span>`;
            childBranches.forEach((cb) => {
              html += `<button class="clk-rs-chip" data-clk-jump="${esc(cb.file)}">${esc(shortTxt(cb.name, 10))}</button>`;
            });
          }
          rs.innerHTML = html;
          const block = mes.querySelector('.mes_block');
          if (block) block.appendChild(rs);
        }
      } catch (e) {
        console.warn('[Chalukou] MesUI.enhance error:', e);
      }
    },

    attachObserver() {
      try {
        const chatEl = document.getElementById('chat');
        if (!chatEl || this.observer) return;
        this.observer = new MutationObserver((muts) => {
          for (const m of muts) {
            if (m.addedNodes && m.addedNodes.length) {
              this.scheduleEnhance();
              break;
            }
          }
        });
        this.observer.observe(chatEl, { childList: true });
      } catch (_) {}
    }
  };

  /* ==========================================================================
   * 9. 全套高颜值 UI 渲染与三重稳固入口（侧边书签 + 魔法棒菜单 + 自绑定扩展设置抽屉）
   * ========================================================================== */
  const UI = {
    root: null,
    sheetOpen: false,
    activeTab: 'graph',
    greetSubTab: 'gallery',
    graphSel: '',
    treeSel: '',
    hudFold: false,
    hudPeek: false,
    aiGreetPersona: '',
    aiGreetResult: '',
    diagReport: '',
    subModels: [],
    _toastAction: null,

    mount() {
      if (document.getElementById(ROOT_ID)) return;
      const root = document.createElement('div');
      root.id = ROOT_ID;
      root.setAttribute('data-theme', Store.data.settings.theme || 'tavern');
      root.setAttribute('data-perf', Store.data.settings.perfMode || 'smooth');

      root.innerHTML = `
        <div class="clk-trigger dock-right" id="clk-trigger" title="点一下打开岔路口导演台 / 长按开关小浮窗 / 按住可上下拖动">
          <div class="clk-trig-shell">
            <div class="clk-trig-gem" id="clk-trig-gem"></div>
            <div class="clk-trig-meta">
              <div class="clk-trig-name" id="clk-trig-name">岔路口</div>
              <div class="clk-trig-sub" id="clk-trig-sub">点开导演台</div>
            </div>
          </div>
        </div>

        <div class="clk-island clk-hidden" id="clk-island"></div>
        <div class="clk-notify" id="clk-notify"></div>

        <div class="clk-hud" id="clk-hud">
          <div class="clk-hud-bar" id="clk-hud-drag" title="按住标题栏自由拖动">
            <img class="clk-av" id="clk-hud-av" width="22" height="22" alt="" style="display:none">
            <span class="clk-serif" id="clk-hud-title" style="font-weight:700;font-size:12.5px;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">岔路口</span>
            <span id="clk-hud-floor" style="font-size:11px;color:var(--clk-tx2)"></span>
            <button class="clk-ibtn" data-act="open-sheet" data-tab="settings" title="打开岔路口设置">${ico('settings', 13)}</button>
            <button class="clk-ibtn" data-act="quick-save" title="立即保存全部进度与配置">${ico('save', 13)}</button>
            <button class="clk-ibtn" data-act="hud-fold" title="折叠成胶囊 / 展开">${ico('minus', 13)}</button>
            <button class="clk-ibtn" data-act="hud-close" title="关闭小浮窗（侧边书签仍保留）">${ico('x', 13)}</button>
          </div>
          <div class="clk-hud-body" id="clk-hud-body"></div>
        </div>

        <div class="clk-mask" id="clk-mask"></div>
        <div class="clk-sheet" id="clk-sheet">
          <div class="clk-sh-hd">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:9px">
              <div style="min-width:0">
                <div class="clk-serif" style="font-weight:700;font-size:15px;line-height:1.2;white-space:nowrap" id="clk-sh-title">岔路口 · 手账导演台</div>
                <div style="font-size:11.5px;color:var(--clk-tx2);margin-top:2px" id="clk-sh-sub">v${PLUGIN_VERSION}</div>
              </div>
              <div style="display:flex;align-items:center;gap:5px;flex-shrink:0">
                <button class="clk-btn" data-act="toggle-hud-from-sheet" title="在桌面上显示/隐藏小浮窗">${ico('pip', 12)}<span>浮窗</span></button>
                <button class="clk-btn" data-act="quick-save" title="立刻落盘并创建安全备份">${ico('save', 12)}<span id="clk-save-label">保存</span></button>
                <button class="clk-btn pri" data-act="go-main">${ico('home', 12)}<span>主线</span></button>
                <button class="clk-ibtn" data-act="close-sheet" style="width:28px;height:28px">${ico('x', 15)}</button>
              </div>
            </div>
            <div class="clk-seg" id="clk-seg">
              <button data-tab="graph" class="on">羁绊关系图</button>
              <button data-tab="greet">开场白剧场</button>
              <button data-tab="tree">线路树</button>
              <button data-tab="settings">备份与设置</button>
            </div>
          </div>
          <div class="clk-sh-body" id="clk-sh-body"></div>
        </div>

        <div class="clk-dlg" id="clk-dlg">
          <div class="clk-dlg-box" id="clk-dlg-box"></div>
        </div>

        <div class="clk-toast" id="clk-toast"></div>
      `;

      document.body.appendChild(root);
      this.root = root;
      ThemeSync.apply(root);
      this.applyPositions();
      this.bindDrag();
      this.bindEvents();
      this.ensureAuxiliaryEntries();
      this.attachHostWatchers();
      this.refreshAll();
    },

    /* 三重稳固入口之二 & 三：魔法棒菜单（左下角）+ 自绑定可展开扩展设置抽屉（彻底解决“设置点不开、入口找不到”） */
    ensureAuxiliaryEntries() {
      // 1) 酒馆「设置 → 扩展」页：自己绑定折叠/展开事件，绝不依赖原生委托（解决动态注入 inline-drawer 点不开的经典 Bug！）
      const host = document.getElementById('extensions_settings2') || document.getElementById('extensions_settings');
      if (host && !document.getElementById('clk-st-ext-box')) {
        const box = document.createElement('div');
        box.id = 'clk-st-ext-box';
        box.className = 'chalukou-settings-card';
        box.style.cssText = 'margin:8px 0;border:1px solid rgba(180,180,195,.28);border-radius:10px;overflow:hidden;';
        box.innerHTML = `
          <div id="clk-ext-toggle" style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 12px;cursor:pointer;font-weight:700;user-select:none;background:rgba(128,128,145,.14)">
            <span style="display:inline-flex;align-items:center;gap:6px">${ico('git', 14)}<span>岔路口 · 多线手账与开场白导演台 (v${PLUGIN_VERSION})</span></span>
            <span id="clk-ext-arrow" style="display:inline-flex;align-items:center;gap:3px;font-size:12px;opacity:.85;white-space:nowrap;flex-shrink:0">${ico('chevDown', 13)}<span>已展开</span></span>
          </div>
          <div id="clk-ext-content" class="clk-ext-panel" style="display:flex">
            <div style="font-size:12px;opacity:.82">点下方任意按钮即可直接打开对应功能（若曾关闭侧边书签可一键找回）：</div>
            <div class="clk-ext-btns">
              <button type="button" class="menu_button" data-clk-ext="open-graph">打开羁绊关系台</button>
              <button type="button" class="menu_button" data-clk-ext="open-greet">开场白剧场</button>
              <button type="button" class="menu_button" data-clk-ext="open-settings">打开插件设置</button>
              <button type="button" class="menu_button" data-clk-ext="show-all">恢复侧边书签与小浮窗</button>
              <button type="button" class="menu_button" data-clk-ext="reset-pos">重置浮窗坐标</button>
              <button type="button" class="menu_button" data-clk-ext="save">立即保存并备份</button>
            </div>
          </div>
        `;
        const toggleHd = box.querySelector('#clk-ext-toggle');
        const contentEl = box.querySelector('#clk-ext-content');
        const arrowEl = box.querySelector('#clk-ext-arrow');
        toggleHd.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          const isHidden = contentEl.style.display === 'none';
          contentEl.style.display = isHidden ? 'flex' : 'none';
          arrowEl.innerHTML = isHidden
            ? `${ico('chevDown', 13)}<span>已展开</span>`
            : `${ico('chevRight', 13)}<span>点击展开</span>`;
        });
        box.addEventListener('click', (e) => {
          const b = e.target.closest('[data-clk-ext]');
          if (!b) return;
          e.preventDefault();
          e.stopPropagation();
          const a = b.getAttribute('data-clk-ext');
          if (a === 'open-graph') this.openSheet('graph');
          else if (a === 'open-greet') this.openSheet('greet');
          else if (a === 'open-settings') this.openSheet('settings');
          else if (a === 'show-all') {
            Store.data.settings.triggerStyle = 'bookmark';
            Store.data.settings.showHud = true;
            Store.data.settings.showIsland = true;
            Store.saveNow('恢复全部浮窗', false);
            this.refreshAll();
            this.toast('侧边书签、小浮窗与顶部胶囊已全部恢复显示！', 'check');
          } else if (a === 'reset-pos') {
            Store.data.settings.trigPos = { side: 'right', y: 240 };
            Store.data.settings.hudPos = { x: 14, y: 108 };
            Store.saveNow('重置位置', false);
            this.applyPositions();
            this.toast('已重置浮窗坐标到屏幕安全区', 'check');
          } else if (a === 'save') {
            Store.saveNow('手动备份', true);
            this.toast('全部进度与配置已双轨落盘并备份', 'save');
          }
        });
        host.prepend(box);
      }

      // 2) 输入框左下角魔法棒扩展菜单（#extensionsMenu）——SillyDroid 手机最顺手的一键入口！
      const wandMenu = document.getElementById('extensionsMenu');
      if (wandMenu && !document.getElementById('clk-wand-item')) {
        const item = document.createElement('div');
        item.id = 'clk-wand-item';
        item.className = 'list-group-item flex-container flexGap5 interactable';
        item.tabIndex = 0;
        item.innerHTML = `<span style="display:inline-flex;align-items:center">${ico('git', 15)}</span><span>岔路口 · 导演台与设置</span>`;
        item.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          wandMenu.style.display = 'none';
          this.openSheet('graph');
        });
        wandMenu.prepend(item);
      }
    },

    attachHostWatchers() {
      // 仅在真正可见的酒馆顶栏抽屉打开或手机软键盘弹出时，温和让出 HUD 与顶部胶囊（绝不隐藏侧边书签和导演台！）
      const checkOverlayYield = () => {
        if (!this.root) return;
        let kbOpen = false;
        if (window.visualViewport && window.innerHeight) {
          const activeTag = document.activeElement && document.activeElement.tagName;
          const inOurUI = document.activeElement && this.root.contains(document.activeElement);
          kbOpen = !inOurUI && (activeTag === 'TEXTAREA' || activeTag === 'INPUT') && (window.innerHeight - window.visualViewport.height) > 160;
        }
        let nativeDrawerVisible = false;
        const drawers = document.querySelectorAll('.drawer-content.openDrawer');
        for (let i = 0; i < drawers.length; i++) {
          const r = drawers[i].getBoundingClientRect();
          const cs = getComputedStyle(drawers[i]);
          if (r.width > 120 && r.height > 120 && cs.display !== 'none' && cs.visibility !== 'hidden' && Number(cs.opacity) > 0.1) {
            nativeDrawerVisible = true;
            break;
          }
        }
        this.root.classList.toggle('clk-kb-open', (kbOpen || nativeDrawerVisible) && !this.sheetOpen);
      };

      setInterval(() => {
        if (!this.root) return;
        this.ensureAuxiliaryEntries();
        checkOverlayYield();
        if (Store.data.settings.theme === 'tavern') {
          ThemeSync.apply(this.root);
        }
      }, 1000);

      document.addEventListener('click', () => setTimeout(checkOverlayYield, 120), true);
      if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', checkOverlayYield);
      }
      window.addEventListener('resize', () => this.applyPositions());
    },

    applyPositions() {
      if (!this.root) return;
      const vw = document.documentElement.clientWidth || window.innerWidth || 390;
      const vh = document.documentElement.clientHeight || window.innerHeight || 740;
      const trig = document.getElementById('clk-trigger');
      const hud = document.getElementById('clk-hud');
      const tp = Store.data.settings.trigPos || { side: 'right', y: 240 };
      const hp = Store.data.settings.hudPos || { x: 14, y: 108 };

      if (trig) {
        const rectW = trig.getBoundingClientRect().width || trig.offsetWidth || (Store.data.settings.triggerStyle === 'gem' ? 46 : 118);
        const rectH = trig.getBoundingClientRect().height || trig.offsetHeight || 44;
        const y = Math.max(64, Math.min(vh - rectH - 76, Number(tp.y) || 240));
        const x = tp.side === 'left' ? 0 : Math.max(0, vw - rectW);
        trig.classList.toggle('dock-right', tp.side !== 'left');
        trig.classList.toggle('dock-left', tp.side === 'left');
        trig.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
      }
      if (hud) {
        const hw = hud.getBoundingClientRect().width || hud.offsetWidth || 248;
        const hh = hud.getBoundingClientRect().height || hud.offsetHeight || 140;
        const x = Math.max(8, Math.min(vw - hw - 8, Number(hp.x) || 14));
        const y = Math.max(64, Math.min(vh - hh - 70, Number(hp.y) || 108));
        hud.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
      }
    },

    bindDrag() {
      const trig = document.getElementById('clk-trigger');
      if (trig) {
        let down = false, drag = false, sx = 0, sy = 0, ox = 0, oy = 0, lpTimer = null, lp = false;
        trig.addEventListener('pointerdown', (e) => {
          down = true; drag = false; lp = false;
          sx = e.clientX; sy = e.clientY;
          const r = trig.getBoundingClientRect();
          ox = r.left; oy = r.top;
          try { trig.setPointerCapture(e.pointerId); } catch (_) {}
          // 长按：开关桌面迷你小浮窗
          lpTimer = setTimeout(() => {
            if (!drag) {
              lp = true;
              Store.data.settings.showHud = !Store.data.settings.showHud;
              this.hudFold = false;
              Store.saveNow('长按切换小浮窗', false);
              this.refreshAll();
              this.toast(Store.data.settings.showHud ? '已唤出桌面小浮窗' : '已收起桌面小浮窗', 'pip');
            }
          }, 460);
        });
        trig.addEventListener('pointermove', (e) => {
          if (!down) return;
          const dx = e.clientX - sx, dy = e.clientY - sy;
          if (!drag && Math.hypot(dx, dy) > 6) {
            drag = true; clearTimeout(lpTimer);
            trig.classList.remove('dock-right', 'dock-left');
          }
          if (drag) {
            const vw = document.documentElement.clientWidth || window.innerWidth;
            const vh = document.documentElement.clientHeight || window.innerHeight;
            const w = trig.offsetWidth || 116;
            const h = trig.offsetHeight || 44;
            const nx = Math.max(4, Math.min(vw - w - 4, ox + dx));
            const ny = Math.max(58, Math.min(vh - h - 72, oy + dy));
            trig.style.transform = `translate3d(${Math.round(nx)}px, ${Math.round(ny)}px, 0)`;
          }
        });
        const endTrig = () => {
          if (!down) return;
          down = false; clearTimeout(lpTimer);
          if (drag) {
            const r = trig.getBoundingClientRect();
            const vw = document.documentElement.clientWidth || window.innerWidth;
            const side = (r.left + r.width / 2) > (vw / 2) ? 'right' : 'left';
            Store.data.settings.trigPos = { side, y: Math.round(r.top) };
            this.applyPositions();
            Store.saveNow('记住书签位置', false);
            return;
          }
          if (!lp) {
            // 轻点侧边书签：直接打开全景手账导演台！（再也不会找不到设置或主界面了）
            if (this.sheetOpen) this.closeSheet();
            else this.openSheet(this.activeTab || 'graph');
          }
        };
        trig.addEventListener('pointerup', endTrig);
        trig.addEventListener('pointercancel', endTrig);
      }

      const hud = document.getElementById('clk-hud');
      const bar = document.getElementById('clk-hud-drag');
      if (hud && bar) {
        let down = false, drag = false, sx = 0, sy = 0, ox = 0, oy = 0;
        bar.addEventListener('pointerdown', (e) => {
          if (e.target.closest('button')) return;
          down = true; drag = false; sx = e.clientX; sy = e.clientY;
          const r = hud.getBoundingClientRect();
          ox = r.left; oy = r.top;
          try { bar.setPointerCapture(e.pointerId); } catch (_) {}
        });
        bar.addEventListener('pointermove', (e) => {
          if (!down) return;
          const dx = e.clientX - sx, dy = e.clientY - sy;
          if (!drag && Math.hypot(dx, dy) > 6) drag = true;
          if (drag) {
            const vw = document.documentElement.clientWidth || window.innerWidth;
            const vh = document.documentElement.clientHeight || window.innerHeight;
            const nx = Math.max(8, Math.min(vw - hud.offsetWidth - 8, ox + dx));
            const ny = Math.max(58, Math.min(vh - hud.offsetHeight - 68, oy + dy));
            hud.style.transform = `translate3d(${Math.round(nx)}px, ${Math.round(ny)}px, 0)`;
          }
        });
        const endHud = () => {
          if (!down) return;
          down = false;
          if (drag) {
            const r = hud.getBoundingClientRect();
            Store.data.settings.hudPos = { x: Math.round(r.left), y: Math.round(r.top) };
            Store.saveNow('记住小浮窗位置', false);
          }
        };
        bar.addEventListener('pointerup', endHud);
        bar.addEventListener('pointercancel', endHud);
      }
    },

    toast(text, iconName, onClickFn) {
      const el = document.getElementById('clk-toast');
      if (!el) return;
      this._toastAction = typeof onClickFn === 'function' ? onClickFn : null;
      el.classList.toggle('clickable', !!this._toastAction);
      el.innerHTML = (iconName ? ico(iconName, 14, 'var(--clk-ac)') : '') + `<span>${esc(text)}</span>`;
      el.classList.add('show');
      clearTimeout(this._toastTimer);
      this._toastTimer = setTimeout(() => {
        el.classList.remove('show', 'clickable');
        this._toastAction = null;
      }, this._toastAction ? 4500 : 2600);
    },

    updateSaveStatus() {
      const lbl = document.getElementById('clk-save-label');
      if (lbl) lbl.textContent = '已存';
      clearTimeout(this._saveLblT);
      this._saveLblT = setTimeout(() => {
        const el = document.getElementById('clk-save-label');
        if (el) el.textContent = '保存';
      }, 1600);
    },

    showNotify(line, replyText) {
      const el = document.getElementById('clk-notify');
      if (!el) return;
      const ch = getCurrentChar();
      el.innerHTML = `
        ${ch && ch.avatarUrl ? `<img class="clk-av" src="${esc(ch.avatarUrl)}" width="30" height="30" style="border:1.5px solid var(--clk-ac)">` : ''}
        <div style="flex:1;min-width:0">
          <div style="font-weight:700;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">「${esc(shortTxt(line.name, 10))}」后台新回复已到达</div>
          <div style="font-size:11.5px;color:var(--clk-tx2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(replyText)}</div>
        </div>
        <button class="clk-btn pri" data-act="jump-line" data-line="${esc(line.file)}">切过去</button>
        <button class="clk-ibtn" data-act="close-notify">${ico('x', 13)}</button>
      `;
      el.classList.add('open');
    },

    refreshAll() {
      if (!this.root) return;
      ThemeSync.apply(this.root);
      this.root.setAttribute('data-perf', Store.data.settings.perfMode || 'smooth');
      this.renderTrigger();
      this.renderIsland();
      this.renderHud();
      if (this.sheetOpen) this.renderSheetBody();
      requestAnimationFrame(() => this.applyPositions());
    },

    renderTrigger() {
      const trig = document.getElementById('clk-trigger');
      const gem = document.getElementById('clk-trig-gem');
      const nm = document.getElementById('clk-trig-name');
      const sub = document.getElementById('clk-trig-sub');
      if (!trig || !gem) return;

      const style = Store.data.settings.triggerStyle || 'bookmark';
      // 关键修复：侧边书签只受 triggerStyle==='hidden' 或面板已打开影响，绝不再被 showHud 误杀隐藏！
      const hideTrig = style === 'hidden' || this.sheetOpen;
      trig.classList.toggle('clk-hidden', hideTrig);
      trig.classList.toggle('compact-gem', style === 'gem');

      const ch = getCurrentChar();
      const curFile = getCurrentChatFile();
      const bucket = ch ? Store.getCharBucket(ch.key) : null;
      const curLine = (bucket && curFile) ? bucket.lines[curFile] : null;
      const total = bucket ? Object.values(bucket.lines).filter((l) => !l.hidden).length : 0;

      if (ch && ch.avatarUrl) {
        gem.innerHTML = `<img src="${esc(ch.avatarUrl)}" alt=""><span class="clk-trig-spark">${ico('git', 8)}</span>`;
      } else {
        gem.innerHTML = `<div class="clk-gem-fallback">${ico('git', 15)}</div>`;
      }
      nm.textContent = curLine ? curLine.name : (ch ? ch.name : '岔路口');
      sub.textContent = total ? `${total}线 · ${shortTxt(getCurrentPersonaName(), 4)}` : '点开导演台';
    },

    renderIsland() {
      const el = document.getElementById('clk-island');
      if (!el) return;
      const ch = getCurrentChar();
      if (!Store.data.settings.showIsland || !ch) {
        el.classList.add('clk-hidden');
        return;
      }
      const bucket = Store.getCharBucket(ch.key);
      const curFile = getCurrentChatFile();
      const lines = Object.values(bucket.lines).filter((l) => !l.hidden && (l.inIsland || l.file === curFile));
      if (!lines.length) {
        el.classList.add('clk-hidden');
        return;
      }
      el.classList.remove('clk-hidden');
      const personas = getPersonaList();
      const avOf = (pn) => {
        const p = personas.find((x) => x.name === pn);
        return p && p.avatarUrl ? p.avatarUrl : '';
      };

      let h = `<button class="clk-isl-iconbtn" data-act="go-back" title="返回上一条线"${bucket.hist.length ? '' : ' disabled'}>${ico('back', 14)}</button>`;
      lines.forEach((ln) => {
        const isOn = ln.file === curFile;
        const bg = Nav.bgTasks[ln.file];
        const pav = avOf(ln.persona);
        h += `<button class="clk-isl-pill${isOn ? ' on' : ''}" data-act="jump-line" data-line="${esc(ln.file)}">
          ${pav ? `<img class="clk-av" src="${esc(pav)}" width="17" height="17" alt="">` : `<i style="width:7px;height:7px;border-radius:50%;background:${esc(ln.color)};display:inline-block"></i>`}
          <span>${esc(shortTxt(ln.name, 7))}</span>
          ${bg && bg.running ? '<i class="clk-pulse-dot" title="后台生文中"></i>' : ''}
          ${!isOn && bg && bg.unread ? `<span style="padding:0 5px;border-radius:999px;background:var(--clk-ac);color:var(--clk-ac-fg);font-size:10.5px">${bg.unread}</span>` : ''}
        </button>`;
      });
      h += `<button class="clk-isl-iconbtn" data-act="open-sheet" data-tab="greet" title="开场白剧场">${ico('book', 13)}</button>`;
      h += `<button class="clk-isl-iconbtn" data-act="open-sheet" data-tab="graph" title="羁绊关系图">${ico('net', 13)}</button>`;
      h += `<button class="clk-isl-iconbtn" data-act="open-sheet" data-tab="settings" title="设置与备份">${ico('settings', 13)}</button>`;
      el.innerHTML = h;
    },

    renderHud() {
      const hud = document.getElementById('clk-hud');
      if (!hud) return;
      const show = !!Store.data.settings.showHud;
      hud.classList.toggle('open', show);
      hud.classList.toggle('folded', this.hudFold);
      if (!show) return;

      const ch = getCurrentChar();
      const curFile = getCurrentChatFile();
      const bucket = ch ? Store.getCharBucket(ch.key) : null;
      const curLine = (bucket && curFile) ? bucket.lines[curFile] : null;
      const avEl = document.getElementById('clk-hud-av');
      if (ch && ch.avatarUrl) {
        avEl.src = ch.avatarUrl;
        avEl.style.display = 'block';
      } else {
        avEl.style.display = 'none';
      }
      document.getElementById('clk-hud-title').textContent = curLine ? curLine.name : (ch ? ch.name : '未打开角色');
      document.getElementById('clk-hud-floor').textContent = curLine ? `#${clkCtx().chat.length}` : '';

      if (this.hudFold) return;
      const body = document.getElementById('clk-hud-body');
      const hasBack = !!(bucket && bucket.hist.length);
      const hasMain = !!(bucket && bucket.mainKey && bucket.mainKey !== curFile);
      const hasParent = !!(curLine && curLine.parentKey);

      if (!this.hudPeek) {
        body.innerHTML = `
          <div class="clk-hud-grid">
            <button class="clk-hud-act${hasBack ? ' pri' : ''}" data-act="go-back"${hasBack ? '' : ' disabled'}>${ico('back', 14)}<span>返回</span></button>
            <button class="clk-hud-act" data-act="go-main"${hasMain ? '' : ' disabled'}>${ico('home', 14)}<span>回主线</span></button>
            <button class="clk-hud-act" data-act="go-forkpt"${hasParent ? '' : ' disabled'}>${ico('corner', 14)}<span>${hasParent ? '#' + (curLine.forkAt || 1) + '楼' : '岔出楼'}</span></button>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;margin-top:8px;padding-top:7px;border-top:1px solid var(--clk-bd);font-size:11.5px">
            <button style="color:var(--clk-ac);font-weight:700;display:inline-flex;align-items:center;gap:3px" data-act="hud-peek">${ico('eye', 13)}<span>${hasParent ? '偷看原线' : '偷看副线'}</span></button>
            <button style="color:var(--clk-tx2);display:inline-flex;align-items:center;gap:3px" data-act="open-fate">${ico('split', 13)}<span>双投</span></button>
            <button style="color:var(--clk-tx);font-weight:600;display:inline-flex;align-items:center;gap:3px" data-act="open-sheet" data-tab="graph">${ico('net', 13)}<span>导演台</span></button>
          </div>
        `;
      } else {
        const target = (curLine && curLine.parentKey && bucket.lines[curLine.parentKey])
          || (bucket && Object.values(bucket.lines).find((l) => l.file !== curFile && !l.hidden));
        body.innerHTML = target ? `
          <div style="background:var(--clk-bg2);border:1px solid var(--clk-bd);border-radius:12px;padding:7px 9px;font-size:11.5px;line-height:1.5">
            <div style="display:flex;justify-content:space-between;color:var(--clk-ac);font-weight:700;margin-bottom:3px">
              <span>对照：${esc(shortTxt(target.name, 9))}</span>
              <button style="color:var(--clk-tx2)" data-act="hud-peek">收起</button>
            </div>
            <div style="color:var(--clk-tx2)">人设：${esc(target.persona || '用户')} · ${target.mesCount || 0} 楼</div>
            <div style="margin-top:3px">${esc(target.lastPreview || '暂无预览，切入一次即可记录')}</div>
          </div>
          <button class="clk-btn pri" style="width:100%;margin-top:7px" data-act="jump-line" data-line="${esc(target.file)}">${ico('arrow', 12)}<span>切去这条线</span></button>
        ` : `<div style="font-size:12px;color:var(--clk-tx2)">当前只有一条线，先点任意消息右上角「岔路」开条分支吧。<button style="color:var(--clk-ac);margin-left:6px" data-act="hud-peek">返回</button></div>`;
      }
    },

    async openSheet(tab) {
      if (tab) this.activeTab = tab;
      this.sheetOpen = true;
      ThemeSync.apply(this.root);
      document.getElementById('clk-sheet').classList.add('open');
      const mask = document.getElementById('clk-mask');
      mask.classList.add('open');
      mask.classList.toggle('pc-transparent', window.innerWidth >= 900);
      this.renderTrigger();

      TavernIO.ensureChatMetaUid();
      this.renderSheetBody();
      await TavernIO.fetchCharChats(false);
      if (this.sheetOpen) this.renderSheetBody();
    },

    closeSheet() {
      this.sheetOpen = false;
      const sh = document.getElementById('clk-sheet');
      const mk = document.getElementById('clk-mask');
      if (sh) sh.classList.remove('open');
      if (mk) mk.classList.remove('open');
      this.renderTrigger();
      requestAnimationFrame(() => this.applyPositions());
    },

    renderSheetBody() {
      const seg = document.getElementById('clk-seg');
      if (seg) {
        seg.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.getAttribute('data-tab') === this.activeTab));
      }
      const ch = getCurrentChar();
      const sub = document.getElementById('clk-sh-sub');
      if (sub) {
        sub.textContent = `${ch ? ch.name : '未选角色'} · 上次保存 ${fmtTime(Store.data.lastSavedAt)} · v${PLUGIN_VERSION}`;
      }
      const body = document.getElementById('clk-sh-body');
      if (!body) return;
      if (this.activeTab === 'graph') this.renderGraphTab(body);
      else if (this.activeTab === 'greet') this.renderGreetTab(body);
      else if (this.activeTab === 'tree') this.renderTreeTab(body);
      else this.renderSettingsTab(body);
    },

    /* ---------- Tab 1: 拍立得命运羁绊关系画板 ---------- */
    renderGraphTab(body) {
      const ch = getCurrentChar();
      if (!ch) {
        body.innerHTML = `<div class="clk-card" style="text-align:center;color:var(--clk-tx2);padding:28px 12px">请先在酒馆里打开任意角色聊天，即可自动生成她的羁绊关系画板。</div>`;
        return;
      }
      const bucket = Store.getCharBucket(ch.key);
      const personas = getPersonaList();
      const defaultSpots = [[68, 56], [260, 56], [260, 188], [164, 38], [164, 206]];

      personas.slice(0, 6).forEach((p, idx) => {
        if (!bucket.bonds[p.name]) {
          const sp = defaultSpots[idx % defaultSpots.length];
          bucket.bonds[p.name] = {
            x: sp[0], y: sp[1],
            color: PALETTE[idx % PALETTE.length],
            rel: idx === 0 ? '主线羁绊' : '平行马甲',
            deg: 72, tension: 65,
            subtext: '点击右上角「AI 读心」即可结合当前分支对话，剖析她对这个人设的真实潜台词。'
          };
        }
      });

      const names = personas.slice(0, 6).map((p) => p.name);
      if (!this.graphSel || !bucket.bonds[this.graphSel]) this.graphSel = getCurrentPersonaName();
      if (!bucket.bonds[this.graphSel] && names.length) this.graphSel = names[0];
      const curP = this.graphSel;
      const bInfo = bucket.bonds[curP] || { color: PALETTE[0], rel: '未剖析', deg: 70, tension: 60, subtext: '' };
      const pObj = personas.find((x) => x.name === curP) || { name: curP, desc: '', avatarUrl: '' };
      const pLines = Object.values(bucket.lines).filter((l) => l.persona === curP && !l.hidden);

      let nodesHtml = '';
      names.forEach((pn) => {
        const b = bucket.bonds[pn];
        const po = personas.find((x) => x.name === pn) || {};
        const isOn = pn === curP;
        const circ = 2 * Math.PI * 21;
        const dash = ((b.deg || 70) / 100) * circ;
        nodesHtml += `
          <div class="clk-b-node${isOn ? ' on' : ''}" data-gnode="${esc(pn)}" style="left:${b.x}px;top:${b.y}px">
            <div class="clk-b-medal">
              <svg class="clk-arc" viewBox="0 0 48 48">
                <circle cx="24" cy="24" r="21" fill="none" stroke="var(--clk-bd)" stroke-width="2.5"/>
                <circle cx="24" cy="24" r="21" fill="none" stroke="${esc(b.color || PALETTE[0])}" stroke-width="2.8" stroke-linecap="round" stroke-dasharray="${dash.toFixed(1)} 150"/>
              </svg>
              ${po.avatarUrl ? `<img src="${esc(po.avatarUrl)}" alt="">` : `<div class="clk-av-txt" style="background:${esc(b.color || PALETTE[0])}">${esc(pn.slice(0, 1))}</div>`}
              <span class="clk-b-deg">${b.deg || 70}°</span>
            </div>
            <div class="clk-b-nm">${esc(shortTxt(pn, 5))}</div>
          </div>
        `;
      });

      nodesHtml += `
        <div class="clk-b-node" data-act="open-forge" style="left:66px;top:188px">
          <div class="clk-b-medal" style="width:42px;height:42px;border-radius:50%;background:var(--clk-bg2);border:1.5px dashed var(--clk-ac);color:var(--clk-ac)">${ico('plus', 17, 'var(--clk-ac)')}</div>
          <div class="clk-b-nm" style="color:var(--clk-ac)">AI捏马甲</div>
        </div>
      `;

      body.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;font-size:12px;color:var(--clk-tx2);margin-bottom:8px">
          <span>拖动或轻点立绘圆章，查看她的潜台词手账</span>
          <button style="color:var(--clk-ac);font-weight:700;display:inline-flex;align-items:center;gap:3px" data-act="open-forge">${ico('spark', 12)}<span>AI捏人设</span></button>
        </div>
        <div class="clk-board" id="clk-board">
          <div class="clk-board-ring"></div>
          <svg class="clk-threads" id="clk-threads"></svg>
          <div class="clk-b-seal" id="clk-b-seal">${esc(bInfo.rel || '羁绊')}</div>
          <div class="clk-b-hero">
            <div class="clk-b-hero-ring">
              ${ch.avatarUrl ? `<img src="${esc(ch.avatarUrl)}" alt="">` : `<div class="clk-av-txt" style="width:100%;height:100%;background:var(--clk-ac)">${esc(ch.name.slice(0, 1))}</div>`}
            </div>
            <div class="clk-b-hero-nm clk-serif">${esc(shortTxt(ch.name, 6))}</div>
          </div>
          ${nodesHtml}
        </div>

        <div class="clk-card" style="margin-top:10px">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
            <div style="min-width:0">
              <div class="clk-serif" style="font-weight:700;font-size:14px">${esc(shortTxt(ch.name, 8))} ⇄ ${esc(curP)} · <span style="color:var(--clk-ac)">${esc(bInfo.rel)}</span></div>
              <div style="font-size:11.5px;color:var(--clk-tx2);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(pObj.desc || '可在酒馆人设或「AI捏人设」中补充设定')}</div>
            </div>
            <button class="clk-btn pri" data-act="ai-analyze-bond">${ico('spark', 12)}<span>AI读心</span></button>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px;font-size:12px">
            <div><div style="display:flex;justify-content:space-between;margin-bottom:4px"><span style="color:var(--clk-tx2)">心动温度</span><b>${bInfo.deg}°</b></div><div class="clk-meter"><i style="width:${bInfo.deg}%;background:${esc(bInfo.color || 'var(--clk-ac)')}"></i></div></div>
            <div><div style="display:flex;justify-content:space-between;margin-bottom:4px"><span style="color:var(--clk-tx2)">拉扯张力</span><b>${bInfo.tension}%</b></div><div class="clk-meter"><i style="width:${bInfo.tension}%;background:var(--clk-ac2)"></i></div></div>
          </div>
          <div class="clk-quote">
            <div style="font-weight:700;color:var(--clk-ac);margin-bottom:2px">她的内心潜台词：</div>
            <div>${esc(bInfo.subtext)}</div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px">
            <button class="clk-btn" data-act="edit-bond-manual">${ico('edit', 12)}<span>手动改标签</span></button>
            <button class="clk-btn" data-act="switch-persona-now" data-persona="${esc(curP)}">${ico('user', 12)}<span>切换成此人设</span></button>
            <button class="clk-btn" data-act="open-fate">${ico('split', 12)}<span>一话双投对比</span></button>
            ${pLines.slice(0, 3).map((l) => `<button class="clk-btn pri" data-act="jump-line" data-line="${esc(l.file)}">${ico('arrow', 12)}<span>${esc(shortTxt(l.name, 7))}</span></button>`).join('')}
          </div>
        </div>
      `;

      this.drawBondThreads(bucket, names);
      this.bindBondDrag(bucket, names);
    },

    drawBondThreads(bucket, names) {
      const board = document.getElementById('clk-board');
      const svg = document.getElementById('clk-threads');
      const seal = document.getElementById('clk-b-seal');
      if (!board || !svg) return;
      const cx = board.clientWidth / 2 || 164;
      const cy = board.clientHeight / 2 || 123;
      let h = '';
      names.forEach((pn) => {
        const b = bucket.bonds[pn];
        if (!b) return;
        const isOn = pn === this.graphSel;
        const bow = b.y <= cy ? -32 : 32;
        const cpx = (cx + b.x) / 2;
        const cpy = (cy + b.y) / 2 + bow;
        h += `<path d="M${cx} ${cy} Q${cpx} ${cpy} ${b.x} ${b.y}" fill="none" stroke="${esc(b.color || '#D4A46A')}" stroke-width="${isOn ? 2.6 : 1.4}" stroke-dasharray="${isOn ? 'none' : '3 4'}" opacity="${isOn ? 0.92 : 0.42}"/>`;
        if (isOn && seal) {
          seal.style.left = Math.round(0.25 * cx + 0.5 * cpx + 0.25 * b.x) + 'px';
          seal.style.top = Math.round(0.25 * cy + 0.5 * cpy + 0.25 * b.y) + 'px';
        }
      });
      svg.innerHTML = h;
    },

    bindBondDrag(bucket, names) {
      const board = document.getElementById('clk-board');
      if (!board) return;
      board.querySelectorAll('[data-gnode]').forEach((node) => {
        const pn = node.getAttribute('data-gnode');
        let down = false, drag = false, sx = 0, sy = 0, ox = 0, oy = 0;
        node.addEventListener('pointerdown', (e) => {
          down = true; drag = false; sx = e.clientX; sy = e.clientY;
          ox = bucket.bonds[pn].x; oy = bucket.bonds[pn].y;
          try { node.setPointerCapture(e.pointerId); } catch (_) {}
          e.stopPropagation();
        });
        node.addEventListener('pointermove', (e) => {
          if (!down) return;
          const dx = e.clientX - sx, dy = e.clientY - sy;
          if (!drag && Math.hypot(dx, dy) > 5) drag = true;
          if (drag) {
            const nx = Math.max(36, Math.min(board.clientWidth - 36, ox + dx));
            const ny = Math.max(32, Math.min(board.clientHeight - 36, oy + dy));
            bucket.bonds[pn].x = Math.round(nx);
            bucket.bonds[pn].y = Math.round(ny);
            node.style.left = nx + 'px';
            node.style.top = ny + 'px';
            this.drawBondThreads(bucket, names);
          }
        });
        const endNode = () => {
          if (!down) return;
          down = false;
          if (drag) Store.saveNow('保存关系图坐标', false);
          else { this.graphSel = pn; this.renderSheetBody(); }
        };
        node.addEventListener('pointerup', endNode);
        node.addEventListener('pointercancel', endNode);
      });
    },

    /* ---------- Tab 2: 开场白剧场 ---------- */
    renderGreetTab(body) {
      const ch = getCurrentChar();
      if (!ch) {
        body.innerHTML = `<div class="clk-card" style="text-align:center;color:var(--clk-tx2);padding:26px">请先打开一个角色再使用开场白剧场。</div>`;
        return;
      }
      const mode = Store.data.settings.apiMode || 'smart';
      const greetings = TavernIO.getGreetingsList();
      const personas = getPersonaList();
      if (!this.aiGreetPersona) this.aiGreetPersona = getCurrentPersonaName();

      let h = `
        <div class="clk-card">
          <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:6px">
            <b>AI 引擎路由（主 / 副 API 自由切）</b>
            <span style="color:var(--clk-ac)">${{ smart: '有副用副 · 正文走主', main: '主 API 直通', sub: '副 API 独立直连' }[mode]}</span>
          </div>
          <div class="clk-seg">
            <button class="${mode === 'smart' ? 'on' : ''}" data-act="set-apimode" data-v="smart">智能分工</button>
            <button class="${mode === 'main' ? 'on' : ''}" data-act="set-apimode" data-v="main">主 API</button>
            <button class="${mode === 'sub' ? 'on' : ''}" data-act="set-apimode" data-v="sub">副 API</button>
          </div>
        </div>
        <div class="clk-seg" style="margin-bottom:10px">
          <button class="${this.greetSubTab === 'gallery' ? 'on' : ''}" data-act="set-gsub" data-v="gallery">原卡开场白一键跳 (${greetings.length})</button>
          <button class="${this.greetSubTab === 'ai' ? 'on' : ''}" data-act="set-gsub" data-v="ai">读人设+世界书生成</button>
        </div>
      `;

      if (this.greetSubTab === 'gallery') {
        if (!greetings.length) {
          h += `<div class="clk-card" style="color:var(--clk-tx2)">当前角色未设置开场白，可切到「读人设+世界书生成」现场创作一幕！</div>`;
        } else {
          greetings.forEach((g) => {
            h += `
              <div class="clk-card">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
                  <div class="clk-serif" style="font-weight:700;font-size:13.5px">第 ${g.idx} 幕 · ${esc(g.title)}</div>
                  <span style="font-size:11px;padding:1px 7px;border-radius:999px;background:var(--clk-bg2);color:var(--clk-tx2);white-space:nowrap">${g.words} 字</span>
                </div>
                <div style="font-size:11.5px;color:var(--clk-ac);margin-top:2px">${esc(g.mood)}</div>
                <div style="font-size:12px;margin-top:6px;padding:8px 9px;border-radius:11px;background:var(--clk-bg2);line-height:1.55;max-height:92px;overflow-y:auto">${esc(g.text)}</div>
                <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">
                  <button class="clk-btn" data-act="greet-inplace" data-gid="${esc(g.id)}">原地切此开场</button>
                  <button class="clk-btn pri" data-act="greet-newchat" data-gid="${esc(g.id)}">${ico('plus', 12)}<span>配「${esc(getCurrentPersonaName())}」新开一局</span></button>
                </div>
              </div>
            `;
          });
        }
      } else {
        const wbs = TavernIO.wbCache;
        h += `
          <div class="clk-card">
            <div style="font-weight:700;font-size:12px;margin-bottom:6px">① 选择你的出场人设</div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px">
              ${personas.map((p) => `<button class="clk-btn${p.name === this.aiGreetPersona ? ' pri' : ''}" data-act="pick-gp" data-v="${esc(p.name)}">${esc(p.name)}</button>`).join('')}
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
              <span style="font-weight:700;font-size:12px">② 勾选融合的世界书条目 (${wbs.length})</span>
              <button style="font-size:11.5px;color:var(--clk-ac);display:inline-flex;align-items:center;gap:3px;white-space:nowrap" data-act="reload-wb">${ico('refresh', 11)}<span>刷新世界书</span></button>
            </div>
            <div style="max-height:140px;overflow-y:auto;margin-bottom:10px">
              ${wbs.length ? wbs.map((w, i) => `
                <div class="clk-wb-row${w.on ? ' on' : ''}" data-act="toggle-wb" data-i="${i}">
                  <span class="clk-wb-chk">${w.on ? ico('check', 11) : ''}</span>
                  <div style="min-width:0;flex:1">
                    <div style="font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(w.title)} <span style="font-weight:400;color:var(--clk-tx2)">(${esc(w.book)})</span></div>
                    <div style="font-size:11px;color:var(--clk-tx2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(w.content)}</div>
                  </div>
                </div>
              `).join('') : `<div style="font-size:12px;color:var(--clk-tx2);padding:6px">未检测到已启用的世界书（点右上角「刷新世界书」重试，或直接填场景词生成）。</div>`}
            </div>
            <div style="font-weight:700;font-size:12px;margin-bottom:5px">③ 补充开局场景或氛围（可选）</div>
            <div style="display:flex;gap:6px">
              <input class="clk-inp" id="clk-greet-scene" placeholder="例如：梅雨季放学后的旧校舍屋檐下">
              <button class="clk-btn pri" data-act="gen-ai-greet">${ico('spark', 13)}<span>生成开场</span></button>
            </div>
          </div>
        `;
        if (this.aiGreetResult) {
          h += `
            <div class="clk-card on">
              <div style="font-weight:700;font-size:12px;color:var(--clk-ac);margin-bottom:5px">AI 生成的专属开场白（可直接编辑）</div>
              <textarea class="clk-inp" id="clk-ai-greet-ed" rows="5">${esc(this.aiGreetResult)}</textarea>
              <div style="display:flex;gap:6px;margin-top:8px">
                <button class="clk-btn" style="flex:1" data-act="save-ai-greet">${ico('save', 12)}<span>保存到开场白库</span></button>
                <button class="clk-btn pri" style="flex:1" data-act="launch-ai-greet">${ico('arrow', 12)}<span>用它直接开新线</span></button>
              </div>
            </div>
          `;
        }
      }
      body.innerHTML = h;
    },

    /* ---------- Tab 3: 地铁线路树 ---------- */
    renderTreeTab(body) {
      const ch = getCurrentChar();
      if (!ch) {
        body.innerHTML = `<div class="clk-card" style="text-align:center;color:var(--clk-tx2);padding:26px">请先打开一个角色。</div>`;
        return;
      }
      const bucket = Store.getCharBucket(ch.key);
      const curFile = getCurrentChatFile();
      const all = Object.values(bucket.lines);
      const visible = all.filter((l) => !l.hidden);
      const hidden = all.filter((l) => l.hidden);

      const roots = visible.filter((l) => !l.parentKey || !bucket.lines[l.parentKey]);
      const rows = [];
      let maxD = 0;
      const visited = new Set();
      const walk = (list, depth) => {
        list.forEach((ln) => {
          if (visited.has(ln.file)) return;
          visited.add(ln.file);
          rows.push([ln, depth]);
          maxD = Math.max(maxD, depth);
          const children = visible.filter((k) => k.parentKey === ln.file);
          walk(children, Math.min(depth + 1, 5));
        });
      };
      walk(roots, 0);
      const GAP = 16;
      const gw = (maxD + 1) * GAP + 10;

      let h = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;font-size:12px;color:var(--clk-tx2)">
          <span>共 ${all.length} 条时间线${hidden.length ? `（${hidden.length} 条已收起）` : ''}</span>
          <div style="display:flex;gap:5px">
            <button class="clk-btn" data-act="bg-run">${ico('play', 11)}<span>后台推演副线</span></button>
            <button class="clk-btn" data-act="refresh-chats">${ico('refresh', 12)}<span>扫描聊天</span></button>
          </div>
        </div>
        <div class="clk-tree" id="clk-tree"><svg class="clk-lanes" id="clk-lanes"></svg>
      `;
      rows.forEach(([ln, d]) => {
        const isCur = ln.file === curFile;
        const isMain = ln.file === bucket.mainKey;
        const isSel = ln.file === this.treeSel;
        h += `
          <div class="clk-trow">
            <div class="clk-tgut" style="width:${gw}px"><span class="clk-tdot" data-tdot="${esc(ln.file)}" style="left:${d * GAP + 6}px;background:${esc(ln.color || PALETTE[0])}"></span></div>
            <div class="clk-card${isCur ? ' on' : ''}" style="flex:1;min-width:0;margin-bottom:0;cursor:pointer" data-act="sel-tree" data-line="${esc(ln.file)}">
              <div style="display:flex;align-items:center;gap:6px">
                ${isMain ? ico('star', 13, '#D4A46A') : ''}
                <b style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(ln.name)}</b>
                ${isCur ? `<span style="padding:1px 7px;border-radius:999px;background:var(--clk-ac);color:var(--clk-ac-fg);font-size:11px;font-weight:700">当前</span>` : ''}
              </div>
              <div style="font-size:11.5px;color:var(--clk-tx2);margin-top:3px">人设：${esc(ln.persona || '用户')}${ln.parentKey ? ` · #${ln.forkAt || '?'}楼岔出` : ''} · ${ln.mesCount || 0} 楼</div>
              <div style="font-size:11.5px;color:var(--clk-tx2);margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(ln.lastPreview || ln.file)}</div>
              ${isSel ? `
                <div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:8px;padding-top:8px;border-top:1px solid var(--clk-bd)">
                  ${!isCur ? `<button class="clk-btn pri" data-act="jump-line" data-line="${esc(ln.file)}">${ico('arrow', 12)}<span>跳过去</span></button>` : ''}
                  ${ln.parentKey ? `<button class="clk-btn" data-act="go-forkpt-of" data-line="${esc(ln.file)}">${ico('corner', 12)}<span>回岔出楼</span></button>` : ''}
                  <button class="clk-btn" data-act="toggle-island-line" data-line="${esc(ln.file)}">${ln.inIsland ? '移出灵动胶囊' : '挂入顶部胶囊'}</button>
                  ${!isMain ? `<button class="clk-btn" data-act="set-main" data-line="${esc(ln.file)}">${ico('star', 12)}<span>设为主线</span></button>` : ''}
                  <button class="clk-btn" data-act="rename-line" data-line="${esc(ln.file)}">${ico('edit', 12)}<span>改名</span></button>
                  <button class="clk-btn" data-act="attach-parent" data-line="${esc(ln.file)}">${ico('link', 12)}<span>手动挂父线</span></button>
                  <button class="clk-btn" data-act="toggle-hide-line" data-line="${esc(ln.file)}">${ico('eyeoff', 12)}<span>收起</span></button>
                </div>
              ` : ''}
            </div>
          </div>
        `;
      });
      h += `</div>`;
      if (hidden.length) {
        h += `<div class="clk-card" style="margin-top:10px">
          <div style="font-size:12px;font-weight:700;margin-bottom:6px;color:var(--clk-tx2)">已收起的线（不会删除任何聊天文件）</div>
          ${hidden.map((ln) => `<div style="display:flex;justify-content:space-between;align-items:center;padding:4px 0"><span>${esc(ln.name)}</span><button class="clk-btn" data-act="toggle-hide-line" data-line="${esc(ln.file)}">恢复显示</button></div>`).join('')}
        </div>`;
      }
      body.innerHTML = h;

      requestAnimationFrame(() => {
        const t = document.getElementById('clk-tree');
        const svg = document.getElementById('clk-lanes');
        if (!t || !svg) return;
        const tr = t.getBoundingClientRect();
        const P = {};
        t.querySelectorAll('[data-tdot]').forEach((d) => {
          const r = d.getBoundingClientRect();
          P[d.getAttribute('data-tdot')] = { x: r.left - tr.left + r.width / 2, y: r.top - tr.top + r.height / 2 };
        });
        svg.setAttribute('width', t.offsetWidth);
        svg.setAttribute('height', t.offsetHeight);
        let sh = '';
        visible.forEach((c) => {
          if (!P[c.file]) return;
          const ks = visible.filter((k) => k.parentKey === c.file && P[k.file]);
          if (ks.length) {
            const ly = Math.max(...ks.map((k) => P[k.file].y));
            sh += `<path d="M${P[c.file].x} ${P[c.file].y} V${ly - 10}" stroke="${esc(c.color || PALETTE[0])}" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".75"/>`;
          }
          ks.forEach((k) => {
            const a = P[c.file], b = P[k.file];
            sh += `<path d="M${a.x} ${b.y - 13} C${a.x} ${b.y - 3} ${b.x} ${b.y - 9} ${b.x} ${b.y}" stroke="${esc(k.color || PALETTE[0])}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
          });
        });
        svg.innerHTML = sh;
      });
    },

    /* ---------- Tab 4: 智能保存备份、主题自动融合、副 API 与兼容自检 ---------- */
    renderSettingsTab(body) {
      const s = Store.data.settings;
      const snaps = Store.getSnapshots();
      const themes = [
        ['tavern', '自动融合酒馆主题(推荐)'],
        ['moonlit', '星穹暗璃'],
        ['cream', '奶油手账'],
        ['crystal', '冰晶琉璃'],
        ['sakura', '樱雾信笺']
      ];
      body.innerHTML = `
        <div class="clk-card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
            <b>外观与酒馆主题自动融合</b>
            <button class="clk-btn pri" data-act="save-settings">${ico('save', 12)}<span>保存设置</span></button>
          </div>
          <div style="font-size:12px;color:var(--clk-tx2);margin-bottom:5px">皮肤主题（默认实时吸取你当前酒馆美化的深浅背景与强调色）</div>
          <div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:10px">
            ${themes.map(([k, lb]) => `<button class="clk-btn${s.theme === k ? ' pri' : ''}" data-act="set-theme" data-v="${k}">${lb}</button>`).join('')}
          </div>
          <div style="font-size:12px;color:var(--clk-tx2);margin-bottom:5px">侧边常驻入口形态（点一下开导演台，长按呼出小浮窗）</div>
          <div class="clk-seg" style="margin-bottom:10px">
            <button class="${s.triggerStyle === 'bookmark' ? 'on' : ''}" data-act="set-tstyle" data-v="bookmark">微光立绘书签</button>
            <button class="${s.triggerStyle === 'gem' ? 'on' : ''}" data-act="set-tstyle" data-v="gem">精致纯立绘珠</button>
            <button class="${s.triggerStyle === 'hidden' ? 'on' : ''}" data-act="set-tstyle" data-v="hidden">仅魔法棒菜单打开</button>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:6px">
            <button class="clk-btn${s.showHud ? ' pri' : ''}" data-act="toggle-set" data-k="showHud">桌面常驻小浮窗：${s.showHud ? '开' : '关'}</button>
            <button class="clk-btn${s.showIsland ? ' pri' : ''}" data-act="toggle-set" data-k="showIsland">顶部灵动胶囊：${s.showIsland ? '开' : '关'}</button>
            <button class="clk-btn${s.showRoadsigns ? ' pri' : ''}" data-act="toggle-set" data-k="showRoadsigns">楼层岔路路牌：${s.showRoadsigns ? '开' : '关'}</button>
            <button class="clk-btn${s.autoSwitchPersona ? ' pri' : ''}" data-act="toggle-set" data-k="autoSwitchPersona">切线自动换人设：${s.autoSwitchPersona ? '开' : '关'}</button>
            <button class="clk-btn${s.perfMode === 'lite' ? ' pri' : ''}" data-act="toggle-set" data-k="perfMode">${s.perfMode === 'lite' ? '真机省电极速：开' : '真机省电极速：关'}</button>
            <button class="clk-btn" data-act="reset-pos">重置浮窗坐标</button>
          </div>
        </div>

        <div class="clk-card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
            <b>副 API 独立直连（强烈推荐填写，不占主聊天且随时可用）</b>
            <button class="clk-btn pri" data-act="save-subapi">${ico('save', 12)}<span>保存 API</span></button>
          </div>
          <div style="display:flex;flex-direction:column;gap:7px">
            <input class="clk-inp" id="clk-sub-url" placeholder="接口地址，如 https://api.openai.com/v1" value="${esc(s.subApi.baseUrl || '')}">
            <input class="clk-inp" id="clk-sub-key" type="password" placeholder="API Key (sk-...)" value="${esc(s.subApi.apiKey || '')}">
            <div style="display:flex;gap:6px">
              <input class="clk-inp" id="clk-sub-model" placeholder="模型名，如 gpt-4o-mini / deepseek-chat" value="${esc(s.subApi.model || '')}">
              <button class="clk-btn" data-act="fetch-models">拉模型</button>
            </div>
            ${this.subModels.length ? `<select class="clk-inp" id="clk-model-sel"><option value="">从拉取的模型中选择…</option>${this.subModels.map((m) => `<option value="${esc(m)}"${m === s.subApi.model ? ' selected' : ''}>${esc(m)}</option>`).join('')}</select>` : ''}
            <button class="clk-btn" data-act="test-subapi">${ico('spark', 12)}<span>测试副 API 连通性</span></button>
          </div>
        </div>

        <div class="clk-card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
            <b>智能保存与 5 槽时光快照备份</b>
            <button class="clk-btn pri" data-act="manual-snap">${ico('save', 12)}<span>立刻存一份快照</span></button>
          </div>
          <div style="font-size:11.5px;color:var(--clk-tx2);margin-bottom:8px">上次双轨落盘：${fmtTime(Store.data.lastSavedAt)} · 数据骤减时会自动自愈恢复</div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px">
            <button class="clk-btn" data-act="export-file">${ico('download', 12)}<span>导出备份文件</span></button>
            <button class="clk-btn" data-act="copy-backup">${ico('copy', 12)}<span>复制备份文本</span></button>
            <button class="clk-btn" data-act="import-file">${ico('upload', 12)}<span>导入备份</span></button>
            <button class="clk-btn" data-act="reset-defaults">恢复默认设置</button>
          </div>
          <div style="font-size:12px;font-weight:700;margin-bottom:5px">历史自动/手动快照（点一下时光回滚）</div>
          ${snaps.length ? snaps.map((sn) => `
            <div style="display:flex;align-items:center;justify-content:space-between;padding:5px 0;border-top:1px solid var(--clk-bd);font-size:11.5px">
              <div><b>${esc(sn.label)}</b> <span style="color:var(--clk-tx2)">· ${fmtDateShort(sn.ts)} (${sn.count}项)</span></div>
              <button class="clk-btn" data-act="restore-snap" data-sid="${esc(sn.id)}">${ico('history', 11)}<span>恢复</span></button>
            </div>
          `).join('') : `<div style="font-size:11.5px;color:var(--clk-tx2)">尚无历史快照，点右上角「立刻存一份快照」即可创建。</div>`}
        </div>

        <div class="clk-card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
            <b>多版本酒馆 &amp; 热门插件兼容自检</b>
            <button class="clk-btn" data-act="run-diag">${ico('shield', 12)}<span>一键环境自检</span></button>
          </div>
          <div style="font-size:11.5px;color:var(--clk-tx2)">检测当前 SillyDroid / TauriTavern / PC 酒馆的底层接口可用性与热门插件共存状态</div>
          ${this.diagReport ? `<pre style="margin-top:8px;padding:8px;border-radius:10px;background:var(--clk-bg2);font-size:11px;white-space:pre-wrap;line-height:1.5">${esc(this.diagReport)}</pre>` : ''}
        </div>

        <div style="text-align:center;font-size:11.5px;color:var(--clk-tx2);margin-top:6px">
          岔路口 Chalukou v${PLUGIN_VERSION} · 纯本地双轨落盘，绝不删除任何聊天记录
        </div>
      `;
    },

    /* ---------- 弹窗 ---------- */
    openDialog(html, wide) {
      const box = document.getElementById('clk-dlg-box');
      const dlg = document.getElementById('clk-dlg');
      box.classList.toggle('wide', !!wide);
      box.innerHTML = html;
      dlg.classList.add('open');
    },

    closeDialog() {
      const dlg = document.getElementById('clk-dlg');
      if (dlg) dlg.classList.remove('open');
    },

    openForkDialog(mesId) {
      const personas = getPersonaList();
      const curP = getCurrentPersonaName();
      this.openDialog(`
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
          <div>
            <div class="clk-serif" style="font-weight:700;font-size:15px">从第 ${mesId + 1} 楼开启新岔路</div>
            <div style="font-size:11.5px;color:var(--clk-tx2)">原线完好保留，随时点小浮窗或胶囊「返回」原位切回</div>
          </div>
          <button class="clk-ibtn" data-act="close-dlg">${ico('x', 15)}</button>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px">
          <input class="clk-inp" id="clk-fk-name" value="IF：第 ${mesId + 1} 楼的新走向" placeholder="给这条分支起个名字">
          <div style="font-size:12px;color:var(--clk-tx2)">这条分支绑定哪个人设？</div>
          <select class="clk-inp" id="clk-fk-persona">
            ${personas.map((p) => `<option value="${esc(p.name)}"${p.name === curP ? ' selected' : ''}>${esc(p.name)}</option>`).join('')}
          </select>
          <div style="display:flex;gap:8px;margin-top:6px">
            <button class="clk-btn" style="flex:1" data-act="close-dlg">取消</button>
            <button class="clk-btn pri" style="flex:1" data-act="do-fork" data-mesid="${mesId}">${ico('fork', 13)}<span>创建并切入新岔路</span></button>
          </div>
        </div>
      `);
    },

    openForgeDialog() {
      const ch = getCurrentChar();
      this.openDialog(`
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
          <div>
            <div class="clk-serif" style="font-weight:700;font-size:15px">AI 读卡灵感捏人设</div>
            <div style="font-size:11.5px;color:var(--clk-tx2)">读取「${esc(ch ? ch.name : '当前角色')}」设定，生成高张力对手戏马甲</div>
          </div>
          <button class="clk-ibtn" data-act="close-dlg">${ico('x', 15)}</button>
        </div>
        <div style="display:flex;gap:6px;margin-bottom:8px">
          <input class="clk-inp" id="clk-fg-idea" placeholder="输入灵感词（如：宿敌风纪委员 / 温柔校医）">
          <button class="clk-btn pri" data-act="run-ai-forge">${ico('spark', 13)}<span>AI生成</span></button>
        </div>
        <div style="display:flex;flex-direction:column;gap:7px">
          <div style="display:flex;gap:6px">
            <input class="clk-inp" id="clk-fg-name" placeholder="马甲名字">
            <input class="clk-inp" id="clk-fg-rel" placeholder="初始关系定性">
          </div>
          <textarea class="clk-inp" id="clk-fg-desc" rows="3" placeholder="人设设定（自动写入插件马甲库并在发消息时自动生效）"></textarea>
          <input class="clk-inp" id="clk-fg-hook" placeholder="专属开场钩子（可选）">
          <div style="display:flex;gap:8px;margin-top:4px">
            <button class="clk-btn" style="flex:1" data-act="save-forge" data-open="0">${ico('save', 12)}<span>仅保存进关系图</span></button>
            <button class="clk-btn pri" style="flex:1" data-act="save-forge" data-open="1">${ico('arrow', 12)}<span>保存并开新线</span></button>
          </div>
        </div>
      `);
    },

    openFateSplitDialog() {
      const ch = getCurrentChar();
      if (!ch) return this.toast('请先打开一个角色聊天', 'user');
      const bucket = Store.getCharBucket(ch.key);
      const lines = Object.values(bucket.lines).filter((l) => !l.hidden);
      const curFile = getCurrentChatFile();
      const other = lines.find((l) => l.file !== curFile) || lines[0];
      this.openDialog(`
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
          <div>
            <div class="clk-serif" style="font-weight:700;font-size:15.5px">命运分歧 · 一话双投平行抽卡</div>
            <div style="font-size:11.5px;color:var(--clk-tx2)">同一句台词同时投给两条世界线，同屏对比她对不同马甲的反应</div>
          </div>
          <button class="clk-ibtn" data-act="close-dlg">${ico('x', 15)}</button>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px">
          <select class="clk-inp" id="clk-fate-a">${lines.map((l) => `<option value="${esc(l.file)}"${l.file === curFile ? ' selected' : ''}>线A：${esc(l.name)} (${esc(l.persona)})</option>`).join('')}</select>
          <select class="clk-inp" id="clk-fate-b">${lines.map((l) => `<option value="${esc(l.file)}"${other && l.file === other.file ? ' selected' : ''}>线B：${esc(l.name)} (${esc(l.persona)})</option>`).join('')}</select>
        </div>
        <div style="display:flex;gap:6px">
          <input class="clk-inp" id="clk-fate-inp" placeholder="输入你想同时测试的台词…">
          <button class="clk-btn pri" data-act="run-fate-split">${ico('split', 13)}<span>双投推演</span></button>
        </div>
        <div id="clk-fate-out" class="clk-fate-grid"></div>
      `, true);
    },

    runDiagnostics() {
      const ctx = clkCtx();
      const raw = ctx.raw || {};
      const trig = document.getElementById('clk-trigger');
      const trigRect = trig ? trig.getBoundingClientRect() : null;
      const checks = [
        ['SillyTavern.getContext()', !!(window.SillyTavern && window.SillyTavern.getContext)],
        ['ctx.chat 消息数组', Array.isArray(ctx.chat)],
        ['ctx.chatMetadata 元数据', !!ctx.chatMetadata],
        ['侧边书签可见与安全坐标', !!(trigRect && trigRect.width > 0 && trigRect.right <= window.innerWidth + 2)],
        ['左下角魔法棒菜单入口 (#clk-wand-item)', !!document.getElementById('clk-wand-item')],
        ['扩展设置页入口 (#clk-st-ext-box)', !!document.getElementById('clk-st-ext-box')],
        ['openCharacterChat 切线接口', typeof raw.openCharacterChat === 'function' || typeof window.openCharacterChat === 'function'],
        ['branchChat 原生分支接口', typeof raw.branchChat === 'function' || typeof window.branchChat === 'function'],
        ['setUserAvatar 切人设接口', typeof raw.setUserAvatar === 'function' || typeof window.setUserAvatar === 'function'],
        ['主 API 静默生成接口', typeof raw.generateRaw === 'function' || typeof window.generateRaw === 'function' || typeof raw.generateQuietPrompt === 'function' || typeof window.generateQuietPrompt === 'function'],
        ['副 API 独立直连配置', AI.hasSubApi()]
      ];
      const pluginsDetected = [];
      if (document.querySelector('[class*="cw-"], #cw_style, link[href*="claude-web"]')) pluginsDetected.push('Claude Web 美化（已自动采样色彩并样式隔离）');
      if (window.TavernHelper || window.ST_JS_SLASH_RUNNER) pluginsDetected.push('酒馆助手 JS-Slash-Runner（已避让 .mes_text）');
      if (document.querySelector('#xiaobaix, [id*="xiaobai"]')) pluginsDetected.push('小白X（已避让 .mes_text）');

      const lines = [
        `【岔路口 v${PLUGIN_VERSION} 环境兼容自检】`,
        `视口：${window.innerWidth}x${window.innerHeight} · 主题：${Store.data.settings.theme}`,
        ...checks.map(([name, ok]) => `${ok ? '[OK]  ' : '[提示] '} ${name}`),
        `热门插件共存：${pluginsDetected.length ? pluginsDetected.join('；') : '标准酒馆环境（已启用动态色彩融合）'}`
      ];
      this.diagReport = lines.join('\n');
      this.renderSheetBody();
      this.toast('环境兼容自检完成', 'shield');
    },

    bindEvents() {
      document.addEventListener('click', (e) => {
        const fk = e.target.closest('[data-clk-fork]');
        if (fk) {
          e.preventDefault();
          e.stopPropagation();
          this.openForkDialog(Number(fk.getAttribute('data-clk-fork')));
          return;
        }
        const jp = e.target.closest('[data-clk-jump]');
        if (jp) {
          e.preventDefault();
          e.stopPropagation();
          const line = jp.getAttribute('data-clk-jump');
          const fl = jp.getAttribute('data-clk-floor');
          Nav.jumpTo(line, fl !== null ? { floor: Number(fl) } : {});
        }
      });

      this.root.addEventListener('click', async (e) => {
        const t = e.target;
        if (t.closest('#clk-toast') && this._toastAction) {
          const fn = this._toastAction;
          this._toastAction = null;
          document.getElementById('clk-toast').classList.remove('show', 'clickable');
          fn();
          return;
        }
        if (t.id === 'clk-mask') { this.closeSheet(); return; }
        if (t.id === 'clk-dlg') { this.closeDialog(); return; }

        const tabBtn = t.closest('#clk-seg [data-tab]');
        if (tabBtn) {
          this.activeTab = tabBtn.getAttribute('data-tab');
          if (this.activeTab === 'greet' && !TavernIO.wbCache.length) {
            await TavernIO.fetchWorldInfoEntries();
          }
          this.renderSheetBody();
          return;
        }

        const actEl = t.closest('[data-act]');
        if (!actEl) return;
        e.stopPropagation();
        const act = actEl.getAttribute('data-act');

        if (act === 'close-sheet') this.closeSheet();
        else if (act === 'close-dlg') this.closeDialog();
        else if (act === 'close-notify') document.getElementById('clk-notify').classList.remove('open');
        else if (act === 'open-sheet') this.openSheet(actEl.getAttribute('data-tab') || 'graph');
        else if (act === 'toggle-hud-from-sheet') {
          Store.data.settings.showHud = !Store.data.settings.showHud;
          this.hudFold = false;
          Store.saveNow('开关小浮窗', false);
          this.refreshAll();
          this.toast(Store.data.settings.showHud ? '已开启桌面常驻小浮窗' : '已关闭桌面小浮窗（侧边书签仍保留）', 'pip');
        }
        else if (act === 'hud-fold') { this.hudFold = !this.hudFold; this.renderHud(); }
        else if (act === 'hud-close') {
          Store.data.settings.showHud = false;
          if (Store.data.settings.triggerStyle === 'hidden') Store.data.settings.triggerStyle = 'bookmark';
          Store.saveNow('关闭小浮窗', false);
          this.refreshAll();
          this.toast('小浮窗已关闭，随时点右侧微光书签打开导演台', 'git');
        }
        else if (act === 'hud-peek') { this.hudPeek = !this.hudPeek; this.renderHud(); }
        else if (act === 'quick-save' || act === 'save-settings') {
          Store.saveNow('手动保存', false);
          this.toast('全部配置与进度已双轨保存！', 'save');
        }
        else if (act === 'go-back') Nav.goBack();
        else if (act === 'go-main') Nav.goMain();
        else if (act === 'go-forkpt') Nav.goForkPoint();
        else if (act === 'go-forkpt-of') Nav.goForkPoint(actEl.getAttribute('data-line'));
        else if (act === 'jump-line') {
          document.getElementById('clk-notify').classList.remove('open');
          Nav.jumpTo(actEl.getAttribute('data-line'));
        }
        else if (act === 'bg-run') Nav.runBgParallelLine();
        else if (act === 'open-forge') this.openForgeDialog();
        else if (act === 'open-fate') this.openFateSplitDialog();
        else if (act === 'set-apimode') {
          Store.data.settings.apiMode = actEl.getAttribute('data-v');
          Store.saveNow('切换API模式', false);
          this.renderSheetBody();
          this.toast('AI 引擎模式已保存', 'save');
        }
        else if (act === 'set-gsub') {
          this.greetSubTab = actEl.getAttribute('data-v');
          if (this.greetSubTab === 'ai' && !TavernIO.wbCache.length) await TavernIO.fetchWorldInfoEntries();
          this.renderSheetBody();
        }
        else if (act === 'pick-gp') { this.aiGreetPersona = actEl.getAttribute('data-v'); this.renderSheetBody(); }
        else if (act === 'toggle-wb') {
          const i = Number(actEl.getAttribute('data-i'));
          if (TavernIO.wbCache[i]) TavernIO.wbCache[i].on = !TavernIO.wbCache[i].on;
          this.renderSheetBody();
        }
        else if (act === 'reload-wb') {
          await TavernIO.fetchWorldInfoEntries();
          this.renderSheetBody();
          this.toast(`已读取 ${TavernIO.wbCache.length} 条世界书条目`, 'book');
        }
        else if (act === 'greet-inplace') {
          const g = TavernIO.getGreetingsList().find((x) => x.id === actEl.getAttribute('data-gid'));
          if (g) { await TavernIO.replaceFirstGreeting(g.text); this.closeSheet(); }
        }
        else if (act === 'greet-newchat') {
          const g = TavernIO.getGreetingsList().find((x) => x.id === actEl.getAttribute('data-gid'));
          if (g) {
            this.closeSheet();
            this.toast('正在用该开场白新开一局…', 'book');
            await TavernIO.startNewChatWithGreeting(g.text, getCurrentPersonaName());
            TavernIO.ensureChatMetaUid();
            this.refreshAll();
          }
        }
        else if (act === 'gen-ai-greet') {
          const ch = getCurrentChar();
          const scene = (document.getElementById('clk-greet-scene')?.value || '').trim();
          const pObj = getPersonaList().find((x) => x.name === this.aiGreetPersona) || { name: this.aiGreetPersona, desc: '' };
          const wbs = TavernIO.wbCache.filter((w) => w.on).slice(0, 6);
          this.toast('正在融合人设与世界书生成开场白…', 'spark');
          const sys = `你是细腻的互动小说作家。请为角色「${ch.name}」写一段沉浸感极强的开场白（220~380字，第二或第一人称自然衔接，不要输出任何解释或标题）。`;
          const usr = `角色设定摘要：${shortTxt((ch.raw && (ch.raw.description || ch.raw.personality)) || ch.name, 500)}\n玩家人设「${pObj.name}」：${pObj.desc || '与角色有特别交集的人物'}\n融合世界书：\n${wbs.map((w) => `- ${w.title}: ${shortTxt(w.content, 240)}`).join('\n') || '无'}\n补充场景：${scene || '由你自由发挥最有氛围感的相遇场景'}`;
          const res = await AI.ask('story', sys, usr, 900);
          if (!res.ok) return this.toast(res.error, 'settings', res.needConfig ? () => this.openSheet('settings') : null);
          this.aiGreetResult = res.text;
          this.renderSheetBody();
          this.toast(`开场白已由 ${res.engine} 生成！`, 'spark');
        }
        else if (act === 'save-ai-greet' || act === 'launch-ai-greet') {
          const ch = getCurrentChar();
          const txt = (document.getElementById('clk-ai-greet-ed')?.value || this.aiGreetResult || '').trim();
          if (!ch || !txt) return;
          Store.data.customGreetings[ch.key] = Store.data.customGreetings[ch.key] || [];
          Store.data.customGreetings[ch.key].push({
            id: uidGen('grt'),
            title: `AI定制 · ${this.aiGreetPersona}开局`,
            mood: `人设+世界书融合 (${this.aiGreetPersona})`,
            persona: this.aiGreetPersona,
            text: txt,
            createdAt: Date.now()
          });
          Store.saveNow('保存AI开场白', true);
          if (act === 'launch-ai-greet') {
            this.closeSheet();
            await TavernIO.startNewChatWithGreeting(txt, this.aiGreetPersona);
            TavernIO.ensureChatMetaUid();
            this.refreshAll();
            this.toast('已用定制开场白开启全新分支并保存！', 'spark');
          } else {
            this.greetSubTab = 'gallery';
            this.renderSheetBody();
            this.toast('已保存到开场白画廊！', 'save');
          }
        }
        else if (act === 'ai-analyze-bond') {
          const ch = getCurrentChar();
          if (!ch) return;
          const bucket = Store.getCharBucket(ch.key);
          const pn = this.graphSel || getCurrentPersonaName();
          const recentMsgs = clkCtx().chat.slice(-8).map((m) => `${m.is_user ? pn : ch.name}: ${shortTxt(m.mes || '', 120)}`).join('\n');
          this.toast(`正在剖析「${ch.name} ⇄ ${pn}」的潜台词…`, 'spark');
          const sys = '你是细腻的人物心理分析师。请严格按以下 XML 标签输出（不要多余说明）：\n<rel>4字以内关系定性</rel>\n<deg>0到100纯数字心动温度</deg>\n<tension>0到100纯数字拉扯张力</tension>\n<subtext>60字以内角色嘴上没说的内心潜台词</subtext>';
          const usr = `角色：${ch.name}\n玩家马甲：${pn}\n近期对话：\n${recentMsgs || '刚建立的全新人物关系。'}`;
          const res = await AI.ask('analysis', sys, usr, 350);
          if (!res.ok) return this.toast(res.error, 'settings', res.needConfig ? () => this.openSheet('settings') : null);
          const b = bucket.bonds[pn] || (bucket.bonds[pn] = { x: 80, y: 64, color: PALETTE[0] });
          b.rel = AI.pickTag(res.text, 'rel') || b.rel || '微妙羁绊';
          const dNum = parseInt(AI.pickTag(res.text, 'deg'), 10);
          const tNum = parseInt(AI.pickTag(res.text, 'tension'), 10);
          if (!Number.isNaN(dNum)) b.deg = Math.max(0, Math.min(100, dNum));
          if (!Number.isNaN(tNum)) b.tension = Math.max(0, Math.min(100, tNum));
          b.subtext = AI.pickTag(res.text, 'subtext') || res.text;
          b.updatedAt = Date.now();
          Store.saveNow('保存关系剖析', false);
          this.renderSheetBody();
          this.toast(`已通过 ${res.engine} 更新并保存关系手账！`, 'spark');
        }
        else if (act === 'edit-bond-manual') {
          const ch = getCurrentChar();
          const bucket = ch ? Store.getCharBucket(ch.key) : null;
          const b = bucket && bucket.bonds[this.graphSel];
          if (!b) return;
          this.openDialog(`
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
              <div class="clk-serif" style="font-weight:700;font-size:15px">修改「${esc(this.graphSel)}」关系标签</div>
              <button class="clk-ibtn" data-act="close-dlg">${ico('x', 15)}</button>
            </div>
            <input class="clk-inp" id="clk-ed-bond-rel" value="${esc(b.rel || '')}" placeholder="如：双向暗恋 / 宿敌共犯">
            <div style="display:flex;gap:8px;margin-top:10px">
              <button class="clk-btn" style="flex:1" data-act="close-dlg">取消</button>
              <button class="clk-btn pri" style="flex:1" data-act="do-edit-bond">${ico('save', 12)}<span>保存标签</span></button>
            </div>
          `);
        }
        else if (act === 'do-edit-bond') {
          const ch = getCurrentChar();
          const bucket = ch ? Store.getCharBucket(ch.key) : null;
          const b = bucket && bucket.bonds[this.graphSel];
          const val = (document.getElementById('clk-ed-bond-rel')?.value || '').trim();
          if (b && val) {
            b.rel = val.slice(0, 12);
            Store.saveNow('修改关系标签', false);
            this.closeDialog();
            this.renderSheetBody();
            this.toast('关系标签已保存', 'save');
          }
        }
        else if (act === 'switch-persona-now') {
          const pn = actEl.getAttribute('data-persona');
          const r = await switchPersona(pn);
          this.toast(r.ok ? `已切换人设为「${pn}」` : `请在酒馆人设栏手动选择「${pn}」`, 'user');
          this.refreshAll();
        }
        else if (act === 'run-ai-forge') {
          const ch = getCurrentChar();
          const idea = (document.getElementById('clk-fg-idea')?.value || '').trim();
          this.toast('正在读取角色卡构思对手戏人设…', 'spark');
          const sys = '你是角色扮演人设设计师。请严格按以下 XML 标签输出：\n<name>2-4字人设名</name>\n<rel>4字关系定性</rel>\n<desc>60-120字鲜活人设描述</desc>\n<hook>一句带画面感的开场对手戏台词</hook>';
          const usr = `对面角色「${ch ? ch.name : '角色'}」设定：${shortTxt((ch && ch.raw && (ch.raw.description || ch.raw.personality)) || '', 450)}\n用户灵感词：${idea || '请自由构思最有戏剧张力的反差人设'}`;
          const res = await AI.ask('analysis', sys, usr, 450);
          if (!res.ok) return this.toast(res.error, 'settings', res.needConfig ? () => { this.closeDialog(); this.openSheet('settings'); } : null);
          document.getElementById('clk-fg-name').value = AI.pickTag(res.text, 'name') || '新马甲';
          document.getElementById('clk-fg-rel').value = AI.pickTag(res.text, 'rel') || '微妙张力';
          document.getElementById('clk-fg-desc').value = AI.pickTag(res.text, 'desc') || res.text;
          document.getElementById('clk-fg-hook').value = AI.pickTag(res.text, 'hook') || '';
          this.toast(`人设已由 ${res.engine} 生成，可微调后点保存！`, 'spark');
        }
        else if (act === 'save-forge') {
          const nm = (document.getElementById('clk-fg-name')?.value || '').trim();
          const rel = (document.getElementById('clk-fg-rel')?.value || '新羁绊').trim();
          const desc = (document.getElementById('clk-fg-desc')?.value || '').trim();
          const hook = (document.getElementById('clk-fg-hook')?.value || '').trim();
          if (!nm) return this.toast('请先填一个人设名字', 'edit');
          const col = PALETTE[(Object.keys(Store.data.customPersonas).length + 3) % PALETTE.length];
          Store.data.customPersonas[nm] = { name: nm, rel, desc, hook, color: col };
          const ch = getCurrentChar();
          if (ch) {
            const bucket = Store.getCharBucket(ch.key);
            bucket.bonds[nm] = { x: 164, y: 38, color: col, rel, deg: 76, tension: 82, subtext: desc || 'AI 定制对手戏新马甲' };
          }
          this.graphSel = nm;
          Store.saveNow('保存新马甲', true);
          this.closeDialog();
          if (actEl.getAttribute('data-open') === '1') {
            await TavernIO.startNewChatWithGreeting(hook || `（新马甲「${nm}」登场：${desc}）`, nm);
            TavernIO.ensureChatMetaUid();
          }
          this.refreshAll();
          this.toast(`新马甲「${nm}」已保存并加入关系画板！`, 'save');
        }
        else if (act === 'do-fork') {
          const mesId = Number(actEl.getAttribute('data-mesid'));
          const name = (document.getElementById('clk-fk-name')?.value || '').trim() || `IF #${mesId + 1}`;
          const persona = document.getElementById('clk-fk-persona')?.value || getCurrentPersonaName();
          const parentFile = getCurrentChatFile();
          const ch = getCurrentChar();
          this.closeDialog();
          this.toast('正在通过酒馆原生分支创建新岔路…', 'fork');
          const br = await TavernIO.createBranchAt(mesId);
          if (!br.ok) {
            return this.toast('当前壳未暴露自动分支接口，请用酒馆原生「创建分支」后插件会自动识别并收录', 'shield');
          }
          await new Promise((r) => setTimeout(r, 380));
          const newFile = br.file || getCurrentChatFile();
          if (ch && newFile) {
            const bucket = Store.getCharBucket(ch.key);
            bucket.lines[newFile] = Object.assign(bucket.lines[newFile] || {}, {
              uid: uidGen('chat'), file: newFile, name, tag: 'if',
              color: PALETTE[Object.keys(bucket.lines).length % PALETTE.length],
              parentKey: parentFile, forkAt: mesId + 1, persona,
              inIsland: true, hidden: false, posFloor: mesId, updatedAt: Date.now()
            });
            Store.saveNow('创建新岔路', true);
            if (persona !== getCurrentPersonaName()) await switchPersona(persona);
          }
          this.refreshAll();
          MesUI.scheduleEnhance();
          this.toast(`新岔路「${name}」已建好并落盘！`, 'check');
        }
        else if (act === 'run-fate-split') {
          const ch = getCurrentChar();
          const bucket = ch ? Store.getCharBucket(ch.key) : null;
          const aKey = document.getElementById('clk-fate-a')?.value;
          const bKey = document.getElementById('clk-fate-b')?.value;
          const txt = (document.getElementById('clk-fate-inp')?.value || '').trim();
          const out = document.getElementById('clk-fate-out');
          if (!bucket || !txt || !out) return this.toast('请输入要双投测试的台词', 'edit');
          const lA = bucket.lines[aKey], lB = bucket.lines[bKey];
          if (!lA || !lB) return this.toast('当前角色暂无可用聊天线，请先发一条消息', 'fork');
          out.innerHTML = `<div class="clk-card" style="grid-column:1/-1;text-align:center;color:var(--clk-tx2)">正在并行推演两条世界线的回应…</div>`;
          const runOne = (ln) => AI.ask(
            'story',
            `你是角色「${ch.name}」。当前处于世界线「${ln.name}」，对面玩家人设是「${ln.persona}」。请以鲜明贴合该关系的口吻回应（100字内）。`,
            `最近剧情：${ln.lastPreview || '初始阶段'}\n玩家说：${txt}`,
            320
          );
          const [rA, rB] = await Promise.all([runOne(lA), runOne(lB)]);
          const cardOf = (ln, res, tag) => `
            <div class="clk-card" style="margin:0">
              <div style="font-weight:700;font-size:12.5px">世界线 ${tag} · ${esc(ln.name)}</div>
              <div style="font-size:11px;color:var(--clk-tx2);margin-bottom:6px">人设：${esc(ln.persona)} · ${res.ok ? res.engine : '未连接 API'}</div>
              <div style="font-size:12px;line-height:1.55;padding:7px 9px;border-radius:10px;background:var(--clk-bg2)">${esc(res.ok ? res.text : res.error)}</div>
              <button class="clk-btn pri" style="width:100%;margin-top:8px" data-act="jump-line" data-line="${esc(ln.file)}">切入这条线继续玩</button>
            </div>
          `;
          out.innerHTML = cardOf(lA, rA, 'A') + cardOf(lB, rB, 'B');
        }
        else if (act === 'sel-tree') {
          const lk = actEl.getAttribute('data-line');
          this.treeSel = this.treeSel === lk ? '' : lk;
          this.renderSheetBody();
        }
        else if (act === 'refresh-chats') {
          await TavernIO.fetchCharChats(true);
          Store.saveNow('扫描聊天', false);
          this.renderSheetBody();
          this.toast('已重新扫描并同步当前角色全部聊天', 'refresh');
        }
        else if (act === 'set-main') {
          const ch = getCurrentChar();
          const lk = actEl.getAttribute('data-line');
          if (ch && lk) {
            Store.getCharBucket(ch.key).mainKey = lk;
            Store.saveNow('设为主线', true);
            this.refreshAll();
            this.toast('已设为当前角色主线', 'star');
          }
        }
        else if (act === 'toggle-island-line') {
          const ch = getCurrentChar();
          const lk = actEl.getAttribute('data-line');
          const ln = ch && Store.getCharBucket(ch.key).lines[lk];
          if (ln) { ln.inIsland = !ln.inIsland; Store.saveNow('切换胶囊固定', false); this.refreshAll(); }
        }
        else if (act === 'rename-line') {
          const ch = getCurrentChar();
          const lk = actEl.getAttribute('data-line');
          const ln = ch && Store.getCharBucket(ch.key).lines[lk];
          if (!ln) return;
          this.openDialog(`
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
              <div class="clk-serif" style="font-weight:700;font-size:15px">给时间线改名</div>
              <button class="clk-ibtn" data-act="close-dlg">${ico('x', 15)}</button>
            </div>
            <input class="clk-inp" id="clk-ed-line-name" value="${esc(ln.name)}" placeholder="输入新名称（最多24字）">
            <div style="display:flex;gap:8px;margin-top:10px">
              <button class="clk-btn" style="flex:1" data-act="close-dlg">取消</button>
              <button class="clk-btn pri" style="flex:1" data-act="do-rename-line" data-line="${esc(lk)}">${ico('save', 12)}<span>确认改名</span></button>
            </div>
          `);
        }
        else if (act === 'do-rename-line') {
          const ch = getCurrentChar();
          const lk = actEl.getAttribute('data-line');
          const ln = ch && Store.getCharBucket(ch.key).lines[lk];
          const val = (document.getElementById('clk-ed-line-name')?.value || '').trim();
          if (ln && val) {
            ln.name = val.slice(0, 24);
            Store.saveNow('改名', false);
            this.closeDialog();
            this.refreshAll();
            this.toast('已改名并保存', 'save');
          }
        }
        else if (act === 'attach-parent') {
          const ch = getCurrentChar();
          const lk = actEl.getAttribute('data-line');
          const bucket = ch && Store.getCharBucket(ch.key);
          const ln = bucket && bucket.lines[lk];
          if (!ln) return;
          const cands = Object.values(bucket.lines).filter((x) => x.file !== lk && !x.hidden);
          this.openDialog(`
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
              <div class="clk-serif" style="font-weight:700;font-size:15px">调整「${esc(shortTxt(ln.name, 10))}」的父线</div>
              <button class="clk-ibtn" data-act="close-dlg">${ico('x', 15)}</button>
            </div>
            <select class="clk-inp" id="clk-ed-parent-sel">
              <option value="">设为独立起点（无父线）</option>
              ${cands.map((x) => `<option value="${esc(x.file)}"${ln.parentKey === x.file ? ' selected' : ''}>挂靠在「${esc(x.name)}」下</option>`).join('')}
            </select>
            <div style="display:flex;gap:8px;margin-top:10px">
              <button class="clk-btn" style="flex:1" data-act="close-dlg">取消</button>
              <button class="clk-btn pri" style="flex:1" data-act="do-attach-parent" data-line="${esc(lk)}">${ico('link', 12)}<span>保存归属</span></button>
            </div>
          `);
        }
        else if (act === 'do-attach-parent') {
          const ch = getCurrentChar();
          const lk = actEl.getAttribute('data-line');
          const bucket = ch && Store.getCharBucket(ch.key);
          const ln = bucket && bucket.lines[lk];
          if (!ln) return;
          const val = document.getElementById('clk-ed-parent-sel')?.value || '';
          ln.parentKey = val;
          if (!val) ln.forkAt = null;
          Store.saveNow('调整分支归属', true);
          this.closeDialog();
          this.refreshAll();
          this.toast('分支归属已更新并保存', 'link');
        }
        else if (act === 'toggle-hide-line') {
          const ch = getCurrentChar();
          const lk = actEl.getAttribute('data-line');
          const ln = ch && Store.getCharBucket(ch.key).lines[lk];
          if (ln) { ln.hidden = !ln.hidden; Store.saveNow('收起/展开线路', false); this.refreshAll(); }
        }
        else if (act === 'set-theme') {
          Store.data.settings.theme = actEl.getAttribute('data-v');
          Store.saveNow('切换主题', false);
          this.refreshAll();
          this.toast('主题已切换并保存', 'save');
        }
        else if (act === 'set-tstyle') {
          Store.data.settings.triggerStyle = actEl.getAttribute('data-v');
          Store.saveNow('切换入口形态', false);
          this.refreshAll();
        }
        else if (act === 'toggle-set') {
          const k = actEl.getAttribute('data-k');
          if (k === 'perfMode') Store.data.settings.perfMode = Store.data.settings.perfMode === 'lite' ? 'smooth' : 'lite';
          else Store.data.settings[k] = !Store.data.settings[k];
          Store.saveNow('修改设置', false);
          this.refreshAll();
          MesUI.scheduleEnhance();
        }
        else if (act === 'reset-pos') {
          Store.data.settings.trigPos = { side: 'right', y: 240 };
          Store.data.settings.hudPos = { x: 14, y: 108 };
          Store.saveNow('重置位置', false);
          this.applyPositions();
          this.toast('浮窗坐标已归位', 'check');
        }
        else if (act === 'save-subapi') {
          Store.data.settings.subApi = {
            baseUrl: (document.getElementById('clk-sub-url')?.value || '').trim(),
            apiKey: (document.getElementById('clk-sub-key')?.value || '').trim(),
            model: (document.getElementById('clk-sub-model')?.value || '').trim()
          };
          Store.saveNow('保存副API配置', true);
          this.toast('副 API 配置已保存并备份', 'save');
        }
        else if (act === 'fetch-models') {
          Store.data.settings.subApi.baseUrl = (document.getElementById('clk-sub-url')?.value || '').trim();
          Store.data.settings.subApi.apiKey = (document.getElementById('clk-sub-key')?.value || '').trim();
          this.toast('正在拉取副 API 模型列表…', 'refresh');
          const r = await AI.fetchSubModels();
          if (!r.ok) return this.toast(r.error, 'shield');
          this.subModels = r.models;
          this.renderSheetBody();
          this.toast(`成功拉取 ${r.models.length} 个模型`, 'check');
        }
        else if (act === 'test-subapi') {
          Store.data.settings.subApi = {
            baseUrl: (document.getElementById('clk-sub-url')?.value || '').trim(),
            apiKey: (document.getElementById('clk-sub-key')?.value || '').trim(),
            model: (document.getElementById('clk-sub-model')?.value || '').trim()
          };
          this.toast('正在测试副 API 连通性…', 'spark');
          const r = await AI.callSubApi('请只回复两个字：连通', '测试', 20);
          this.toast(r.ok ? `副 API 连通正常：${shortTxt(r.text, 16)}` : `副 API 失败：${r.error}`, r.ok ? 'check' : 'shield');
        }
        else if (act === 'manual-snap') {
          Store.saveNow('手动快照备份', true);
          this.renderSheetBody();
          this.toast('已保存最新时光快照！', 'save');
        }
        else if (act === 'restore-snap') {
          if (Store.restoreSnapshot(actEl.getAttribute('data-sid'))) {
            this.refreshAll();
            this.toast('已成功回滚到所选历史快照！', 'history');
          }
        }
        else if (act === 'export-file') {
          const blob = new Blob([Store.exportJSON()], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `chalukou-backup-${new Date().toISOString().slice(0, 10)}.json`;
          a.click();
          setTimeout(() => URL.revokeObjectURL(url), 2000);
          this.toast('备份 JSON 文件已导出', 'download');
        }
        else if (act === 'copy-backup') {
          try {
            await navigator.clipboard.writeText(Store.exportJSON());
            this.toast('完整备份 JSON 已复制到剪贴板', 'copy');
          } catch (_) {
            this.toast('复制受限，请使用「导出备份文件」', 'shield');
          }
        }
        else if (act === 'import-file') {
          const inp = document.createElement('input');
          inp.type = 'file';
          inp.accept = '.json,application/json';
          inp.onchange = () => {
            const f = inp.files && inp.files[0];
            if (!f) return;
            const rd = new FileReader();
            rd.onload = () => {
              try {
                Store.importJSON(String(rd.result || ''));
                this.refreshAll();
                this.toast('备份导入成功！（导入前已自动留存恢复点）', 'check');
              } catch (err) {
                this.toast('导入失败：' + err.message, 'shield');
              }
            };
            rd.readAsText(f);
          };
          inp.click();
        }
        else if (act === 'reset-defaults') {
          Store.resetDefaults();
          this.refreshAll();
          this.toast('已恢复默认设置（线路与马甲数据已保留）', 'check');
        }
        else if (act === 'run-diag') {
          this.runDiagnostics();
        }
      });

      this.root.addEventListener('change', (e) => {
        if (e.target && e.target.id === 'clk-model-sel' && e.target.value) {
          const mi = document.getElementById('clk-sub-model');
          if (mi) mi.value = e.target.value;
          Store.data.settings.subApi.model = e.target.value;
          Store.saveNow('选择模型', false);
        }
      });
    }
  };

  /* ==========================================================================
   * 10. 酒馆事件挂载与幂等安全初始化
   * ========================================================================== */
  function bindTavernEvents() {
    const { eventSource, event_types } = clkCtx();
    if (!eventSource || !event_types) return;

    const safeOn = (evName, fn) => {
      if (event_types[evName]) {
        try { eventSource.on(event_types[evName], fn); } catch (_) {}
      }
    };

    safeOn('CHAT_CHANGED', () => Nav.onChatChanged());
    safeOn('MESSAGE_RECEIVED', () => { TavernIO.ensureChatMetaUid(); MesUI.scheduleEnhance(); UI.renderHud(); });
    safeOn('MESSAGE_SENT', () => { TavernIO.ensureChatMetaUid(); MesUI.scheduleEnhance(); UI.renderHud(); });
    safeOn('CHARACTER_MESSAGE_RENDERED', () => MesUI.scheduleEnhance());
    safeOn('USER_MESSAGE_RENDERED', () => MesUI.scheduleEnhance());
    safeOn('MESSAGE_UPDATED', () => MesUI.scheduleEnhance());
    safeOn('SETTINGS_UPDATED', () => { if (UI.root) ThemeSync.apply(UI.root); });

    safeOn('CHAT_COMPLETION_PROMPT_READY', (eventData) => {
      try {
        if (!Store.data.settings.injectCustomPersona) return;
        if (!eventData || !Array.isArray(eventData.chat)) return;
        const ch = getCurrentChar();
        const file = getCurrentChatFile();
        if (!ch || !file) return;
        const ln = Store.getCharBucket(ch.key).lines[file];
        const cp = ln && ln.persona && Store.data.customPersonas[ln.persona];
        if (!cp || !cp.desc) return;
        eventData.chat.splice(0, 0, {
          role: 'system',
          content: `[当前分支玩家马甲设定] 玩家在本时间线扮演「${cp.name}」（关系：${cp.rel || '特别'}）：${cp.desc}`
        });
      } catch (e) {
        console.warn('[Chalukou] prompt inject warn:', e);
      }
    });
  }

  let initDone = false;
  function init() {
    if (initDone) return;
    initDone = true;
    try {
      Store.load();
      TavernIO.ensureChatMetaUid();
      UI.mount();
      bindTavernEvents();
      MesUI.attachObserver();
      MesUI.scheduleEnhance();
      TavernIO.fetchCharChats(false).then(() => {
        TavernIO.ensureChatMetaUid();
        UI.refreshAll();
        MesUI.scheduleEnhance();
      }).catch(() => {});
      window.ChalukouPlugin = {
        version: PLUGIN_VERSION,
        open: (t) => UI.openSheet(t),
        save: () => Store.saveNow('API保存', true),
        diag: () => UI.runDiagnostics(),
        syncTheme: () => ThemeSync.apply(UI.root)
      };
      console.info(`[Chalukou] v${PLUGIN_VERSION} ready.`);
    } catch (e) {
      console.warn('[Chalukou] init error:', e);
    }
  }

  try {
    const { eventSource, event_types } = clkCtx();
    if (eventSource && event_types && event_types.APP_READY) {
      eventSource.on(event_types.APP_READY, init);
    }
  } catch (_) {}

  const t0 = Date.now();
  const iv = setInterval(() => {
    const ok = !!(window.extension_settings || window.SillyTavern || document.getElementById('chat'));
    if (ok || Date.now() - t0 > 3500) {
      clearInterval(iv);
      init();
    }
  }, 250);
})();
