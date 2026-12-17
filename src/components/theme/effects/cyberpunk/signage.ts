import { CanvasTexture } from "three";

// Monochrome artwork, tinted by the district lighting in the facade shaders.
export function advertisingAtlas() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const campaigns = [
    ["NOVA", "ORBITAL • 09"],
    ["SYNC", "UPLINK 24/7"],
    ["07  ›", "NIGHT LINE"],
    ["AXIS", "ENERGY SYS"],
  ];
  for (const [index, [brand, caption]] of campaigns.entries()) {
    ctx.save();
    ctx.translate(0, index * 128);
    ctx.fillStyle = "#141414";
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = "#aaa";
    ctx.lineWidth = 3;
    ctx.strokeRect(6, 6, 500, 116);
    ctx.fillStyle = "#fff";
    ctx.font = "italic 900 79px sans-serif";
    ctx.fillText(brand, 158, 78, 330);
    ctx.font = "bold 24px monospace";
    ctx.fillText(caption, 163, 108);
    ctx.translate(80, 64);
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 8;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      if (index === 0) ctx.ellipse(0, 0, 52, 19, (i * Math.PI) / 3, 0, 2 * Math.PI);
      if (index === 1) {
        ctx.moveTo(-48, -26 + i * 26);
        ctx.bezierCurveTo(0, -70 + i * 26, 0, 18 + i * 26, 48, -26 + i * 26);
      }
      if (index === 2) {
        ctx.moveTo(-44 + i * 30, -40);
        ctx.lineTo(-14 + i * 30, 0);
        ctx.lineTo(-44 + i * 30, 40);
      }
      if (index === 3) {
        ctx.rotate((Math.PI * 2) / 3);
        ctx.moveTo(0, 0);
        ctx.lineTo(40, 21);
        ctx.lineTo(40, -21);
        ctx.closePath();
      }
      ctx.stroke();
    }
    ctx.restore();
  }
  return new CanvasTexture(canvas);
}
