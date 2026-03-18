import { useEffect, useRef } from "react";

export default function ParticleCanvas() {
  const canvasRef = useRef(null);
  const mouseRef = useRef({ x: -9999, y: -9999 });
  const particlesRef = useRef([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let animId;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const onMouse = (e) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener("mousemove", onMouse);

    // Create rupee particles
    const PARTICLE_COUNT = 60;
    particlesRef.current = Array.from({ length: PARTICLE_COUNT }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      size: 12 + Math.random() * 24,
      baseOpacity: 0.03 + Math.random() * 0.12,
      opacity: 0.03 + Math.random() * 0.12,
      speed: 0.3 + Math.random() * 0.7,
      drift: (Math.random() - 0.5) * 0.4,
      vx: 0,
      vy: 0,
    }));

    // Draw grid
    const drawGrid = (alpha) => {
      ctx.strokeStyle = `rgba(255,255,255,${alpha})`;
      ctx.lineWidth = 0.5;
      const spacing = 60;
      ctx.beginPath();
      for (let x = 0; x < canvas.width; x += spacing) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
      }
      for (let y = 0; y < canvas.height; y += spacing) {
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
      }
      ctx.stroke();
    };

    let gridAlpha = 0.025;
    let gridDelta = 0.00008;

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Background gradient
      const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      grad.addColorStop(0, "#0a0e1a");
      grad.addColorStop(1, "#1a1f35");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Pulsing grid
      gridAlpha += gridDelta;
      if (gridAlpha > 0.06 || gridAlpha < 0.015) gridDelta *= -1;
      drawGrid(gridAlpha);

      // Particles
      ctx.font = "bold {size}px Inter";
      particlesRef.current.forEach((p) => {
        const mouse = mouseRef.current;
        const dx = mouse.x - p.x;
        const dy = mouse.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const REPEL_RADIUS = 120;

        if (dist < REPEL_RADIUS) {
          const force = (REPEL_RADIUS - dist) / REPEL_RADIUS;
          p.vx -= (dx / dist) * force * 1.8;
          p.vy -= (dy / dist) * force * 1.8;
          p.opacity = Math.min(p.baseOpacity * 4, 0.45);
        } else {
          p.vx *= 0.9;
          p.vy *= 0.9;
          p.opacity += (p.baseOpacity - p.opacity) * 0.05;
        }

        p.x += p.drift + p.vx;
        p.y += p.speed + p.vy;

        if (p.y > canvas.height + 40) {
          p.y = -40;
          p.x = Math.random() * canvas.width;
        }
        if (p.x < -40) p.x = canvas.width + 40;
        if (p.x > canvas.width + 40) p.x = -40;

        ctx.save();
        ctx.globalAlpha = p.opacity;
        ctx.font = `bold ${p.size}px Inter`;
        ctx.fillStyle = "#60a5fa";
        ctx.fillText("€", p.x, p.y);
        ctx.restore();
      });

      animId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMouse);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        top: 0, left: 0,
        width: "100%", height: "100%",
        zIndex: 0,
        pointerEvents: "none",
      }}
    />
  );
}
