export function mountHeroParticles(canvas: HTMLCanvasElement) {
  const hero = canvas.closest(".hero");
  const context = canvas.getContext("2d");
  if (!hero || !context) return;

  const rings = [12, 18, 24, 30, 36];
  const particles = rings.flatMap((count, ring) =>
    Array.from({ length: count }, (_, index) => {
      const angle = ((index + (ring % 2) / 2) / count) * Math.PI * 2;
      const radius = 0.095 + 0.077 * ring;
      return {
        originX: 0.5 + Math.cos(angle) * radius,
        originY: 0.5 + Math.sin(angle) * radius,
        offsetX: 0,
        offsetY: 0,
        radius: index % 5 === 0 ? 1.65 : 1,
        alpha: 0.48 - ring * 0.055,
      };
    }),
  );
  let pointer: { x: number; y: number } | null = null;
  let size = 0;
  let frame = 0;
  let previousTime = 0;

  const draw = (time: number) => {
    frame = 0;
    if (!size) return;

    const elapsed = previousTime ? Math.min(time - previousTime, 50) : 16;
    const ease = 1 - Math.exp(-elapsed / 115);
    let moving = false;
    context.clearRect(0, 0, size, size);

    for (const particle of particles) {
      let targetX = 0;
      let targetY = 0;
      if (pointer) {
        const dx = particle.originX - pointer.x;
        const dy = particle.originY - pointer.y;
        const distance = Math.hypot(dx, dy);
        if (distance > 0 && distance < 0.3) {
          const displacement = 0.085 * (1 - distance / 0.3) ** 2;
          targetX = (dx / distance) * displacement;
          targetY = (dy / distance) * displacement;
        }
      }

      const dx = targetX - particle.offsetX;
      const dy = targetY - particle.offsetY;
      const settling = Math.hypot(dx, dy) * size > 0.1;
      particle.offsetX += dx * (settling ? ease : 1);
      particle.offsetY += dy * (settling ? ease : 1);
      moving ||= settling;

      context.globalAlpha = particle.alpha;
      context.beginPath();
      context.arc(
        (particle.originX + particle.offsetX) * size,
        (particle.originY + particle.offsetY) * size,
        particle.radius,
        0,
        Math.PI * 2,
      );
      context.fill();
    }

    previousTime = moving ? time : 0;
    if (moving) requestDraw();
  };

  function requestDraw() {
    if (!frame) frame = requestAnimationFrame(draw);
  }

  new ResizeObserver(([{ contentRect }]) => {
    size = contentRect.width;
    pointer = null;
    if (!size) return;

    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = canvas.height = Math.round(size * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    context.fillStyle = getComputedStyle(canvas).color;
    requestDraw();
  }).observe(canvas);

  hero.addEventListener("pointermove", (event) => {
    if (!size || event.pointerType === "touch") return;
    const bounds = canvas.getBoundingClientRect();
    pointer = {
      x: (event.clientX - bounds.left) / bounds.width,
      y: (event.clientY - bounds.top) / bounds.height,
    };
    requestDraw();
  });

  hero.addEventListener("pointerleave", () => {
    if (!pointer) return;
    pointer = null;
    requestDraw();
  });
}

