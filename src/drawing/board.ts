import { graphite, guideInk, paper, type getDrawingSession } from './lessons';

export function drawingBoard({ mode, model }: ReturnType<typeof getDrawingSession>) {
  const showHint = mode === 'finish' && model && model.steps.length > 1;
  return `<!doctype html>
<html lang="vi">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'">
<style>
  * { box-sizing: border-box; }
  [hidden] { display: none !important; }
  body { margin: 0; height: 100vh; display: flex; flex-direction: column; background: ${paper};
    color: ${graphite}; font: 16px system-ui, sans-serif; overflow: hidden; }
  main { display: flex; flex: 1; min-height: 0; }
  #surface { flex: 1; min-width: 0; position: relative; }
  canvas { display: block; position: absolute; inset: 0; width: 100%; height: 100%; }
  #ink { touch-action: none; user-select: none; cursor: crosshair; }
  aside { width: clamp(86px, 22%, 176px); padding: 10px; display: flex; align-items: center; }
  svg { width: 100%; background: #fff9ee; border: 1px solid ${guideInk}; border-radius: 16px;
    fill: none; stroke: ${graphite}; stroke-width: 3.5; stroke-linecap: round; stroke-linejoin: round; }
  nav { display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: 8px;
    padding: 8px; background: #faf5eb; border-top: 1px solid #d5cab8; }
  button { min-height: 46px; padding: 4px 15px; border: 1px solid #9a8f80; border-radius: 15px;
    background: #fff9ee; color: ${graphite}; font: inherit; font-weight: 650; }
  button:disabled { opacity: .48; }
  button:focus-visible { outline: 2px solid ${graphite}; outline-offset: 2px; }
  #save { position: absolute; top: 8px; right: 14px; min-height: 56px; border-radius: 28px; }
  #status { position: absolute; top: 8px; left: 50%; transform: translateX(-50%); margin: 0;
    padding: 4px 12px; border-radius: 12px; background: #faf5eb; text-align: center; pointer-events: none; }
</style>
<main>
  <div id="surface">
    <canvas id="guide" aria-hidden="true"></canvas>
    <canvas id="ink" aria-label="Vùng vẽ"></canvas>
  </div>
  ${mode === 'reference' && model ? `<aside><svg id="reference" viewBox="0 0 100 100" role="img" aria-label="${model.label}">
    ${model.steps.map(step => `<path d="${step}"/>`).join('')}
    ${model.accent ? `<path d="${model.accent.path}" stroke="${model.accent.color}"/>` : ''}
  </svg></aside>` : ''}
</main>
<nav aria-label="Dụng cụ vẽ" ${!showHint && mode !== 'reference' ? 'hidden' : ''}>
  <button id="undo" hidden disabled>Hoàn tác</button>
  ${showHint ? '<button id="hint">Gợi ý</button>' : ''}
  ${mode === 'reference' ? '<button id="toggle" aria-controls="reference" aria-expanded="true">Ẩn mẫu</button>' : ''}
</nav>
<button id="save" hidden disabled>Lưu tranh</button>
<p id="status" role="status" hidden></p>
<script>
const mode = ${JSON.stringify(mode)};
const steps = ${JSON.stringify(model?.steps ?? [])}.map(step => new Path2D(step));
const surface = document.getElementById('surface');
const guide = document.getElementById('guide');
const ink = document.getElementById('ink');
const guideContext = guide.getContext('2d');
const inkContext = ink.getContext('2d');
const undo = document.getElementById('undo');
const save = document.getElementById('save');
const hint = document.getElementById('hint');
const toggle = document.getElementById('toggle');
const status = document.getElementById('status');
const strokes = [];
let activeStroke = null;
let pointer = null;
let revealed = mode === 'finish' ? 1 : steps.length;
let width = 0;
let height = 0;
let saving = false;
let penHasTilt = false;

function paintGuide() {
  guideContext.clearRect(0, 0, width, height);
  if (mode !== 'trace' && mode !== 'finish') return;
  const size = Math.min(width, height) * .86;
  guideContext.save();
  guideContext.translate((width - size) / 2, (height - size) / 2);
  guideContext.scale(size / 100, size / 100);
  guideContext.lineCap = 'round';
  guideContext.lineJoin = 'round';
  guideContext.lineWidth = 3.5;
  for (let i = 0; i < revealed; i++) {
    guideContext.strokeStyle = mode === 'finish' && i === 0 ? '${graphite}' : '${guideInk}';
    guideContext.stroke(steps[i]);
  }
  guideContext.restore();
}

function pencilTilt(event) {
  if (event.pointerType !== 'pen') return null;
  // Some engines report all defaults for a pen that has no tilt sensor.
  if ((Number.isFinite(event.tiltX) && event.tiltX !== 0) ||
      (Number.isFinite(event.tiltY) && event.tiltY !== 0)) {
    penHasTilt = true;
    const slope = Math.hypot(Math.tan((event.tiltX || 0) * Math.PI / 180),
      Math.tan((event.tiltY || 0) * Math.PI / 180));
    return Math.atan(slope) / (Math.PI / 2);
  }
  if (Number.isFinite(event.altitudeAngle) && event.altitudeAngle >= 0 && event.altitudeAngle < Math.PI / 2) {
    penHasTilt = true;
    return 1 - event.altitudeAngle / (Math.PI / 2);
  }
  return penHasTilt ? 0 : null;
}

function point(event, rect) {
  const tilt = pencilTilt(event);
  return {
    x: (event.clientX - rect.left) / rect.width,
    y: (event.clientY - rect.top) / rect.height,
    width: tilt === null ? 3.5 : 2 + tilt * 12,
    softness: tilt ?? 0,
  };
}

function pencilMark(x, y, size, softness) {
  inkContext.beginPath();
  inkContext.arc(x, y, size / 2, 0, Math.PI * 2);
  if (softness > .04) {
    const shade = inkContext.createRadialGradient(x, y, size * .5 * (1 - softness), x, y, size / 2);
    shade.addColorStop(0, 'rgba(48, 52, 59, ' + (1 - softness * .4) + ')');
    shade.addColorStop(1, 'rgba(48, 52, 59, 0)');
    inkContext.fillStyle = shade;
  } else {
    inkContext.fillStyle = '${graphite}';
  }
  inkContext.fill();
}

function paintSegment(previous, next) {
  const x = next.x * width;
  const y = next.y * height;
  if (!previous) {
    pencilMark(x, y, next.width, next.softness);
    return;
  }
  const startX = previous.x * width;
  const startY = previous.y * height;
  const distance = Math.hypot(x - startX, y - startY);
  if (distance === 0) return;
  const marks = Math.ceil(distance / Math.max(1, Math.min(previous.width, next.width) * .28));
  for (let i = 1; i <= marks; i++) {
    const t = i / marks;
    pencilMark(startX + (x - startX) * t, startY + (y - startY) * t,
      previous.width + (next.width - previous.width) * t,
      previous.softness + (next.softness - previous.softness) * t);
  }
}

function repaintInk() {
  inkContext.clearRect(0, 0, width, height);
  for (const stroke of activeStroke ? [...strokes, activeStroke] : strokes) {
    stroke.forEach((next, i) => paintSegment(stroke[i - 1], next));
  }
}

function resize() {
  const rect = surface.getBoundingClientRect();
  if (!rect.width || !rect.height || (width === rect.width && height === rect.height)) return;
  width = rect.width;
  height = rect.height;
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  for (const canvas of [guide, ink]) {
    canvas.width = Math.ceil(width * scale);
    canvas.height = Math.ceil(height * scale);
    canvas.getContext('2d').setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
  }
  paintGuide();
  repaintInk();
}
new ResizeObserver(resize).observe(surface);
resize();

function updateButtons() {
  undo.disabled = !strokes.length || activeStroke !== null;
  save.disabled = !strokes.length || activeStroke !== null || saving;
}

function addPoint(event, rect) {
  const next = point(event, rect);
  const previous = activeStroke.at(-1);
  if (previous && next.x === previous.x && next.y === previous.y) return;
  activeStroke.push(next);
  paintSegment(previous, next);
}

ink.addEventListener('pointerdown', event => {
  if (pointer !== null || event.button !== 0 || !width || !height) return;
  status.hidden = true;
  pointer = event.pointerId;
  ink.setPointerCapture(pointer);
  activeStroke = [];
  addPoint(event, ink.getBoundingClientRect());
  updateButtons();
});

ink.addEventListener('pointermove', event => {
  if (event.pointerId !== pointer) return;
  const rect = ink.getBoundingClientRect();
  const samples = event.getCoalescedEvents?.();
  for (const sample of samples?.length ? samples : [event]) addPoint(sample, rect);
});

function finishStroke(event) {
  if (event.pointerId !== pointer) return;
  // Pointer-up samples can reset pen properties or come from a cancelled touch.
  if (event.type === 'pointerup') {
    const rect = ink.getBoundingClientRect();
    const last = activeStroke.at(-1);
    const next = { ...last, x: (event.clientX - rect.left) / rect.width, y: (event.clientY - rect.top) / rect.height };
    paintSegment(last, next);
    if (next.x !== last.x || next.y !== last.y) activeStroke.push(next);
  }
  strokes.push(activeStroke);
  activeStroke = null;
  pointer = null;
  updateButtons();
}
for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) ink.addEventListener(event, finishStroke);

undo.addEventListener('click', () => {
  strokes.pop();
  repaintInk();
  updateButtons();
});

hint?.addEventListener('click', () => {
  revealed++;
  paintGuide();
  hint.disabled = revealed >= steps.length;
});

toggle?.addEventListener('click', () => {
  const reference = document.getElementById('reference');
  const visible = reference.style.visibility !== 'hidden';
  reference.style.visibility = visible ? 'hidden' : 'visible';
  toggle.setAttribute('aria-expanded', String(!visible));
  toggle.textContent = visible ? 'Hiện mẫu' : 'Ẩn mẫu';
});

function saveResult(ok) {
  saving = false;
  status.hidden = false;
  status.textContent = ok ? 'Đã lưu tranh' : 'Chưa lưu được tranh. Thử lại nhé.';
  updateButtons();
}
window.saveDrawingResult = saveResult;

save.addEventListener('click', () => {
  saving = true;
  updateButtons();
  try {
    const picture = document.createElement('canvas');
    picture.width = ink.width;
    picture.height = ink.height;
    const context = picture.getContext('2d');
    context.fillStyle = '${paper}';
    context.fillRect(0, 0, picture.width, picture.height);
    context.drawImage(guide, 0, 0);
    context.drawImage(ink, 0, 0);
    const png = picture.toDataURL('image/png');
    if (window.ReactNativeWebView) {
      window.ReactNativeWebView.postMessage(png);
    } else {
      const link = document.createElement('a');
      link.href = png;
      link.download = 'tranh-cua-be.png';
      document.body.appendChild(link);
      link.click();
      link.remove();
      saveResult(true);
    }
  } catch {
    saveResult(false);
  }
});
</script>
</html>`;
}
