(() => {
  const { eras, debates, thinkers, lexicon, experiments, classics } = window.PHILOSOPHY_DATA;

  // Sort thinkers chronologically
  const sortedThinkers = [...thinkers].sort((a, b) => a.yearSort - b.yearSort);
  const thinkerByName = new Map(sortedThinkers.map((t) => [t.name, t]));
  const eraById = new Map(eras.map((e) => [e.id, e]));

  const state = {
    theme: "light",
    activeView: "overview",
    selectedEra: "all",       // "all" or era.id
    previewEraId: eras[0].id, // displayed in Era Context Card
    tradition: "全部",         // "全部" | "西方" | "东方"
    branch: "全部学科",
    viewMode: "timeline",     // "timeline" | "gallery"
    search: "",
    knowledgeTab: "lexicon",  // "lexicon" | "experiments"
    filteredThinkers: [...sortedThinkers],
    activeThinkerName: null,
    drawerHistory: []
  };

  // DOM
  const htmlEl = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");
  const globalSearch = document.getElementById("globalSearch");
  const searchStatus = document.getElementById("searchStatus");
  const searchSummary = document.getElementById("searchSummary");
  const jumpToResultsBtn = document.getElementById("jumpToResultsBtn");
  const clearSearchBtn = document.getElementById("clearSearchBtn");

  const erasTabs = document.getElementById("erasTabs");
  const eraDetailCard = document.getElementById("eraDetailCard");

  const eraFilterBar = document.getElementById("eraFilterBar");
  const traditionBar = document.getElementById("traditionBar");
  const branchBar = document.getElementById("branchBar");
  const viewTimelineBtn = document.getElementById("viewTimelineBtn");
  const viewGalleryBtn = document.getElementById("viewGalleryBtn");
  const thinkersContainer = document.getElementById("thinkersContainer");
  const thinkersEmpty = document.getElementById("thinkersEmpty");

  const debatesGrid = document.getElementById("debatesGrid");

  const tabLexicon = document.getElementById("tabLexicon");
  const tabExperiments = document.getElementById("tabExperiments");
  const knowledgeGrid = document.getElementById("knowledgeGrid");
  const knowledgeEmpty = document.getElementById("knowledgeEmpty");

  // Drawer DOM
  const drawer = document.getElementById("detailDrawer");
  const closeDrawerBtn = document.getElementById("closeDrawerBtn");
  const drawerBackBtn = document.getElementById("drawerBackBtn");
  const drawerTradition = document.getElementById("drawerTradition");
  const drawerBranch = document.getElementById("drawerBranch");
  const drawerEraBadge = document.getElementById("drawerEraBadge");
  const drawerName = document.getElementById("drawerName");
  const drawerSubline = document.getElementById("drawerSubline");
  const drawerQuote = document.getElementById("drawerQuote");
  const drawerContext = document.getElementById("drawerContext");
  const drawerArgument = document.getElementById("drawerArgument");
  const drawerLineage = document.getElementById("drawerLineage");
  const drawerIntroRead = document.getElementById("drawerIntroRead");
  const drawerClassicRead = document.getElementById("drawerClassicRead");
  const drawerBoundary = document.getElementById("drawerBoundary");
  const drawerTags = document.getElementById("drawerTags");
  const prevThinkerBtn = document.getElementById("prevThinkerBtn");
  const nextThinkerBtn = document.getElementById("nextThinkerBtn");
  const drawerIndexLabel = document.getElementById("drawerIndexLabel");

  // Hero Stats
  document.getElementById("statThinkers").textContent = sortedThinkers.length;
  document.getElementById("statEras").textContent = eras.length;
  document.getElementById("statConcepts").textContent = lexicon.length;
  document.getElementById("statExperiments").textContent = experiments.length;

  // Theme
  function applyTheme(theme) {
    state.theme = theme;
    htmlEl.setAttribute("data-theme", theme);
  }
  applyTheme(state.theme);
  themeToggle.addEventListener("click", () => {
    applyTheme(state.theme === "dark" ? "light" : "dark");
  });


  // View Switching (Single-Screen Tab Architecture)
  function switchView(viewId, scrollToTop = true) {
    state.activeView = viewId;
    document.querySelectorAll(".app-view").forEach((el) => {
      el.classList.toggle("active", el.dataset.view === viewId);
    });
    document.querySelectorAll(".nav-tab").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === viewId);
    });
    if (scrollToTop) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  document.querySelectorAll(".nav-tab").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.view, true));
  });

  document.querySelector(".brand").addEventListener("click", (e) => {
    e.preventDefault();
    switchView("overview", true);
  });


  // Overview Sub-Tab Switcher (Eras <-> Debates, zero long scroll on home)
  const ovTabEras = document.getElementById("ovTabEras");
  const ovTabDebates = document.getElementById("ovTabDebates");
  const ovPanelEras = document.getElementById("ovPanelEras");
  const ovPanelDebates = document.getElementById("ovPanelDebates");
  const overviewKicker = document.getElementById("overviewKicker");
  const overviewHeading = document.getElementById("overviewHeading");

  function switchOverviewSubTab(tab) {
    const isEras = tab === "eras";
    ovTabEras.classList.toggle("active", isEras);
    ovTabDebates.classList.toggle("active", !isEras);
    ovPanelEras.classList.toggle("hidden", !isEras);
    ovPanelDebates.classList.toggle("hidden", isEras);
    overviewKicker.textContent = isEras ? "Chronology · 01" : "Great Debates · 02";
    overviewHeading.textContent = isEras ? "五大哲学史时代纵轴" : "推动哲学史的四大经典论战";
  }

  ovTabEras.addEventListener("click", () => switchOverviewSubTab("eras"));
  ovTabDebates.addEventListener("click", () => switchOverviewSubTab("debates"));

  // 1. Five Historical Eras Spine
  function renderErasSection() {
    erasTabs.innerHTML = "";
    eras.forEach((era) => {
      const count = sortedThinkers.filter((t) => t.eraId === era.id).length;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `era-tab ${state.previewEraId === era.id ? "active" : ""}`;
      btn.innerHTML = `
        <div class="era-tab-top">
          <span class="era-roman">ERA ${era.roman}</span>
          <span class="era-tab-count">${count} 位</span>
        </div>
        <h3>${era.title}</h3>
        <span class="era-tab-period">${era.period}</span>
      `;
      btn.addEventListener("click", () => {
        state.previewEraId = era.id;
        renderErasSection();
      });
      erasTabs.appendChild(btn);
    });

    const activeEra = eraById.get(state.previewEraId) || eras[0];
    eraDetailCard.innerHTML = `
      <div>
        <span class="era-turn-badge">核心转向 · ${activeEra.turn}</span>
        <h3>时代 ${activeEra.roman}：${activeEra.title}（${activeEra.period}）</h3>
        <p>${activeEra.context}</p>
        <div class="era-detail-actions">
          <button id="goEraAtlasBtn" class="btn-secondary" type="button">进入该时代思想图谱 →</button>
        </div>
      </div>
      <div class="era-chain-box">
        <div class="era-chain-title">代表思想接力（点击直达人物档案）</div>
        <div class="era-chain-list" id="eraChainList"></div>
      </div>
    `;
    document.getElementById("goEraAtlasBtn").addEventListener("click", () => {
      state.selectedEra = activeEra.id;
      syncAll();
      switchView("atlas", true);
    });
    const chainList = document.getElementById("eraChainList");
    activeEra.chain.forEach((name, idx) => {
      const node = document.createElement("button");
      node.type = "button";
      node.className = "chain-node";
      node.textContent = name;
      node.addEventListener("click", () => openThinkerByName(name, false));
      chainList.appendChild(node);
      if (idx < activeEra.chain.length - 1) {
        const arrow = document.createElement("span");
        arrow.className = "chain-arrow";
        arrow.textContent = "→";
        chainList.appendChild(arrow);
      }
    });
  }

  // 2. Multi-dimensional Filters
  const branches = ["全部学科", ...new Set(sortedThinkers.map((t) => t.branch))];

  function renderFilterBars() {
    // Era chips
    eraFilterBar.innerHTML = "";
    const allChip = document.createElement("button");
    allChip.type = "button";
    allChip.className = `filter-chip ${state.selectedEra === "all" ? "active" : ""}`;
    allChip.innerHTML = `<span>全部时代</span><span class="chip-count">${sortedThinkers.length}</span>`;
    allChip.addEventListener("click", () => {
      state.selectedEra = "all";
      syncAll();
    });
    eraFilterBar.appendChild(allChip);

    eras.forEach((era) => {
      const count = sortedThinkers.filter((t) => t.eraId === era.id).length;
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = `filter-chip ${state.selectedEra === era.id ? "active" : ""}`;
      chip.innerHTML = `<span>${era.title}</span><span class="chip-count">${count}</span>`;
      chip.addEventListener("click", () => {
        state.selectedEra = era.id;
        state.previewEraId = era.id;
        syncAll();
      });
      eraFilterBar.appendChild(chip);
    });

    // Tradition segmented buttons
    traditionBar.innerHTML = "";
    ["全部", "西方", "东方"].forEach((tr) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `seg-btn ${state.tradition === tr ? "active" : ""}`;
      btn.textContent = tr === "全部" ? "东西方全部" : `${tr}哲学`;
      btn.addEventListener("click", () => {
        state.tradition = tr;
        syncAll();
      });
      traditionBar.appendChild(btn);
    });

    // Branch chips
    branchBar.innerHTML = "";
    branches.forEach((br) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `filter-chip ${state.branch === br ? "active" : ""}`;
      btn.textContent = br;
      btn.addEventListener("click", () => {
        state.branch = br;
        syncAll();
      });
      branchBar.appendChild(btn);
    });

    // View mode toggle
    viewTimelineBtn.classList.toggle("active", state.viewMode === "timeline");
    viewGalleryBtn.classList.toggle("active", state.viewMode === "gallery");
  }

  viewTimelineBtn.addEventListener("click", () => {
    state.viewMode = "timeline";
    renderFilterBars();
    renderThinkers();
  });

  viewGalleryBtn.addEventListener("click", () => {
    state.viewMode = "gallery";
    renderFilterBars();
    renderThinkers();
  });

  // 3. Render Thinkers (Timeline or Gallery)
  function renderThinkers() {
    const q = state.search.trim().toLowerCase();
    const filtered = sortedThinkers.filter((t) => {
      if (state.selectedEra !== "all" && t.eraId !== state.selectedEra) return false;
      if (state.tradition !== "全部" && t.tradition !== state.tradition) return false;
      if (state.branch !== "全部学科" && t.branch !== state.branch) return false;
      if (!q) return true;
      const hay = [
        t.name, t.nameEn, t.school, t.branch, t.tradition,
        t.quote, t.context, t.argument, t.boundary, ...t.tags
      ].join(" ").toLowerCase();
      return hay.includes(q);
    });

    state.filteredThinkers = filtered;
    thinkersContainer.innerHTML = "";
    thinkersEmpty.classList.toggle("hidden", filtered.length > 0);
    if (!filtered.length) return 0;

    if (state.viewMode === "timeline") {
      const list = document.createElement("div");
      list.className = "timeline-list";
      let lastEraId = null;

      filtered.forEach((t) => {
        if (state.selectedEra === "all" && t.eraId !== lastEraId) {
          const era = eraById.get(t.eraId);
          const divider = document.createElement("div");
          divider.className = "timeline-era-divider";
          divider.innerHTML = `<span>时代 ${era.roman} · ${era.title}（${era.period}）</span>`;
          list.appendChild(divider);
          lastEraId = t.eraId;
        }

        const row = document.createElement("article");
        row.className = "timeline-item";
        row.tabIndex = 0;

        const tradClass = t.tradition === "东方" ? "pill-east" : "pill-west";
        const fromStr = t.lineage.from.length ? `<span>← 承接：${t.lineage.from.slice(0, 3).join("、")}</span>` : "";
        const toStr = t.lineage.to.length ? `<span>→ 影响：${t.lineage.to.slice(0, 3).join("、")}</span>` : "";

        row.innerHTML = `
          <div class="tl-left">
            <span class="tl-year">${t.era}</span>
            <div class="tl-badges">
              <span class="pill ${tradClass}">${t.tradition}</span>
              <span class="pill pill-branch">${t.branch}</span>
            </div>
          </div>
          <div class="tl-main">
            <div>
              <h3>${t.name}</h3>
              <span class="tl-en">${t.nameEn} · ${t.school}</span>
            </div>
            <p class="tl-arg">${t.argument}</p>
            ${fromStr || toStr ? `<div class="tl-lineage">${fromStr}${toStr}</div>` : ""}
          </div>
        `;
        row.addEventListener("click", () => openThinkerByName(t.name, false));
        row.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openThinkerByName(t.name, false);
          }
        });
        list.appendChild(row);
      });

      thinkersContainer.appendChild(list);
    } else {
      const grid = document.createElement("div");
      grid.className = "thinkers-grid";
      filtered.forEach((t) => {
        const card = document.createElement("article");
        card.className = "thinker-card";
        card.tabIndex = 0;
        const initial = t.nameEn.trim().charAt(0).toUpperCase();
        const tradClass = t.tradition === "东方" ? "pill-east" : "pill-west";
        card.innerHTML = `
          <div class="card-head">
            <span class="monogram" aria-hidden="true">${initial}</span>
            <div class="card-meta-right">
              <div style="display:flex;gap:5px;">
                <span class="pill ${tradClass}">${t.tradition}</span>
                <span class="pill pill-branch">${t.branch}</span>
              </div>
              <span class="mono muted">${t.era}</span>
            </div>
          </div>
          <div class="thinker-title">
            <h3>${t.name}</h3>
            <div class="en">${t.nameEn} · ${t.school}</div>
          </div>
          <p class="thinker-quote">“${t.quote}”</p>
          <div class="card-tags">
            ${t.tags.map((tag) => `<span class="tag">${tag}</span>`).join("")}
          </div>
        `;
        card.addEventListener("click", () => openThinkerByName(t.name, false));
        card.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openThinkerByName(t.name, false);
          }
        });
        grid.appendChild(card);
      });
      thinkersContainer.appendChild(grid);
    }

    return filtered.length;
  }

  // 4. Classic Debates
  function renderDebates() {
    debatesGrid.innerHTML = "";
    debates.forEach((d) => {
      const card = document.createElement("article");
      card.className = "debate-card";
      card.innerHTML = `
        <span class="debate-tag">${d.tag}</span>
        <h3>${d.title}</h3>
        <p class="debate-q">${d.question}</p>
        <div class="debate-sides">
          <div class="debate-side">
            <h4>${d.sideA.name}</h4>
            <p>${d.sideA.claim}</p>
            <div class="debate-thinkers" data-side="a"></div>
          </div>
          <div class="debate-side">
            <h4>${d.sideB.name}</h4>
            <p>${d.sideB.claim}</p>
            <div class="debate-thinkers" data-side="b"></div>
          </div>
        </div>
        <div class="debate-synthesis">
          <strong>历史演进与综合：</strong>${d.synthesis}
          <span class="debate-synth-link"></span>
        </div>
      `;
      const sideAEl = card.querySelector('[data-side="a"]');
      d.sideA.thinkers.forEach((name) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "mini-link";
        b.textContent = name;
        b.addEventListener("click", () => openThinkerByName(name, false));
        sideAEl.appendChild(b);
      });
      const sideBEl = card.querySelector('[data-side="b"]');
      d.sideB.thinkers.forEach((name) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "mini-link";
        b.textContent = name;
        b.addEventListener("click", () => openThinkerByName(name, false));
        sideBEl.appendChild(b);
      });
      if (d.synthesizer && thinkerByName.has(d.synthesizer)) {
        const synthWrap = card.querySelector(".debate-synth-link");
        const sb = document.createElement("button");
        sb.type = "button";
        sb.className = "mini-link";
        sb.style.marginLeft = "6px";
        sb.textContent = `查看 ${d.synthesizer} →`;
        sb.addEventListener("click", () => openThinkerByName(d.synthesizer, false));
        synthWrap.appendChild(sb);
      }
      debatesGrid.appendChild(card);
    });
  }

  // 5. Knowledge Hub (24 Concepts + 12 Experiments)
  function findMatchingLexiconIndex(tag) {
    const clean = tag.trim().toLowerCase();
    return lexicon.findIndex((item) => item.term.toLowerCase().includes(clean));
  }

  function renderKnowledge() {
    const q = state.search.trim().toLowerCase();
    tabLexicon.classList.toggle("active", state.knowledgeTab === "lexicon");
    tabExperiments.classList.toggle("active", state.knowledgeTab === "experiments");

    knowledgeGrid.innerHTML = "";
    const isLex = state.knowledgeTab === "lexicon";
    const items = isLex
      ? lexicon.filter((item) => !q || `${item.term} ${item.origin} ${item.brief} ${item.detail}`.toLowerCase().includes(q))
      : experiments.filter((item) => !q || `${item.title} ${item.category} ${item.origin} ${item.prompt} ${item.perspective}`.toLowerCase().includes(q));

    knowledgeEmpty.classList.toggle("hidden", items.length > 0);

    items.forEach((item) => {
      const title = isLex ? item.term : item.title;
      const origin = isLex ? item.origin : `${item.category} · ${item.origin}`;
      const brief = isLex ? item.brief : item.prompt;
      const detailLabel = isLex ? "现实与科技语境应用" : "现代视角剖析";
      const detail = isLex ? item.detail : item.perspective;

      const box = document.createElement("article");
      box.className = "k-card";
      box.dataset.term = title;
      box.tabIndex = 0;
      box.setAttribute("aria-expanded", "false");
      box.innerHTML = `
        <div class="k-head">
          <div>
            <h3>${title}</h3>
            <span class="k-origin">${origin}</span>
          </div>
          <span class="k-toggle" aria-hidden="true">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M5 12h14"></path>
              <path class="plus-v" d="M12 5v14"></path>
            </svg>
          </span>
        </div>
        <p class="k-brief">${brief}</p>
        <div class="k-detail">
          <span class="k-detail-label">${detailLabel}</span>
          ${detail}
        </div>
      `;
      const toggle = () => {
        const isOpen = box.classList.toggle("open");
        box.setAttribute("aria-expanded", String(isOpen));
      };
      box.addEventListener("click", toggle);
      box.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggle();
        }
      });
      knowledgeGrid.appendChild(box);
    });

    return items.length;
  }

  tabLexicon.addEventListener("click", () => {
    state.knowledgeTab = "lexicon";
    renderKnowledge();
  });

  tabExperiments.addEventListener("click", () => {
    state.knowledgeTab = "experiments";
    renderKnowledge();
  });

  function jumpToLexiconTerm(term) {
    closeDrawer(false);
    state.knowledgeTab = "lexicon";
    if (state.search.trim()) {
      state.search = "";
      globalSearch.value = "";
    }
    syncAll();
    switchView("knowledge", false);
    const target = Array.from(knowledgeGrid.children).find((el) => el.dataset.term === term);
    if (!target) return;
    target.classList.add("open", "flash-highlight");
    target.setAttribute("aria-expanded", "true");
    // Delay scroll slightly so history.back() and body overflow restore finish first
    setTimeout(() => {
      target.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 120);
    setTimeout(() => target.classList.remove("flash-highlight"), 2200);
  }

  // 6. Scholarly Slide-Over Drawer with Lineage Navigation & Mobile Back-Gesture Support
  function openThinkerByName(name, pushHistory = false) {
    const thinker = thinkerByName.get(name);
    if (!thinker) return;

    const wasHidden = drawer.classList.contains("hidden");

    if (pushHistory && state.activeThinkerName && state.activeThinkerName !== name) {
      state.drawerHistory.push(state.activeThinkerName);
    } else if (!pushHistory) {
      state.drawerHistory = [];
    }

    state.activeThinkerName = name;
    renderDrawer(thinker);
    drawer.classList.remove("hidden");
    document.body.style.overflow = "hidden";

    if (wasHidden && window.history && window.history.pushState) {
      window.history.pushState({ logosDrawer: true }, "");
    }
  }

  function renderDrawer(t) {
    const era = eraById.get(t.eraId);
    drawerBackBtn.classList.toggle("hidden", state.drawerHistory.length === 0);

    drawerTradition.textContent = `${t.tradition}哲学`;
    drawerTradition.className = `pill ${t.tradition === "东方" ? "pill-east" : "pill-west"}`;
    drawerBranch.textContent = t.branch;
    drawerEraBadge.textContent = `时代 ${era.roman} · ${era.title}`;

    drawerName.textContent = t.name;
    drawerSubline.textContent = `${t.nameEn} · ${t.era} · ${t.school}`;
    drawerQuote.textContent = `“${t.quote}”`;
    drawerContext.textContent = t.context;
    drawerArgument.textContent = t.argument;
    drawerIntroRead.textContent = t.reading.intro;
    drawerClassicRead.textContent = t.reading.classic;
    drawerBoundary.textContent = t.boundary;

    // Lineage Interactive Graph
    drawerLineage.innerHTML = "";
    const buildLineageRow = (label, names, isCritic = false) => {
      const valid = names.filter((n) => thinkerByName.has(n));
      if (!valid.length) return;
      const row = document.createElement("div");
      row.className = "lineage-row";
      const lbl = document.createElement("span");
      lbl.className = "lineage-label";
      lbl.textContent = label;
      row.appendChild(lbl);
      valid.forEach((n) => {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = `lineage-chip ${isCritic ? "critic" : ""}`;
        chip.textContent = n;
        chip.addEventListener("click", () => openThinkerByName(n, true));
        row.appendChild(chip);
      });
      drawerLineage.appendChild(row);
    };

    buildLineageRow("受启发于", t.lineage.from, false);
    buildLineageRow("影响了", t.lineage.to, false);
    buildLineageRow("核心论敌", t.lineage.critics, true);
    if (!drawerLineage.children.length) {
      drawerLineage.innerHTML = `<span class="muted" style="font-size:0.82rem;">开创性源头思想家，开启独立哲学传统。</span>`;
    }

    // Concept Tags (clearly distinguish dictionary jumps vs plain keywords)
    drawerTags.innerHTML = "";
    let hasJump = false;
    t.tags.forEach((tag) => {
      const lexIdx = findMatchingLexiconIndex(tag);
      if (lexIdx !== -1) {
        hasJump = true;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tag-link";
        btn.innerHTML = `<span></span><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10"></path></svg>`;
        btn.querySelector("span").textContent = `${tag} · 词典`;
        btn.addEventListener("click", () => jumpToLexiconTerm(lexicon[lexIdx].term));
        drawerTags.appendChild(btn);
      } else {
        const span = document.createElement("span");
        span.className = "tag";
        span.textContent = tag;
        drawerTags.appendChild(span);
      }
    });
    const tagsHeading = drawerTags.previousElementSibling;
    if (tagsHeading) {
      tagsHeading.textContent = hasJump ? "关联概念（带箭头标签可点击跳转词典）" : "核心关键词";
    }

    // Prev / Next in active list (fallback to all sorted thinkers if jumped outside filter)
    const navList = state.filteredThinkers.some((item) => item.name === t.name)
      ? state.filteredThinkers
      : sortedThinkers;
    const curIdx = navList.findIndex((item) => item.name === t.name);
    drawerIndexLabel.textContent = `${String(curIdx + 1).padStart(2, "0")} / ${String(navList.length).padStart(2, "0")}`;

    const single = navList.length <= 1;
    prevThinkerBtn.disabled = single;
    nextThinkerBtn.disabled = single;

    prevThinkerBtn.onclick = () => {
      const prev = navList[(curIdx - 1 + navList.length) % navList.length];
      openThinkerByName(prev.name, false);
    };
    nextThinkerBtn.onclick = () => {
      const next = navList[(curIdx + 1) % navList.length];
      openThinkerByName(next.name, false);
    };

    document.querySelector(".drawer-body").scrollTop = 0;
  }

  drawerBackBtn.addEventListener("click", () => {
    const prevName = state.drawerHistory.pop();
    if (prevName && thinkerByName.has(prevName)) {
      state.activeThinkerName = prevName;
      renderDrawer(thinkerByName.get(prevName));
    }
  });

  function closeDrawer(fromPopstate = false) {
    if (drawer.classList.contains("hidden")) return;
    drawer.classList.add("hidden");
    document.body.style.overflow = "";
    state.drawerHistory = [];
    if (!fromPopstate && window.history && window.history.state && window.history.state.logosDrawer) {
      window.history.back();
    }
  }

  window.addEventListener("popstate", () => {
    if (!drawer.classList.contains("hidden")) {
      closeDrawer(true);
    }
  });

  closeDrawerBtn.addEventListener("click", () => closeDrawer(false));
  drawer.addEventListener("click", (e) => {
    if (e.target === drawer) closeDrawer(false);
  });

  document.addEventListener("keydown", (e) => {
    if (drawer.classList.contains("hidden")) return;
    if (e.key === "Escape") closeDrawer();
    if (e.key === "ArrowLeft" && !prevThinkerBtn.disabled) prevThinkerBtn.click();
    if (e.key === "ArrowRight" && !nextThinkerBtn.disabled) nextThinkerBtn.click();
  });

  // 7. Search Status & Sync
  function updateSearchStatus(tCount, kCount) {
    const q = state.search.trim();
    if (!q) {
      searchStatus.classList.add("hidden");
      return;
    }
    const kLabel = state.knowledgeTab === "lexicon" ? "条概念" : "个思想实验";
    searchSummary.textContent = `搜索 “${q}”：匹配 ${tCount} 位思想家 · ${kCount} ${kLabel}`;
    jumpToResultsBtn.classList.toggle("hidden", tCount + kCount === 0);
    searchStatus.classList.remove("hidden");
  }

  function syncAll() {
    renderErasSection();
    renderFilterBars();
    const tCount = renderThinkers();
    const kCount = renderKnowledge();
    updateSearchStatus(tCount, kCount);
  }

  globalSearch.addEventListener("input", (e) => {
    state.search = e.target.value;
    if (state.search.trim()) {
      state.selectedEra = "all";
      state.tradition = "全部";
      state.branch = "全部学科";
    }
    syncAll();
  });

  jumpToResultsBtn.addEventListener("click", () => {
    const targetView = state.filteredThinkers.length > 0 ? "atlas" : "knowledge";
    switchView(targetView, true);
  });

  clearSearchBtn.addEventListener("click", () => {
    state.search = "";
    globalSearch.value = "";
    syncAll();
  });


  // 8. Public Domain Classics Library & Lazy-Load Reader
  const classicsGrid = document.getElementById("classicsGrid");
  const readerOverlay = document.getElementById("readerOverlay");
  const closeReaderBtn = document.getElementById("closeReaderBtn");
  const readerBookTitle = document.getElementById("readerBookTitle");
  const readerBookAuthor = document.getElementById("readerBookAuthor");
  const readerChapters = document.getElementById("readerChapters");
  const readerPaper = document.getElementById("readerPaper");
  const readerChapterTitle = document.getElementById("readerChapterTitle");
  const readerChapterBody = document.getElementById("readerChapterBody");
  const prevChapterBtn = document.getElementById("prevChapterBtn");
  const nextChapterBtn = document.getElementById("nextChapterBtn");
  const chapterIndexLabel = document.getElementById("chapterIndexLabel");

  const readerState = {
    book: null,
    chapterIdx: 0,
    cache: new Map()
  };

  function renderClassicsShelf() {
    if (!classicsGrid || !classics) return;
    classicsGrid.innerHTML = "";
    classics.forEach((book) => {
      const card = document.createElement("article");
      card.className = "classic-card";
      card.tabIndex = 0;
      const langClass = book.lang === "中文" ? "pill-east" : "pill-west";
      card.innerHTML = `
        <div class="classic-top">
          <span class="pill ${langClass}">${book.lang}</span>
          <span class="mono muted">${book.era}</span>
        </div>
        <div>
          <h3>${book.title}</h3>
          <div class="classic-author">${book.author}</div>
        </div>
        <p class="classic-desc">${book.desc}</p>
        <div class="classic-cta">打开原典阅读器 →</div>
      `;
      card.addEventListener("click", () => openClassicBook(book));
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openClassicBook(book);
        }
      });
      classicsGrid.appendChild(card);
    });
  }

  async function loadBookData(bookMeta) {
    if (readerState.cache.has(bookMeta.id)) return readerState.cache.get(bookMeta.id);
    if (window.CLASSICS_INLINE && window.CLASSICS_INLINE[bookMeta.id]) {
      const data = window.CLASSICS_INLINE[bookMeta.id];
      readerState.cache.set(bookMeta.id, data);
      return data;
    }
    const resp = await fetch(bookMeta.file);
    if (!resp.ok) throw new Error("Failed to load book");
    const data = await resp.json();
    readerState.cache.set(bookMeta.id, data);
    return data;
  }

  async function openClassicBook(bookMeta) {
    const wasHidden = readerOverlay.classList.contains("hidden");
    readerBookTitle.textContent = bookMeta.title;
    readerBookAuthor.textContent = bookMeta.author;
    readerChapterTitle.textContent = "加载中…";
    readerChapterBody.textContent = "";
    readerChapters.innerHTML = "";

    readerOverlay.classList.remove("hidden");
    document.body.style.overflow = "hidden";
    if (wasHidden && window.history && window.history.pushState) {
      window.history.pushState({ logosReader: true }, "");
    }

    try {
      const data = await loadBookData(bookMeta);
      readerState.book = data;
      readerState.chapterIdx = 0;
      renderReaderChapter();
    } catch (err) {
      readerChapterTitle.textContent = "原典加载失败";
      readerChapterBody.textContent = "请确认已将 books/ 目录一并部署到静态站点。";
    }
  }

  function renderReaderChapter() {
    const book = readerState.book;
    if (!book || !book.chapters.length) return;
    const idx = readerState.chapterIdx;
    const ch = book.chapters[idx];

    readerChapters.innerHTML = "";
    book.chapters.forEach((c, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `chapter-btn ${i === idx ? "active" : ""}`;
      btn.textContent = c.title;
      btn.addEventListener("click", () => {
        readerState.chapterIdx = i;
        renderReaderChapter();
      });
      readerChapters.appendChild(btn);
    });

    readerChapterTitle.textContent = ch.title;
    readerChapterBody.textContent = ch.text;
    chapterIndexLabel.textContent = `${idx + 1} / ${book.chapters.length}`;
    prevChapterBtn.disabled = idx <= 0;
    nextChapterBtn.disabled = idx >= book.chapters.length - 1;
    document.querySelector(".reader-main").scrollTop = 0;
  }

  prevChapterBtn.addEventListener("click", () => {
    if (readerState.chapterIdx > 0) {
      readerState.chapterIdx -= 1;
      renderReaderChapter();
    }
  });

  nextChapterBtn.addEventListener("click", () => {
    if (readerState.book && readerState.chapterIdx < readerState.book.chapters.length - 1) {
      readerState.chapterIdx += 1;
      renderReaderChapter();
    }
  });

  document.querySelectorAll(".font-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".font-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      readerPaper.classList.remove("size-sm", "size-md", "size-lg");
      readerPaper.classList.add(`size-${btn.dataset.size}`);
    });
  });

  function closeReader(fromPopstate = false) {
    if (readerOverlay.classList.contains("hidden")) return;
    readerOverlay.classList.add("hidden");
    document.body.style.overflow = "";
    if (!fromPopstate && window.history && window.history.state && window.history.state.logosReader) {
      window.history.back();
    }
  }

  closeReaderBtn.addEventListener("click", () => closeReader(false));

  window.addEventListener("popstate", () => {
    if (!readerOverlay.classList.contains("hidden")) {
      closeReader(true);
    }
  });

  document.addEventListener("keydown", (e) => {
    if (!readerOverlay.classList.contains("hidden") && e.key === "Escape") {
      closeReader(false);
    }
  });

  renderClassicsShelf();

  // Init
  renderDebates();
  syncAll();
})();
