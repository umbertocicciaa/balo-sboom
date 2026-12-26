import type { Sprite } from './sprite';
import { box, ellipse, eye, feet, INK, ink, line, shadow } from './sprite';

export const architetto: Sprite = {
  halfSize: 40,
  frames: 6,
  paint(ctx, phase) {
    const bob = Math.abs(Math.sin(phase * Math.PI * 2)) * -1.5;
    shadow(ctx, 24, 19);
    feet(ctx, phase, 22, 8, 7, '#5b3a29');
    ctx.translate(0, bob);
    // rotolo di progetti sulla schiena
    ctx.save();
    ctx.rotate(-0.5);
    box(ctx, -24, -8, 9, 32, 4);
    ink(ctx, '#7db7ff', 2.5);
    ctx.restore();
    // dolcevita nero da vero architetto
    box(ctx, -14, 2, 28, 20, 9);
    ink(ctx, '#3a3550');
    // testa pelata e lucida
    ellipse(ctx, 0, -12, 19, 18);
    ink(ctx, '#ffc9a0');
    ellipse(ctx, 5, -23, 6, 3, 0.35);
    ctx.fillStyle = '#fff';
    ctx.fill();
    // barba
    ctx.beginPath();
    ctx.moveTo(-17, -8);
    ctx.quadraticCurveTo(-18, 14, 2, 17);
    ctx.quadraticCurveTo(21, 13, 19, -8);
    ctx.quadraticCurveTo(10, -1, 1, -3);
    ctx.quadraticCurveTo(-8, 0, -17, -8);
    ink(ctx, '#e8722c');
    line(ctx, 2, '#b34f15', -7, 4, -5, 9);
    line(ctx, 2, '#b34f15', 9, 5, 7, 10);
    // occhiali tondi
    eye(ctx, 1, -11, 6);
    eye(ctx, 14, -11, 6);
    line(ctx, 2, INK, 7, -11, 8, -11);
    line(ctx, 3, '#b34f15', -3, -20, 4, -19);
    line(ctx, 3, '#b34f15', 12, -19, 18, -20);
    ellipse(ctx, 9, -3.5, 4.5, 3.5);
    ink(ctx, '#ff9f7d', 2.5);
    // matita sull'orecchio
    ctx.save();
    ctx.translate(-13, -14);
    ctx.rotate(-0.35);
    box(ctx, -11, -2.5, 17, 5, 1);
    ink(ctx, '#ffc42e', 2);
    ctx.restore();
  },
};
