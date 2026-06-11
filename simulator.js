/**
 * Simulador do Sistema Solar - Motor Físico e Gráfico 3D
 * Desenha os astros usando equações Keplerianas reais em perspectiva 3D.
 */

// Configuração do estado da simulação
const simState = {
  time: 0,                   // Tempo acumulado (em dias terrestres na simulação)
  timeSpeed: 1,              // Multiplicador de velocidade (dias simulados por segundo real)
  isPlaying: true,           // Flag de reprodução
  scaleMode: "schematic",    // 'schematic' ou 'realistic'
  viewMode: "2d",            // '2d' (plano de topo) ou '3d' (perspectiva)
  showOrbits: true,          // Mostrar linhas das órbitas
  showTrails: true,          // Mostrar rastros
  showMoons: true,           // Mostrar luas
  showAsteroids: true,       // Mostrar cinturão de asteroides
  showGrid: true,            // Mostrar grade eclíptica
  isCameraLocked: true,      // Travar foco no astro selecionado
  sizeMultiplier: 1.0,       // Multiplicador de tamanho dos planetas
  mouseMode: "rotate",       // 'rotate' ou 'pan' (ação padrão do arrasto esquerdo)
  zoom: 1,                   // Nível de zoom
  panX: 0,                   // Deslocamento X da câmera (pixels)
  panY: 0,                   // Deslocamento Y da câmera (pixels)
  yaw: 0,                    // Rotação horizontal da câmera em 3D (radianos)
  pitch: 0.6,                // Inclinação vertical da câmera em 3D (radianos, aprox 35 graus)
  focusedBodyId: "sun",      // Astro em foco ('sun', ou ids dos planetas/luas)
  selectedBody: null,        // Astro selecionado atualmente
  hoveredBody: null          // Astro sob o cursor do mouse
};

// Referências do Canvas
let canvas;
let ctx;

// Estrelas de fundo e cinturão
let stars = [];
let asteroids = [];

// Histórico de posições para rastros (Trails em 3D)
const trailsHistory = {};

/**
 * Inicializa a simulação
 */
function initSimulator() {
  canvas = document.getElementById("simulation-canvas");
  ctx = canvas.getContext("2d");

  // Ajusta tamanho inicial
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  // Inicializa fundo e cinturão de asteroides
  generateStarfield();
  generateAsteroidBelt();

  // Configura a câmera inicialmente
  resetCamera();

  // Registra eventos de mouse e toque
  initInteractionEvents();

  // Define astro selecionado inicial
  selectBody("sun");

  // Inicia loop de renderização
  requestAnimationFrame(loop);
}

/**
 * Ajusta o canvas ao tamanho da janela
 */
function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

/**
 * Centraliza a câmera no Sol e redefine o zoom
 */
function resetCamera() {
  simState.zoom = simState.scaleMode === "schematic" ? 1.0 : 0.05;
  simState.panX = canvas.width / 2;
  simState.panY = canvas.height / 2;
  // Reseta rotações ao redefinir
  simState.yaw = 0;
  simState.pitch = 0.6;
}

/**
 * Gera campo de estrelas aleatórias (com parallax)
 */
function generateStarfield() {
  stars = [];
  const width = 8000;
  const height = 8000;
  for (let i = 0; i < 600; i++) {
    stars.push({
      x: (Math.random() - 0.5) * width,
      y: (Math.random() - 0.5) * height,
      z: (Math.random() - 0.5) * 4000, // Profundidade das estrelas
      size: Math.random() * 1.5 + 0.5,
      opacity: Math.random() * 0.7 + 0.3,
      color: getRandomStarColor()
    });
  }
}

function getRandomStarColor() {
  const colors = ["#ffffff", "#e0f2fe", "#fef3c7", "#fee2e2", "#bae6fd"];
  return colors[Math.floor(Math.random() * colors.length)];
}

/**
 * Gera as partículas do cinturão de asteroides entre Marte e Júpiter
 */
function generateAsteroidBelt() {
  asteroids = [];
  const minAU = 2.1;
  const maxAU = 3.3;

  for (let i = 0; i < 450; i++) {
    const semiMajorAxis = minAU + Math.random() * (maxAU - minAU);
    const eccentricity = Math.random() * 0.12; 
    const inclination = (Math.random() - 0.5) * 8; // Inclinação orbital aleatória
    const startAngle = Math.random() * Math.PI * 2;
    const orbitalPeriod = Math.sqrt(Math.pow(semiMajorAxis, 3)) * 365.25;

    asteroids.push({
      semiMajorAxis,
      eccentricity,
      inclination,
      orbitalPeriod,
      startAngle,
      size: Math.random() * 1.2 + 0.3,
      color: `rgba(140, 140, 150, ${Math.random() * 0.4 + 0.2})`
    });
  }
}

/**
 * Resolve a Equação de Kepler: M = E - e * sin(E)
 * Método de Newton-Raphson
 */
function solveKepler(M, e) {
  let E = M;
  const tolerance = 1e-6;
  const maxIterations = 20;

  for (let i = 0; i < maxIterations; i++) {
    const delta = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
    E -= delta;
    if (Math.abs(delta) < tolerance) break;
  }
  return E;
}

/**
 * Calcula a posição de um astro baseando-se no tempo acumulado
 * Retorna as coordenadas X, Y e Z relativas ao Sol em UA (Unidades Astronômicas)
 */
function getOrbitPosition(body, time) {
  if (body.id === "sun") {
    return { x: 0, y: 0, z: 0 };
  }

  const n = (2 * Math.PI) / body.orbitalPeriod;
  const M = n * time;

  const E = solveKepler(M, body.eccentricity);

  // Plano orbital local
  const xp = body.semiMajorAxis * (Math.cos(E) - body.eccentricity);
  const yp = body.semiMajorAxis * Math.sqrt(1 - Math.pow(body.eccentricity, 2)) * Math.sin(E);

  // Rotação orbital em 3D baseada na inclinação real
  const i = body.inclination * (Math.PI / 180);
  const omega = (body.inclination * 1.5) * (Math.PI / 180); // Longitude do nó ascendente aproximada para variedade

  const x = xp * Math.cos(omega) - yp * Math.sin(omega) * Math.cos(i);
  const y = xp * Math.sin(omega) + yp * Math.cos(omega) * Math.cos(i);
  const z = yp * Math.sin(i);

  return { x, y, z };
}

/**
 * Escala distâncias físicas (UA) para pixels na tela
 */
function getScaledDistance(distAU) {
  if (simState.scaleMode === "realistic") {
    return distAU * 250;
  } else {
    if (distAU === 0) return 0;
    
    const planetSpacing = {
      mercury: 75,
      venus: 120,
      earth: 170,
      mars: 220,
      jupiter: 300,
      saturn: 390,
      uranus: 480,
      neptune: 570,
      pluto: 650
    };

    if (distAU <= 0.45) return planetSpacing.mercury;
    if (distAU <= 0.8) return planetSpacing.venus;
    if (distAU <= 1.1) return planetSpacing.earth;
    if (distAU <= 1.6) return planetSpacing.mars;
    if (distAU <= 5.5) return planetSpacing.jupiter;
    if (distAU <= 10.0) return planetSpacing.saturn;
    if (distAU <= 20.0) return planetSpacing.uranus;
    if (distAU <= 31.0) return planetSpacing.neptune;
    return planetSpacing.pluto;
  }
}

/**
 * Escala o diâmetro dos planetas (km) para raio de desenho (pixels)
 */
function getScaledRadius(diameterKM, type, id) {
  if (simState.scaleMode === "realistic") {
    if (type === "star") return Math.max(15, (diameterKM / 1392700) * 80);
    return Math.max(1.5, (diameterKM / 2) / 10000); 
  } else {
    if (type === "star") return 36;
    
    const sizes = {
      mercury: 6,
      venus: 10,
      earth: 11,
      mars: 7,
      jupiter: 22,
      saturn: 18,
      uranus: 14,
      neptune: 13,
      pluto: 5
    };
    return sizes[id] || 8;
  }
}

/**
 * Escala posições físicas 3D (UA) para pixels 3D preservando a direção orbital
 */
function getScaled3DPosition(xAU, yAU, zAU) {
  const dist = Math.sqrt(xAU * xAU + yAU * yAU + zAU * zAU);
  if (dist === 0) return { x: 0, y: 0, z: 0 };
  const scaledDist = getScaledDistance(dist);
  return {
    x: (xAU / dist) * scaledDist,
    y: (yAU / dist) * scaledDist,
    z: (zAU / dist) * scaledDist
  };
}

/**
 * Projetor de Coordenadas 3D físicas (UA) para plano do Canvas 2D
 */
function getProjectedCoords(xAU, yAU, zAU) {
  // 1. Obtém posição física escalada (pixels virtuais)
  const posScaled = getScaled3DPosition(xAU, yAU, zAU);

  // 2. Aplica rotação de câmera (yaw e pitch) se em modo 3D
  let xRot = posScaled.x;
  let yRot = posScaled.y;
  let zRot = posScaled.z;

  if (simState.viewMode === "3d") {
    const cosY = Math.cos(simState.yaw);
    const sinY = Math.sin(simState.yaw);
    const cosP = Math.cos(simState.pitch);
    const sinP = Math.sin(simState.pitch);

    // Rotação horizontal (Yaw) em torno do eixo Z vertical
    const x1 = posScaled.x * cosY - posScaled.y * sinY;
    const y1 = posScaled.x * sinY + posScaled.y * cosY;
    const z1 = posScaled.z;

    // Rotação vertical (Pitch) em torno do eixo X horizontal da tela
    xRot = x1;
    yRot = y1 * cosP - z1 * sinP;
    zRot = y1 * sinP + z1 * cosP;
  }

  // 3. Aplica Zoom e Translação (panX, panY)
  return {
    x: xRot * simState.zoom + simState.panX,
    y: yRot * simState.zoom + simState.panY,
    depth: zRot // Valor de profundidade útil para o algoritmo Painter's
  };
}

/**
 * Método compatível legado que chama a projeção 3D com Z = 0
 */
function toScreenCoords(xAU, yAU) {
  return getProjectedCoords(xAU, yAU, 0);
}

/**
 * Converte coordenadas da tela de volta para pixels planos
 */
function toSimCoords(screenX, screenY) {
  return {
    x: (screenX - simState.panX) / simState.zoom,
    y: (screenY - simState.panY) / simState.zoom
  };
}

/**
 * Loop principal
 */
function loop(timestamp) {
  if (simState.isPlaying) {
    const deltaDays = (1 / 60) * simState.timeSpeed;
    simState.time += deltaDays;
  }

  draw();
  requestAnimationFrame(loop);
}

/**
 * Renderiza o Sistema Solar
 */
function draw() {
  ctx.fillStyle = "#020306";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Mantém a câmera travada no planeta selecionado caso ativado
  updateCameraFocus();

  // 1. Desenha Estrelas
  drawStars();

  // 2. Grade Eclíptica 3D
  if (simState.showGrid) {
    drawEclipticGrid();
  }

  // 3. Cinturão de Asteroides
  if (simState.showAsteroids) {
    drawAsteroidBelt();
  }

  // Lista de renderização para Painter's Algorithm
  const drawList = [];

  // Posição e raio do Sol
  const sunProj = getProjectedCoords(0, 0, 0);
  const sunRadius = getScaledRadius(SOLAR_SYSTEM_DATA.sun.diameter, "star", "sun") * simState.zoom;
  
  drawList.push({
    id: "sun",
    type: "sun",
    body: SOLAR_SYSTEM_DATA.sun,
    x: sunProj.x,
    y: sunProj.y,
    depth: sunProj.depth,
    radius: sunRadius,
    pos3d: { x: 0, y: 0, z: 0 }
  });

  // Calcula trajetórias e prepara planetas/luas para renderização
  SOLAR_SYSTEM_DATA.planets.forEach(planet => {
    const planetPos = getOrbitPosition(planet, simState.time);
    const planetProj = getProjectedCoords(planetPos.x, planetPos.y, planetPos.z);
    
    const baseRadius = getScaledRadius(planet.diameter, planet.type, planet.id);
    const sizeMult = planet.id === "sun" ? 1.0 : simState.sizeMultiplier;
    const planetRadius = baseRadius * sizeMult * simState.zoom;

    // Atualiza rastros
    updateTrails(planet.id, planetPos);

    // Órbitas e rastros são renderizados no plano de fundo
    if (simState.showOrbits) {
      drawOrbitLine(planet);
    }
    if (simState.showTrails) {
      drawTrail(planet.id, planet.color);
    }

    // Adiciona o planeta à fila de desenho
    drawList.push({
      id: planet.id,
      type: "planet",
      body: planet,
      x: planetProj.x,
      y: planetProj.y,
      depth: planetProj.depth,
      radius: planetRadius,
      pos3d: planetPos
    });

    // Luas do Planeta
    if (simState.showMoons && planet.moons && planet.moons.length > 0) {
      planet.moons.forEach(moon => {
        const moonSpeed = (2 * Math.PI) / moon.orbitalPeriod;
        const currentAngle = moonSpeed * simState.time;
        
        const moonDistAU = simState.scaleMode === "schematic" 
          ? (0.05 + planet.moons.indexOf(moon) * 0.02) 
          : moon.semiMajorAxis;
          
        const mx = moonDistAU * Math.cos(currentAngle);
        const my = moonDistAU * Math.sin(currentAngle);
        
        const moonPos = {
          x: planetPos.x + mx,
          y: planetPos.y + my,
          z: planetPos.z
        };

        const moonProj = getProjectedCoords(moonPos.x, moonPos.y, moonPos.z);
        const moonRadius = (simState.scaleMode === "schematic" ? 2 : Math.max(0.6, (moon.diameter / 12742) * 5 * simState.zoom)) * simState.sizeMultiplier;

        // Órbita da lua
        if (simState.showOrbits && simState.zoom > 0.1) {
          drawMoonOrbitLine(planetPos, moonDistAU);
        }

        // Adiciona a lua à fila de desenho
        drawList.push({
          id: moon.id,
          type: "moon",
          body: moon,
          parentPlanet: planet,
          x: moonProj.x,
          y: moonProj.y,
          depth: moonProj.depth,
          radius: moonRadius,
          pos3d: moonPos
        });
      });
    }
  });

  // Painter's Algorithm: ordena por profundidade (Z2) ascendente
  // Menor depth (fundo) desenhado primeiro. Maior depth (frente) desenhado depois.
  drawList.sort((a, b) => a.depth - b.depth);

  // Desenha os corpos na ordem tridimensional correta
  drawList.forEach(item => {
    if (item.type === "sun") {
      drawSun(item.x, item.y, item.radius);
    } else if (item.type === "planet") {
      drawPlanet(item.body, item.x, item.y, item.radius, item.pos3d);
      if (item.body.hasRings) {
        drawRings(item.body, item.x, item.y, item.radius);
      }
    } else if (item.type === "moon") {
      drawMoon(item.body, item.x, item.y, item.radius);
    }

    // Indicadores e glows por cima
    drawAstroIndicators(item.body, item.x, item.y, item.radius);
  });
}

/**
 * Mantém o centro da visualização focado no astro travado
 */
function updateCameraFocus() {
  if (!simState.isCameraLocked) {
    return; // Câmera solta, permite arrasto livre
  }

  let targetX = canvas.width / 2;
  let targetY = canvas.height / 2;

  let focusX = 0;
  let focusY = 0;
  let focusZ = 0;

  if (simState.focusedBodyId && simState.focusedBodyId !== "sun") {
    let focusBody = SOLAR_SYSTEM_DATA.planets.find(p => p.id === simState.focusedBodyId);
    
    if (focusBody) {
      const pos = getOrbitPosition(focusBody, simState.time);
      focusX = pos.x;
      focusY = pos.y;
      focusZ = pos.z;
    } else {
      // É uma lua focada
      SOLAR_SYSTEM_DATA.planets.forEach(p => {
        const moon = p.moons.find(m => m.id === simState.focusedBodyId);
        if (moon) {
          const parentPos = getOrbitPosition(p, simState.time);
          const moonSpeed = (2 * Math.PI) / moon.orbitalPeriod;
          const currentAngle = moonSpeed * simState.time;
          const moonDistAU = simState.scaleMode === "schematic" ? (0.05 + p.moons.indexOf(moon) * 0.02) : moon.semiMajorAxis;
          
          focusX = parentPos.x + moonDistAU * Math.cos(currentAngle);
          focusY = parentPos.y + moonDistAU * Math.sin(currentAngle);
          focusZ = parentPos.z;
        }
      });
    }
  }

  // Calcula a projeção do foco sem o panX/panY da câmera
  const tempPanX = simState.panX;
  const tempPanY = simState.panY;
  simState.panX = 0;
  simState.panY = 0;
  
  const focusProj = getProjectedCoords(focusX, focusY, focusZ);
  
  simState.panX = tempPanX;
  simState.panY = tempPanY;

  // Pan correspondente para centrar o ponto projetado na tela
  const targetPanX = canvas.width / 2 - focusProj.x;
  const targetPanY = canvas.height / 2 - focusProj.y;

  // Interpolação de amortecimento da câmera
  simState.panX += (targetPanX - simState.panX) * 0.08;
  simState.panY += (targetPanY - simState.panY) * 0.08;
}

/**
 * Desenha estrelas com paralaxe 3D real baseada na rotação e pan da câmera
 */
function drawStars() {
  ctx.save();
  
  const cosY = Math.cos(simState.yaw);
  const sinY = Math.sin(simState.yaw);
  const cosP = Math.cos(simState.pitch);
  const sinP = Math.sin(simState.pitch);

  stars.forEach(star => {
    // Parolaxe de translação da câmera
    let sx = star.x - (simState.panX * 0.04);
    let sy = star.y - (simState.panY * 0.04);
    let sz = star.z;

    // Rotação em 3D das estrelas quando rotaciona a câmera
    if (simState.viewMode === "3d") {
      const x1 = sx * cosY - sy * sinY;
      const y1 = sx * sinY + sy * cosY;
      
      sx = x1;
      sy = y1 * cosP - sz * sinP;
    }

    // Loop na tela
    let drawX = sx % canvas.width;
    let drawY = sy % canvas.height;
    if (drawX < 0) drawX += canvas.width;
    if (drawY < 0) drawY += canvas.height;

    const blink = star.opacity * (0.8 + Math.sin(simState.time * 0.5 + star.x) * 0.2);

    ctx.fillStyle = star.color;
    ctx.globalAlpha = blink;
    ctx.fillRect(drawX, drawY, star.size, star.size);
  });
  ctx.restore();
}

/**
 * Desenha a grade eclíptica circular em 3D no plano Z = 0
 */
function drawEclipticGrid() {
  ctx.save();
  ctx.strokeStyle = "rgba(79, 70, 229, 0.07)";
  ctx.lineWidth = 1;

  let gridRays;
  if (simState.scaleMode === "schematic") {
    gridRays = [75, 120, 170, 220, 300, 390, 480, 570, 650];
  } else {
    gridRays = [0.5, 1.0, 1.5, 2.0, 3.5, 5.5, 9.5, 19.2, 30.0].map(getScaledDistance);
  }

  const scale1 = getScaledDistance(1);

  // Círculos da grade
  gridRays.forEach(ray => {
    ctx.beginPath();
    const steps = 90;
    for (let i = 0; i <= steps; i++) {
      const angle = (i / steps) * Math.PI * 2;
      const xAU = (ray * Math.cos(angle)) / scale1;
      const yAU = (ray * Math.sin(angle)) / scale1;
      
      const screenPos = getProjectedCoords(xAU, yAU, 0);
      if (i === 0) {
        ctx.moveTo(screenPos.x, screenPos.y);
      } else {
        ctx.lineTo(screenPos.x, screenPos.y);
      }
    }
    ctx.stroke();
  });

  // Eixos radiais cruzados
  ctx.strokeStyle = "rgba(79, 70, 229, 0.03)";
  const axes = [0, Math.PI / 4, Math.PI / 2, 3 * Math.PI / 4];
  const maxRay = gridRays[gridRays.length - 1];

  axes.forEach(angle => {
    ctx.beginPath();
    const x1 = (-maxRay * Math.cos(angle)) / scale1;
    const y1 = (-maxRay * Math.sin(angle)) / scale1;
    const p1 = getProjectedCoords(x1, y1, 0);

    const x2 = (maxRay * Math.cos(angle)) / scale1;
    const y2 = (maxRay * Math.sin(angle)) / scale1;
    const p2 = getProjectedCoords(x2, y2, 0);

    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();
  });

  ctx.restore();
}

/**
 * Desenha o Sol
 */
function drawSun(x, y, r) {
  if (r <= 0) return;
  ctx.save();

  const glowRadius = r * 3;
  const sunGlow = ctx.createRadialGradient(x, y, r * 0.5, x, y, glowRadius);
  sunGlow.addColorStop(0, "rgba(255, 220, 0, 1)");
  sunGlow.addColorStop(0.2, "rgba(255, 120, 0, 0.65)");
  sunGlow.addColorStop(0.5, "rgba(255, 50, 0, 0.2)");
  sunGlow.addColorStop(1, "rgba(255, 0, 0, 0)");

  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(x, y, glowRadius, 0, Math.PI * 2);
  ctx.fill();

  const bodyGlow = ctx.createRadialGradient(x - r * 0.2, y - r * 0.2, r * 0.1, x, y, r);
  bodyGlow.addColorStop(0, "#ffffff");
  bodyGlow.addColorStop(0.3, "#ffee66");
  bodyGlow.addColorStop(0.8, "#ffaa00");
  bodyGlow.addColorStop(1, "#ff3300");

  ctx.fillStyle = bodyGlow;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();

  const pulse = Math.sin(simState.time * 2.5) * 0.03;
  ctx.strokeStyle = "rgba(255, 170, 0, 0.45)";
  ctx.lineWidth = 1.5 * simState.zoom;
  ctx.beginPath();
  ctx.arc(x, y, r * (1.06 + pulse), 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

/**
 * Desenha a órbita elíptica em 3D
 */
function drawOrbitLine(body) {
  ctx.save();
  ctx.strokeStyle = `rgba(${hexToRgb(body.color)}, 0.14)`;
  ctx.lineWidth = simState.selectedBody && simState.selectedBody.id === body.id ? 1.8 : 1;
  ctx.beginPath();

  const points = 120;
  for (let i = 0; i <= points; i++) {
    const angle = (i / points) * Math.PI * 2;
    const E = solveKepler(angle, body.eccentricity);
    
    const xp = body.semiMajorAxis * (Math.cos(E) - body.eccentricity);
    const yp = body.semiMajorAxis * Math.sqrt(1 - Math.pow(body.eccentricity, 2)) * Math.sin(E);

    const i_rad = body.inclination * (Math.PI / 180);
    const omega = (body.inclination * 1.5) * (Math.PI / 180);

    const x = xp * Math.cos(omega) - yp * Math.sin(omega) * Math.cos(i_rad);
    const y = xp * Math.sin(omega) + yp * Math.cos(omega) * Math.cos(i_rad);
    const z = yp * Math.sin(i_rad);

    const screenPos = getProjectedCoords(x, y, z);

    if (i === 0) {
      ctx.moveTo(screenPos.x, screenPos.y);
    } else {
      ctx.lineTo(screenPos.x, screenPos.y);
    }
  }

  ctx.stroke();
  ctx.restore();
}

/**
 * Desenha a órbita circular tridimensional da Lua
 */
function drawMoonOrbitLine(planetPos, moonDistAU) {
  ctx.save();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
  ctx.lineWidth = 0.5;
  ctx.beginPath();

  const steps = 40;
  for (let i = 0; i <= steps; i++) {
    const angle = (i / steps) * Math.PI * 2;
    const mx = moonDistAU * Math.cos(angle);
    const my = moonDistAU * Math.sin(angle);
    
    const x = planetPos.x + mx;
    const y = planetPos.y + my;
    const z = planetPos.z;

    const screenPos = getProjectedCoords(x, y, z);
    if (i === 0) {
      ctx.moveTo(screenPos.x, screenPos.y);
    } else {
      ctx.lineTo(screenPos.x, screenPos.y);
    }
  }
  ctx.stroke();
  ctx.restore();
}

/**
 * Histórico de rastros em 3D
 */
function updateTrails(bodyId, currentPos) {
  if (!trailsHistory[bodyId]) {
    trailsHistory[bodyId] = [];
  }
  const trail = trailsHistory[bodyId];
  // Salva a coordenada física 3D do planeta
  trail.push({ x: currentPos.x, y: currentPos.y, z: currentPos.z });

  if (trail.length > 80) {
    trail.shift();
  }
}

/**
 * Desenha rastro em perspectiva 3D
 */
function drawTrail(bodyId, colorHex) {
  const trail = trailsHistory[bodyId];
  if (!trail || trail.length < 2) return;

  ctx.save();
  ctx.lineWidth = 1.6 * simState.zoom;
  
  const rgb = hexToRgb(colorHex);
  
  for (let i = 1; i < trail.length; i++) {
    const p1 = getProjectedCoords(trail[i - 1].x, trail[i - 1].y, trail[i - 1].z);
    const p2 = getProjectedCoords(trail[i].x, trail[i].y, trail[i].z);
    
    const alpha = (i / trail.length) * 0.22;

    ctx.strokeStyle = `rgba(${rgb}, ${alpha})`;
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Desenha o cinturão de asteroides orbitando em 3D
 */
function drawAsteroidBelt() {
  ctx.save();
  
  asteroids.forEach(asteroid => {
    const angleSpeed = (2 * Math.PI) / asteroid.orbitalPeriod;
    const currentAngle = asteroid.startAngle + angleSpeed * simState.time;
    
    const E = solveKepler(currentAngle, asteroid.eccentricity);
    const xp = asteroid.semiMajorAxis * (Math.cos(E) - asteroid.eccentricity);
    const yp = asteroid.semiMajorAxis * Math.sqrt(1 - Math.pow(asteroid.eccentricity, 2)) * Math.sin(E);

    const i_rad = asteroid.inclination * (Math.PI / 180);
    const omega = asteroid.startAngle; 

    const x = xp * Math.cos(omega) - yp * Math.sin(omega) * Math.cos(i_rad);
    const y = xp * Math.sin(omega) + yp * Math.cos(omega) * Math.cos(i_rad);
    const z = yp * Math.sin(i_rad);

    const screenPos = getProjectedCoords(x, y, z);

    if (screenPos.x >= 0 && screenPos.x <= canvas.width && screenPos.y >= 0 && screenPos.y <= canvas.height) {
      ctx.fillStyle = asteroid.color;
      ctx.fillRect(screenPos.x, screenPos.y, asteroid.size * simState.zoom, asteroid.size * simState.zoom);
    }
  });

  ctx.restore();
}

/**
 * Desenha planeta com iluminação direcional 3D
 */
function drawPlanet(planet, x, y, r, posAU) {
  if (r <= 0) return;
  ctx.save();

  const grad = ctx.createRadialGradient(
    x - r * 0.15, y - r * 0.15, r * 0.05,
    x, y, r
  );
  
  const colors = planet.gradientColors || [planet.color, "#000"];
  grad.addColorStop(0, colors[colors.length - 1]); 
  grad.addColorStop(0.5, colors[Math.floor(colors.length / 2)]);
  grad.addColorStop(1, colors[0]); 

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();

  // Sombreamento 3D direcional vindo do Sol
  const lightAngle = Math.atan2(posAU.y, posAU.x);
  
  ctx.fillStyle = "rgba(0, 0, 0, 0.65)";
  ctx.beginPath();
  ctx.arc(x, y, r + 0.5, lightAngle - Math.PI / 2, lightAngle + Math.PI / 2);
  ctx.fill();

  // Atmosfera glow sutil
  if (planet.id === "earth" || planet.id === "jupiter" || planet.id === "neptune" || planet.id === "venus") {
    ctx.strokeStyle = `rgba(${hexToRgb(planet.color)}, 0.45)`;
    ctx.lineWidth = 1.5 * simState.zoom;
    ctx.beginPath();
    ctx.arc(x, y, r + 1, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Desenha anéis com distorção de elipse 3D
 */
function drawRings(planet, x, y, planetRadius) {
  if (!planet.rings || planetRadius <= 0) return;
  ctx.save();

  const ringsConfig = planet.rings;
  const innerR = planetRadius * ringsConfig.innerRadius;
  const outerR = planetRadius * ringsConfig.outerRadius;

  // Compressão dos anéis para simular inclinação 3D
  const ellipseSquish = simState.viewMode === "3d" ? Math.max(0.1, Math.sin(simState.pitch) * 0.8) : 0.35;
  // Ângulo de rotação visual
  const rotation = 25 * (Math.PI / 180);

  ctx.translate(x, y);
  ctx.rotate(rotation);

  ringsConfig.ringLayers.forEach(layer => {
    const layerInner = innerR + (outerR - innerR) * 0.1;
    const layerOuter = outerR - (outerR - innerR) * 0.1;

    ctx.strokeStyle = layer.color;
    ctx.lineWidth = (layerOuter - layerInner) * layer.width;

    ctx.beginPath();
    ctx.ellipse(0, 0, (layerInner + layerOuter)/2, ((layerInner + layerOuter)/2) * ellipseSquish, 0, 0, Math.PI * 2);
    ctx.stroke();
  });

  ctx.restore();
}

/**
 * Desenha a lua
 */
function drawMoon(moon, x, y, r) {
  ctx.save();
  ctx.fillStyle = moon.color || "#cccccc";
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();

  // Foco seletor
  if (simState.focusedBodyId === moon.id) {
    ctx.strokeStyle = varColorToHex("--accent-cyan");
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(x, y, r + 3, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Desenha círculos seletores sci-fi
 */
function drawAstroIndicators(body, x, y, r) {
  if (r <= 0) return;
  const isSelected = simState.selectedBody && simState.selectedBody.id === body.id;
  const isHovered = simState.hoveredBody && simState.hoveredBody.id === body.id;

  if (isSelected) {
    ctx.save();
    const pulse = 4 + Math.sin(simState.time * 2) * 2;
    ctx.strokeStyle = varColorToHex("--accent-cyan");
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(x, y, r + pulse, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "rgba(6, 182, 212, 0.5)";
    ctx.lineWidth = 1;
    const cornerSize = 5;
    const offset = r + pulse;

    // Topo Esquerdo
    ctx.beginPath();
    ctx.moveTo(x - offset - cornerSize, y);
    ctx.lineTo(x - offset, y);
    ctx.lineTo(x, y - offset);
    ctx.lineTo(x, y - offset - cornerSize);
    ctx.stroke();

    ctx.restore();
  } else if (isHovered) {
    ctx.save();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.4)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(x, y, r + 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

/**
 * Eventos de Mouse e Toque
 */
function initInteractionEvents() {
  let isDragging = false;
  let dragAction = "rotate"; 
  
  let startX, startY;
  let startYaw, startPitch;

  canvas.addEventListener("contextmenu", (e) => {
    e.preventDefault();
  });

  canvas.addEventListener("mousedown", (e) => {
    isDragging = true;
    
    // Pan se botão direito, tecla shift, ou modo pan ativo
    const isPan = (e.button === 2 || e.shiftKey || simState.mouseMode === "pan");
    
    if (simState.viewMode === "2d") {
      dragAction = "pan";
    } else {
      dragAction = isPan ? "pan" : "rotate";
    }

    if (dragAction === "pan") {
      startX = e.clientX - simState.panX;
      startY = e.clientY - simState.panY;
    } else {
      startX = e.clientX;
      startY = e.clientY;
      startYaw = simState.yaw;
      startPitch = simState.pitch;
    }
  });

  window.addEventListener("mousemove", (e) => {
    if (isDragging) {
      if (dragAction === "pan") {
        simState.panX = e.clientX - startX;
        simState.panY = e.clientY - startY;
        
        // Desativa trava de câmera se arrastar a tela manualmente
        if (simState.isCameraLocked) {
          simState.isCameraLocked = false;
          if (typeof syncCameraLockCheckbox === "function") {
            syncCameraLockCheckbox(false);
          }
        }
      } else {
        // Rotacionar em 3D
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        
        const sensitivity = 0.007;
        simState.yaw = startYaw - dx * sensitivity;
        simState.pitch = Math.max(0.01, Math.min(Math.PI / 2 - 0.01, startPitch + dy * sensitivity));
      }
    }

    // Hover dos corpos
    const mousePos = { x: e.clientX, y: e.clientY };
    let foundHover = null;

    // Testar Sol
    const sunPos = getProjectedCoords(0, 0, 0);
    const sunRadius = getScaledRadius(SOLAR_SYSTEM_DATA.sun.diameter, "star", "sun") * simState.zoom;
    let dist = Math.hypot(mousePos.x - sunPos.x, mousePos.y - sunPos.y);
    
    if (dist <= Math.max(12, sunRadius)) {
      foundHover = SOLAR_SYSTEM_DATA.sun;
    }

    // Testar Planetas
    if (!foundHover) {
      for (const planet of SOLAR_SYSTEM_DATA.planets) {
        const pos = getOrbitPosition(planet, simState.time);
        const screenPos = getProjectedCoords(pos.x, pos.y, pos.z);
        const sizeMult = planet.id === "sun" ? 1.0 : simState.sizeMultiplier;
        const radius = getScaledRadius(planet.diameter, planet.type, planet.id) * sizeMult * simState.zoom;
        dist = Math.hypot(mousePos.x - screenPos.x, mousePos.y - screenPos.y);

        if (dist <= Math.max(12, radius)) {
          foundHover = planet;
          break;
        }

        // Testar Luas
        if (simState.showMoons && simState.zoom > 0.1) {
          for (const moon of planet.moons) {
            const moonSpeed = (2 * Math.PI) / moon.orbitalPeriod;
            const currentAngle = moonSpeed * simState.time;
            const moonDistAU = simState.scaleMode === "schematic" ? (0.05 + planet.moons.indexOf(moon) * 0.02) : moon.semiMajorAxis;
            
            const mx = moonDistAU * Math.cos(currentAngle);
            const my = moonDistAU * Math.sin(currentAngle);
            const moonProj = getProjectedCoords(pos.x + mx, pos.y + my, pos.z);

            const moonDist = Math.hypot(mousePos.x - moonProj.x, mousePos.y - moonProj.y);
            if (moonDist <= 10) {
              foundHover = moon;
              break;
            }
          }
          if (foundHover) break;
        }
      }
    }

    simState.hoveredBody = foundHover;
    canvas.style.cursor = foundHover ? "pointer" : (isDragging ? "grabbing" : "default");
  });

  window.addEventListener("mouseup", () => {
    isDragging = false;
  });

  canvas.addEventListener("click", () => {
    if (simState.hoveredBody) {
      selectBody(simState.hoveredBody.id);
    }
  });

  // Scroll Zoom
  canvas.addEventListener("wheel", (e) => {
    e.preventDefault();
    const zoomFactor = 1.15;
    const mouseX = e.clientX;
    const mouseY = e.clientY;

    const simPosBefore = toSimCoords(mouseX, mouseY);

    if (e.deltaY < 0) {
      simState.zoom = Math.min(100, simState.zoom * zoomFactor);
    } else {
      simState.zoom = Math.max(0.005, simState.zoom / zoomFactor);
    }

    simState.panX = mouseX - simPosBefore.x * simState.zoom;
    simState.panY = mouseY - simPosBefore.y * simState.zoom;
  }, { passive: false });
}

/**
 * Seleciona corpo celeste e foca câmera
 */
function selectBody(bodyId) {
  let selected = null;

  if (bodyId === "sun") {
    selected = SOLAR_SYSTEM_DATA.sun;
  } else {
    selected = SOLAR_SYSTEM_DATA.planets.find(p => p.id === bodyId);
    if (!selected) {
      SOLAR_SYSTEM_DATA.planets.forEach(p => {
        const moon = p.moons.find(m => m.id === bodyId);
        if (moon) {
          selected = moon;
          selected.parentPlanet = p;
        }
      });
    }
  }

  if (selected) {
    simState.selectedBody = selected;
    simState.focusedBodyId = bodyId;
    // Trava câmera automaticamente no novo foco selecionado
    simState.isCameraLocked = true;
    if (typeof syncCameraLockCheckbox === "function") {
      syncCameraLockCheckbox(true);
    }

    if (typeof updateUIForSelectedBody === "function") {
      updateUIForSelectedBody(selected);
    }
  }
}

function hexToRgb(hex) {
  hex = hex.replace(/^#/, "");
  let r = parseInt(hex.substring(0, 2), 16);
  let g = parseInt(hex.substring(2, 4), 16);
  let b = parseInt(hex.substring(4, 6), 16);
  return `${r}, ${g}, ${b}`;
}

function varColorToHex(varName) {
  const hex = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
  return hex || "#4f46e5";
}
