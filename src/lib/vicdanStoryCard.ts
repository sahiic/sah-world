import type { KnowledgeCard } from "@/lib/vicdanYolu";

export type VicdanStoryPayload = {
  rankName: string;
  rp: number;
  streak: number;
  unlockedCount: number;
  totalCards: number;
  gameTitle?: string;
  summary?: string;
  unlockedCard?: KnowledgeCard | null;
};

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
      if (lines.length === maxLines) break;
    } else {
      line = test;
    }
  }
  if (line && lines.length < maxLines) lines.push(line);
  return lines;
}

/**
 * Tıklandığı anda tarayıcıda 1080x1920 PNG Story Kartı üretir (sunucu yükü: 0).
 */
export function downloadVicdanStoryCard(payload: VicdanStoryPayload): void {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Derin zümrüt-lacivert editoryal arka plan
  const bg = ctx.createLinearGradient(0, 0, 1080, 1920);
  bg.addColorStop(0, "#071820");
  bg.addColorStop(0.55, "#0D2D27");
  bg.addColorStop(1, "#123C33");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1920);

  // Çift altın-zümrüt çerçeve
  ctx.strokeStyle = "rgba(197, 160, 89, 0.55)";
  ctx.lineWidth = 4;
  ctx.strokeRect(56, 56, 968, 1808);
  ctx.strokeStyle = "rgba(16, 185, 129, 0.25)";
  ctx.lineWidth = 2;
  ctx.strokeRect(76, 76, 928, 1768);

  // Üst marka
  ctx.textAlign = "center";
  ctx.fillStyle = "#6EE7B7";
  ctx.font = "700 32px Inter, system-ui, sans-serif";
  ctx.fillText("SAHİ WORLD  •  MAZLUM COĞRAFYALAR", 540, 175);

  // Rütbe rozeti
  ctx.fillStyle = "rgba(197, 160, 89, 0.2)";
  ctx.strokeStyle = "#C5A059";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(270, 240, 540, 84, 42);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#F3D999";
  ctx.font = "800 36px Inter, system-ui, sans-serif";
  ctx.fillText(`RÜTBE: ${payload.rankName.toLocaleUpperCase("tr-TR")}`, 540, 294);

  // Ana başlık
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "700 84px Georgia, serif";
  ctx.fillText("Vicdan Yolu", 540, 455);

  if (payload.gameTitle) {
    ctx.fillStyle = "#6EE7B7";
    ctx.font = "700 36px Inter, system-ui, sans-serif";
    ctx.fillText(`${payload.gameTitle} Tamamlandı`, 540, 525);
  }

  // Altın ayırıcı
  ctx.fillStyle = "#C5A059";
  ctx.fillRect(450, 575, 180, 4);

  // 3 İstatistik Kutusu
  const stats = [
    { val: `${payload.rp}`, label: "TOPLAM RP" },
    { val: `${payload.streak} Gün`, label: "GÜNLÜK SERİ" },
    { val: `${payload.unlockedCount}/${payload.totalCards}`, label: "BİLGİ KARTI" },
  ];
  stats.forEach((st, idx) => {
    const x = 120 + idx * 290;
    ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
    ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, 650, 260, 170, 24);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 50px Inter, system-ui, sans-serif";
    ctx.fillText(st.val, x + 130, 735);

    ctx.fillStyle = "#F3D999";
    ctx.font = "700 22px Inter, system-ui, sans-serif";
    ctx.fillText(st.label, x + 130, 785);
  });

  // Açılan Bilgi Kartı veya Özet Kutusu
  ctx.fillStyle = "rgba(250, 248, 245, 0.09)";
  ctx.strokeStyle = "rgba(197, 160, 89, 0.45)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(120, 900, 840, 610, 28);
  ctx.fill();
  ctx.stroke();

  if (payload.unlockedCard) {
    ctx.fillStyle = "#6EE7B7";
    ctx.font = "700 28px Inter, system-ui, sans-serif";
    ctx.fillText(
      `AÇILAN BİLGİ KARTI  •  ${payload.unlockedCard.regionLabel.toLocaleUpperCase("tr-TR")}`,
      540,
      985,
    );

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "700 54px Georgia, serif";
    const tLines = wrapLines(ctx, payload.unlockedCard.title, 740, 2);
    let ty = 1075;
    tLines.forEach((l) => {
      ctx.fillText(l, 540, ty);
      ty += 66;
    });

    ctx.fillStyle = "rgba(250, 248, 245, 0.9)";
    ctx.font = "400 36px Georgia, serif";
    const sLines = wrapLines(ctx, payload.unlockedCard.summary, 740, 5);
    let sy = ty + 32;
    sLines.forEach((l) => {
      ctx.fillText(l, 540, sy);
      sy += 52;
    });

    ctx.fillStyle = "#F3D999";
    ctx.font = "600 26px Inter, system-ui, sans-serif";
    ctx.fillText(`Kaynak: ${payload.unlockedCard.sourceName}`, 540, 1465);
  } else {
    ctx.fillStyle = "#F3D999";
    ctx.font = "700 32px Inter, system-ui, sans-serif";
    ctx.fillText("HAFIZAYI CANLI TUT", 540, 1080);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "400 44px Georgia, serif";
    const lines = wrapLines(
      ctx,
      payload.summary ||
        "Filistin ve Doğu Türkistan’ın tarihini, kavramlarını ve bilinçli tüketim adımlarını oynayarak öğreniyorum.",
      740,
      5,
    );
    let sy = 1175;
    lines.forEach((l) => {
      ctx.fillText(l, 540, sy);
      sy += 62;
    });
  }

  // Alt adres
  ctx.fillStyle = "#0D9488";
  ctx.beginPath();
  ctx.roundRect(270, 1650, 540, 88, 44);
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "700 34px Inter, system-ui, sans-serif";
  ctx.fillText("sah-world.vercel.app", 540, 1706);

  const a = document.createElement("a");
  a.download = `sahi-vicdan-yolu-${payload.rp}rp.png`;
  a.href = canvas.toDataURL("image/png");
  a.click();
}
