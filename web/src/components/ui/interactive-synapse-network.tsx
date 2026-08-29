import React, { useRef, useEffect } from 'react';

export interface InteractiveSynapseNetworkProps {
  nodeColor?: string;
  pulseColor?: string;
  nodeCount?: number;
  connectionRadius?: number;
  trailOpacity?: number;
  className?: string;
}

export const InteractiveSynapseNetwork: React.FC<InteractiveSynapseNetworkProps> = ({
  nodeColor = '#00dcff',
  pulseColor = '#ffffff',
  nodeCount = 45,
  connectionRadius = 180,
  trailOpacity = 0.2,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    let rafId: number;

    const mouse = { x: -9999, y: -9999 };

    interface Pulse {
      start: Node;
      end: Node;
      progress: number;
      speed: number;
    }

    class Node {
      x: number;
      y: number;
      vx: number;
      vy: number;
      radius: number;
      connections: Node[] = [];
      pulses: Pulse[] = [];
      activation = 0;

      constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.vx = (Math.random() - 0.5) * 0.4;
        this.vy = (Math.random() - 0.5) * 0.4;
        this.radius = Math.random() * 2 + 1.5;
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;

        if (this.x < 0 || this.x > width) this.vx *= -1;
        if (this.y < 0 || this.y > height) this.vy *= -1;

        const dx = this.x - mouse.x;
        const dy = this.y - mouse.y;
        const dist = Math.hypot(dx, dy);
        const target = Math.max(0, 1 - dist / (connectionRadius * 0.8));
        this.activation += (target - this.activation) * 0.1;

        if (this.activation > 0.4 && Math.random() > 0.97 && this.connections.length > 0) {
          const to = this.connections[Math.floor(Math.random() * this.connections.length)];
          if (to) {
            this.pulses.push({
              start: this,
              end: to,
              progress: 0,
              speed: 0.03,
            });
          }
        }

        this.pulses = this.pulses.filter((p) => {
          p.progress += p.speed;
          return p.progress < 1;
        });
      }

      draw() {
        ctx!.save();
        ctx!.beginPath();
        ctx!.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx!.globalAlpha = Math.min(1, Math.max(0.2, this.activation + 0.2));
        ctx!.fillStyle = nodeColor;
        ctx!.fill();
        ctx!.restore();

        // Draw pulses
        this.pulses.forEach((p) => {
          const px = p.start.x + (p.end.x - p.start.x) * p.progress;
          const py = p.start.y + (p.end.y - p.start.y) * p.progress;
          ctx!.save();
          ctx!.beginPath();
          ctx!.arc(px, py, 2.5, 0, Math.PI * 2);
          ctx!.fillStyle = pulseColor;
          ctx!.fill();
          ctx!.restore();
        });
      }
    }

    const nodes: Node[] = Array.from({ length: nodeCount }, () => new Node());
    nodes.forEach((n1) => {
      nodes.forEach((n2) => {
        if (n1 !== n2) {
          const d = Math.hypot(n1.x - n2.x, n1.y - n2.y);
          if (d < connectionRadius) n1.connections.push(n2);
        }
      });
    });

    const onMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    const onMouseLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };
    const onResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseleave', onMouseLeave);
    window.addEventListener('resize', onResize);

    const animate = () => {
      ctx.fillStyle = `rgba(7, 11, 18, ${trailOpacity})`;
      ctx.fillRect(0, 0, width, height);

      // Draw connecting lines
      nodes.forEach((n1) => {
        n1.connections.forEach((n2) => {
          const alpha = Math.max(0.04, Math.max(n1.activation, n2.activation) * 0.3);
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(n1.x, n1.y);
          ctx.lineTo(n2.x, n2.y);
          ctx.strokeStyle = `rgba(0, 220, 255, ${alpha})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
          ctx.restore();
        });
      });

      nodes.forEach((n) => {
        n.update();
        n.draw();
      });

      rafId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseleave', onMouseLeave);
      window.removeEventListener('resize', onResize);
    };
  }, [nodeColor, pulseColor, nodeCount, connectionRadius, trailOpacity]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`fixed inset-0 w-full h-full pointer-events-none z-0 ${className}`}
    />
  );
};

export default InteractiveSynapseNetwork;
