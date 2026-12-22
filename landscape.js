// Seeded ridgelines keep the scene stable when the viewport changes.
const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d");
function paint() {
  let seed = 82;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const w = (canvas.width = canvas.clientWidth * 2),
    h = (canvas.height = canvas.clientHeight * 2);
  ctx.scale(h / 240, h / 240);
  const width = (240 * w) / h;
  const sky = ctx.createLinearGradient(0, 0, 0, 210);
  sky.addColorStop(0, "#86b9a6");
  sky.addColorStop(0.55, "#ffda95");
  sky.addColorStop(1, "#f0b070");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, 240);
  ctx.fillStyle = "#fff4c6";
  ctx.beginPath();
  ctx.arc(width * 0.76, 83, 36, 0, Math.PI * 2);
  ctx.fill();
  for (let layer = 0; layer < 5; layer++) {
    ctx.fillStyle = ["#a8ae85", "#789986", "#46796b", "#23594e", "#103c35"][
      layer
    ];
    let noise = 0;
    for (let x = 0; x < width; x++) {
      noise = noise * 0.96 + rand() * 3 - 1.5;
      const y =
        104 +
        layer * 28 +
        Math.sin(x / 47 + layer * 4) * 14 +
        Math.sin(x / 18 + layer) * 5 +
        noise -
        65 * Math.pow(Math.abs(x / width - 0.74) * 3, 2) * (0.2 + layer * 0.2);
      ctx.fillRect(x, y, 2, 250);
      if (layer >= 2 && rand() < 0.36) {
        const size = (rand() + 0.25) * (layer == 4 ? 52 : layer == 3 ? 17 : 7);
        for (let i = 1; i <= 6; i++) {
          const r = i * size * 0.032,
            b = y - size + (i * size) / 6;
          ctx.beginPath();
          ctx.moveTo(x - r, b);
          ctx.lineTo(x, b - size * 0.36);
          ctx.lineTo(x + r, b);
          ctx.fill();
        }
      }
    }
  }
  const shade = ctx.createLinearGradient(0, 0, width, 0);
  shade.addColorStop(0, "#0b332d");
  shade.addColorStop(0.32, "#103d35ee");
  shade.addColorStop(0.72, "#103d3500");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, width, 240);
}
new ResizeObserver(paint).observe(canvas);
