// Site IMPI — scripts (menu do celular, animações ao rolar).
// O conteúdo funciona sem JavaScript: só adicionamos efeitos quando ele roda.
(function () {
  "use strict";

  // Marca que o JS está ativo — habilita os estados iniciais das animações no CSS.
  document.documentElement.classList.add("js");

  // Ano do copyright no rodapé.
  var anoEl = document.getElementById("ano");
  if (anoEl) anoEl.textContent = new Date().getFullYear();

  /* --- Navbar: pílula ao rolar, menu mobile, dropdown Áreas, scroll spy - */
  initNavbar();

  /* --- Animação ao rolar ------------------------------------------------ */
  // Numera os filhos das grades de cards para o efeito "um a um" (transition-delay).
  document.querySelectorAll(".reveal-cards").forEach(function (grid) {
    Array.prototype.forEach.call(grid.children, function (child, i) {
      child.style.setProperty("--i", i);
    });
  });

  var reveals = document.querySelectorAll(".reveal, .reveal-stagger, .reveal-cards");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduce || !("IntersectionObserver" in window)) {
    // Sem animação: mostra tudo de uma vez.
    reveals.forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    // Limite baixo: blocos bem mais altos que a tela (celular deitado) também precisam aparecer.
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05, rootMargin: "0px 0px -10% 0px" });
    reveals.forEach(function (el) { observer.observe(el); });
  }

  function initNavbar() {
    var header = document.getElementById("site-header");
    if (!header) return;
    var toggle = header.querySelector(".nav-toggle");
    var nav = document.getElementById("menu");
    var dd = header.querySelector(".nav-dd");
    var ddBtn = document.getElementById("areas-btn");
    var isDesktop = function () { return window.matchMedia("(min-width: 921px)").matches; };

    // 1) Estado "rolado" → vira pílula flutuante (listener passivo).
    var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 80); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // 2) Dropdown "Áreas".
    var closeDropdown = function () {
      if (!dd) return;
      dd.classList.remove("is-open");
      if (ddBtn) ddBtn.setAttribute("aria-expanded", "false");
    };
    var openDropdown = function () {
      if (!dd) return;
      dd.classList.add("is-open");
      if (ddBtn) ddBtn.setAttribute("aria-expanded", "true");
    };
    if (dd && ddBtn) {
      ddBtn.addEventListener("click", function (e) {
        e.preventDefault();
        if (dd.classList.contains("is-open")) closeDropdown(); else openDropdown();
      });
      // Pequena tolerância ao sair: o mouse pode escapar por um instante na diagonal até o painel.
      var ddCloseTimer = null;
      dd.addEventListener("mouseenter", function () {
        if (!isDesktop()) return;
        clearTimeout(ddCloseTimer);
        openDropdown();
      });
      dd.addEventListener("mouseleave", function () {
        if (!isDesktop()) return;
        clearTimeout(ddCloseTimer);
        ddCloseTimer = setTimeout(closeDropdown, 250);
      });
      dd.addEventListener("focusout", function (e) {
        if (isDesktop() && !dd.contains(e.relatedTarget)) closeDropdown();
      });
    }

    // 3) Menu mobile (card abaixo da pílula).
    var backdrop = document.getElementById("nav-backdrop");
    var setMobile = function (open) {
      if (!nav || !toggle) return;
      nav.classList.toggle("is-open", open);
      header.classList.toggle("menu-open", open);
      document.body.classList.toggle("menu-locked", open);
      if (backdrop) backdrop.classList.toggle("is-visible", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
      if (!open) closeDropdown();
    };
    var closeMobile = function () { setMobile(false); };
    if (toggle && nav) {
      toggle.addEventListener("click", function () {
        setMobile(!nav.classList.contains("is-open"));
      });
      if (backdrop) backdrop.addEventListener("click", closeMobile);
      // Se a tela virar desktop com o menu aberto, fecha e destrava a rolagem.
      window.matchMedia("(min-width: 921px)").addEventListener("change", function (e) {
        if (e.matches) closeMobile();
      });
      // Fecha ao clicar num link de navegação (âncoras e itens do dropdown).
      nav.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", function () { closeMobile(); closeDropdown(); });
      });
    }

    // 4) Esc e clique fora fecham o que estiver aberto.
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      if (dd && dd.classList.contains("is-open")) { closeDropdown(); if (ddBtn) ddBtn.focus(); }
      closeMobile();
    });
    document.addEventListener("click", function (e) {
      if (dd && !dd.contains(e.target)) closeDropdown();
      if (nav && toggle && nav.classList.contains("is-open") &&
          !nav.contains(e.target) && !toggle.contains(e.target)) closeMobile();
    });

    // 5) Scroll spy — destaca o link da seção visível.
    initScrollSpy(ddBtn);
  }

  function initScrollSpy(areasBtn) {
    if (!("IntersectionObserver" in window)) return;
    var links = {};
    document.querySelectorAll(".nav-link[href^='#']").forEach(function (a) {
      links[a.getAttribute("href").slice(1)] = a;
    });
    var areaIds = ["areas", "nutea", "hightech", "psicologia", "psiquiatria", "impimais"];
    var navFor = function (id) { return areaIds.indexOf(id) >= 0 ? areasBtn : links[id]; };
    var ids = ["historia", "estrutura", "convenios", "unidades"].concat(areaIds);
    var sections = ids.map(function (id) { return document.getElementById(id); }).filter(Boolean);
    if (!sections.length) return;
    var clearActive = function () {
      document.querySelectorAll(".nav-link.is-active").forEach(function (el) { el.classList.remove("is-active"); });
    };
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          var navEl = navFor(e.target.id);
          if (navEl) { clearActive(); navEl.classList.add("is-active"); }
        }
      });
    }, { rootMargin: "-80px 0px -68% 0px", threshold: 0 });
    sections.forEach(function (s) { obs.observe(s); });
  }

  /* --- Seções interativas ---------------------------------------------- */
  initTerapias();   // Seletor de terapias do NUTEA (filtros + abas)
  initHighTech();   // Faixa de recursos do High Tech
  initHtVideo();    // Vídeo do IMPI High Tech (carrega só ao chegar na seção)
  initBrain3D();    // Cérebros 3D de partículas (Neuropsicológica, Check-up, Neurofuncional)
  initRadar();      // Radar do perfil psicológico (Avaliação Psicológica)
  initVocacional(); // Bússola de compatibilidade (Avaliação Vocacional)
  initBioStats();   // Medidores do Biofeedback
  initHtParticles(); // Partículas brilhantes no fundo do IMPI High Tech
  initConvenios();  // Carrossel de convênios
  initCerts();      // Certificações em carrossel no celular
  initTrust();      // Barra de confiança em faixa rolante no celular
  initEstrutura();  // Carrossel de fotos da estrutura
  initUnidades();   // Seletor de unidades no celular
  initAbas();       // Abas entre as páginas institucionais

  // No celular, desliza a barra para deixar a aba da página atual à vista.
  function initAbas() {
    var barra = document.querySelector(".inst-tabs .wrap");
    var atual = barra && barra.querySelector("[aria-current]");
    if (!atual) return;
    var b = barra.getBoundingClientRect(), a = atual.getBoundingClientRect();
    barra.scrollLeft += a.left - b.left - (b.width - a.width) / 2;
  }

  initIndice();     // Índice "Nesta página" (políticas): destaca a seção atual

  // Destaca no índice e no texto a seção que está sendo lida.
  function initIndice() {
    var toc = document.querySelector(".inst-toc");
    if (!toc) return;
    var itens = Array.prototype.map.call(toc.querySelectorAll("a"), function (link) {
      return { link: link, titulo: document.getElementById(link.getAttribute("href").slice(1)) };
    }).filter(function (i) { return i.titulo; });
    var atual = null;
    var clicado = null; // vale até a pessoa rolar: seções curtas do fim não chegam ao topo da tela

    function ativar(item) {
      if (item === atual) return;
      if (atual) {
        atual.link.removeAttribute("aria-current");
        atual.titulo.classList.remove("is-active");
      }
      atual = item;
      if (!item) return;
      item.link.setAttribute("aria-current", "true");
      item.titulo.classList.add("is-active");
      // Se o índice tiver rolagem própria (tela baixa), mantém o item ativo à vista.
      var t = toc.getBoundingClientRect(), l = item.link.getBoundingClientRect();
      if (l.top < t.top) toc.scrollTop -= t.top - l.top + 12;
      else if (l.bottom > t.bottom) toc.scrollTop += l.bottom - t.bottom + 12;
    }
    function atualizar() {
      if (clicado) { ativar(clicado); return; }
      var item = null;
      itens.forEach(function (i) { if (i.titulo.getBoundingClientRect().top <= 140) item = i; });
      ativar(item);
    }
    itens.forEach(function (i) {
      i.link.addEventListener("click", function () { clicado = i; atualizar(); });
      if (i.link.hash === location.hash) clicado = i;
    });
    ["wheel", "touchmove", "keydown", "pointerdown"].forEach(function (ev) {
      window.addEventListener(ev, function (e) {
        if (!toc.contains(e.target)) clicado = null;
      }, { passive: true });
    });
    window.addEventListener("scroll", atualizar, { passive: true });
    atualizar();
  }

  initOuvidoria();  // Formulário da Ouvidoria (página institucional)

  // Junta os campos do formulário em uma mensagem e abre o WhatsApp.
  function initOuvidoria() {
    var form = document.getElementById("form-ouvidoria");
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var linhas = ["Ouvidoria IMPI"];
      [["Nome", "ouv-nome"], ["Telefone", "ouv-telefone"], ["E-mail", "ouv-email"], ["Mensagem", "ouv-mensagem"]].forEach(function (c) {
        var valor = document.getElementById(c[1]).value.trim();
        if (valor) linhas.push(c[0] + ": " + valor);
      });
      window.open(form.action + "?text=" + encodeURIComponent(linhas.join("\n")), "_blank", "noopener");
    });
  }

  function initConvenios() {
    var marquee = document.querySelector(".conv-marquee");
    if (!marquee) return;
    initMarquee(marquee, marquee.querySelector(".conv-track"), { speed: 0.6 });
  }

  // Certificações: no celular/tablet viram carrossel com rolagem automática;
  // no desktop ficam fixas (as cópias do loop são escondidas via CSS).
  function initCerts() {
    var list = document.querySelector(".certs-list");
    if (!list) return;
    var mq = window.matchMedia("(max-width: 920px)");
    initMarquee(list, list, { speed: 0.45, active: function () { return mq.matches; } });
  }

  // Barra de confiança (abaixo do hero): no celular/tablet vira faixa de uma
  // linha com rolagem automática; no desktop continua a barra fixa de 5 colunas.
  function initTrust() {
    var grid = document.querySelector(".trust-grid");
    if (!grid) return;
    var mq = window.matchMedia("(max-width: 920px)");
    initMarquee(grid, grid, { speed: 0.4, active: function () { return mq.matches; } });
  }

  // Carrossel horizontal com rolagem automática em loop, pausa ao tocar/passar
  // o mouse e arrasto com mouse ou dedo. `scroller` é o elemento com overflow;
  // `track` guarda os itens (pode ser o mesmo elemento).
  function initMarquee(scroller, track, opts) {
    if (!scroller || !track) return;
    var active = opts.active || function () { return true; };
    var items = Array.prototype.slice.call(track.children);
    if (!items.length) return;

    // Duplica os itens para uma rolagem contínua (loop sem emenda).
    items.forEach(function (node) {
      var clone = node.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      clone.classList.add("is-clone");
      track.appendChild(clone);
    });
    var firstClone = track.children[items.length];

    // Distância exata de um ciclo: do 1º item até a sua cópia.
    var period = 0;
    function measure() {
      period = firstClone.getBoundingClientRect().left - items[0].getBoundingClientRect().left;
    }
    measure();
    window.addEventListener("load", measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);

    // Com trilho separado, move por transform (aceita fração de pixel: sem tremor).
    // Quando o trilho é o próprio elemento com overflow, usa scrollLeft.
    var useTransform = track !== scroller;
    if (useTransform) { scroller.style.overflowX = "hidden"; track.style.willChange = "transform"; }

    var pos = 0;                                  // posição real, sempre entre 0 e period
    var auto = reduce ? 0 : (opts.speed || 0.6) * 0.06; // px por ms (igual em telas de 60 e 120 Hz)
    var vel = 0;                                  // inércia depois de soltar, em px por ms
    var hover = false, dragging = false, moved = false;
    var lastX = 0, lastT = 0, downX = 0;

    function place(x) {
      if (period <= 0) return;
      pos = ((x % period) + period) % period;     // loop contínuo nos dois sentidos
      if (useTransform) track.style.transform = "translate3d(" + (-pos) + "px,0,0)";
      else scroller.scrollLeft = pos;
    }

    var last = 0;
    function tick(now) {
      var dt = Math.min(now - last, 50); last = now;
      if (!dragging && active()) {
        if (Math.abs(vel) > 0.01) {
          place(pos + vel * dt);
          vel *= Math.exp(-dt / 325);             // desacelera aos poucos
        } else {
          vel = 0;
          if (auto && !hover) place(pos + auto * dt);
        }
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);

    // Pausa só com mouse de verdade: no celular o toque simula "mouseenter"
    // e a rolagem ficava parada para sempre.
    scroller.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") hover = true; });
    scroller.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") hover = false; });

    // Arrastar (mouse e toque). touch-action: pan-y deixa a rolagem vertical da página livre.
    scroller.style.touchAction = "pan-y";
    scroller.addEventListener("pointerdown", function (e) {
      if (!active() || !e.isPrimary || e.button > 0) return;
      dragging = true; moved = false; vel = 0;
      downX = lastX = e.clientX; lastT = e.timeStamp;
      scroller.classList.add("is-dragging");
      try { scroller.setPointerCapture(e.pointerId); } catch (_) {}
    });
    scroller.addEventListener("pointermove", function (e) {
      if (!dragging || !e.isPrimary) return;
      var dx = e.clientX - lastX, dt = e.timeStamp - lastT;
      if (Math.abs(e.clientX - downX) > 3) moved = true;
      place(pos - dx);
      if (dt > 0) { vel = 0.7 * (-dx / dt) + 0.3 * vel; lastT = e.timeStamp; }
      lastX = e.clientX;
    });
    function endDrag(e) {
      if (!dragging || !e.isPrimary) return;
      dragging = false; scroller.classList.remove("is-dragging");
      // sem impulso se o dedo parou antes de soltar, se o gesto virou rolagem da página
      // ou com "reduzir movimento"
      if (reduce || !moved || e.type === "pointercancel" || e.timeStamp - lastT > 80) vel = 0;
      vel = Math.max(-3, Math.min(3, vel));
    }
    scroller.addEventListener("pointerup", endDrag);
    scroller.addEventListener("pointercancel", endDrag);
    // Evita clique acidental logo após arrastar.
    scroller.addEventListener("click", function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);

    // Trackpad: gesto horizontal move o carrossel.
    scroller.addEventListener("wheel", function (e) {
      if (!active() || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault(); vel = 0; place(pos + e.deltaX);
    }, { passive: false });

    window.addEventListener("resize", function () {
      measure();
      if (!active()) { pos = 0; vel = 0; scroller.scrollLeft = 0; }
    });
  }

  function initHighTech() {
    Array.prototype.forEach.call(document.querySelectorAll(".htx-col"), initHtxCol);

    // Parte azul com a mesma altura em todos os cards (das duas colunas),
    // para o "Como funciona" começar na mesma linha.
    var infos = Array.prototype.slice.call(document.querySelectorAll(".htx-info"));
    if (!infos.length) return;
    function equalize() {
      infos.forEach(function (el) { el.style.minHeight = ""; });
      // colunas lado a lado: iguala tudo; empilhadas (celular): iguala só dentro de cada coluna
      var cols = Array.prototype.slice.call(document.querySelectorAll(".htx-col"));
      var side = cols.length > 1 && Math.abs(cols[0].getBoundingClientRect().top - cols[1].getBoundingClientRect().top) < 2;
      var groups = side ? [infos] : cols.map(function (c) { return Array.prototype.slice.call(c.querySelectorAll(".htx-info")); });
      groups.forEach(function (g) {
        var max = 0;
        g.forEach(function (el) { max = Math.max(max, el.getBoundingClientRect().height); });
        g.forEach(function (el) { el.style.minHeight = Math.ceil(max) + "px"; });
      });
    }
    equalize();
    window.addEventListener("resize", equalize);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(equalize);
  }

  // Uma coluna de recursos (Avaliações ou Tratamentos): um card por vez,
  // navegação só pelas setas anterior/próximo.
  function initHtxCol(root) {
    var panels = Array.prototype.slice.call(root.querySelectorAll(".htx-panel"));
    var nav = root.querySelector(".htx-nav");
    var prev = root.querySelector(".htx-prev");
    var next = root.querySelector(".htx-next");
    var n = panels.length, current = 0;
    if (n < 2) return;

    function name(i) {
      var h = panels[i].querySelector("h4");
      return h ? h.textContent.replace(/\s+/g, " ").trim() : "";
    }
    panels.forEach(function (p, i) {
      p.setAttribute("role", "group");
      p.setAttribute("aria-roledescription", "slide");
      p.setAttribute("aria-label", (i + 1) + " de " + n + ": " + name(i));
    });
    var live = document.createElement("p");
    live.className = "sr-only";
    live.setAttribute("aria-live", "polite");
    root.appendChild(live);

    function setArrow(btn, label, i) {
      var b = btn.querySelector("b");
      if (!b) { b = document.createElement("b"); var sp = btn.querySelector("span"); sp.parentNode.insertBefore(b, sp.nextSibling); }
      b.textContent = name(i);
      btn.setAttribute("aria-label", label + ": " + name(i));
    }
    function select(i, announce) {
      current = (i + n) % n;
      panels.forEach(function (p, k) {
        p.classList.toggle("is-active", k === current);
        p.setAttribute("aria-hidden", k === current ? "false" : "true");
      });
      setArrow(prev, "Anterior", (current - 1 + n) % n);
      setArrow(next, "Próximo", (current + 1) % n);
      if (announce) live.textContent = name(current) + ", " + (current + 1) + " de " + n;
    }
    prev.addEventListener("click", function () { select(current - 1, true); });
    next.addEventListener("click", function () { select(current + 1, true); });
    nav.hidden = false;
    select(0);

    // Celular: as setas ficam na divisão entre a imagem e o conteúdo do card (mesmo
    // padrão das terapias do NUTEA). A altura da imagem varia com a largura, então o JS calcula.
    var panelsBox = root.querySelector(".htx-panels");
    function placeArrows() {
      var media = panels[current].querySelector(".htx-media");
      if (!media || !panelsBox) return;
      var top = panelsBox.offsetTop + media.offsetHeight; // na divisão imagem/conteúdo
      root.style.setProperty("--htx-arrow-top", Math.round(top) + "px");
    }
    placeArrows();
    window.addEventListener("resize", placeArrows);
  }

  function initTerapias() {
    var filters = Array.prototype.slice.call(document.querySelectorAll(".ter-filter"));
    var items = Array.prototype.slice.call(document.querySelectorAll(".ter-li"));
    var panels = Array.prototype.slice.call(document.querySelectorAll(".ter-panel"));
    if (!items.length || !panels.length) return;

    var currentTher = "0";
    var currentGroup = "all";

    function activate(ther) {
      currentTher = ther;
      items.forEach(function (b) {
        var on = b.dataset.ther === ther;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-selected", on ? "true" : "false");
      });
      panels.forEach(function (p) {
        p.classList.toggle("is-active", p.dataset.ther === ther);
      });
      // celular: a lista desliza na horizontal; leva a terapia ativa para a vista
      var act = items.filter(function (b) { return b.dataset.ther === ther; })[0];
      var list = act && act.parentNode;
      if (list && list.scrollWidth > list.clientWidth + 2) {
        var x = list.scrollLeft + act.getBoundingClientRect().left - list.getBoundingClientRect().left - 20;
        list.scrollTo({ left: x, behavior: reduce ? "auto" : "smooth" });
      }
    }

    function filterGroup(group) {
      currentGroup = group;
      filters.forEach(function (f) {
        var on = f.dataset.group === group;
        f.classList.toggle("is-active", on);
        f.setAttribute("aria-pressed", on ? "true" : "false");
      });
      var firstVisible = null;
      var activeStillVisible = false;
      items.forEach(function (b) {
        var show = group === "all" || b.dataset.group === group;
        b.classList.toggle("is-hidden", !show);
        if (show) {
          if (!firstVisible) firstVisible = b;
          if (b.dataset.ther === currentTher) activeStillVisible = true;
        }
      });
      // Se a terapia ativa saiu do filtro, mostra a primeira visível.
      if (!activeStillVisible && firstVisible) activate(firstVisible.dataset.ther);
    }

    // Passar o mouse só troca no desktop (lista vertical). No celular/tablet a lista
    // desliza na horizontal ao ativar uma terapia, e o hover criava um efeito cascata
    // (a próxima passava por baixo do cursor e era ativada também) — lá, só toque/clique.
    var hoverSelect = window.matchMedia("(min-width: 921px) and (hover: hover)");
    items.forEach(function (b) {
      var go = function () { if (currentTher !== b.dataset.ther) activate(b.dataset.ther); };
      b.addEventListener("click", go);
      b.addEventListener("mouseenter", function () { if (hoverSelect.matches) go(); });
      b.addEventListener("focus", function () { if (hoverSelect.matches) go(); });
    });

    // Celular: setas nas laterais da foto e arrastar o card para o lado
    // passam para a próxima/anterior terapia visível.
    var panelsBox = document.querySelector(".ter-panels");
    if (panelsBox) {
      [["prev", -1, "Terapia anterior", "M15 6l-6 6 6 6"], ["next", 1, "Próxima terapia", "M9 6l6 6-6 6"]].forEach(function (a) {
        var btn = document.createElement("button");
        btn.type = "button"; btn.className = "ter-arrow ter-arrow--" + a[0];
        btn.setAttribute("aria-label", a[2]);
        btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + a[3] + '"></path></svg>';
        btn.addEventListener("click", function () { stepTher(a[1]); restart(); });
        panelsBox.appendChild(btn);
      });
      var sx = 0, sy = 0, tracking = false;
      panelsBox.addEventListener("touchstart", function (e) {
        if (e.touches.length !== 1) { tracking = false; return; }
        tracking = true; sx = e.touches[0].clientX; sy = e.touches[0].clientY;
      }, { passive: true });
      panelsBox.addEventListener("touchend", function (e) {
        if (!tracking) return;
        tracking = false;
        var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
        if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return; // gesto vertical = rolar a página
        stepTher(dx < 0 ? 1 : -1);
      }, { passive: true });
    }

    filters.forEach(function (f) {
      f.addEventListener("click", function () { filterGroup(f.dataset.group); restart(); });
    });

    // Troca automática: passa para a próxima terapia visível a cada INTERVAL.
    // Pausa com o mouse em cima, com foco do teclado, fora da tela ou com "reduzir movimento".
    var INTERVAL = 5000;
    var layout = document.querySelector(".ter-layout");
    var hover = false, focusIn = false, visible = false, touchHold = 0, timer = null;
    layout.style.setProperty("--ter-int", INTERVAL + "ms");
    var mobileMq = window.matchMedia("(max-width: 920px)");
    // No celular não troca sozinho: os cards têm alturas diferentes e a página "pularia" durante a leitura.
    function running() { return !reduce && !mobileMq.matches && !hover && !focusIn && visible && !document.hidden && Date.now() > touchHold; }
    function stepTher(dir) {
      var vis = items.filter(function (b) { return !b.classList.contains("is-hidden"); });
      if (vis.length < 2) return;
      var i = vis.findIndex(function (b) { return b.dataset.ther === currentTher; });
      activate(vis[(i + dir + vis.length) % vis.length].dataset.ther);
    }
    function nextTher() { stepTher(1); }
    function restart() {
      clearTimeout(timer);
      layout.classList.remove("is-auto"); void layout.offsetWidth;
      if (!running()) return;
      layout.classList.add("is-auto");
      timer = setTimeout(function () { nextTher(); restart(); }, INTERVAL);
    }
    items.forEach(function (b) { b.addEventListener("click", restart); });
    layout.addEventListener("mouseenter", function () { hover = true; restart(); });
    layout.addEventListener("mouseleave", function () { hover = false; restart(); });
    layout.addEventListener("focusin", function () { focusIn = true; restart(); });
    layout.addEventListener("focusout", function (e) { if (!layout.contains(e.relatedTarget)) { focusIn = false; restart(); } });
    layout.addEventListener("touchstart", function () { touchHold = Date.now() + 8000; clearTimeout(timer); layout.classList.remove("is-auto"); setTimeout(restart, 8050); }, { passive: true });
    document.addEventListener("visibilitychange", restart);
    mobileMq.addEventListener("change", restart);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; restart(); }, { threshold: 0.35 }).observe(layout);
    } else { visible = true; restart(); }
  }

  // Unidades: no celular mostra um card por vez (seletor, setas e deslizar).
  // No computador o CSS deixa os dois lado a lado e esconde os controles.
  function initUnidades() {
    var box = document.querySelector(".uni-panels");
    if (!box) return;
    var tabs = Array.prototype.slice.call(document.querySelectorAll(".uni-tab"));
    var cards = Array.prototype.slice.call(box.querySelectorAll(".uni-card"));
    var current = 0;

    function show(i) {
      current = (i + cards.length) % cards.length;
      cards.forEach(function (c, k) { c.classList.toggle("is-active", k === current); });
      tabs.forEach(function (b, k) {
        b.classList.toggle("is-active", k === current);
        b.setAttribute("aria-pressed", k === current ? "true" : "false");
      });
    }
    tabs.forEach(function (b, k) { b.addEventListener("click", function () { show(k); }); });

    [["prev", -1, "Unidade anterior", "M15 6l-6 6 6 6"], ["next", 1, "Próxima unidade", "M9 6l6 6-6 6"]].forEach(function (a) {
      var btn = document.createElement("button");
      btn.type = "button"; btn.className = "ter-arrow ter-arrow--" + a[0];
      btn.setAttribute("aria-label", a[2]);
      btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + a[3] + '"></path></svg>';
      btn.addEventListener("click", function () { show(current + a[1]); });
      box.appendChild(btn);
    });

    var mobileMq = window.matchMedia("(max-width: 920px)");
    var sx = 0, sy = 0, tracking = false;
    box.addEventListener("touchstart", function (e) {
      tracking = mobileMq.matches && e.touches.length === 1;
      if (tracking) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }
    }, { passive: true });
    box.addEventListener("touchend", function (e) {
      if (!tracking) return;
      tracking = false;
      var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
      if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return; // gesto vertical = rolar a página
      show(current + (dx < 0 ? 1 : -1));
    }, { passive: true });
  }

  function initEstrutura() {
    var root = document.querySelector(".estr-carousel");
    if (!root) return;
    var track = root.querySelector(".estr-track");
    var slides = Array.prototype.slice.call(track.querySelectorAll(".estr-slide"));
    var ctrl = root.querySelector(".estr-ctrl");
    var prev = root.querySelector(".estr-prev");
    var next = root.querySelector(".estr-next");
    var dotsBox = root.querySelector(".estr-dots");
    var n = slides.length;
    if (n < 2) return;
    ctrl.hidden = false;
    var INTERVAL = 4500;

    var progress = document.createElement("div");
    progress.className = "estr-progress"; progress.setAttribute("aria-hidden", "true");
    progress.innerHTML = "<span></span>";
    progress.style.setProperty("--estr-int", INTERVAL + "ms");
    root.appendChild(progress);

    var dots = slides.map(function (s, i) {
      var d = document.createElement("button");
      d.type = "button"; d.className = "estr-dot";
      d.setAttribute("aria-label", "Ver foto " + (i + 1) + " de " + n);
      d.addEventListener("click", function () { go(i); restart(); });
      dotsBox.appendChild(d);
      return d;
    });

    var current = 0;
    function go(i) {
      current = ((i % n) + n) % n;
      slides.forEach(function (s, k) {
        var d = (k - current + n) % n;
        s.classList.toggle("is-active", d === 0);
        s.classList.toggle("is-next", d === 1);
        s.classList.toggle("is-prev", d === n - 1);
        s.setAttribute("aria-hidden", d === 0 ? "false" : "true");
      });
      dots.forEach(function (d, k) { d.setAttribute("aria-current", k === current ? "true" : "false"); });
    }
    prev.disabled = false; next.disabled = false;
    prev.addEventListener("click", function () { go(current - 1); restart(); });
    next.addEventListener("click", function () { go(current + 1); restart(); });
    slides.forEach(function (s, k) {
      s.addEventListener("click", function () {
        if (s.classList.contains("is-next")) { go(current + 1); restart(); }
        else if (s.classList.contains("is-prev")) { go(current - 1); restart(); }
      });
    });
    track.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); go(current + 1); restart(); }
      if (e.key === "ArrowLeft") { e.preventDefault(); go(current - 1); restart(); }
    });

    // arrastar / deslizar
    var sx = null;
    track.addEventListener("pointerdown", function (e) { sx = e.clientX; track.classList.add("is-dragging"); });
    function endDrag(e) {
      if (sx === null) return;
      var dx = e.clientX - sx; sx = null; track.classList.remove("is-dragging");
      if (Math.abs(dx) > 40) { go(current + (dx < 0 ? 1 : -1)); restart(); }
    }
    track.addEventListener("pointerup", endDrag);
    track.addEventListener("pointercancel", function () { sx = null; track.classList.remove("is-dragging"); });
    track.addEventListener("pointerleave", endDrag);

    // rolagem automática: pausa com mouse em cima, foco, fora da tela ou "reduzir movimento"
    var hover = false, focusIn = false, visible = false, timer = null;
    var mobileMq = window.matchMedia("(max-width: 920px)");
    // No celular não troca sozinho: os cards têm alturas diferentes e a página "pularia" durante a leitura.
    function running() { return !reduce && !mobileMq.matches && !hover && !focusIn && visible && !document.hidden; }
    function restart() {
      clearTimeout(timer);
      progress.classList.remove("is-running"); void progress.offsetWidth;
      if (!running()) return;
      progress.classList.add("is-running");
      timer = setTimeout(function () { go(current + 1); restart(); }, INTERVAL);
    }
    root.addEventListener("mouseenter", function () { hover = true; restart(); });
    root.addEventListener("mouseleave", function () { hover = false; restart(); });
    root.addEventListener("focusin", function () { focusIn = true; restart(); });
    root.addEventListener("focusout", function (e) { if (!root.contains(e.relatedTarget)) { focusIn = false; restart(); } });
    document.addEventListener("visibilitychange", restart);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; restart(); }, { threshold: 0.4 }).observe(track);
    } else { visible = true; }
    if (reduce) progress.hidden = true;
    go(0);
    restart();
  }

  function initHtVideo() {
    var box = document.querySelector(".ht-video");
    if (!box) return;
    var video = box.querySelector("video");
    var source = video.querySelector("source[data-src]");
    var btn = box.querySelector(".ht-video-btn");
    var loaded = false, visible = false, userPaused = reduce; // "reduzir movimento": não toca sozinho

    function load() {
      if (loaded) return;
      loaded = true;
      source.src = source.getAttribute("data-src");
      video.load();
    }
    function sync() {
      btn.setAttribute("aria-pressed", userPaused ? "true" : "false");
      btn.querySelector("span").textContent = userPaused ? "Reproduzir vídeo" : "Pausar vídeo";
      if (visible && !userPaused) { load(); var p = video.play(); if (p && p.catch) p.catch(function () {}); }
      else if (!video.paused) video.pause();
    }
    btn.hidden = false;
    btn.addEventListener("click", function () { userPaused = !userPaused; load(); sync(); });

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) {
        visible = es[0].isIntersecting;
        sync();
      }, { rootMargin: "200px 0px" }).observe(box);
    } else { visible = true; sync(); }
  }
  // Cérebros 3D de partículas girando (desenhados em <canvas>, sem biblioteca).
  // data-mode="scan": linha de scanner que acende os pontos (Check-up Cerebral).
  // data-mode="heat": áreas de atividade pulsando em cores (Exame Neurofuncional).
  // Só animam quando o card está aberto e visível.
  function initBrain3D() {
    Array.prototype.forEach.call(document.querySelectorAll(".vz-brain3d"), brain3D);
  }

  function brainPoints() {
    var pts = [];
    function rnd(a, b) { return a + Math.random() * (b - a); }
    function addEllipsoid(n, cx, cy, cz, rx, ry, rz, side) {
      for (var i = 0; i < n; i++) {
        var u = rnd(-1, 1), th = rnd(0, Math.PI * 2), s = Math.sqrt(1 - u * u);
        var dx = s * Math.cos(th), dy = u, dz = s * Math.sin(th);
        var wr = 1 + 0.06 * Math.sin(9 * th) * Math.sin(7 * Math.acos(u));   // sulcos
        var x = cx + dx * rx * wr, y = cy + dy * ry * wr, z = cz + dz * rz * wr;
        if (side && side * x < 0.04) continue;                               // fissura entre hemisférios
        if (y < -0.32) y = -0.32 + (y + 0.32) * 0.45;                         // base achatada
        pts.push([x, y, z]);
      }
    }
    addEllipsoid(900, -0.34, 0.05, 0, 0.62, 0.72, 1.0, -1);
    addEllipsoid(900, 0.34, 0.05, 0, 0.62, 0.72, 1.0, 1);
    addEllipsoid(260, 0, -0.5, -0.72, 0.55, 0.24, 0.32, 0);
    for (var i = 0; i < 60; i++) pts.push([rnd(-0.08, 0.08), rnd(-0.95, -0.55), rnd(-0.35, -0.2)]); // tronco
    return pts;
  }

  function brain3D(canvas) {
    if (!canvas.getContext) return;
    var ctx = canvas.getContext("2d");
    var panel = canvas.closest(".htx-panel");
    var mode = canvas.getAttribute("data-mode") || "scan";
    var pts = brainPoints();

    // áreas de atividade (modo heat): posição no cérebro, cor, raio e fase do pulso
    var spots = [
      { p: [-0.6, 0.4, 0.55], c: [255, 61, 71], r: 0.55, ph: 0 },
      { p: [0.65, 0.35, -0.35], c: [127, 178, 255], r: 0.55, ph: 1.6 },
      { p: [0.65, -0.05, 0.6], c: [247, 148, 29], r: 0.5, ph: 3.1 },
      { p: [-0.65, -0.05, -0.55], c: [255, 61, 71], r: 0.5, ph: 4.4 },
      { p: [0.3, 0.7, 0.1], c: [255, 61, 71], r: 0.45, ph: 2.3 }
    ];
    // pré-calcula, para cada ponto, a área mais próxima e o peso
    var near = pts.map(function (q) {
      var best = -1, w = 0;
      spots.forEach(function (s, k) {
        var d = Math.hypot(q[0] - s.p[0], q[1] - s.p[1], q[2] - s.p[2]);
        var ww = 1 - d / s.r;
        if (ww > w) { w = ww; best = k; }
      });
      return [best, w];
    });

    // rede de conexões (modo net): nós espalhados pela superfície + ligações aos vizinhos
    var nodes = [], links = [];
    if (mode === "net") {
      for (var a = 0; a < pts.length && nodes.length < 38; a++) {
        var q = pts[(a * 53) % pts.length];
        if (nodes.every(function (o) { return Math.hypot(q[0] - o[0], q[1] - o[1], q[2] - o[2]) > 0.32; })) nodes.push(q);
      }
      nodes.forEach(function (o, i) {
        nodes.map(function (r, k) { return [Math.hypot(o[0] - r[0], o[1] - r[1], o[2] - r[2]), k]; })
          .sort(function (x, y) { return x[0] - y[0]; }).slice(1, 3)
          .forEach(function (d) {
            var k = d[1];
            if (!links.some(function (l) { return (l.a === i && l.b === k) || (l.a === k && l.b === i); }))
              links.push({ a: i, b: k, ph: Math.random() * 6.28, sp: 0.35 + Math.random() * 0.4 });
          });
      });
    }

    var W = 0, H = 0, dpr = 1, scale = 1, ox = 0, oy = 0;
    function resize() {
      var r = canvas.getBoundingClientRect();
      if (!r.width) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      scale = Math.max(W / 640, H / 400);          // mesmo enquadramento do SVG (640x400, "slice")
      ox = (W - 640 * scale) / 2; oy = (H - 400 * scale) / 2;
    }

    var CX = 320, CY = mode === "heat" ? 190 : 205, UNIT = mode === "heat" ? 112 : 118, TOP = 86, BOT = 330;
    if (mode === "tms") { CY = 252; UNIT = 100; }
    if (mode === "tdcs") { CY = 240; UNIT = 104; }

    // tDCS: eletrodos na superfície e caminho da corrente atravessando o cérebro
    var E1 = [-0.47, 0.63, 0.58], E2 = [0.47, 0.63, -0.58], MID = [0, -0.15, 0];
    function cpath(u) { var m = 1 - u; return [0, 1, 2].map(function (d) { return m * m * E1[d] + 2 * m * u * MID[d] + u * u * E2[d]; }); }
    var along = [];
    if (mode === "tdcs") {
      var samp = []; for (var q = 0; q <= 40; q++) samp.push(cpath(q / 40));
      along = pts.map(function (p) {
        var bu = 0, bd = 9;
        samp.forEach(function (s, k) { var d = Math.hypot(p[0] - s[0], p[1] - s[1], p[2] - s[2]); if (d < bd) { bd = d; bu = k / 40; } });
        return bd < 0.36 ? [bu, 1 - bd / 0.36] : null;
      });
    }
    function draw(time) {
      if (!W) resize();
      if (!W) return;
      var t = time / 1000;
      var ang = reduce ? 0.6 : t * 0.45, tilt = 0.32;
      if (mode === "tms") ang = reduce ? 0.25 : 0.25 + 0.3 * Math.sin(t * 0.35);
      if (mode === "tdcs") ang = reduce ? 0.2 : 0.2 + 0.3 * Math.sin(t * 0.3);
      // TMS: pulso a cada 2 s; anel desce da bobina e ativa a área-alvo
      var PER = 2.4, pp = (t % PER) / PER, IMPX = 320, IMPY = CY - 0.8 * UNIT;
      var waveR = pp < 0.3 ? -1 : 10 + (pp - 0.3) / 0.7 * 95, waveA = pp < 0.3 ? 0 : Math.pow(1 - (pp - 0.3) / 0.7, 0.6);
      if (reduce) { waveR = 30; waveA = 0.8; }
      // tDCS: partículas de corrente
      var parts = [0, 1, 2, 3, 4].map(function (k) { return reduce ? k / 5 : (t * 0.32 + k / 5) % 1; });
      var ca = Math.cos(ang), sa = Math.sin(ang), ct = Math.cos(tilt), st = Math.sin(tilt);
      var scanY = reduce ? (TOP + BOT) / 2 : TOP + (BOT - TOP) * (0.5 - 0.5 * Math.cos(t * Math.PI / 3.2));
      var pulse = spots.map(function (s) { return reduce ? 0.8 : 0.5 + 0.5 * Math.sin(t * 1.6 + s.ph); });

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.translate(ox, oy); ctx.scale(scale, scale);

      function project(p) {
        var x = p[2], y = -p[1], z = p[0];               // vista lateral, frente para a direita
        var x1 = x * ca - z * sa, z1 = x * sa + z * ca;
        var y1 = y * ct - z1 * st, z2 = y * st + z1 * ct;
        var f = 3.6 / (3.6 + z2);
        return [CX + x1 * UNIT * f, CY + y1 * UNIT * f, z2];
      }

      // brilho de cada área de atividade (modo heat), atrás dos pontos
      if (mode === "heat") {
        ctx.globalCompositeOperation = "lighter";
        spots.forEach(function (sp, k) {
          var q = project(sp.p), front = 0.45 + 0.55 * (1 - q[2]) / 2;
          var rad = (34 + 26 * pulse[k]) * front, c = sp.c;
          var g = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], rad);
          g.addColorStop(0, "rgba(" + c + "," + (0.75 * pulse[k] * front).toFixed(2) + ")");
          g.addColorStop(0.45, "rgba(" + c + "," + (0.3 * pulse[k] * front).toFixed(2) + ")");
          g.addColorStop(1, "rgba(" + c + ",0)");
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(q[0], q[1], rad, 0, Math.PI * 2); ctx.fill();
        });
        ctx.globalCompositeOperation = "source-over";
      }

      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        var x = p[2], y = -p[1], z = p[0];               // vista lateral, frente para a direita
        var x1 = x * ca - z * sa, z1 = x * sa + z * ca;
        var y1 = y * ct - z1 * st, z2 = y * st + z1 * ct;
        var f = 3.6 / (3.6 + z2);
        var sx = CX + x1 * UNIT * f, sy = CY + y1 * UNIT * f;
        var depth = (1 - z2) / 2;                        // 0 (fundo) a 1 (frente)
        var s = 1 + depth * 1.3;

        if (mode === "scan" && Math.abs(sy - scanY) < 5) {
          ctx.fillStyle = "rgba(255,61,71,0.95)"; ctx.fillRect(sx - 1.6, sy - 1.6, 3.2, 3.2);
          continue;
        }
        if (mode === "tms" && waveA > 0) {
          var dd = Math.hypot(sx - IMPX, (sy - IMPY) * 1.3);
          var act = (Math.exp(-Math.pow(dd - waveR, 2) / 260) * 1.1 + (dd < 34 ? 1 : 0)) * waveA * (0.5 + depth * 0.5);
          if (act > 0.1) {
            var r2 = s + act * 2.4;
            ctx.fillStyle = "rgba(255,61,71," + Math.min(1, 0.35 + act).toFixed(2) + ")";
            ctx.fillRect(sx - r2 / 2, sy - r2 / 2, r2, r2);
            continue;
          }
        }
        if (mode === "tdcs" && along[i]) {
          var gl = 0;
          parts.forEach(function (u) { gl = Math.max(gl, Math.exp(-Math.pow(along[i][0] - u, 2) / 0.006)); });
          gl = Math.min(1, gl * 1.4);
          gl *= along[i][1];
          if (gl > 0.12) {
            var r3 = s + gl * 2.4;
            ctx.fillStyle = "rgba(255,61,71," + Math.min(1, 0.35 + gl).toFixed(2) + ")";
            ctx.fillRect(sx - r3 / 2, sy - r3 / 2, r3, r3);
            continue;
          }
        }
        if (mode === "heat" && near[i][0] >= 0) {
          var k = near[i][0], a = near[i][1] * pulse[k];
          if (a > 0.05) {
            var c = spots[k].c, rr = s + a * 2.2;
            ctx.fillStyle = "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + Math.min(1, 0.5 + a).toFixed(2) + ")";
            ctx.fillRect(sx - rr / 2, sy - rr / 2, rr, rr);
            continue;
          }
        }
        ctx.fillStyle = "rgba(127,178,255," + ((mode === "net" ? 0.1 : 0.18) + depth * (mode === "net" ? 0.4 : 0.6)).toFixed(2) + ")";
        ctx.fillRect(sx - s / 2, sy - s / 2, s, s);
      }

      if (mode === "net") {
        var P = nodes.map(project);
        ctx.lineCap = "round";
        links.forEach(function (l) {
          var A = P[l.a], B = P[l.b];
          var front = 0.35 + 0.65 * (1 - (A[2] + B[2]) / 2) / 2;
          var on = reduce ? 0.7 : 0.5 + 0.5 * Math.sin(t * 1.3 + l.ph);
          ctx.strokeStyle = "rgba(255,255,255," + (0.12 + 0.5 * on * front).toFixed(2) + ")";
          ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke();
          if (!reduce && on > 0.55) {                    // impulso correndo pela ligação
            var u = (t * l.sp + l.ph) % 1;
            ctx.fillStyle = "rgba(255,61,71," + (0.9 * front).toFixed(2) + ")";
            ctx.beginPath(); ctx.arc(A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u, 2.4, 0, 6.29); ctx.fill();
          }
        });
        P.forEach(function (q, i) {
          var front = 0.35 + 0.65 * (1 - q[2]) / 2;
          var red = i % 5 === 0;
          var pul = reduce ? 0.6 : 0.5 + 0.5 * Math.sin(t * 2 + i);
          var r = (2.4 + pul * 2) * (0.6 + front * 0.6);
          if (red) { ctx.shadowColor = "rgba(255,61,71,0.9)"; ctx.shadowBlur = 10; }
          ctx.fillStyle = red ? "rgba(255,61,71," + (0.5 + 0.5 * front).toFixed(2) + ")" : "rgba(255,255,255," + (0.35 + 0.65 * front).toFixed(2) + ")";
          ctx.beginPath(); ctx.arc(q[0], q[1], r, 0, 6.29); ctx.fill();
          ctx.shadowBlur = 0;
        });
      }

      if (mode === "tms") {
        if (waveA > 0) {                                  // brilho na área estimulada
          ctx.globalCompositeOperation = "lighter";
          var gr = ctx.createRadialGradient(IMPX, IMPY + 14, 0, IMPX, IMPY + 14, 40 + waveR * 0.6);
          gr.addColorStop(0, "rgba(255,61,71," + (0.55 * waveA).toFixed(2) + ")");
          gr.addColorStop(1, "rgba(255,61,71,0)");
          ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(IMPX, IMPY + 14, 40 + waveR * 0.6, 0, 6.29); ctx.fill();
          ctx.globalCompositeOperation = "source-over";
        }
        // braço e bobina em forma de 8
        ctx.lineCap = "round";
        ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(320, 20); ctx.lineTo(320, 80); ctx.stroke();
        var glow = reduce ? 0.6 : Math.max(0, 1 - pp / 0.25);
        ctx.shadowColor = "rgba(255,61,71," + (0.9 * glow).toFixed(2) + ")"; ctx.shadowBlur = 18 * glow;
        ctx.strokeStyle = "#fff"; ctx.lineWidth = 4;
        [292, 348].forEach(function (cx) { ctx.beginPath(); ctx.arc(cx, 104, 26, 0, 6.29); ctx.stroke(); });
        ctx.shadowBlur = 0;
        ctx.strokeStyle = "rgba(255,255,255,0.45)"; ctx.lineWidth = 2;
        [292, 348].forEach(function (cx) { ctx.beginPath(); ctx.arc(cx, 104, 15, 0, 6.29); ctx.stroke(); });
        ctx.fillStyle = "rgba(255,61,71," + (0.5 + 0.5 * glow).toFixed(2) + ")";
        ctx.beginPath(); ctx.arc(320, 104, 6, 0, 6.29); ctx.fill();
        // anel magnético descendo
        if (!reduce && pp < 0.34) {
          var k2 = pp / 0.34, ry = 132 + (IMPY - 132) * k2;
          ctx.strokeStyle = "rgba(127,178,255," + (0.9 * (1 - k2 * 0.5)).toFixed(2) + ")"; ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.ellipse(320, ry, 26 + 30 * k2, 7 + 6 * k2, 0, 0, 6.29); ctx.stroke();
        }
      }

      if (mode === "tdcs") {
        var A1 = project(E1), A2 = project(E2);
        // caminho da corrente
        ctx.strokeStyle = "rgba(255,61,71,0.35)"; ctx.lineWidth = 2; ctx.setLineDash([3, 6]);
        ctx.beginPath();
        for (var cu = 0; cu <= 30; cu++) { var cq = project(cpath(cu / 30)); cu ? ctx.lineTo(cq[0], cq[1]) : ctx.moveTo(cq[0], cq[1]); }
        ctx.stroke(); ctx.setLineDash([]);
        // partículas de corrente no caminho
        parts.forEach(function (u) {
          var q = project(cpath(u)), fr = 0.45 + 0.55 * (1 - q[2]) / 2;
          ctx.shadowColor = "rgba(255,61,71,0.9)"; ctx.shadowBlur = 10;
          ctx.fillStyle = "rgba(255,61,71," + fr.toFixed(2) + ")";
          ctx.beginPath(); ctx.arc(q[0], q[1], 3.6 * fr + 1, 0, 6.29); ctx.fill();
          ctx.shadowBlur = 0;
        });
        // aparelho e cabos
        ctx.strokeStyle = "rgba(255,255,255,0.45)"; ctx.lineWidth = 2;
        (A1[0] < A2[0] ? [[A1, 300], [A2, 340]] : [[A1, 340], [A2, 300]]).forEach(function (c) {
          ctx.beginPath(); ctx.moveTo(c[1], 70); ctx.quadraticCurveTo(c[1], (70 + c[0][1]) / 2, c[0][0], c[0][1]); ctx.stroke();
        });
        ctx.fillStyle = "#001233"; ctx.strokeStyle = "#7FB2FF"; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.roundRect ? ctx.roundRect(275, 34, 90, 40, 10) : ctx.rect(275, 34, 90, 40); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "rgba(255,61,71," + (reduce ? 1 : 0.55 + 0.45 * Math.sin(t * 4)).toFixed(2) + ")";
        ctx.beginPath(); ctx.arc(297, 54, 5, 0, 6.29); ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.lineWidth = 4; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(312, 54); ctx.lineTo(348, 54); ctx.stroke();
        // eletrodos
        [[A1, "#E30613", "+"], [A2, "#7FB2FF", "−"]].forEach(function (e) {
          ctx.save(); ctx.translate(e[0][0], e[0][1]);
          ctx.fillStyle = e[1]; ctx.strokeStyle = "#fff"; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-24, -12, 48, 24, 8) : ctx.rect(-24, -12, 48, 24); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#fff"; ctx.font = "800 18px Montserrat, system-ui, sans-serif";
          ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(e[2], 0, 1);
          ctx.restore();
        });
      }

      if (mode === "scan") {
        var g = ctx.createLinearGradient(0, scanY - 34, 0, scanY);
        g.addColorStop(0, "rgba(255,61,71,0)"); g.addColorStop(1, "rgba(255,61,71,0.22)");
        ctx.fillStyle = g; ctx.fillRect(140, scanY - 34, 360, 34);
        ctx.shadowColor = "rgba(255,61,71,0.9)"; ctx.shadowBlur = 10;
        ctx.strokeStyle = "#FF3D47"; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(140, scanY); ctx.lineTo(500, scanY); ctx.stroke();
        ctx.shadowBlur = 0;
      }
    }

    var visible = false, raf = 0;
    function loop(time) {
      raf = 0;
      if (!visible || !panel.classList.contains("is-active")) return;
      draw(time);
      if (!reduce) raf = requestAnimationFrame(loop);
    }
    function kick() { if (!raf) raf = requestAnimationFrame(loop); }

    window.addEventListener("resize", function () { resize(); kick(); });
    new MutationObserver(kick).observe(panel, { attributes: true, attributeFilter: ["class"] });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) { resize(); kick(); } }).observe(canvas);
    } else { visible = true; resize(); kick(); }
  }
  // Gráfico de radar do perfil psicológico: o perfil se transforma entre
  // formatos, com um feixe de varredura girando. Desenhado em <canvas>.
  function initRadar() {
    var canvas = document.querySelector(".vz-radar");
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext("2d");
    var panel = canvas.closest(".htx-panel");
    var AX = ["EMOÇÕES", "COMPORTAMENTO", "PERSONALIDADE", "ATENÇÃO", "HUMOR", "RELAÇÕES"];
    var PROFILES = [
      [0.82, 0.55, 0.7, 0.4, 0.75, 0.6],
      [0.5, 0.85, 0.45, 0.78, 0.55, 0.8],
      [0.68, 0.42, 0.88, 0.62, 0.4, 0.7],
      [0.45, 0.7, 0.6, 0.85, 0.72, 0.42]
    ];
    var CX = 320, CY = 206, R = 122, HOLD = 2.6, MORPH = 1.4;
    var W = 0, H = 0, dpr = 1, scale = 1, ox = 0, oy = 0;
    function resize() {
      var r = canvas.getBoundingClientRect();
      if (!r.width) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      scale = Math.max(W / 640, H / 400);
      ox = (W - 640 * scale) / 2; oy = (H - 400 * scale) / 2;
    }
    function ang(i) { return -Math.PI / 2 + i * Math.PI * 2 / AX.length; }
    function pt(i, v) { return [CX + Math.cos(ang(i)) * R * v, CY + Math.sin(ang(i)) * R * v]; }
    function ease(x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }

    function draw(time) {
      if (!W) resize();
      if (!W) return;
      var t = time / 1000, n = AX.length;
      var cyc = HOLD + MORPH, k = Math.floor(t / cyc), ph = (t % cyc) - HOLD;
      var a = PROFILES[k % PROFILES.length], b = PROFILES[(k + 1) % PROFILES.length];
      var m = reduce ? 0 : ph > 0 ? ease(ph / MORPH) : 0;
      var vals = a.map(function (v, i) { return v + (b[i] - v) * m; });

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.translate(ox, oy); ctx.scale(scale, scale);

      // grade em hexágonos + eixos
      ctx.lineWidth = 1;
      for (var g = 1; g <= 4; g++) {
        ctx.strokeStyle = "rgba(127,178,255," + (g === 4 ? 0.55 : 0.2) + ")";
        ctx.beginPath();
        for (var i = 0; i <= n; i++) { var q = pt(i % n, g / 4); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }
        ctx.stroke();
      }
      for (i = 0; i < n; i++) {
        var e = pt(i, 1);
        ctx.strokeStyle = "rgba(127,178,255,0.25)";
        ctx.beginPath(); ctx.moveTo(CX, CY); ctx.lineTo(e[0], e[1]); ctx.stroke();
      }

      // feixe de varredura
      if (!reduce) {
        ctx.save();
        ctx.beginPath();
        for (i = 0; i < n; i++) { var hq = pt(i, 1); i ? ctx.lineTo(hq[0], hq[1]) : ctx.moveTo(hq[0], hq[1]); }
        ctx.closePath(); ctx.clip();
        var sw = (t * 0.9) % (Math.PI * 2);
        var grd = ctx.createRadialGradient(CX, CY, 0, CX, CY, R);
        grd.addColorStop(0, "rgba(127,178,255,0.28)"); grd.addColorStop(1, "rgba(127,178,255,0.02)");
        ctx.fillStyle = grd;
        ctx.beginPath(); ctx.moveTo(CX, CY); ctx.arc(CX, CY, R, sw - 0.55, sw); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "rgba(127,178,255,0.7)";
        ctx.beginPath(); ctx.moveTo(CX, CY); ctx.lineTo(CX + Math.cos(sw) * R, CY + Math.sin(sw) * R); ctx.stroke();
        ctx.restore();
      }

      // perfil
      ctx.beginPath();
      vals.forEach(function (v, i) { var q = pt(i, v); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); });
      ctx.closePath();
      ctx.fillStyle = "rgba(227,6,19,0.22)"; ctx.fill();
      ctx.shadowColor = "rgba(255,61,71,0.9)"; ctx.shadowBlur = 12;
      ctx.strokeStyle = "#FF3D47"; ctx.lineWidth = 2.6; ctx.stroke();
      vals.forEach(function (v, i) {
        var q = pt(i, v);
        ctx.fillStyle = "#fff";
        ctx.beginPath(); ctx.arc(q[0], q[1], 4.5, 0, 6.29); ctx.fill();
      });
      ctx.shadowBlur = 0;

      // rótulos
      ctx.font = "700 13px Montserrat, system-ui, sans-serif";
      ctx.fillStyle = "#A9B8D3";
      for (i = 0; i < n; i++) {
        var l = pt(i, 1.2), c = Math.cos(ang(i));
        ctx.textAlign = Math.abs(c) < 0.2 ? "center" : c > 0 ? "left" : "right";
        ctx.textBaseline = "middle";
        ctx.fillText(AX[i], l[0] + (c > 0.2 ? -4 : c < -0.2 ? 4 : 0), l[1]);
      }
    }

    var visible = false, raf = 0;
    function loop(time) {
      raf = 0;
      if (!visible || !panel.classList.contains("is-active")) return;
      draw(time);
      if (!reduce) raf = requestAnimationFrame(loop);
    }
    function kick() { if (!raf) raf = requestAnimationFrame(loop); }
    window.addEventListener("resize", function () { resize(); kick(); });
    new MutationObserver(kick).observe(panel, { attributes: true, attributeFilter: ["class"] });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(kick);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) { resize(); kick(); } }).observe(canvas);
    } else { visible = true; resize(); kick(); }
  }
  // Avaliação Vocacional: entradas (interesses, habilidades...) -> bússola ->
  // áreas profissionais. A cada ciclo destaca uma área com a compatibilidade.
  function initVocacional() {
    var canvas = document.querySelector(".vz-voc");
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext("2d");
    var panel = canvas.closest(".htx-panel");
    var IN = ["INTERESSES", "HABILIDADES", "VALORES", "PERFIL"];
    var OUT = [["SAÚDE", 87], ["TECNOLOGIA", 82], ["HUMANAS", 91], ["EXATAS", 76], ["ARTES", 84], ["NEGÓCIOS", 79]];
    var ORDER = [2, 0, 4, 1, 5, 3];          // ordem dos destaques
    var HX = 312, HY = 215, HOLD = 3.2;
    var inY = IN.map(function (_, i) { return 125 + i * 60; });
    var outY = OUT.map(function (_, i) { return 102 + i * 46; });
    var W = 0, H = 0, dpr = 1, scale = 1, ox = 0, oy = 0;
    function resize() {
      var r = canvas.getBoundingClientRect();
      if (!r.width) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      scale = Math.max(W / 640, H / 400);
      ox = (W - 640 * scale) / 2; oy = (H - 400 * scale) / 2;
    }
    function bez(x0, y0, x1, y1, u) {         // curva horizontal suave
      var cx = (x0 + x1) / 2, m = 1 - u;
      return [m * m * m * x0 + 3 * m * m * u * cx + 3 * m * u * u * cx + u * u * u * x1,
              m * m * m * y0 + 3 * m * m * u * y0 + 3 * m * u * u * y1 + u * u * u * y1];
    }
    function curve(x0, y0, x1, y1) {
      var cx = (x0 + x1) / 2;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.bezierCurveTo(cx, y0, cx, y1, x1, y1); ctx.stroke();
    }
    var needle = null;

    function draw(time) {
      if (!W) resize();
      if (!W) return;
      var t = reduce ? 1.6 : time / 1000;
      var cyc = Math.floor(t / HOLD), ph = (t % HOLD) / HOLD;
      var cur = ORDER[cyc % ORDER.length];
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.translate(ox, oy); ctx.scale(scale, scale);
      ctx.font = "700 13px Montserrat, system-ui, sans-serif";
      ctx.textBaseline = "middle";

      // entradas -> bússola
      IN.forEach(function (lbl, i) {
        ctx.strokeStyle = "rgba(127,178,255,0.45)"; ctx.lineWidth = 1.6;
        curve(150, inY[i], HX - 46, HY);
        if (!reduce) for (var s = 0; s < 2; s++) {
          var u = (t * 0.45 + i * 0.23 + s * 0.5) % 1, q = bez(150, inY[i], HX - 46, HY, u);
          ctx.fillStyle = "rgba(127,178,255,0.9)"; ctx.beginPath(); ctx.arc(q[0], q[1], 2.4, 0, 6.29); ctx.fill();
        }
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(150, inY[i], 5, 0, 6.29); ctx.fill();
        ctx.fillStyle = "#A9B8D3"; ctx.textAlign = "right"; ctx.fillText(lbl, 138, inY[i]);
      });

      // bússola -> áreas
      OUT.forEach(function (o, i) {
        var on = i === cur;
        ctx.strokeStyle = on ? "rgba(255,61,71,0.95)" : "rgba(127,178,255,0.22)";
        ctx.lineWidth = on ? 2.6 : 1.4;
        if (on) { ctx.shadowColor = "rgba(255,61,71,0.9)"; ctx.shadowBlur = 10; }
        curve(HX + 46, HY, 438, outY[i]);
        ctx.shadowBlur = 0;
        if (on && !reduce) for (var s = 0; s < 3; s++) {
          var u = (t * 0.7 + s / 3) % 1, q = bez(HX + 46, HY, 438, outY[i], u);
          ctx.fillStyle = "#FF3D47"; ctx.beginPath(); ctx.arc(q[0], q[1], 3, 0, 6.29); ctx.fill();
        }
        ctx.fillStyle = on ? "#FF3D47" : "rgba(127,178,255,0.7)";
        ctx.beginPath(); ctx.arc(438, outY[i], on ? 6 : 4.5, 0, 6.29); ctx.fill();
        ctx.textAlign = "left";
        ctx.fillStyle = on ? "#fff" : "#A9B8D3";
        ctx.fillText(o[0], 452, outY[i]);
        if (on) {                                     // barra de compatibilidade
          var grow = reduce ? 1 : Math.min(1, ph / 0.35), pct = Math.round(o[1] * grow);
          var bx = 452, by = outY[i] + 14, bw = 120;
          ctx.fillStyle = "rgba(255,255,255,0.12)"; ctx.fillRect(bx, by, bw, 4);
          ctx.fillStyle = "#FF3D47"; ctx.fillRect(bx, by, bw * o[1] / 100 * grow, 4);
          ctx.fillStyle = "#fff"; ctx.textAlign = "right";
          ctx.fillText(pct + "%", 612, outY[i]);
        }
      });

      // bússola central com agulha apontando para a área destacada
      var target = Math.atan2(outY[cur] - HY, 438 - HX);
      if (needle === null || reduce) needle = target;
      needle += (target - needle) * 0.08;
      ctx.strokeStyle = "#7FB2FF"; ctx.lineWidth = 2.5;
      ctx.shadowColor = "rgba(127,178,255,0.6)"; ctx.shadowBlur = 12;
      ctx.fillStyle = "rgba(0,18,51,0.9)";
      ctx.beginPath(); ctx.arc(HX, HY, 46, 0, 6.29); ctx.fill(); ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "rgba(127,178,255,0.35)"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(HX, HY, 34, 0, 6.29); ctx.stroke();
      for (var a = 0; a < 12; a++) {
        var aa = a * Math.PI / 6, r1 = a % 3 ? 40 : 36;
        ctx.beginPath(); ctx.moveTo(HX + Math.cos(aa) * r1, HY + Math.sin(aa) * r1);
        ctx.lineTo(HX + Math.cos(aa) * 44, HY + Math.sin(aa) * 44); ctx.stroke();
      }
      ctx.save(); ctx.translate(HX, HY); ctx.rotate(needle);
      ctx.fillStyle = "#FF3D47"; ctx.shadowColor = "rgba(255,61,71,0.9)"; ctx.shadowBlur = 8;
      ctx.beginPath(); ctx.moveTo(30, 0); ctx.lineTo(0, -7); ctx.lineTo(0, 7); ctx.closePath(); ctx.fill();
      ctx.shadowBlur = 0; ctx.fillStyle = "rgba(255,255,255,0.75)";
      ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(0, -6); ctx.lineTo(0, 6); ctx.closePath(); ctx.fill();
      ctx.restore();
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(HX, HY, 4.5, 0, 6.29); ctx.fill();
    }

    var visible = false, raf = 0;
    function loop(time) {
      raf = 0;
      if (!visible || !panel.classList.contains("is-active")) return;
      draw(time);
      if (!reduce) raf = requestAnimationFrame(loop);
    }
    function kick() { if (!raf) raf = requestAnimationFrame(loop); }
    window.addEventListener("resize", function () { resize(); kick(); });
    new MutationObserver(kick).observe(panel, { attributes: true, attributeFilter: ["class"] });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(kick);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) { resize(); kick(); } }).observe(canvas);
    } else { visible = true; resize(); kick(); }
  }
  // Biofeedback: valores dos medidores variando devagar
  function initBioStats() {
    var box = document.querySelector(".vz-bio-stats");
    if (!box || reduce) return;
    var bpm = box.querySelector("[data-v=bpm]"), rpm = box.querySelector("[data-v=rpm]"), ten = box.querySelector("[data-v=ten]");
    var b = 72, r = 14, s = 0;
    setInterval(function () {
      if (!box.closest(".htx-panel").classList.contains("is-active")) return;
      b = Math.max(64, Math.min(80, b + Math.round((Math.random() - 0.5) * 4)));
      r = Math.max(11, Math.min(17, r + Math.round((Math.random() - 0.5) * 2)));
      s = (s + 1) % 6;
      bpm.textContent = b; rpm.textContent = r;
      ten.textContent = s < 4 ? "BAIXA" : "MÉDIA";
    }, 1400);
  }
  // Fundo do IMPI High Tech: partículas brilhantes subindo devagar, cintilando,
  // ligadas por linhas finas quando estão próximas. Só anima com a seção na tela.
  function initHtParticles() {
    var canvas = document.querySelector(".ht-particles");
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext("2d");
    var section = canvas.parentNode;
    var W = 0, H = 0, dpr = 1, parts = [];
    var LINK = 120;

    function build() {
      var r = section.getBoundingClientRect();
      W = r.width; H = section.offsetHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      var n = Math.round(Math.min(160, W * H / 16000));
      parts = [];
      for (var i = 0; i < n; i++) {
        parts.push({
          x: Math.random() * W, y: Math.random() * H,
          r: 0.8 + Math.random() * 1.8,
          vy: 0.12 + Math.random() * 0.35, vx: (Math.random() - 0.5) * 0.15,
          ph: Math.random() * 6.28, tw: 0.8 + Math.random() * 1.6,
          red: Math.random() < 0.16
        });
      }
    }

    function frame(time) {
      var t = time / 1000;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      // só desenha a faixa visível da seção (economiza processamento)
      var sr = section.getBoundingClientRect(), top = -sr.top - 150, bot = top + window.innerHeight + 300;
      var vis = [];
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        if (!reduce) {
          p.y -= p.vy; p.x += p.vx + Math.sin(t * 0.6 + p.ph) * 0.08;
          if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }
          if (p.x < -10) p.x = W + 10; else if (p.x > W + 10) p.x = -10;
        }
        if (p.y > top && p.y < bot) vis.push(p);
      }
      ctx.lineWidth = 1;
      for (i = 0; i < vis.length; i++) {
        for (var k = i + 1; k < vis.length; k++) {
          var a = vis[i], b = vis[k], dx = a.x - b.x, dy = a.y - b.y, d = dx * dx + dy * dy;
          if (d < LINK * LINK) {
            ctx.strokeStyle = "rgba(127,178,255," + (0.16 * (1 - Math.sqrt(d) / LINK)).toFixed(3) + ")";
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
      }
      vis.forEach(function (p) {
        var tw = reduce ? 0.8 : 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * p.tw + p.ph));
        var c = p.red ? "255,61,71" : "160,200,255";
        var g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5);
        g.addColorStop(0, "rgba(" + c + "," + (0.55 * tw).toFixed(2) + ")");
        g.addColorStop(1, "rgba(" + c + ",0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 5, 0, 6.29); ctx.fill();
        ctx.fillStyle = "rgba(255,255,255," + (0.5 + 0.5 * tw).toFixed(2) + ")";
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.7, 0, 6.29); ctx.fill();
      });
    }

    var visible = false, raf = 0;
    function loop(time) {
      raf = 0;
      if (!visible) return;
      frame(time);
      if (!reduce) raf = requestAnimationFrame(loop);
    }
    function kick() { if (!raf) raf = requestAnimationFrame(loop); }
    build();
    if ("ResizeObserver" in window) new ResizeObserver(function () { build(); kick(); }).observe(section);
    else window.addEventListener("resize", function () { build(); kick(); });
    if (reduce) window.addEventListener("scroll", kick, { passive: true });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) kick(); }).observe(section);
    } else { visible = true; kick(); }
  }
})();
