(() => {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ========================================================================
     1. Sticky Header Scroll State & Active Nav Highlighting
     ======================================================================== */
  const sitebar = document.getElementById("sitebar");
  if (sitebar && !sitebar.classList.contains("always-ruled")) {
    const onScroll = () => {
      sitebar.classList.toggle("scrolled", window.scrollY > 24);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  const navLinks = Array.from(document.querySelectorAll(".sh-nav a[href^='#']"));
  if (navLinks.length) {
    const sections = navLinks
      .map((a) => document.querySelector(a.getAttribute("href")))
      .filter(Boolean);

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = "#" + entry.target.id;
            navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === id));
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    sections.forEach((sec) => io.observe(sec));
  }

  /* ========================================================================
     2. Hero Rotating Serif Statements with Circular Countdown Fuse Ring
     ======================================================================== */
  const HERO_QUOTES = [
    {
      text: "“复盘是把零散经验沉淀为可迁移方法论的唯一路径，而亲手做出工具，是验证思考最好的方式。”",
      attr: "创新研习社 · 产品实践与 AI 工具实验"
    },
    {
      text: "“好的产品不始于功能堆砌，而始于对真实业务场景的灵魂七问。”",
      attr: "摘自《关于 B 端产品开发项目的复盘思考》 · 2024"
    },
    {
      text: "“在多模态与语音合成快速演进的时代，我更喜欢把前沿模型做成随手可用的小实验室。”",
      attr: "MiMo TTS Studio · Multimodal Arena · RedNote Engine"
    },
    {
      text: "“数据本身不会说话，唯有带着清晰框架去对比与控制变量，才能看见业务真正的脉络。”",
      attr: "摘自《数据分析：三步搭建基础分析框架》"
    },
    {
      text: "“从 B 端 SCRM 与零售数字化，到 3D 解剖可视化与 AI 应用——持续构建，持续记录。”",
      attr: "vinstar1.github.io · 2017 — 2026"
    }
  ];

  const heroQuoteEl = document.getElementById("hero-quote");
  const heroAttrEl = document.getElementById("hero-attr");
  const heroCounterEl = document.getElementById("hero-counter");
  const fuseProgress = document.getElementById("fuse-progress");
  const pauseBtn = document.getElementById("hero-pause");
  const prevBtn = document.getElementById("hero-prev");
  const nextBtn = document.getElementById("hero-next");

  if (heroQuoteEl && heroAttrEl && fuseProgress) {
    const DURATION = 6500;
    const RADIUS = 14;
    const CIRC = 2 * Math.PI * RADIUS;
    fuseProgress.style.strokeDasharray = `${CIRC}`;
    fuseProgress.style.strokeDashoffset = "0";

    let idx = 0;
    let paused = reducedMotion;
    let elapsed = 0;
    let lastTs = performance.now();

    const renderQuote = (nextIndex, animate = true) => {
      idx = (nextIndex + HERO_QUOTES.length) % HERO_QUOTES.length;
      const item = HERO_QUOTES[idx];
      if (!animate) {
        heroQuoteEl.textContent = item.text;
        heroAttrEl.textContent = item.attr;
        heroCounterEl.textContent = `${idx + 1} / ${HERO_QUOTES.length}`;
        return;
      }
      heroQuoteEl.classList.add("is-fading");
      heroAttrEl.classList.add("is-fading");
      window.setTimeout(() => {
        heroQuoteEl.textContent = item.text;
        heroAttrEl.textContent = item.attr;
        heroCounterEl.textContent = `${idx + 1} / ${HERO_QUOTES.length}`;
        heroQuoteEl.classList.remove("is-fading");
        heroAttrEl.classList.remove("is-fading");
      }, 240);
    };

    const updatePauseIcon = () => {
      if (!pauseBtn) return;
      pauseBtn.setAttribute("aria-label", paused ? "继续轮播" : "暂停轮播");
      const icon = pauseBtn.querySelector(".fuse-icon");
      if (icon) {
        icon.innerHTML = paused
          ? '<polygon points="13,11 21,16 13,21" fill="currentColor"></polygon>'
          : '<rect x="12.5" y="11" width="2.2" height="10" rx="1" fill="currentColor"></rect><rect x="17.3" y="11" width="2.2" height="10" rx="1" fill="currentColor"></rect>';
      }
    };

    renderQuote(0, false);
    updatePauseIcon();

    if (pauseBtn) {
      pauseBtn.addEventListener("click", () => {
        paused = !paused;
        lastTs = performance.now();
        updatePauseIcon();
      });
    }
    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        elapsed = 0;
        renderQuote(idx - 1);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        elapsed = 0;
        renderQuote(idx + 1);
      });
    }

    const tick = (now) => {
      const dt = Math.min(now - lastTs, 120);
      lastTs = now;
      if (!paused) {
        elapsed += dt;
        const pct = Math.min(elapsed / DURATION, 1);
        fuseProgress.style.strokeDashoffset = `${CIRC * pct}`;
        if (elapsed >= DURATION) {
          elapsed = 0;
          renderQuote(idx + 1);
        }
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /* ========================================================================
     3. Reusable Stacked Card Deck (.deck)
     ======================================================================== */
  function initDeck(config) {
    const root = document.getElementById(config.id);
    if (!root) return;
    const card = root.querySelector(".deck-card");
    const tagEl = root.querySelector("[data-deck-tag]");
    const accentEl = root.querySelector("[data-deck-accent]");
    const quoteEl = root.querySelector("[data-deck-quote]");
    const subEl = root.querySelector("[data-deck-sub]");
    const metaEl = root.querySelector("[data-deck-meta]");
    const linkEl = root.querySelector("[data-deck-link]");
    const dotsWrap = root.querySelector(".deck-dots");
    const prev = root.querySelector("[data-deck-prev]");
    const next = root.querySelector("[data-deck-next]");

    let current = 0;
    const items = config.items;

    dotsWrap.innerHTML = items
      .map((_, i) => `<button type="button" class="deck-dot" aria-label="切换到第 ${i + 1} 项" data-idx="${i}"></button>`)
      .join("");
    const dots = Array.from(dotsWrap.querySelectorAll(".deck-dot"));

    const render = (i) => {
      current = (i + items.length) % items.length;
      const item = items[current];
      if (tagEl) tagEl.textContent = item.tag;
      if (accentEl) {
        accentEl.className = "deck-dot-accent" + (item.accent ? ` is-${item.accent}` : "");
      }
      if (quoteEl) quoteEl.textContent = item.title;
      if (subEl) subEl.textContent = item.desc;
      if (metaEl) metaEl.textContent = item.meta;
      if (linkEl) {
        if (item.href) {
          linkEl.href = item.href;
          linkEl.textContent = item.cta || "查看详情 ↗";
          linkEl.style.display = "inline";
          if (item.external) {
            linkEl.target = "_blank";
            linkEl.rel = "noopener";
          } else {
            linkEl.removeAttribute("target");
            linkEl.removeAttribute("rel");
          }
        } else {
          linkEl.style.display = "none";
        }
      }
      dots.forEach((d, idx) => d.classList.toggle("is-active", idx === current));
      if (typeof config.onChange === "function") {
        config.onChange(current, item);
      }
    };

    card.addEventListener("click", (e) => {
      if (e.target.closest("a")) return;
      render(current + 1);
    });
    if (prev) prev.addEventListener("click", () => render(current - 1));
    if (next) next.addEventListener("click", () => render(current + 1));
    dotsWrap.addEventListener("click", (e) => {
      const btn = e.target.closest(".deck-dot");
      if (btn) render(Number(btn.dataset.idx));
    });

    render(0);
  }

  let activeWorkIdx = 0;
  initDeck({
    id: "works-deck",
    items: [
      {
        tag: "2026 · AI 内容工具",
        accent: "green",
        title: "小红书爆款封面生成引擎",
        desc: "面向内容创作者的视觉封面工作台，一键切换多种编辑风格排版与配色，实时导出高清封面图。",
        meta: "HTML5 Canvas · 即开即用",
        href: "/custom_pages/rednote.html",
        cta: "打开工具 ↗"
      },
      {
        tag: "2026 · 语音合成实验室",
        accent: "blue",
        title: "Xiaomi MiMo V2.5 多模型对比试听",
        desc: "支持预置精品音色、文本设计音色与风格调节，一次生成两路语音并排对比试听。",
        meta: "TTS · 多模型对比",
        href: "/2026/03/19/2026-03-19-xiaomi-mimo-tts-studio/",
        cta: "进入实验室 ↗"
      },
      {
        tag: "2026 · 3D 可视化",
        accent: "purple",
        title: "MFU 人体筋膜与穴位 3D 交互检索平台",
        desc: "基于 Three.js 渲染高精度肌肉 3D 模型，实现点击肌肉定位解剖数据与搜索穴位自动聚焦的双向联动。",
        meta: "Three.js · GLB · 100+ 穴位库",
        href: "/MFU230306/",
        cta: "体验 3D 平台 ↗"
      },
      {
        tag: "2026 · 多模态评测",
        accent: "blue",
        title: "Multimodal Arena 多模态大模型对比",
        desc: "支持上传图片、视频或 PDF，并排调用多个多模态大模型，使用统一 Prompt 直观评测识别与理解能力。",
        meta: "Vision · Video · PDF",
        href: "/custom_pages/Multimodal%20Arena.html",
        cta: "进入对比台 ↗"
      },
      {
        tag: "2025 · 交互式诊断",
        accent: "green",
        title: "Life Compass AI 人生罗盘",
        desc: "通过结构化问卷梳理人生阶段、痛点与愿景，生成包含现状诊断、破局三策与五年推演的报告。",
        meta: "AI 交互工具 · Markdown 报告",
        href: "/custom_pages/life-compass.html",
        cta: "启动罗盘 ↗"
      }
    ],
    onChange(i) {
      activeWorkIdx = i;
    }
  });

  initDeck({
    id: "notes-deck",
    items: [
      {
        tag: "产品复盘 · 2024",
        accent: "green",
        title: "“如果只是不停地做计划、执行计划，缺少了复盘，就很容易陷入一种低效的忙碌。”",
        desc: "复盘是 PDCA 戴明环中最关键的一环，帮助团队把零散实践提炼为可迁移的解决问题能力。",
        meta: "《关于 B 端产品开发项目的复盘思考》",
        href: "article.html?id=b-end-product-retrospective",
        cta: "阅读全文 →"
      },
      {
        tag: "需求分析 · 2024",
        accent: "blue",
        title: "“无论谁提出需求，都要先共同回答灵魂七问：落地场景、业务目标、使用主体、验证方式与配套运营。”",
        desc: "清晰回答这七个问题，才能让产品研发真正聚焦在解决核心业务问题上，而非制造无人使用的功能。",
        meta: "《关于 B 端产品开发项目的复盘思考》",
        href: "article.html?id=b-end-product-retrospective",
        cta: "阅读全文 →"
      },
      {
        tag: "零售数字化 · 2024",
        accent: "green",
        title: "“企业微信的真正价值不在于把客户拉进群，而在于打通会员体系、导购赋能与长期留存闭环。”",
        desc: "结合传统零售数字化转型实践，拆解从触点建设、标签体系到运营 SOP 的完整落地路径。",
        meta: "《零售行业数字化升级：企业微信实践干货》",
        href: "article.html?id=retail-wecom-digital-transformation",
        cta: "阅读全文 →"
      },
      {
        tag: "数据分析 · 2019",
        accent: "purple",
        title: "“单独看一个数字毫无意义；只有放在对比与控制变量的坐标系里，异常与机会才会浮现。”",
        desc: "详解对比分析法与控制变量法在日常产品与运营诊断中的实操逻辑。",
        meta: "《数据分析：详解 2 种常见的分析方法》",
        href: "article.html?id=data-analysis-two-methods",
        cta: "阅读全文 →"
      }
    ]
  });

  /* ========================================================================
     4. Load & Filter Articles from data/articles.json
     ======================================================================== */
  const articleListEl = document.getElementById("article-list");
  const filterWrapEl = document.getElementById("article-filters");

  if (articleListEl && filterWrapEl) {
    fetch("data/articles.json")
      .then((res) => res.json())
      .then((articles) => {
        const categories = ["全部", ...Array.from(new Set(articles.map((a) => a.category)))];
        let activeCat = "全部";

        const renderFilters = () => {
          filterWrapEl.innerHTML = categories
            .map((cat) => {
              const count = cat === "全部" ? articles.length : articles.filter((a) => a.category === cat).length;
              return `<button type="button" class="filter-pill${cat === activeCat ? " is-active" : ""}" data-cat="${cat}">${cat} (${count})</button>`;
            })
            .join("");
        };

        const renderList = () => {
          const list = activeCat === "全部" ? articles : articles.filter((a) => a.category === activeCat);
          articleListEl.innerHTML = list
            .map(
              (a) => `
              <a class="article-item" href="article.html?id=${encodeURIComponent(a.id)}">
                <span class="article-date">${a.date}</span>
                <div>
                  <h3 class="article-main-title">${a.title}</h3>
                  <p class="article-excerpt">${a.excerpt}</p>
                  <div class="article-tags">
                    <span class="article-cat">${a.category}</span>
                    <span>约 ${a.readMinutes} 分钟阅读</span>
                    <span>·</span>
                    <span>${a.charCount.toLocaleString()} 字</span>
                  </div>
                </div>
                <span class="article-read-cta">阅读 →</span>
              </a>`
            )
            .join("");
        };

        filterWrapEl.addEventListener("click", (e) => {
          const btn = e.target.closest(".filter-pill");
          if (!btn) return;
          activeCat = btn.dataset.cat;
          renderFilters();
          renderList();
        });

        renderFilters();
        renderList();
      })
      .catch(() => {
        articleListEl.innerHTML = `<p style="padding: 24px 0; color: var(--ink-2);">文章数据加载失败，请稍后刷新重试，或直接访问 <a href="https://www.woshipm.com/u/168852" target="_blank" rel="noopener" style="text-decoration: underline;">人人都是产品经理专栏</a>。</p>`;
      });
  }

  /* ========================================================================
     5. Generative Anthropic-Style Stipple-Dot Editorial Canvases
     ======================================================================== */
  function setupCanvas(canvas, drawFn) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let w = 0;
    let h = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let visible = true;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reducedMotion) drawFn(ctx, w, h, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const io = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true;
    });
    io.observe(canvas);

    if (reducedMotion) {
      drawFn(ctx, w, h, 0);
      return;
    }

    const loop = (t) => {
      if (visible && w > 0 && h > 0) {
        drawFn(ctx, w, h, t * 0.001);
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  // Deterministic pseudo-random helper
  const seeded = (seed) => {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  };

  // A. Hero Ambient Stipple Horizon
  const heroCanvas = document.getElementById("hero-canvas");
  if (heroCanvas) {
    const rand = seeded(42);
    const pts = Array.from({ length: 120 }, () => ({
      x: rand(),
      y: rand(),
      r: 0.9 + rand() * 1.4,
      phase: rand() * Math.PI * 2,
      speed: 0.25 + rand() * 0.4,
      color: rand() < 0.14 ? "#05825a" : rand() < 0.24 ? "#1257d4" : "#b0aea5"
    }));
    setupCanvas(heroCanvas, (ctx, w, h, t) => {
      ctx.clearRect(0, 0, w, h);
      for (const p of pts) {
        // Keep center quote area quiet and legible
        const dx = p.x - 0.5;
        const dy = p.y - 0.48;
        const dist = Math.hypot(dx * 1.15, dy * 1.5);
        if (dist < 0.34) continue;
        const px = p.x * w + Math.sin(t * p.speed + p.phase) * 8;
        const py = p.y * h + Math.cos(t * p.speed * 0.8 + p.phase) * 6;
        ctx.globalAlpha = Math.min(0.42, (dist - 0.34) * 0.9);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(px, py, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    });
  }

  // B. Section 01 Stipple Constellation / Interactive Works Matrix
  const worksCanvas = document.getElementById("works-canvas");
  if (worksCanvas) {
    const rand = seeded(108);
    const bgDots = Array.from({ length: 240 }, () => ({
      x: 0.08 + rand() * 0.84,
      y: 0.12 + rand() * 0.76,
      r: 0.8 + rand() * 1.1
    }));
    const nodes = [
      { x: 0.24, y: 0.30, label: "RedNote Engine", color: "#05825a" },
      { x: 0.68, y: 0.24, label: "MiMo TTS", color: "#1257d4" },
      { x: 0.76, y: 0.58, label: "MFU 3D Anatomy", color: "#a42ea3" },
      { x: 0.44, y: 0.54, label: "Multimodal Arena", color: "#1257d4" },
      { x: 0.28, y: 0.72, label: "Life Compass", color: "#05825a" }
    ];
    setupCanvas(worksCanvas, (ctx, w, h, t) => {
      ctx.clearRect(0, 0, w, h);

      // Subtle background stipple field
      ctx.fillStyle = "rgba(20, 20, 19, 0.11)";
      for (const d of bgDots) {
        ctx.beginPath();
        ctx.arc(d.x * w, d.y * h, d.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Delicate editorial hairline axes
      ctx.strokeStyle = "#e3e0d5";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(w * 0.1, h * 0.82);
      ctx.lineTo(w * 0.9, h * 0.82);
      ctx.stroke();

      // Stippled connecting arcs between nodes
      for (let i = 0; i < nodes.length - 1; i++) {
        const a = nodes[i];
        const b = nodes[i + 1];
        const steps = 26;
        for (let s = 1; s < steps; s++) {
          const u = s / steps;
          const x = (a.x + (b.x - a.x) * u) * w;
          const y = (a.y + (b.y - a.y) * u) * h - Math.sin(u * Math.PI) * 14;
          ctx.fillStyle = i === activeWorkIdx || i + 1 === activeWorkIdx ? "rgba(18, 87, 212, 0.45)" : "rgba(20, 20, 19, 0.18)";
          ctx.beginPath();
          ctx.arc(x, y, 1.15, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Vertical drop lines + concentric stipple clusters for each project node
      nodes.forEach((n, idx) => {
        const cx = n.x * w;
        const cy = n.y * h + Math.sin(t * 1.1 + idx) * 3;
        const isActive = idx === activeWorkIdx;

        // Vertical hairline to baseline
        ctx.strokeStyle = isActive ? n.color : "rgba(20, 20, 19, 0.16)";
        ctx.lineWidth = isActive ? 1.4 : 1;
        ctx.beginPath();
        ctx.moveTo(cx, cy + 12);
        ctx.lineTo(cx, h * 0.82);
        ctx.stroke();

        // Stipple halo around node
        const ringCount = isActive ? 22 : 12;
        const ringR = isActive ? 18 + Math.sin(t * 2) * 2 : 12;
        ctx.fillStyle = n.color;
        ctx.globalAlpha = isActive ? 0.55 : 0.25;
        for (let k = 0; k < ringCount; k++) {
          const ang = (k / ringCount) * Math.PI * 2 + t * (isActive ? 0.35 : 0.1);
          ctx.beginPath();
          ctx.arc(cx + Math.cos(ang) * ringR, cy + Math.sin(ang) * ringR, 1.2, 0, Math.PI * 2);
          ctx.fill();
        }

        // Core dot
        ctx.globalAlpha = 1;
        ctx.fillStyle = n.color;
        ctx.beginPath();
        ctx.arc(cx, cy, isActive ? 7.5 : 5, 0, Math.PI * 2);
        ctx.fill();

        // Label
        ctx.font = `${isActive ? 600 : 400} 12px "Inter", "Noto Sans SC", sans-serif`;
        ctx.fillStyle = isActive ? "#141413" : "#71706a";
        ctx.textAlign = "center";
        ctx.fillText(n.label, cx, cy - (isActive ? 24 : 16));
      });
    });
  }

  // C. Section 02 Stipple Timeline Chart (2017–2024 Writing Archive)
  const writingCanvas = document.getElementById("writing-canvas");
  if (writingCanvas) {
    const series = [
      { year: "2017", words: 3740, count: 2, color: "#5e5d59" },
      { year: "2018", words: 4353, count: 1, color: "#1257d4" },
      { year: "2019", words: 5804, count: 2, color: "#1257d4" },
      { year: "2021", words: 2221, count: 1, color: "#a42ea3" },
      { year: "2023", words: 2072, count: 1, color: "#05825a" },
      { year: "2024", words: 9576, count: 2, color: "#05825a" }
    ];
    const maxWords = 10500;
    const rand = seeded(303);
    const grain = Array.from({ length: 180 }, () => ({
      x: 0.08 + rand() * 0.84,
      y: 0.14 + rand() * 0.68,
      r: 0.7 + rand() * 1
    }));

    setupCanvas(writingCanvas, (ctx, w, h, t) => {
      ctx.clearRect(0, 0, w, h);

      // Subtle grain
      ctx.fillStyle = "rgba(20, 20, 19, 0.08)";
      for (const g of grain) {
        ctx.beginPath();
        ctx.arc(g.x * w, g.y * h, g.r, 0, Math.PI * 2);
        ctx.fill();
      }

      const padL = w * 0.12;
      const padR = w * 0.1;
      const baseY = h * 0.78;
      const topY = h * 0.2;
      const spanX = w - padL - padR;

      // Horizontal hairline guides
      ctx.strokeStyle = "#e3e0d5";
      ctx.lineWidth = 1;
      [0, 0.5, 1].forEach((frac) => {
        const y = baseY - frac * (baseY - topY);
        ctx.beginPath();
        ctx.moveTo(padL - 8, y);
        ctx.lineTo(w - padR + 8, y);
        ctx.stroke();
      });

      // Compute points
      const coords = series.map((s, i) => ({
        ...s,
        x: padL + (i / (series.length - 1)) * spanX,
        y: baseY - (s.words / maxWords) * (baseY - topY)
      }));

      // Stippled connecting line
      for (let i = 0; i < coords.length - 1; i++) {
        const a = coords[i];
        const b = coords[i + 1];
        const steps = 22;
        for (let k = 0; k <= steps; k++) {
          const u = k / steps;
          ctx.fillStyle = "#05825a";
          ctx.globalAlpha = 0.45;
          ctx.beginPath();
          ctx.arc(a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u, 1.35, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;

      // Stippled vertical columns + nodes + labels
      coords.forEach((c, i) => {
        const bob = Math.sin(t * 1.2 + i * 0.8) * 1.8;
        // Stipple column
        const colDots = Math.max(6, Math.round((baseY - c.y) / 9));
        for (let d = 0; d < colDots; d++) {
          const dy = baseY - (d / colDots) * (baseY - c.y);
          ctx.fillStyle = "rgba(20, 20, 19, 0.22)";
          ctx.beginPath();
          ctx.arc(c.x, dy, 1.15, 0, Math.PI * 2);
          ctx.fill();
        }

        // Node circle
        ctx.fillStyle = c.color;
        ctx.beginPath();
        ctx.arc(c.x, c.y + bob, 6, 0, Math.PI * 2);
        ctx.fill();

        // Word count annotation above peak
        ctx.font = '500 11.5px "JetBrains Mono", monospace';
        ctx.fillStyle = c.color;
        ctx.textAlign = "center";
        ctx.fillText(`${(c.words / 1000).toFixed(1)}k`, c.x, c.y + bob - 13);

        // Year label below baseline
        ctx.font = '400 12px "JetBrains Mono", monospace';
        ctx.fillStyle = "#5e5d59";
        ctx.fillText(c.year, c.x, baseY + 22);
      });

      // Chart title inside top-left
      ctx.font = '500 12.5px "Inter", "Noto Sans SC", sans-serif';
      ctx.fillStyle = "#05825a";
      ctx.textAlign = "left";
      ctx.fillText("写作字数与年份分布 · 累计 27,700+ 字", padL, topY - 22);
    });
  }

  /* ========================================================================
     6. WeChat QR Modal
     ======================================================================== */
  const modal = document.getElementById("wechat-modal");
  const openBtns = document.querySelectorAll("[data-open-wechat]");
  const closeBtns = document.querySelectorAll("[data-close-wechat]");

  if (modal) {
    const open = () => {
      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");
    };
    const close = () => {
      modal.classList.remove("is-open");
      modal.setAttribute("aria-hidden", "true");
    };
    openBtns.forEach((b) => b.addEventListener("click", open));
    closeBtns.forEach((b) => b.addEventListener("click", close));
    modal.addEventListener("click", (e) => {
      if (e.target === modal) close();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal.classList.contains("is-open")) close();
    });
  }
})();
