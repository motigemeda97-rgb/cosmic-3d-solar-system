import * as THREE from 'three';

const textureCache = new Map();

/**
 * Deterministic pseudo-random generator for reproducible planet surfaces.
 */
function createRng(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function makeCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  return { canvas, ctx };
}

function configureTexture(canvas, isColor = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 4;
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

function paintNoiseBlobs(ctx, w, h, rng, count, colors, minR, maxR, alphaMin = 0.08, alphaMax = 0.35) {
  for (let i = 0; i < count; i++) {
    const x = rng() * w;
    const y = rng() * h;
    const rx = minR + rng() * (maxR - minR);
    const ry = rx * (0.45 + rng() * 0.75);
    const color = colors[Math.floor(rng() * colors.length)];
    const alpha = alphaMin + rng() * (alphaMax - alphaMin);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rng() * Math.PI, 0, Math.PI * 2);
    ctx.fill();

    // Seamless horizontal wrap
    if (x - rx < 0) {
      ctx.beginPath();
      ctx.ellipse(x + w, y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (x + rx > w) {
      ctx.beginPath();
      ctx.ellipse(x - w, y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function paintGasBands(ctx, w, h, palette, rng, swirlStrength = 10) {
  // Base vertical gradient
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  palette.forEach((color, i) => {
    grad.addColorStop(i / Math.max(palette.length - 1, 1), color);
  });
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Horizontal turbulent streaks
  for (let i = 0; i < 65; i++) {
    const y = rng() * h;
    const bandH = 3 + rng() * 20;
    const color = palette[Math.floor(rng() * palette.length)];
    const alpha = 0.14 + rng() * 0.28;
    const freq = 1 + Math.floor(rng() * 4);
    const phase = rng() * Math.PI * 2;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= w; x += 16) {
      const wave = Math.sin((x / w) * Math.PI * 2 * freq + phase) * swirlStrength * (0.4 + rng() * 0.35);
      ctx.lineTo(x, y + wave);
    }
    for (let x = w; x >= 0; x -= 16) {
      const wave = Math.sin((x / w) * Math.PI * 2 * freq + phase) * swirlStrength * 0.45;
      ctx.lineTo(x, y + bandH + wave);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function createSunTexture() {
  const { canvas, ctx } = makeCanvas(1024, 512);
  const rng = createRng(101);

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#ff8e1c');
  grad.addColorStop(0.5, '#ffd85e');
  grad.addColorStop(1, '#ff7d14');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  // Convective plasma cells
  paintNoiseBlobs(
    ctx,
    1024,
    512,
    rng,
    380,
    ['#fff5b8', '#ffd147', '#ff9b24', '#ff640a', '#ffe88a'],
    8,
    46,
    0.18,
    0.5
  );

  // Subtle dark sunspots
  paintNoiseBlobs(ctx, 1024, 512, rng, 18, ['#8f2400', '#c44500'], 6, 18, 0.2, 0.45);

  return configureTexture(canvas, true);
}

function createMercuryTextures() {
  const { canvas, ctx } = makeCanvas(512, 256);
  const { canvas: bumpCanvas, ctx: bctx } = makeCanvas(512, 256);
  const rng = createRng(202);

  ctx.fillStyle = '#928a82';
  ctx.fillRect(0, 0, 512, 256);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 512, 256);

  paintNoiseBlobs(ctx, 512, 256, rng, 140, ['#736c65', '#aba39a', '#5f5953', '#beb5ab'], 6, 36, 0.16, 0.42);
  paintNoiseBlobs(bctx, 512, 256, rng, 120, ['#555555', '#aaaaaa', '#707070'], 5, 28, 0.18, 0.45);

  // Craters with soft rim highlight
  for (let i = 0; i < 95; i++) {
    const x = rng() * 512;
    const y = rng() * 256;
    const r = 2 + rng() * 14;

    ctx.save();
    ctx.strokeStyle = 'rgba(220, 214, 206, 0.32)';
    ctx.lineWidth = Math.max(1, r * 0.18);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = 'rgba(62, 58, 54, 0.35)';
    ctx.beginPath();
    ctx.arc(x, y, r * 0.85, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    bctx.save();
    bctx.strokeStyle = 'rgba(235, 235, 235, 0.55)';
    bctx.lineWidth = Math.max(1, r * 0.22);
    bctx.beginPath();
    bctx.arc(x, y, r, 0, Math.PI * 2);
    bctx.stroke();

    bctx.fillStyle = 'rgba(40, 40, 40, 0.65)';
    bctx.beginPath();
    bctx.arc(x, y, r * 0.8, 0, Math.PI * 2);
    bctx.fill();
    bctx.restore();
  }

  return {
    map: configureTexture(canvas, true),
    bumpMap: configureTexture(bumpCanvas, false),
  };
}

function createVenusTextures() {
  const { canvas, ctx } = makeCanvas(512, 256);
  const rng = createRng(303);

  paintGasBands(
    ctx,
    512,
    256,
    ['#c99142', '#e8c47d', '#f5dca4', '#d8a657', '#eac47b', '#be843b'],
    rng,
    14
  );

  paintNoiseBlobs(ctx, 512, 256, rng, 90, ['#fff0c9', '#d29747', '#f0cf8c'], 16, 62, 0.12, 0.3);

  return { map: configureTexture(canvas, true) };
}

function createEarthTextures() {
  const { canvas, ctx } = makeCanvas(1024, 512);
  const { canvas: bumpCanvas, ctx: bctx } = makeCanvas(1024, 512);
  const { canvas: cloudCanvas, ctx: cctx } = makeCanvas(1024, 512);
  const rng = createRng(404);

  // Deep ocean gradient
  const ocean = ctx.createLinearGradient(0, 0, 0, 512);
  ocean.addColorStop(0, '#0c3a6e');
  ocean.addColorStop(0.25, '#0a4d8c');
  ocean.addColorStop(0.5, '#0f62ab');
  ocean.addColorStop(0.75, '#0a4d8c');
  ocean.addColorStop(1, '#092e58');
  ctx.fillStyle = ocean;
  ctx.fillRect(0, 0, 1024, 512);

  bctx.fillStyle = '#181818';
  bctx.fillRect(0, 0, 1024, 512);

  // Ocean depth variation
  paintNoiseBlobs(ctx, 1024, 512, rng, 85, ['#167ac6', '#06335e', '#1e8ec9'], 30, 110, 0.15, 0.3);

  // Stylized believable continents
  const continents = [
    // North America
    { x: 215, y: 155, pts: [[-95, -55], [-30, -85], [60, -70], [82, -20], [52, 25], [22, 55], [-10, 88], [-35, 55], [-68, 12]] },
    // South America
    { x: 315, y: 318, pts: [[-35, -62], [18, -58], [52, -12], [30, 50], [-4, 98], [-22, 52], [-42, -10]] },
    // Europe
    { x: 525, y: 132, pts: [[-58, -22], [-10, -45], [52, -40], [64, -5], [28, 22], [-18, 20], [-52, 10]] },
    // Africa
    { x: 538, y: 268, pts: [[-64, -68], [22, -74], [76, -24], [52, 48], [14, 104], [-22, 68], [-44, 12], [-78, -20]] },
    // Asia
    { x: 700, y: 145, pts: [[-128, -42], [-42, -78], [72, -68], [148, -25], [122, 32], [68, 62], [-2, 64], [-58, 42], [-115, 10]] },
    // Australia
    { x: 818, y: 332, pts: [[-54, -22], [-5, -42], [54, -20], [52, 26], [10, 38], [-45, 22]] },
    // Greenland
    { x: 392, y: 74, pts: [[-32, -24], [18, -32], [38, -2], [10, 26], [-24, 18]] },
  ];

  const drawPolygon = (targetCtx, cx, cy, pts) => {
    targetCtx.beginPath();
    pts.forEach(([px, py], i) => {
      if (i === 0) targetCtx.moveTo(cx + px, cy + py);
      else targetCtx.lineTo(cx + px, cy + py);
    });
    targetCtx.closePath();
  };

  continents.forEach(({ x, y, pts }) => {
    // Shallow coastal glow
    ctx.save();
    drawPolygon(ctx, x, y, pts);
    ctx.strokeStyle = 'rgba(45, 190, 225, 0.45)';
    ctx.lineWidth = 14;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Landmass fill
    const landGrad = ctx.createLinearGradient(x - 60, y - 60, x + 60, y + 60);
    landGrad.addColorStop(0, '#2e7d4a');
    landGrad.addColorStop(0.5, '#468a4d');
    landGrad.addColorStop(1, '#7c9a4d');
    ctx.fillStyle = landGrad;
    ctx.fill();

    // Clip to continent for mountain/desert texture
    ctx.clip();
    paintNoiseBlobs(ctx, 1024, 512, rng, 28, ['#c4a46c', '#26613a', '#a38958', '#687d45'], 12, 38, 0.25, 0.55);
    ctx.restore();

    // Bump landmass elevation
    bctx.save();
    drawPolygon(bctx, x, y, pts);
    bctx.fillStyle = '#a6a6a6';
    bctx.fill();
    bctx.restore();
  });

  // Polar ice caps
  const topIce = ctx.createLinearGradient(0, 0, 0, 56);
  topIce.addColorStop(0, '#f2f7fc');
  topIce.addColorStop(0.7, '#d8e8f5');
  topIce.addColorStop(1, 'rgba(216, 232, 245, 0)');
  ctx.fillStyle = topIce;
  ctx.fillRect(0, 0, 1024, 56);

  const botIce = ctx.createLinearGradient(0, 512, 0, 444);
  botIce.addColorStop(0, '#f2f7fc');
  botIce.addColorStop(0.65, '#d8e8f5');
  botIce.addColorStop(1, 'rgba(216, 232, 245, 0)');
  ctx.fillStyle = botIce;
  ctx.fillRect(0, 444, 1024, 68);

  // Subtle wispy cloud layer
  cctx.clearRect(0, 0, 1024, 512);
  paintNoiseBlobs(cctx, 1024, 512, rng, 210, ['#ffffff', '#eaf4ff'], 12, 58, 0.14, 0.42);
  // Extra swirling equatorial cloud wisps
  for (let i = 0; i < 40; i++) {
    const x = rng() * 1024;
    const y = 60 + rng() * 392;
    cctx.save();
    cctx.globalAlpha = 0.22 + rng() * 0.28;
    cctx.fillStyle = '#ffffff';
    cctx.beginPath();
    cctx.ellipse(x, y, 28 + rng() * 52, 6 + rng() * 12, (rng() - 0.5) * 0.25, 0, Math.PI * 2);
    cctx.fill();
    cctx.restore();
  }

  return {
    map: configureTexture(canvas, true),
    bumpMap: configureTexture(bumpCanvas, false),
    cloudMap: configureTexture(cloudCanvas, true),
  };
}

function createMoonTextures() {
  const { canvas, ctx } = makeCanvas(256, 128);
  const rng = createRng(499);
  ctx.fillStyle = '#b4b8c2';
  ctx.fillRect(0, 0, 256, 128);
  paintNoiseBlobs(ctx, 256, 128, rng, 60, ['#8e929c', '#cfd3dc', '#727680'], 6, 24, 0.2, 0.48);
  for (let i = 0; i < 45; i++) {
    const x = rng() * 256;
    const y = rng() * 128;
    const r = 1.5 + rng() * 6;
    ctx.strokeStyle = 'rgba(235,238,244,0.4)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(70,74,82,0.35)';
    ctx.beginPath();
    ctx.arc(x, y, r * 0.78, 0, Math.PI * 2);
    ctx.fill();
  }
  return { map: configureTexture(canvas, true) };
}

function createMarsTextures() {
  const { canvas, ctx } = makeCanvas(512, 256);
  const { canvas: bumpCanvas, ctx: bctx } = makeCanvas(512, 256);
  const rng = createRng(505);

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#c06743');
  grad.addColorStop(0.5, '#cf6a3e');
  grad.addColorStop(1, '#9e4b2c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 512, 256);

  // Dark basaltic plains
  paintNoiseBlobs(ctx, 512, 256, rng, 110, ['#8c3a21', '#df8558', '#a34a2b', '#e69b70'], 10, 48, 0.16, 0.4);
  paintNoiseBlobs(bctx, 512, 256, rng, 95, ['#505050', '#b8b8b8'], 8, 34, 0.2, 0.45);

  // Subtle canyon scar (Valles Marineris hint)
  ctx.save();
  ctx.strokeStyle = 'rgba(90, 32, 16, 0.45)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(190, 140);
  ctx.quadraticCurveTo(240, 134, 290, 146);
  ctx.stroke();
  ctx.restore();

  // Polar ice caps
  ctx.fillStyle = 'rgba(244, 232, 224, 0.72)';
  ctx.fillRect(0, 0, 512, 12);
  ctx.fillRect(0, 244, 512, 12);

  return {
    map: configureTexture(canvas, true),
    bumpMap: configureTexture(bumpCanvas, false),
  };
}

function createJupiterTextures() {
  const { canvas, ctx } = makeCanvas(1024, 512);
  const rng = createRng(606);

  paintGasBands(
    ctx,
    1024,
    512,
    [
      '#8f7a64',
      '#d9c1a3',
      '#b8784d',
      '#eddac1',
      '#a86238',
      '#e5ceb0',
      '#c78655',
      '#f2e3cd',
      '#9d5e37',
      '#d6b38b',
      '#7f6c5a',
    ],
    rng,
    12
  );

  // Fine horizontal eddies
  paintNoiseBlobs(ctx, 1024, 512, rng, 150, ['#f7ebd9', '#a65d35', '#c88e61', '#785a47'], 8, 42, 0.14, 0.3);

  // Great Red Spot
  ctx.save();
  ctx.translate(640, 322);
  const spotOuter = ctx.createRadialGradient(0, 0, 6, 0, 0, 46);
  spotOuter.addColorStop(0, '#c64b2a');
  spotOuter.addColorStop(0.55, '#d86e42');
  spotOuter.addColorStop(0.85, '#eab28c');
  spotOuter.addColorStop(1, 'rgba(234, 178, 140, 0)');
  ctx.fillStyle = spotOuter;
  ctx.beginPath();
  ctx.ellipse(0, 0, 52, 26, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  return { map: configureTexture(canvas, true) };
}

function createSaturnTextures() {
  const { canvas, ctx } = makeCanvas(1024, 512);
  const rng = createRng(707);

  paintGasBands(
    ctx,
    1024,
    512,
    [
      '#a79774',
      '#d8c392',
      '#ecdcb0',
      '#cbb07c',
      '#f3e5be',
      '#dac28e',
      '#c3a772',
      '#e7d4a3',
      '#a5926f',
    ],
    rng,
    5
  );

  return { map: configureTexture(canvas, true) };
}

function createRingTexture(type) {
  const width = 512;
  const height = 32;
  const { canvas, ctx } = makeCanvas(width, height);
  const rng = createRng(type === 'saturn' ? 777 : 888);

  ctx.clearRect(0, 0, width, height);

  if (type === 'saturn') {
    for (let x = 0; x < width; x++) {
      const t = x / width;
      let alpha = 0;
      let r = 225;
      let g = 205;
      let b = 165;

      // Inner C ring (faint dusky)
      if (t > 0.04 && t < 0.22) {
        alpha = 0.12 + (t - 0.04) * 1.4;
        r = 165; g = 148; b = 122;
      }
      // Bright B ring
      else if (t >= 0.22 && t < 0.56) {
        alpha = 0.65 + Math.sin(t * 95) * 0.14 + rng() * 0.08;
        r = 238; g = 216; b = 172;
      }
      // Cassini Division gap
      else if (t >= 0.56 && t < 0.63) {
        alpha = 0.05;
      }
      // Outer A ring
      else if (t >= 0.63 && t < 0.92) {
        alpha = 0.46 + Math.sin(t * 140) * 0.12;
        r = 210; g = 192; b = 158;
        // Encke gap
        if (t > 0.84 && t < 0.858) alpha = 0.08;
      }
      // Faint F ring
      else if (t > 0.95 && t < 0.975) {
        alpha = 0.22;
        r = 205; g = 190; b = 160;
      }

      const variation = 0.9 + rng() * 0.2;
      ctx.fillStyle = `rgba(${Math.min(255, Math.round(r * variation))}, ${Math.min(255, Math.round(g * variation))}, ${Math.min(255, Math.round(b * variation))}, ${Math.max(0, Math.min(0.95, alpha))})`;
      ctx.fillRect(x, 0, 1, height);
    }
  } else {
    // Delicate cyan Uranus rings
    for (let x = 0; x < width; x++) {
      const t = x / width;
      const band = Math.sin(t * 48) > 0.35 ? 0.22 : 0.05;
      const fade = Math.sin(t * Math.PI);
      const alpha = fade * (0.1 + band);
      ctx.fillStyle = `rgba(148, 226, 245, ${alpha.toFixed(3)})`;
      ctx.fillRect(x, 0, 1, height);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

function createUranusTextures() {
  const { canvas, ctx } = makeCanvas(512, 256);
  const rng = createRng(808);
  paintGasBands(
    ctx,
    512,
    256,
    ['#6ecfd9', '#8be4ec', '#a2eef5', '#76d5df', '#8de3eb', '#63c4d1'],
    rng,
    3
  );
  return { map: configureTexture(canvas, true) };
}

function createNeptuneTextures() {
  const { canvas, ctx } = makeCanvas(512, 256);
  const rng = createRng(909);

  paintGasBands(
    ctx,
    512,
    256,
    ['#21388f', '#3154bf', '#4b71e8', '#2a48ac', '#557ef0', '#1d317c'],
    rng,
    9
  );

  // High-altitude white methane cirrus streaks
  paintNoiseBlobs(ctx, 512, 256, rng, 35, ['#b5d4ff', '#80a8ff'], 10, 44, 0.14, 0.34);

  // Great Dark Spot
  ctx.save();
  ctx.translate(290, 148);
  const spot = ctx.createRadialGradient(0, 0, 2, 0, 0, 24);
  spot.addColorStop(0, 'rgba(15, 25, 80, 0.72)');
  spot.addColorStop(1, 'rgba(15, 25, 80, 0)');
  ctx.fillStyle = spot;
  ctx.beginPath();
  ctx.ellipse(0, 0, 28, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  return { map: configureTexture(canvas, true) };
}

function createGlowSpriteTexture(innerColor, midColor, outerColor = 'rgba(0,0,0,0)') {
  const { canvas, ctx } = makeCanvas(256, 256);
  const grad = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.28, midColor);
  grad.addColorStop(1, outerColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function getPlanetTextures(id) {
  if (textureCache.has(id)) return textureCache.get(id);

  let result = null;
  switch (id) {
    case 'sun':
      result = {
        map: createSunTexture(),
        glowMap: createGlowSpriteTexture('rgba(255, 244, 196, 0.95)', 'rgba(255, 148, 38, 0.42)', 'rgba(255, 64, 0, 0)'),
        outerGlowMap: createGlowSpriteTexture('rgba(255, 160, 48, 0.36)', 'rgba(168, 85, 247, 0.12)', 'rgba(0, 0, 0, 0)'),
      };
      break;
    case 'mercury':
      result = createMercuryTextures();
      break;
    case 'venus':
      result = createVenusTextures();
      break;
    case 'earth':
      result = createEarthTextures();
      break;
    case 'moon':
      result = createMoonTextures();
      break;
    case 'mars':
      result = createMarsTextures();
      break;
    case 'jupiter':
      result = createJupiterTextures();
      break;
    case 'saturn':
      result = createSaturnTextures();
      break;
    case 'uranus':
      result = createUranusTextures();
      break;
    case 'neptune':
      result = createNeptuneTextures();
      break;
    default:
      result = {};
  }

  textureCache.set(id, result);
  return result;
}

export function getRingTexture(type) {
  const key = `ring-${type}`;
  if (textureCache.has(key)) return textureCache.get(key);
  const tex = createRingTexture(type);
  textureCache.set(key, tex);
  return tex;
}

export function getNebulaSpriteTexture(colorHex) {
  const key = `nebula-${colorHex}`;
  if (textureCache.has(key)) return textureCache.get(key);
  const { canvas, ctx } = makeCanvas(256, 256);
  const grad = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, colorHex);
  grad.addColorStop(0.45, colorHex.replace(/[\d.]+\)$/, '0.09)'));
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}
