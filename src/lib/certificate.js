// Draws a completion certificate on a canvas and downloads it as a PNG image.
// Everything runs in the browser. No account and no server are needed.

function fitText(ctx, text, maxWidth, startSize, weight, family) {
  let size = startSize;
  ctx.font = `${weight} ${size}px ${family}`;
  while (ctx.measureText(text).width > maxWidth && size > 18) {
    size -= 2;
    ctx.font = `${weight} ${size}px ${family}`;
  }
  return size;
}

function wrapLine(ctx, text, maxWidth) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  words.forEach((word) => {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width <= maxWidth || !line) line = next;
    else {
      lines.push(line);
      line = word;
    }
  });
  if (line) lines.push(line);
  return lines;
}

export function drawCertificate(canvas, { name, wpm, accuracy, dateText }) {
  const w = 1400;
  const h = 990;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const serif = 'Georgia, "Times New Roman", serif';
  const sans = '"Avenir Next", "Segoe UI", Arial, sans-serif';

  // Background
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#0c2a25');
  bg.addColorStop(0.55, '#11362f');
  bg.addColorStop(1, '#0a211d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Soft amber glow
  const glow = ctx.createRadialGradient(w - 190, 130, 20, w - 190, 130, 520);
  glow.addColorStop(0, 'rgba(245, 181, 68, 0.24)');
  glow.addColorStop(1, 'rgba(245, 181, 68, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Double border
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 4;
  ctx.strokeRect(38, 38, w - 76, h - 76);
  ctx.strokeStyle = 'rgba(245, 181, 68, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(54, 54, w - 108, h - 108);

  // Corner marks
  ctx.fillStyle = '#f5b544';
  [[38, 38], [w - 38, 38], [38, h - 38], [w - 38, h - 38]].forEach(([x, y]) => {
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';

  // Brand
  ctx.font = `700 34px ${sans}`;
  ctx.fillStyle = '#eaf3ef';
  ctx.fillText('Key', w / 2 - 38, 122);
  ctx.fillStyle = '#f5b544';
  ctx.fillText('scape', w / 2 + 36, 122);

  ctx.font = `600 20px ${sans}`;
  ctx.fillStyle = '#9fc3b7';
  ctx.fillText('TOUCH TYPING COURSE', w / 2, 162);

  // Title
  ctx.fillStyle = '#f7d58a';
  ctx.font = `700 68px ${serif}`;
  ctx.fillText('Certificate of Completion', w / 2, 262);

  ctx.fillStyle = '#9fc3b7';
  ctx.font = `400 26px ${sans}`;
  ctx.fillText('This certificate is given to', w / 2, 330);

  // Name
  const displayName = name || 'Typist';
  const nameSize = fitText(ctx, displayName, w - 280, 86, 700, serif);
  ctx.fillStyle = '#ffffff';
  ctx.font = `700 ${nameSize}px ${serif}`;
  ctx.fillText(displayName, w / 2, 438);

  // Rule
  ctx.strokeStyle = 'rgba(245, 181, 68, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(w / 2 - 240, 470);
  ctx.lineTo(w / 2 + 240, 470);
  ctx.stroke();

  // Description
  ctx.fillStyle = '#d8ebe4';
  ctx.font = `400 27px ${sans}`;
  const description =
    'for finishing the Keyscape typing course, from the home row to real sentences, and for steady, careful practice.';
  ctx.font = `400 27px ${sans}`;
  const descLines = wrapLine(ctx, description, 900);
  descLines.forEach((line, index) => {
    ctx.fillText(line, w / 2, 526 + index * 40);
  });

  // Stats boxes
  const boxes = [
    { label: 'BEST SPEED', value: `${wpm} WPM` },
    { label: 'BEST ACCURACY', value: `${accuracy}%` },
    { label: 'DATE', value: dateText },
  ];
  const boxW = 280;
  const boxH = 130;
  const gap = 34;
  const startX = (w - (boxes.length * boxW + (boxes.length - 1) * gap)) / 2;
  const boxY = 640;
  boxes.forEach((box, index) => {
    const x = startX + index * (boxW + gap);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.055)';
    ctx.strokeStyle = 'rgba(245, 181, 68, 0.35)';
    ctx.lineWidth = 2;
    const r = 18;
    ctx.beginPath();
    ctx.moveTo(x + r, boxY);
    ctx.arcTo(x + boxW, boxY, x + boxW, boxY + boxH, r);
    ctx.arcTo(x + boxW, boxY + boxH, x, boxY + boxH, r);
    ctx.arcTo(x, boxY + boxH, x, boxY, r);
    ctx.arcTo(x, boxY, x + boxW, boxY, r);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#9fc3b7';
    ctx.font = `600 18px ${sans}`;
    ctx.fillText(box.label, x + boxW / 2, boxY + 44);
    const valueSize = fitText(ctx, box.value, boxW - 36, 44, 700, sans);
    ctx.fillStyle = '#f5b544';
    ctx.font = `700 ${valueSize}px ${sans}`;
    ctx.fillText(box.value, x + boxW / 2, boxY + 98);
  });

  // Footer
  ctx.fillStyle = '#9fc3b7';
  ctx.font = `400 21px ${sans}`;
  ctx.fillText('Keyscape · free typing practice · no ads · progress stays in your browser', w / 2, 856);
  ctx.fillStyle = '#f5b544';
  ctx.font = `600 22px ${serif}`;
  ctx.fillText('Happy typing!', w / 2, 902);

  return canvas;
}

export function makeCertificateBlob(options) {
  return new Promise((resolve, reject) => {
    try {
      const canvas = document.createElement('canvas');
      drawCertificate(canvas, options);
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Certificate image could not be created.'));
      }, 'image/png');
    } catch (error) {
      reject(error);
    }
  });
}

export function certificateFileName(name) {
  const safe = (name || 'typist')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return `keyscape-certificate-${safe || 'typist'}.png`;
}
