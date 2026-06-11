/**
 * Simulador do Sistema Solar - Controle de Interface do Usuário (UI)
 * Gerencia a interação dos botões, menus e preenchimento de dados do inspetor.
 */

function initUI() {
  // --- Elementos HTML de Controle ---
  const sliderSpeed = document.getElementById("time-speed-slider");
  const valueSpeed = document.getElementById("speed-value");
  const btnPlayPause = document.getElementById("btn-play-pause");
  const iconPlayPause = document.getElementById("play-pause-icon");
  const textPlayPause = document.getElementById("play-pause-text");
  const btnResetTime = document.getElementById("btn-reset-time");
  
  const btnScaleSchematic = document.getElementById("btn-scale-schematic");
  const btnScaleRealistic = document.getElementById("btn-scale-realistic");

  const btnView2D = document.getElementById("btn-view-2d");
  const btnView3D = document.getElementById("btn-view-3d");
  const mouseActionGroup = document.getElementById("mouse-action-group");
  const btnMouseRotate = document.getElementById("btn-mouse-rotate");
  const btnMousePan = document.getElementById("btn-mouse-pan");

  const sliderSize = document.getElementById("size-multiplier-slider");
  const valueSize = document.getElementById("size-multiplier-val");

  const toggleOrbits = document.getElementById("toggle-orbits");
  const toggleTrails = document.getElementById("toggle-trails");
  const toggleMoons = document.getElementById("toggle-moons");
  const toggleAsteroids = document.getElementById("toggle-asteroids");
  const toggleGrid = document.getElementById("toggle-grid");
  const toggleCameraLock = document.getElementById("toggle-camera-lock");

  const btnRecenterCam = document.getElementById("btn-recenter-cam");
  const btnResetZoom = document.getElementById("btn-reset-zoom");

  const navButtons = document.querySelectorAll("#footer-navigator .nav-item");

  // --- Vinculação de Eventos: Velocidade do Tempo ---
  sliderSpeed.addEventListener("input", (e) => {
    const val = parseFloat(e.target.value);
    simState.timeSpeed = val;
    valueSpeed.textContent = formatSpeedLabel(val);
  });

  btnPlayPause.addEventListener("click", () => {
    simState.isPlaying = !simState.isPlaying;
    updatePlayPauseState();
  });

  btnResetTime.addEventListener("click", () => {
    simState.time = 0;
    // Limpa os rastros históricos para evitar linhas cruzando a tela
    Object.keys(trailsHistory).forEach(k => trailsHistory[k] = []);
  });

  // --- Vinculação de Eventos: Modos de Escala ---
  btnScaleSchematic.addEventListener("click", () => {
    if (simState.scaleMode !== "schematic") {
      simState.scaleMode = "schematic";
      btnScaleSchematic.classList.add("active");
      btnScaleRealistic.classList.remove("active");
      Object.keys(trailsHistory).forEach(k => trailsHistory[k] = []);
      resetCamera();
    }
  });

  btnScaleRealistic.addEventListener("click", () => {
    if (simState.scaleMode !== "realistic") {
      simState.scaleMode = "realistic";
      btnScaleRealistic.classList.add("active");
      btnScaleSchematic.classList.remove("active");
      Object.keys(trailsHistory).forEach(k => trailsHistory[k] = []);
      resetCamera();
    }
  });

  // --- Vinculação de Eventos: Modo de Câmera (2D / 3D) ---
  // Por padrão começa em 2D, esconde controles de mouse 3D
  mouseActionGroup.classList.add("hidden");

  btnView2D.addEventListener("click", () => {
    if (simState.viewMode !== "2d") {
      simState.viewMode = "2d";
      btnView2D.classList.add("active");
      btnView3D.classList.remove("active");
      mouseActionGroup.classList.add("hidden");
      Object.keys(trailsHistory).forEach(k => trailsHistory[k] = []);
      resetCamera();
    }
  });

  btnView3D.addEventListener("click", () => {
    if (simState.viewMode !== "3d") {
      simState.viewMode = "3d";
      btnView3D.classList.add("active");
      btnView2D.classList.remove("active");
      mouseActionGroup.classList.remove("hidden");
      Object.keys(trailsHistory).forEach(k => trailsHistory[k] = []);
      resetCamera();
    }
  });

  // --- Vinculação de Eventos: Ação do Mouse ---
  btnMouseRotate.addEventListener("click", () => {
    simState.mouseMode = "rotate";
    btnMouseRotate.classList.add("active");
    btnMousePan.classList.remove("active");
  });

  btnMousePan.addEventListener("click", () => {
    simState.mouseMode = "pan";
    btnMousePan.classList.add("active");
    btnMouseRotate.classList.remove("active");
  });

  // --- Vinculação de Eventos: Multiplicador de Tamanho ---
  sliderSize.addEventListener("input", (e) => {
    const val = parseFloat(e.target.value);
    simState.sizeMultiplier = val;
    valueSize.textContent = val.toFixed(1) + "x";
  });

  // --- Vinculação de Eventos: Alternadores Visuais ---
  toggleOrbits.addEventListener("change", (e) => {
    simState.showOrbits = e.target.checked;
  });

  toggleTrails.addEventListener("change", (e) => {
    simState.showTrails = e.target.checked;
    if (!simState.showTrails) {
      Object.keys(trailsHistory).forEach(k => trailsHistory[k] = []);
    }
  });

  toggleMoons.addEventListener("change", (e) => {
    simState.showMoons = e.target.checked;
  });

  toggleAsteroids.addEventListener("change", (e) => {
    simState.showAsteroids = e.target.checked;
  });

  toggleGrid.addEventListener("change", (e) => {
    simState.showGrid = e.target.checked;
  });

  toggleCameraLock.addEventListener("change", (e) => {
    simState.isCameraLocked = e.target.checked;
  });

  // --- Vinculação de Eventos: Câmera ---
  btnRecenterCam.addEventListener("click", () => {
    simState.focusedBodyId = "sun";
    simState.isCameraLocked = true;
    syncCameraLockCheckbox(true);
    updateActiveNavButton("sun");
    selectBody("sun");
  });

  btnResetZoom.addEventListener("click", () => {
    simState.zoom = simState.scaleMode === "schematic" ? 1.0 : 0.05;
  });

  // --- Vinculação de Eventos: Barra de Navegação de Astros ---
  navButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-id");
      updateActiveNavButton(id);
      selectBody(id);
    });
  });

  // --- Atualiza relógio no topo periodicamente ---
  setInterval(updateHeaderTime, 100);
}

/**
 * Sincroniza visualmente o switch da trava de câmera na UI
 */
function syncCameraLockCheckbox(isLocked) {
  const cb = document.getElementById("toggle-camera-lock");
  if (cb) {
    cb.checked = isLocked;
  }
}

/**
 * Formata o rótulo de velocidade temporal na UI
 */
function formatSpeedLabel(val) {
  if (val < 1) {
    const hours = (val * 24).toFixed(1);
    return `${hours}h/s`;
  }
  if (val >= 365) {
    return `${(val / 365).toFixed(1)} ano/s`;
  }
  if (val >= 30) {
    return `${(val / 30).toFixed(1)} meses/s`;
  }
  return `${val.toFixed(1)} dias/s`;
}

/**
 * Atualiza o ícone e texto de Play/Pause na UI
 */
function updatePlayPauseState() {
  const btnPlayPause = document.getElementById("btn-play-pause");
  const iconPlayPause = document.getElementById("play-pause-icon");
  const textPlayPause = document.getElementById("play-pause-text");
  const statusIndicator = document.getElementById("pulse-indicator");
  const statusText = document.getElementById("sim-status-text");

  if (simState.isPlaying) {
    iconPlayPause.className = "fa-solid fa-pause";
    textPlayPause.textContent = "Pausar";
    btnPlayPause.classList.add("btn-primary");
    statusIndicator.style.backgroundColor = "var(--success-color)";
    statusIndicator.style.boxShadow = "0 0 8px var(--success-color)";
    statusText.textContent = "Simulação Ativa";
  } else {
    iconPlayPause.className = "fa-solid fa-play";
    textPlayPause.textContent = "Continuar";
    btnPlayPause.classList.remove("btn-primary");
    statusIndicator.style.backgroundColor = "var(--warning-color)";
    statusIndicator.style.boxShadow = "0 0 8px var(--warning-color)";
    statusText.textContent = "Simulação Pausada";
  }
}

/**
 * Atualiza a contagem dos dias ou anos simulados no cabeçalho
 */
function updateHeaderTime() {
  const timeDisplay = document.getElementById("time-display");
  if (!timeDisplay) return;

  const totalDays = simState.time;
  if (totalDays < 365.25) {
    timeDisplay.textContent = `Dia ${totalDays.toFixed(1)}`;
  } else {
    const years = totalDays / 365.25;
    const days = totalDays % 365.25;
    timeDisplay.textContent = `${years.toFixed(0)} ano(s) e ${days.toFixed(0)} dia(s)`;
  }
}

/**
 * Altera a classe visual ativa na barra de atalhos inferior
 */
function updateActiveNavButton(bodyId) {
  const navButtons = document.querySelectorAll("#footer-navigator .nav-item");
  navButtons.forEach(btn => {
    if (btn.getAttribute("data-id") === bodyId) {
      btn.classList.add("active");
      // Faz o scroll automático no rodapé se o botão estiver fora da tela
      btn.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    } else {
      btn.classList.remove("active");
    }
  });
}

/**
 * Função global chamada pelo motor físico ao selecionar um astro
 * Preenche todos os campos informativos do painel lateral direito
 */
function updateUIForSelectedBody(body) {
  const content = document.getElementById("inspector-content");
  const empty = document.getElementById("inspector-empty");

  if (!body) {
    content.style.display = "none";
    empty.style.display = "block";
    return;
  }

  content.style.display = "block";
  empty.style.display = "none";

  // 1. Atualiza Nomes e Detalhes Textuais
  document.getElementById("inspector-display-name").textContent = body.displayName;
  document.getElementById("inspector-real-name").textContent = body.name;
  document.getElementById("inspector-desc").textContent = body.description;
  document.getElementById("inspector-fact").textContent = body.funFact || "Um fascinante corpo celeste de nosso sistema estelar.";

  // Define o tipo de astro
  const typeEl = document.getElementById("inspector-type");
  if (body.type === "star") {
    typeEl.textContent = "Estrela";
    typeEl.style.background = "rgba(245, 158, 11, 0.15)";
    typeEl.style.borderColor = "var(--warning-color)";
  } else if (body.type === "planet") {
    typeEl.textContent = "Planeta";
    typeEl.style.background = "rgba(79, 70, 229, 0.15)";
    typeEl.style.borderColor = "var(--accent-blue)";
  } else if (body.type === "dwarf") {
    typeEl.textContent = "Planeta Anão";
    typeEl.style.background = "rgba(6, 182, 212, 0.15)";
    typeEl.style.borderColor = "var(--accent-cyan)";
  } else {
    typeEl.textContent = "Lua / Satélite";
    typeEl.style.background = "rgba(154, 165, 191, 0.15)";
    typeEl.style.borderColor = "var(--text-secondary)";
  }

  // 2. Atualiza a mini-esfera 3D do painel de visualização lateral
  const sphere = document.getElementById("inspector-sphere");
  const glow = document.getElementById("inspector-glow");

  // Limpa propriedades anteriores
  sphere.style.background = "";
  sphere.style.boxShadow = "";
  glow.style.background = "";

  if (body.gradientColors && body.gradientColors.length > 0) {
    const colors = body.gradientColors;
    // Gradiente esférico simulado via CSS linear-gradient
    sphere.style.background = `linear-gradient(135deg, ${colors[colors.length-1]} 20%, ${colors[0]} 100%)`;
    sphere.style.boxShadow = `inset -8px -8px 12px rgba(0,0,0,0.85), 0 0 15px ${colors[colors.length-1]}`;
    glow.style.background = colors[colors.length-1];
  } else {
    const baseColor = body.color || "#cccccc";
    sphere.style.background = `linear-gradient(135deg, ${baseColor} 20%, #1a1a1a 100%)`;
    sphere.style.boxShadow = `inset -8px -8px 12px rgba(0,0,0,0.85), 0 0 15px ${baseColor}`;
    glow.style.background = baseColor;
  }

  // 3. Atualiza Grid de Estatísticas Reais
  document.getElementById("stat-diameter").textContent = formatNumber(body.diameter) + " km";
  document.getElementById("stat-mass").textContent = body.mass;
  document.getElementById("stat-temp").textContent = body.temperature;

  const statDistCard = document.getElementById("card-distance");
  const labelDist = document.getElementById("label-distance");
  const statDist = document.getElementById("stat-distance");

  const statPeriodCard = document.getElementById("card-period");
  const labelPeriod = document.getElementById("label-period");
  const statPeriod = document.getElementById("stat-period");

  const labelRotation = document.getElementById("label-rotation");
  const statRotation = document.getElementById("stat-rotation");

  // Ajusta formato das estatísticas se for Estrela, Planeta ou Lua
  if (body.type === "star") {
    // Esconde distância e período orbital para o Sol
    statDistCard.style.display = "none";
    statPeriodCard.style.display = "none";
    
    // Período de Rotação equatorial do Sol é ~25 dias terrestres
    statRotation.textContent = "25.3 dias terrestres";
  } else if (body.parentPlanet) {
    // É uma Lua
    statDistCard.style.display = "block";
    statPeriodCard.style.display = "block";

    labelDist.textContent = "Distância do Planeta";
    // Distância da lua em km.
    // O valor semiMajorAxis nas luas está em UA
    const kmDist = body.semiMajorAxis * SOLAR_SYSTEM_DATA.consts.AU_TO_KM;
    statDist.textContent = formatNumber(Math.round(kmDist)) + " km";

    labelPeriod.textContent = "Período Orbital";
    statPeriod.textContent = body.orbitalPeriod + " dias";

    statRotation.textContent = body.orbitalPeriod + " dias (Acoplada)";
  } else {
    // É um Planeta ou Planeta Anão
    statDistCard.style.display = "block";
    statPeriodCard.style.display = "block";

    labelDist.textContent = "Distância Média ao Sol";
    statDist.textContent = body.semiMajorAxis + " UA";

    labelPeriod.textContent = "Período Orbital (Ano)";
    if (body.orbitalPeriod >= 365) {
      statPeriod.textContent = (body.orbitalPeriod / 365.25).toFixed(1) + " anos";
    } else {
      statPeriod.textContent = body.orbitalPeriod + " dias";
    }

    // Período de Rotação (Dia)
    const rot = body.rotationPeriod;
    if (Math.abs(rot) < 24) {
      statRotation.textContent = Math.abs(rot).toFixed(1) + " horas";
    } else {
      // Converte para dias terrestres
      const rotDays = rot / 24;
      statRotation.textContent = Math.abs(rotDays).toFixed(1) + " dias terrestres";
    }
    if (rot < 0) {
      statRotation.textContent += " (Retrógrado)";
    }
  }

  // 4. Preenche a lista de Luas (Satélites)
  const moonsWrapper = document.getElementById("inspector-moons-wrapper");
  const moonsList = document.getElementById("inspector-moons-list");
  
  moonsList.innerHTML = ""; // Limpa lista

  if (body.moons && body.moons.length > 0) {
    moonsWrapper.style.display = "flex";
    
    body.moons.forEach(moon => {
      const item = document.createElement("div");
      item.className = "moon-item";
      item.innerHTML = `
        <div class="moon-item-info">
          <span class="moon-bullet" style="background-color: ${moon.color || '#fff'}"></span>
          <span>${moon.displayName}</span>
        </div>
        <span class="text-muted" style="font-size: 0.75rem">${formatNumber(moon.diameter)} km</span>
      `;

      // Clique na lua foca nela e abre seus detalhes
      item.addEventListener("click", (e) => {
        e.stopPropagation(); // Evita re-trigger
        // Foca e seleciona a lua
        selectBody(moon.id);
      });

      moonsList.appendChild(item);
    });
  } else {
    // Se o corpo em si for uma Lua, ou um planeta sem luas (Vênus/Mercúrio)
    moonsWrapper.style.display = "none";
  }

  // Ajusta a classe ativa correspondente no rodapé de atalhos se for planeta/Sol
  if (body.type !== "moon") {
    updateActiveNavButton(body.id);
  } else if (body.parentPlanet) {
    // Se for lua, destaca o planeta pai na navegação inferior para contexto
    updateActiveNavButton(body.parentPlanet.id);
  }
}

/**
 * Função utilitária para formatação de números grandes (Ex: 1000000 -> 1.000.000)
 */
function formatNumber(num) {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}
