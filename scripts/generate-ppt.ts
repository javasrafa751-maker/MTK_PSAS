import fs from 'node:fs';
import path from 'node:path';
import PptxGenJS from 'pptxgenjs';
import { PRESENTATION_SLIDES, SlideAccent } from '../src/game/slidesData';

const ACCENT_HEX: Record<SlideAccent, string> = {
  cyan: '00E5FF',
  purple: 'A855F7',
  emerald: '10B981',
  rose: 'EF4444',
  amber: 'F59E0B',
};

const BG_DARK = '050811';
const CARD_BG = '0B1326';
const PANEL_BG = '091020';
const TEXT_WHITE = 'F8FAFC';
const TEXT_SLATE = 'CBD5E1';
const TEXT_MUTED = '94A3B8';
const BORDER_SUBTLE = '1E293B';

async function buildPresentation() {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_16x9';
  pptx.author = 'CYBER ESCAPE: THE FUNCTION CODE';
  pptx.company = 'Cyber Escape EduGame';
  pptx.subject = 'Presentasi Game Edukasi 3D Matematika Fungsi';
  pptx.title = 'CYBER ESCAPE: THE FUNCTION CODE';

  for (const slideData of PRESENTATION_SLIDES) {
    const slide = pptx.addSlide();
    const accentColor = ACCENT_HEX[slideData.accent];

    // Dark cyberpunk background
    slide.background = { color: BG_DARK };

    // Top thin accent bar
    slide.addShape(pptx.ShapeType.rect, {
      x: 0,
      y: 0,
      w: 10,
      h: 0.08,
      fill: { color: accentColor },
      line: { color: accentColor, width: 0 },
    });

    // Subtle right corner decorative cyber accent frame
    slide.addShape(pptx.ShapeType.rect, {
      x: 8.9,
      y: 0.25,
      w: 0.75,
      h: 0.3,
      fill: { color: PANEL_BG },
      line: { color: accentColor, width: 1 },
    });
    slide.addText(`${slideData.number} / ${PRESENTATION_SLIDES.length}`, {
      x: 8.9,
      y: 0.25,
      w: 0.75,
      h: 0.3,
      align: 'center',
      valign: 'middle',
      fontFace: 'Consolas',
      fontSize: 10,
      bold: true,
      color: accentColor,
    });

    if (slideData.layout === 'cover' || slideData.layout === 'closing') {
      // Kicker badge
      slide.addText(slideData.kicker, {
        x: 0.65,
        y: 0.75,
        w: 8.0,
        h: 0.3,
        fontFace: 'Consolas',
        fontSize: 12,
        bold: true,
        color: accentColor,
        charSpacing: 2,
      });

      // Main Title
      slide.addText(slideData.title, {
        x: 0.65,
        y: 1.15,
        w: 8.7,
        h: 0.9,
        fontFace: 'Segoe UI',
        fontSize: slideData.layout === 'cover' ? 32 : 28,
        bold: true,
        color: TEXT_WHITE,
      });

      // Subtitle
      slide.addText(slideData.subtitle, {
        x: 0.65,
        y: 2.05,
        w: 8.7,
        h: 0.5,
        fontFace: 'Segoe UI',
        fontSize: 15,
        color: TEXT_SLATE,
      });

      // Divider line
      slide.addShape(pptx.ShapeType.rect, {
        x: 0.65,
        y: 2.68,
        w: 2.4,
        h: 0.04,
        fill: { color: accentColor },
        line: { color: accentColor, width: 0 },
      });

      // Highlight cards stacked vertically
      const highlights = slideData.highlights ?? [];
      highlights.forEach((item, idx) => {
        const yPos = 2.95 + idx * 0.72;
        slide.addShape(pptx.ShapeType.roundRect, {
          x: 0.65,
          y: yPos,
          w: 8.7,
          h: 0.58,
          rectRadius: 0.06,
          fill: { color: CARD_BG },
          line: { color: BORDER_SUBTLE, width: 1 },
        });
        slide.addShape(pptx.ShapeType.rect, {
          x: 0.65,
          y: yPos,
          w: 0.08,
          h: 0.58,
          fill: { color: accentColor },
          line: { color: accentColor, width: 0 },
        });
        slide.addText(item, {
          x: 0.88,
          y: yPos + 0.04,
          w: 8.32,
          h: 0.5,
          valign: 'middle',
          fontFace: 'Segoe UI',
          fontSize: 12.5,
          color: TEXT_WHITE,
        });
      });
    } else {
      // Standard content slide header
      slide.addText(slideData.kicker, {
        x: 0.55,
        y: 0.25,
        w: 8.0,
        h: 0.25,
        fontFace: 'Consolas',
        fontSize: 11,
        bold: true,
        color: accentColor,
        charSpacing: 1.5,
      });

      slide.addText(slideData.title, {
        x: 0.55,
        y: 0.54,
        w: 8.2,
        h: 0.45,
        fontFace: 'Segoe UI',
        fontSize: 22,
        bold: true,
        color: TEXT_WHITE,
      });

      slide.addText(slideData.subtitle, {
        x: 0.55,
        y: 0.98,
        w: 8.8,
        h: 0.32,
        fontFace: 'Segoe UI',
        fontSize: 12.5,
        color: TEXT_MUTED,
      });

      const cards = slideData.cards ?? [];

      if (slideData.layout === 'cards-2') {
        // 2x2 grid
        const cardW = 4.3;
        const cardH = 1.75;
        cards.forEach((card, idx) => {
          const col = idx % 2;
          const row = Math.floor(idx / 2);
          const x = 0.55 + col * (cardW + 0.3);
          const y = 1.48 + row * (cardH + 0.24);
          const cAccent = ACCENT_HEX[card.accent ?? slideData.accent];

          slide.addShape(pptx.ShapeType.roundRect, {
            x,
            y,
            w: cardW,
            h: cardH,
            rectRadius: 0.06,
            fill: { color: CARD_BG },
            line: { color: BORDER_SUBTLE, width: 1 },
          });
          slide.addShape(pptx.ShapeType.rect, {
            x,
            y,
            w: cardW,
            h: 0.05,
            fill: { color: cAccent },
            line: { color: cAccent, width: 0 },
          });
          slide.addText(card.title, {
            x: x + 0.2,
            y: y + 0.16,
            w: cardW - 0.4,
            h: 0.35,
            fontFace: 'Segoe UI',
            fontSize: 13.5,
            bold: true,
            color: cAccent,
          });
          slide.addText(card.body, {
            x: x + 0.2,
            y: y + 0.56,
            w: cardW - 0.4,
            h: cardH - 0.7,
            valign: 'top',
            fontFace: 'Segoe UI',
            fontSize: 11.5,
            color: TEXT_SLATE,
          });
        });
      } else if (slideData.layout === 'cards-3') {
        // 3 columns
        const cardW = 2.82;
        const cardH = 3.65;
        cards.forEach((card, idx) => {
          const x = 0.55 + idx * (cardW + 0.22);
          const y = 1.48;
          const cAccent = ACCENT_HEX[card.accent ?? slideData.accent];

          slide.addShape(pptx.ShapeType.roundRect, {
            x,
            y,
            w: cardW,
            h: cardH,
            rectRadius: 0.06,
            fill: { color: CARD_BG },
            line: { color: BORDER_SUBTLE, width: 1 },
          });
          slide.addShape(pptx.ShapeType.rect, {
            x,
            y,
            w: cardW,
            h: 0.06,
            fill: { color: cAccent },
            line: { color: cAccent, width: 0 },
          });
          slide.addText(card.title, {
            x: x + 0.18,
            y: y + 0.22,
            w: cardW - 0.36,
            h: 0.5,
            valign: 'top',
            fontFace: 'Segoe UI',
            fontSize: 13.5,
            bold: true,
            color: cAccent,
          });
          slide.addText(card.body, {
            x: x + 0.18,
            y: y + 0.8,
            w: cardW - 0.36,
            h: cardH - 0.95,
            valign: 'top',
            fontFace: 'Segoe UI',
            fontSize: 11.5,
            color: TEXT_SLATE,
          });
        });
      } else if (slideData.layout === 'levels') {
        // 3 horizontal stacked level rows
        const rowH = 1.12;
        cards.forEach((card, idx) => {
          const y = 1.48 + idx * (rowH + 0.16);
          const cAccent = ACCENT_HEX[card.accent ?? slideData.accent];

          slide.addShape(pptx.ShapeType.roundRect, {
            x: 0.55,
            y,
            w: 8.9,
            h: rowH,
            rectRadius: 0.06,
            fill: { color: CARD_BG },
            line: { color: cAccent, width: 1 },
          });
          slide.addShape(pptx.ShapeType.rect, {
            x: 0.55,
            y,
            w: 0.1,
            h: rowH,
            fill: { color: cAccent },
            line: { color: cAccent, width: 0 },
          });
          slide.addText(card.title, {
            x: 0.82,
            y: y + 0.12,
            w: 8.4,
            h: 0.32,
            fontFace: 'Consolas',
            fontSize: 13,
            bold: true,
            color: cAccent,
          });
          slide.addText(card.body, {
            x: 0.82,
            y: y + 0.46,
            w: 8.4,
            h: 0.55,
            valign: 'top',
            fontFace: 'Segoe UI',
            fontSize: 11.5,
            color: TEXT_SLATE,
          });
        });
      }
    }

    // Bottom footer bar
    slide.addShape(pptx.ShapeType.line, {
      x: 0.55,
      y: 5.25,
      w: 8.9,
      h: 0,
      line: { color: BORDER_SUBTLE, width: 1 },
    });
    slide.addText(slideData.footerNote, {
      x: 0.55,
      y: 5.3,
      w: 8.9,
      h: 0.25,
      fontFace: 'Consolas',
      fontSize: 9.5,
      color: TEXT_MUTED,
    });
  }

  const outDir = path.resolve(process.cwd(), 'public');
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, 'CYBER_ESCAPE_THE_FUNCTION_CODE.pptx');
  await pptx.writeFile({ fileName: outPath });
  console.log(`Generated PPTX: ${outPath}`);
}

buildPresentation().catch((err) => {
  console.error(err);
  process.exit(1);
});
