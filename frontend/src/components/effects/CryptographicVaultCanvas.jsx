import React, { useEffect, useRef } from 'react';

export default function CryptographicVaultCanvas({ fxEnabled = true }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !fxEnabled) return;

    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    let angle1 = 0;
    let angle2 = 0;
    let angle3 = 0;
    let pulseTime = 0;

    // Mouse coordinates for parallax spotlight
    let mouse = { x: width / 2, y: height / 2, targetX: width / 2, targetY: height / 2 };

    const handleMouseMove = (e) => {
      mouse.targetX = e.clientX;
      mouse.targetY = e.clientY;
    };

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('resize', handleResize);

    // Gilded circuit schematic bus lines in Classic Gold & Amber
    const circuitLines = [
      { x1: 0.1, y1: 0.2, x2: 0.35, y2: 0.2, x3: 0.45, y3: 0.35, color: '#f59e0b' },
      { x1: 0.9, y1: 0.8, x2: 0.65, y2: 0.8, x3: 0.55, y3: 0.65, color: '#d4af37' },
      { x1: 0.85, y1: 0.15, x2: 0.6, y2: 0.15, x3: 0.55, y3: 0.3, color: '#fcd34d' },
      { x1: 0.15, y1: 0.85, x2: 0.4, y2: 0.85, x3: 0.45, y3: 0.7, color: '#f59e0b' },
      { x1: 0.05, y1: 0.5, x2: 0.25, y2: 0.5, x3: 0.35, y3: 0.4, color: '#d4af37' },
      { x1: 0.95, y1: 0.5, x2: 0.75, y2: 0.5, x3: 0.65, y3: 0.6, color: '#fef08a' },
    ];

    // Gilded schematic nodes
    const nodes = [
      { x: 0.35, y: 0.2, label: 'K₁: FEISTEL' },
      { x: 0.45, y: 0.35, label: 'HILL MOD 26' },
      { x: 0.65, y: 0.8, label: 'LSB EMBED' },
      { x: 0.55, y: 0.65, label: 'MAGIC: 0x48594252' },
      { x: 0.6, y: 0.15, label: '10-BIT KEY' },
      { x: 0.4, y: 0.85, label: 'DIFFUSION' },
    ];

    const render = () => {
      // Smooth mouse easing
      mouse.x += (mouse.targetX - mouse.x) * 0.05;
      mouse.y += (mouse.targetY - mouse.y) * 0.05;

      angle1 += 0.0022;
      angle2 -= 0.0016;
      angle3 += 0.0011;
      pulseTime += 0.025;

      ctx.clearRect(0, 0, width, height);

      // 1. Draw Royal Midnight Blue Ambient Radial Gradient
      const bgGrad = ctx.createRadialGradient(
        mouse.x, mouse.y, 40,
        width / 2, height / 2, Math.max(width, height) * 0.85
      );
      bgGrad.addColorStop(0, 'rgba(30, 58, 138, 0.15)'); // Royal sapphire glow
      bgGrad.addColorStop(0.35, 'rgba(15, 23, 42, 0.1)');
      bgGrad.addColorStop(0.7, 'rgba(10, 17, 40, 0.05)');
      bgGrad.addColorStop(1, 'rgba(4, 8, 20, 0)');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. Draw Subtle Midnight Blue Grid Lines
      ctx.lineWidth = 0.5;
      ctx.strokeStyle = 'rgba(212, 175, 55, 0.07)';
      const gridSize = 52;
      const offsetX = (mouse.x - width / 2) * 0.02;
      const offsetY = (mouse.y - height / 2) * 0.02;

      ctx.beginPath();
      for (let x = (offsetX % gridSize); x < width; x += gridSize) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let y = (offsetY % gridSize); y < height; y += gridSize) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();

      // 3. Draw Gilded Classic Gold Cipher Vault Wheels
      const cx = width * 0.52 + (mouse.x - width / 2) * 0.03;
      const cy = height * 0.46 + (mouse.y - height / 2) * 0.03;
      const maxR = Math.min(width, height) * 0.38;

      if (maxR > 80) {
        ctx.save();
        ctx.translate(cx, cy);

        // Ring 1: Outer Hex Graduation Ring in Metallic Gold
        ctx.rotate(angle1);
        ctx.beginPath();
        ctx.arc(0, 0, maxR, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(212, 175, 55, 0.22)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([8, 14]);
        ctx.stroke();
        ctx.setLineDash([]);

        // Dial Ticks
        for (let i = 0; i < 24; i++) {
          const a = (i * Math.PI * 2) / 24;
          const r1 = maxR - 8;
          const r2 = maxR + 4;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
          ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
          ctx.strokeStyle = i % 4 === 0 ? 'rgba(253, 224, 71, 0.55)' : 'rgba(212, 175, 55, 0.2)';
          ctx.lineWidth = i % 4 === 0 ? 1.5 : 0.8;
          ctx.stroke();
        }

        // Ring 2: Intermediate Polygraphic Ring (Counter-rotating Amber-Gold)
        ctx.rotate(angle2 - angle1);
        const rMid = maxR * 0.72;
        ctx.beginPath();
        ctx.arc(0, 0, rMid, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(245, 158, 11, 0.25)';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // 8 Astronomical crosshair marks
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI * 2) / 8;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * (rMid - 14), Math.sin(a) * (rMid - 14));
          ctx.lineTo(Math.cos(a) * (rMid + 14), Math.sin(a) * (rMid + 14));
          ctx.strokeStyle = 'rgba(252, 211, 77, 0.35)';
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        // Ring 3: Core Vault Mechanism in Royal Gold
        ctx.rotate(angle3 - angle2);
        const rCore = maxR * 0.42;
        ctx.beginPath();
        ctx.arc(0, 0, rCore, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(212, 175, 55, 0.35)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 6]);
        ctx.stroke();
        ctx.setLineDash([]);

        // Core central golden lock brackets
        const bSize = rCore * 0.55;
        ctx.strokeStyle = 'rgba(245, 158, 11, 0.3)';
        ctx.strokeRect(-bSize / 2, -bSize / 2, bSize, bSize);

        // Core center pulsing indicator
        const pulseR = 4 + Math.sin(pulseTime) * 2;
        ctx.beginPath();
        ctx.arc(0, 0, pulseR, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(253, 224, 71, 0.7)';
        ctx.shadowColor = '#d4af37';
        ctx.shadowBlur = 14;
        ctx.fill();
        ctx.shadowBlur = 0;

        ctx.restore();
      }

      // 4. Draw Schematic Circuit Buses with moving golden data pulses
      circuitLines.forEach((line, idx) => {
        const p1x = line.x1 * width;
        const p1y = line.y1 * height;
        const p2x = line.x2 * width;
        const p2y = line.y2 * height;
        const p3x = line.x3 * width;
        const p3y = line.y3 * height;

        ctx.beginPath();
        ctx.moveTo(p1x, p1y);
        ctx.lineTo(p2x, p2y);
        ctx.lineTo(p3x, p3y);
        ctx.strokeStyle = 'rgba(212, 175, 55, 0.15)';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Data pulse traveling along circuit line
        const t = ((pulseTime * 0.35 + idx * 0.3) % 1);
        let px, py;
        if (t < 0.5) {
          const localT = t * 2;
          px = p1x + (p2x - p1x) * localT;
          py = p1y + (p2y - p1y) * localT;
        } else {
          const localT = (t - 0.5) * 2;
          px = p2x + (p3x - p2x) * localT;
          py = p2y + (p3y - p2y) * localT;
        }

        ctx.beginPath();
        ctx.arc(px, py, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = line.color;
        ctx.shadowColor = line.color;
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      // 5. Draw Blueprint Nodes & Technical Gold Glyphs
      ctx.font = '9px "JetBrains Mono", monospace';
      nodes.forEach((node) => {
        const nx = node.x * width;
        const ny = node.y * height;

        // Golden diamond node icon
        ctx.beginPath();
        ctx.moveTo(nx, ny - 4);
        ctx.lineTo(nx + 4, ny);
        ctx.lineTo(nx, ny + 4);
        ctx.lineTo(nx - 4, ny);
        ctx.closePath();
        ctx.fillStyle = 'rgba(245, 158, 11, 0.5)';
        ctx.fill();

        ctx.fillStyle = 'rgba(253, 230, 138, 0.45)';
        ctx.fillText(node.label, nx + 8, ny + 3);
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
    };
  }, [fxEnabled]);

  if (!fxEnabled) return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0 opacity-90 transition-opacity duration-700"
      style={{ background: 'transparent' }}
    />
  );
}
