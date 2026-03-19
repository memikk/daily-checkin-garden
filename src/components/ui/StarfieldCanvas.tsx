/**
 * StarfieldCanvas — animated particle starfield using HTML canvas.
 * Self-contained, zero dependencies (besides React). Inspired by ReactBits Particles background.
 * 
 * Features:
 * - Twinkling stars at different depths (parallax sizes)
 * - Slowly drifting nebula wisps (color blobs pulsing)
 * - Shooting star every ~8s
 * - requestAnimationFrame loop, cleans up on unmount
 */

import { useRef, useEffect } from 'react';

interface StarfieldCanvasProps {
    className?: string;
    starCount?: number;
    speed?: number;
    colors?: string[];
}

interface Star {
    x: number; y: number;
    radius: number;
    opacity: number;
    drift: number; // horizontal drift speed
    twinkleSpeed: number;
    twinklePhase: number;
    color: string;
}

interface Nebula {
    x: number; y: number;
    radius: number;
    color: string;
    phase: number;
    speed: number;
    dx: number; dy: number;
}

interface Shooter {
    x: number; y: number;
    vx: number; vy: number;
    length: number;
    opacity: number;
    active: boolean;
    tail: number;
}

function newShooter(W: number, H: number): Shooter {
    const angle = (Math.random() * 30 + 15) * (Math.PI / 180);
    return {
        x: Math.random() * W * 0.6,
        y: Math.random() * H * 0.3,
        vx: Math.cos(angle) * (W / 60),
        vy: Math.sin(angle) * (W / 60),
        length: 80 + Math.random() * 60,
        opacity: 1,
        active: true,
        tail: 0,
    };
}

export function StarfieldCanvas({
    className = '',
    starCount = 140,
    speed = 0.3,
    colors = ['#c4b5fd', '#93c5fd', '#5eead4', '#f0abfc', '#ffffff'],
}: StarfieldCanvasProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const frameRef = useRef<number>(0);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let W = canvas.offsetWidth;
        let H = canvas.offsetHeight;
        canvas.width = W;
        canvas.height = H;

        const onResize = () => {
            W = canvas.offsetWidth;
            H = canvas.offsetHeight;
            canvas.width = W;
            canvas.height = H;
        };
        window.addEventListener('resize', onResize);

        // Build stars
        const stars: Star[] = Array.from({ length: starCount }, () => ({
            x: Math.random() * W,
            y: Math.random() * H,
            radius: Math.random() * 1.6 + 0.2,
            opacity: Math.random() * 0.6 + 0.2,
            drift: (Math.random() - 0.5) * speed * 0.15,
            twinkleSpeed: Math.random() * 0.015 + 0.005,
            twinklePhase: Math.random() * Math.PI * 2,
            color: colors[Math.floor(Math.random() * colors.length)],
        }));

        // Build nebula wisps
        const nebulas: Nebula[] = [
            { x: W * 0.2, y: H * 0.3, radius: W * 0.28, color: 'rgba(124,58,237,0.045)', phase: 0, speed: 0.003, dx: 0.12, dy: 0.06 },
            { x: W * 0.75, y: H * 0.6, radius: W * 0.22, color: 'rgba(20,184,166,0.038)', phase: 2, speed: 0.004, dx: -0.1, dy: 0.07 },
            { x: W * 0.5, y: H * 0.15, radius: W * 0.18, color: 'rgba(6,182,212,0.035)', phase: 4, speed: 0.005, dx: 0.08, dy: -0.05 },
        ];

        let shooter: Shooter | null = null;
        let shooterTimer = 0;
        let tick = 0;

        const draw = () => {
            ctx.clearRect(0, 0, W, H);

            // Draw nebula blobs
            nebulas.forEach(n => {
                n.phase += n.speed;
                const pulse = 1 + Math.sin(n.phase) * 0.18;
                const grd = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.radius * pulse);
                grd.addColorStop(0, n.color);
                grd.addColorStop(1, 'transparent');
                ctx.fillStyle = grd;
                ctx.beginPath();
                ctx.arc(n.x, n.y, n.radius * pulse, 0, Math.PI * 2);
                ctx.fill();
                // drift
                n.x += n.dx;
                n.y += n.dy;
                if (n.x < -n.radius) n.x = W + n.radius;
                if (n.x > W + n.radius) n.x = -n.radius;
                if (n.y < -n.radius) n.y = H + n.radius;
                if (n.y > H + n.radius) n.y = -n.radius;
            });

            // Draw stars
            stars.forEach(s => {
                s.twinklePhase += s.twinkleSpeed;
                const twinkle = (Math.sin(s.twinklePhase) + 1) / 2;
                const alpha = s.opacity * (0.5 + twinkle * 0.5);
                ctx.globalAlpha = alpha;
                ctx.fillStyle = s.color;
                ctx.beginPath();
                ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
                ctx.fill();
                // Tiny glow for brighter stars
                if (s.radius > 1.1) {
                    const grd = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.radius * 3);
                    grd.addColorStop(0, s.color.replace(')', `, ${alpha * 0.4})`).replace('rgb', 'rgba'));
                    grd.addColorStop(1, 'transparent');
                    ctx.fillStyle = grd;
                    ctx.beginPath();
                    ctx.arc(s.x, s.y, s.radius * 3, 0, Math.PI * 2);
                    ctx.fill();
                }
                // Drift
                s.x += s.drift;
                if (s.x < 0) s.x = W;
                if (s.x > W) s.x = 0;
            });

            ctx.globalAlpha = 1;

            // Shooting star
            tick++;
            shooterTimer++;
            if (shooterTimer > 480 && !shooter) { // ~8s at 60fps
                shooter = newShooter(W, H);
                shooterTimer = 0;
            }
            if (shooter && shooter.active) {
                const grad = ctx.createLinearGradient(
                    shooter.x - shooter.vx * shooter.tail, shooter.y - shooter.vy * shooter.tail,
                    shooter.x, shooter.y
                );
                grad.addColorStop(0, 'transparent');
                grad.addColorStop(1, `rgba(220,200,255,${shooter.opacity})`);
                ctx.strokeStyle = grad;
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.moveTo(shooter.x - shooter.vx * Math.min(shooter.tail, shooter.length / 10), shooter.y - shooter.vy * Math.min(shooter.tail, shooter.length / 10));
                ctx.lineTo(shooter.x, shooter.y);
                ctx.stroke();
                shooter.x += shooter.vx;
                shooter.y += shooter.vy;
                shooter.tail++;
                if (shooter.x > W * 1.1 || shooter.y > H * 1.1) shooter.active = false;
            }
            if (shooter && !shooter.active) shooter = null;

            frameRef.current = requestAnimationFrame(draw);
        };

        frameRef.current = requestAnimationFrame(draw);
        return () => {
            cancelAnimationFrame(frameRef.current);
            window.removeEventListener('resize', onResize);
        };
    }, [starCount, speed, colors]);

    return (
        <canvas
            ref={canvasRef}
            className={`absolute inset-0 w-full h-full pointer-events-none ${className}`}
            style={{ zIndex: 0 }}
        />
    );
}
