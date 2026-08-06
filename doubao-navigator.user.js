// ==UserScript==
// @name         豆包对话导航条
// @name:zh-CN   豆包对话导航条
// @name:en      Doubao Chat Navigator
// @namespace    https://github.com/zych2023/doubao-navigator
// @version      1.2.0
// @description  在豆包网页版对话右侧添加 pill 导航条，悬停预览问题内容，点击快速跳转到对应提问位置。类似 ChatGPT 的对话导航功能。
// @description:zh-CN 在豆包网页版对话右侧添加 pill 导航条，悬停预览问题内容，点击快速跳转到对应提问位置。类似 ChatGPT 的对话导航功能。
// @description:en Add pill-shaped navigation dots to Doubao web chat. Hover to preview questions, click to jump. Similar to ChatGPT's conversation navigation.
// @author       zuoye
// @license      MIT
// @match        https://www.doubao.com/chat*
// @icon         https://www.doubao.com/favicon.ico
// @grant        none
// @run-at       document-end
// @supportURL   https://github.com/zych2023/doubao-navigator/issues
// ==/UserScript==

(function () {
  'use strict';

  // ========== 配置 ==========
  const CONFIG = {
    pillWidth: '20px',
    pillHeight: '5px',
    pillRadius: '3px',
    pillGap: '6px',
    pillColor: '#cbd5e1',
    pillActiveColor: '#3b82f6',
    pillHoverColor: '#60a5fa',
    barWidth: '34px',
    barBg: 'transparent',
    tooltipMaxChars: 25,
    tooltipBg: '#1f2937',
    tooltipColor: '#f3f4f6',
    tooltipFontSize: '12px',
    offsetFromRight: '8px',
    scrollBehavior: 'instant',
    hideBelowWidth: 768,
    // 虚拟列表滚动容器选择器
    scrollerSelector: '.scroller',
    // 消息行选择器
    rowSelector: '.v_list_row',
    // 用户消息特征：flex 容器中有 justify-end 表示右对齐（用户消息）
    userMarker: 'justify-end',
    // 消息项选择器
    itemSelector: '.inner-item-BjaxFt',
  };

  // ========== 状态 ==========
  let userMessages = [];
  let pills = [];
  let barEl = null;
  let tooltipEl = null;
  let scroller = null;
  let currentActiveIndex = -1;
  let observer = null;
  let scrollTimer = null;
  let initRetries = 0;
  const MAX_RETRIES = 30;

  // ========== 工具函数 ==========

  /** 截断文本 */
  function truncate(text, maxLen) {
    const cleaned = text.replace(/\s+/g, ' ').trim();
    if (!cleaned || cleaned.length <= maxLen) return cleaned;
    return cleaned.slice(0, maxLen) + '...';
  }

  /** 从消息元素中提取用户问题文本 */
  function extractText(el) {
    const clone = el.cloneNode(true);
    clone.querySelectorAll('button, [role="button"], svg, img, [class*="icon"], [class*="toolbar"], [class*="toolBar"]').forEach(n => n.remove());
    return clone.textContent || '';
  }

  // ========== 核心：查找用户消息 ==========

  /** 找到滚动容器 */
  function findScroller() {
    return document.querySelector(CONFIG.scrollerSelector);
  }

  /** 找到所有用户消息 — 通过 flex-row + justify-end 特征识别 */
  function findUserMessages() {
    if (!scroller) return [];

    const rows = scroller.querySelectorAll(CONFIG.rowSelector);
    const result = [];

    rows.forEach(row => {
      // 精确匹配：flex-row + justify-end = 用户消息（右对齐）
      // 排除 flex-col + justify-end = AI 回复尾部
      const userBubble = row.querySelector('[class*="flex-row"][class*="justify-end"]');
      if (!userBubble) return;

      // 找到消息内容元素
      const item = row.querySelector(CONFIG.itemSelector);
      if (!item) return;

      // 用 .v_list_row 作为滚动目标
      result.push(row);
    });

    return result;
  }

  // ========== 导航条构建 ==========

  function createTooltip() {
    const el = document.createElement('div');
    el.id = 'doubao-nav-tooltip';
    Object.assign(el.style, {
      position: 'fixed',
      zIndex: '99999',
      background: CONFIG.tooltipBg,
      color: CONFIG.tooltipColor,
      padding: '6px 12px',
      borderRadius: '8px',
      fontSize: CONFIG.tooltipFontSize,
      lineHeight: '1.4',
      maxWidth: '220px',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
      pointerEvents: 'none',
      opacity: '0',
      transition: 'opacity 0.15s ease',
      fontFamily: 'system-ui, -apple-system, sans-serif',
    });
    document.body.appendChild(el);
    return el;
  }

  function createNavBar() {
    const el = document.createElement('div');
    el.id = 'doubao-nav-bar';
    Object.assign(el.style, {
      position: 'fixed',
      right: CONFIG.offsetFromRight,
      top: '50%',
      transform: 'translateY(-50%)',
      width: CONFIG.barWidth,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: CONFIG.pillGap,
      zIndex: '99998',
      padding: '8px 4px',
      background: CONFIG.barBg,
      borderRadius: '12px',
    });

    const style = document.createElement('style');
    style.textContent = `
      @media (max-width: ${CONFIG.hideBelowWidth}px) {
        #doubao-nav-bar { display: none !important; }
      }
    `;
    document.head.appendChild(style);
    document.body.appendChild(el);
    return el;
  }

  function createPill(index) {
    const btn = document.createElement('div');
    btn.className = 'doubao-nav-pill';
    btn.dataset.index = index;
    Object.assign(btn.style, {
      width: CONFIG.pillWidth,
      height: CONFIG.pillHeight,
      borderRadius: CONFIG.pillRadius,
      backgroundColor: CONFIG.pillColor,
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      flexShrink: '0',
    });

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      scrollToQuestion(index);
    });

    btn.addEventListener('mouseenter', () => {
      btn.style.backgroundColor = CONFIG.pillHoverColor;
      btn.style.width = '28px';
      showTooltip(index);
    });

    btn.addEventListener('mouseleave', () => {
      if (currentActiveIndex !== index) {
        btn.style.backgroundColor = CONFIG.pillColor;
        btn.style.width = CONFIG.pillWidth;
      }
      hideTooltip();
    });

    return btn;
  }

  function showTooltip(index) {
    if (!tooltipEl || index < 0 || index >= userMessages.length) return;

    const text = extractText(userMessages[index]);
    if (!text) return;

    tooltipEl.textContent = truncate(text, CONFIG.tooltipMaxChars);

    const pillRect = pills[index].getBoundingClientRect();
    tooltipEl.style.left = (pillRect.left - 230) + 'px';
    tooltipEl.style.top = (pillRect.top + pillRect.height / 2) + 'px';
    tooltipEl.style.transform = 'translateY(-50%)';
    tooltipEl.style.opacity = '1';
  }

  function hideTooltip() {
    if (tooltipEl) tooltipEl.style.opacity = '0';
  }

  function scrollToQuestion(index) {
    if (index < 0 || index >= userMessages.length) return;
    const el = userMessages[index];
    el.scrollIntoView({ behavior: CONFIG.scrollBehavior, block: 'start' });
    updateActivePill(index);
  }

  function updateActivePill(index) {
    if (index === currentActiveIndex) return;
    currentActiveIndex = index;

    pills.forEach((pill, i) => {
      if (i === index) {
        pill.style.backgroundColor = CONFIG.pillActiveColor;
        pill.style.width = '28px';
      } else {
        pill.style.backgroundColor = CONFIG.pillColor;
        pill.style.width = CONFIG.pillWidth;
      }
    });
  }

  function rebuildPills() {
    pills.forEach(p => p.remove());
    pills = [];

    userMessages.forEach((_, i) => {
      const pill = createPill(i);
      barEl.appendChild(pill);
      pills.push(pill);
    });

    if (userMessages.length > 0 && currentActiveIndex < 0) {
      updateActivePill(0);
    }
  }

  function refresh() {
    const newScroller = findScroller();
    if (newScroller !== scroller) {
      scroller = newScroller;
      if (scroller) {
        scroller.addEventListener('scroll', onScroll, { passive: true });
      }
    }
    const newMessages = findUserMessages();
    if (newMessages.length !== userMessages.length) {
      userMessages = newMessages;
      rebuildPills();
    } else {
      // 即使数量没变，内容可能变了（虚拟列表复用）
      userMessages = newMessages;
    }
    detectVisibleQuestion();
  }

  // ========== 滚动监听 ==========

  function detectVisibleQuestion() {
    if (userMessages.length === 0) return;

    const scrollerRect = scroller ? scroller.getBoundingClientRect() : { top: 0 };
    const viewportTop = scrollerRect.top + 100;

    let closestIndex = 0;
    let closestDistance = Infinity;

    userMessages.forEach((el, i) => {
      const rect = el.getBoundingClientRect();
      const distance = Math.abs(rect.top - viewportTop);
      if (distance < closestDistance) {
        closestDistance = distance;
        closestIndex = i;
      }
    });

    updateActivePill(closestIndex);
  }

  function onScroll() {
    if (scrollTimer) return;
    scrollTimer = requestAnimationFrame(() => {
      detectVisibleQuestion();
      scrollTimer = null;
    });
  }

  // ========== DOM 监听 ==========

  function setupObserver() {
    if (observer) observer.disconnect();

    let debounceTimer = null;

    observer = new MutationObserver((mutations) => {
      // 检查 scroller 是否被移除了
      if (scroller && !document.contains(scroller)) {
        console.log('[豆包导航条] scroller 已移除，准备重建...');
        handleScrollerGone();
        return;
      }

      // 防抖：大量 DOM 变化时只处理最后一次
      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        // 先确认 scroller 还在
        if (!scroller || !document.contains(scroller)) {
          handleScrollerGone();
          return;
        }
        const newMessages = findUserMessages();
        if (newMessages.length !== userMessages.length) {
          userMessages = newMessages;
          rebuildPills();
          detectVisibleQuestion();
        }
      }, 300);
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });
  }

  /** scroller 被销毁（切换对话时 DOM 整体替换） */
  function handleScrollerGone() {
    // 清理旧状态
    if (scroller) {
      scroller.removeEventListener('scroll', onScroll);
      scroller = null;
    }
    // 保留旧 pills 的视觉效果，避免闪烁，等新消息就绪再替换
    userMessages = [];
    currentActiveIndex = -1;
    initRetries = 0;

    // 快速轮询等待新 scroller + 新消息
    waitForNewScroller();
  }

  function waitForNewScroller() {
    initRetries++;
    if (initRetries > 60) {
      console.warn('[豆包导航条] ✗ 等待新对话超时，请刷新页面');
      return;
    }

    const newScroller = findScroller();
    if (newScroller && document.contains(newScroller)) {
      // 新 scroller 就位，检查消息是否加载
      scroller = newScroller;
      scroller.addEventListener('scroll', onScroll, { passive: true });

      const newMessages = findUserMessages();
      if (newMessages.length > 0) {
        userMessages = newMessages;
        rebuildPills();
        detectVisibleQuestion();
        console.log(`[豆包导航条] ✓ 切换完成 | ${userMessages.length} 个提问`);
        return;
      }
      // scroller 有了但消息还没渲染，继续等
    }

    setTimeout(waitForNewScroller, 200);
  }

  // ========== 路由监听（兜底） ==========

  let currentPath = location.pathname + location.search;

  function onRouteChange() {
    const newPath = location.pathname + location.search;
    if (newPath === currentPath) return;
    currentPath = newPath;
    // 路由变了，scroller 大概率也会变，MutationObserver 会处理的
    // 这里不做额外操作，避免和 handleScrollerGone 冲突
  }

  const _pushState = history.pushState;
  history.pushState = function () {
    _pushState.apply(this, arguments);
    onRouteChange();
  };
  const _replaceState = history.replaceState;
  history.replaceState = function () {
    _replaceState.apply(this, arguments);
    onRouteChange();
  };
  window.addEventListener('popstate', onRouteChange);

  // ========== 初始化 ==========

  function init() {
    if (document.getElementById('doubao-nav-bar')) return;

    scroller = findScroller();
    if (!scroller) {
      retry('等待滚动容器...');
      return;
    }

    userMessages = findUserMessages();
    if (userMessages.length === 0) {
      retry('等待消息加载...');
      return;
    }

    tooltipEl = tooltipEl || createTooltip();
    barEl = barEl || createNavBar();
    rebuildPills();

    scroller.addEventListener('scroll', onScroll, { passive: true });
    setupObserver();
    detectVisibleQuestion();

    console.log(`[豆包导航条] ✓ 已启动 | ${userMessages.length} 个提问 | 容器: .${scroller.className.split(' ')[0]}`);
  }

  function retry(msg) {
    initRetries++;
    if (initRetries > MAX_RETRIES) {
      console.warn('[豆包导航条] ✗ 初始化超时，请刷新页面重试');
      return;
    }
    if (initRetries <= 3 || initRetries % 5 === 0) {
      console.log(`[豆包导航条] ${msg} (${initRetries}/${MAX_RETRIES})`);
    }
    setTimeout(init, 1000);
  }

  // ========== 启动 ==========

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(init, 1500));
  } else {
    setTimeout(init, 1500);
  }

  // 暴露调试 API
  window.__doubaoNavigator = {
    refresh,
    scrollToQuestion,
    getState: () => ({
      questionCount: userMessages.length,
      pillCount: pills.length,
      currentActiveIndex,
      scroller: scroller ? scroller.className : null,
      userMessages,
    }),
    CONFIG,
  };
})();
