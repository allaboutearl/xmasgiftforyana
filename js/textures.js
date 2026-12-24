// Procedural 16-bit pixel-art texture generator baked once onto Phaser CanvasTextures.
// Also builds genuine bent-knee seated sprite textures (with NO baked-in chair!)
// from EVERY human character's real pixel-art sprite — including Santa Klaus!
// Pure Vanilla JS attached to window.XmasApp.

(function () {
  window.XmasApp = window.XmasApp || {};

  function makeCanvas(scene, key, w, h, drawFn) {
    if (scene.textures.exists(key)) return;
    const tex = scene.textures.createCanvas(key, w, h);
    const ctx = tex.context;
    ctx.imageSmoothingEnabled = false;
    drawFn(ctx, w, h);
    tex.refresh();
  }

  function px(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function drawRoundedRect(ctx, x, y, w, h, color) {
    px(ctx, x + 2, y, w - 4, h, color);
    px(ctx, x, y + 2, w, h - 4, color);
  }

  // Measures real opaque vertical bounds so every character's hips & knees sit cleanly
  // regardless of transparent padding differences across sprite sheets.
  function measureOpaqueBounds(srcImg, w, h) {
    try {
      const probe = document.createElement('canvas');
      probe.width = w;
      probe.height = h;
      const pctx = probe.getContext('2d');
      pctx.drawImage(srcImg, 0, 0);
      const data = pctx.getImageData(0, 0, w, h).data;
      let minY = h;
      let maxY = -1;
      for (let y = 0; y < h; y++) {
        const row = y * w * 4;
        for (let x = 0; x < w; x++) {
          if (data[row + x * 4 + 3] > 24) {
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
            break;
          }
        }
      }
      if (maxY > minY) return { minY, maxY, opaqueH: maxY - minY + 1 };
    } catch {
      // Fallback to conservative bounds if canvas readback is unavailable
    }
    return { minY: Math.round(h * 0.08), maxY: Math.round(h * 0.96), opaqueH: Math.round(h * 0.88) };
  }

  // Creates a genuine chairless bent-knee seated pose from any character's standing sprite.
  // Keeps upper body, arms & head intact and rests hips cleanly onto the EXISTING environmental chair!
  function createSeatedTexture(scene, sourceKey, targetKey, mode = 'down', opts = {}) {
    if (scene.textures.exists(targetKey) || !scene.textures.exists(sourceKey)) return;
    const srcImg = scene.textures.get(sourceKey).getSourceImage();
    if (!srcImg || !srcImg.width || !srcImg.height) return;
    const w = srcImg.width;
    const h = srcImg.height;
    const bounds = measureOpaqueBounds(srcImg, w, h);

    const hipRatio = opts.hipRatio ?? (mode === 'up' ? 0.66 : 0.65);
    const kneeRatio = opts.kneeRatio ?? 0.80;
    const dropRatio = opts.dropRatio ?? (mode === 'up' ? 0.13 : 0.12);

    makeCanvas(scene, targetKey, w, h, (ctx) => {
      const hipY = Math.round(bounds.minY + bounds.opaqueH * hipRatio);
      const kneeY = Math.round(bounds.minY + bounds.opaqueH * kneeRatio);
      const footBottomY = Math.min(h, bounds.maxY + 1);
      const dropY = Math.round(bounds.opaqueH * dropRatio);

      // Draw head, shoulders, arms & torso shifted slightly down onto the seat cushion
      ctx.drawImage(srcImg, 0, 0, w, hipY, 0, dropY, w, hipY);

      const thighSrcH = Math.max(8, kneeY - hipY);
      const shinSrcH = Math.max(8, footBottomY - kneeY);

      if (mode === 'up') {
        // Seated from behind: gently flared seated hips/hem resting onto cushion, tucked lower legs
        const seatH = Math.max(8, Math.round(thighSrcH * 0.82));
        const tuckH = Math.max(5, Math.round(shinSrcH * 0.42));
        ctx.drawImage(srcImg, 0, hipY, w, thighSrcH, -2, dropY + hipY - 2, w + 4, seatH);
        ctx.drawImage(srcImg, 0, kneeY, w, shinSrcH, 2, dropY + hipY + seatH - 4, w - 4, tuckH);
        // Subtle chair-back contact shadow at waist/seat crease
        ctx.fillStyle = 'rgba(22, 11, 14, 0.24)';
        ctx.fillRect(Math.round(w * 0.26), dropY + hipY + seatH - 5, Math.round(w * 0.48), 3);
      } else if (mode === 'side') {
        const thighDstH = Math.round(thighSrcH * 0.66);
        const shinDstH = Math.round(shinSrcH * 0.68);
        ctx.drawImage(srcImg, 0, hipY, w, thighSrcH, 5, dropY + hipY - 2, w, thighDstH);
        ctx.drawImage(srcImg, 0, kneeY, w, shinSrcH, 8, dropY + hipY + thighDstH - 5, w, shinDstH);
      } else {
        // Seated facing forward: knees spread slightly, thighs foreshortened, shins tucked downward
        const thighDstH = Math.max(8, Math.round(thighSrcH * 0.66));
        const shinDstH = Math.max(8, Math.round(shinSrcH * 0.64));
        ctx.drawImage(srcImg, 0, hipY, w, thighSrcH, -2, dropY + hipY - 3, w + 4, thighDstH);
        // Soft crease shadow where knees bend downward toward the table edge / floor
        ctx.fillStyle = 'rgba(26, 14, 18, 0.26)';
        ctx.fillRect(Math.round(w * 0.28), dropY + hipY + thighDstH - 4, Math.round(w * 0.44), 3);
        ctx.drawImage(srcImg, 0, kneeY, w, shinSrcH, 1, dropY + hipY + thighDstH - 4, w - 2, shinDstH);
        // Subtle floor/seat shadow grounding the front lap edge
        ctx.fillStyle = 'rgba(20, 10, 14, 0.16)';
        ctx.fillRect(Math.round(w * 0.30), dropY + hipY - 2, Math.round(w * 0.40), 2);
      }
    });
  }

  function generateHouseTextures(scene) {
    makeCanvas(scene, 'tile_wood_honey', 32, 32, (ctx) => {
      px(ctx, 0, 0, 32, 32, '#9a653f');
      px(ctx, 0, 0, 32, 7, '#ab744b');
      px(ctx, 0, 8, 32, 7, '#96613c');
      px(ctx, 0, 16, 32, 7, '#a66f46');
      px(ctx, 0, 24, 32, 7, '#8d5935');
      px(ctx, 0, 7, 32, 1, '#6f4326');
      px(ctx, 0, 15, 32, 1, '#6f4326');
      px(ctx, 0, 23, 32, 1, '#6f4326');
      px(ctx, 0, 31, 32, 1, '#643c21');
      px(ctx, 14, 0, 1, 8, '#6f4326');
      px(ctx, 26, 8, 1, 8, '#6f4326');
      px(ctx, 6, 16, 1, 8, '#6f4326');
      px(ctx, 20, 24, 1, 8, '#6f4326');
      px(ctx, 2, 2, 9, 1, '#be875e');
      px(ctx, 18, 10, 6, 1, '#ad774f');
      px(ctx, 10, 18, 9, 1, '#ba8259');
      px(ctx, 4, 26, 7, 1, '#a56e45');
    });

    makeCanvas(scene, 'tile_wood_warm', 32, 32, (ctx) => {
      px(ctx, 0, 0, 32, 32, '#8b583f');
      px(ctx, 0, 0, 32, 7, '#9c664a');
      px(ctx, 0, 8, 32, 7, '#87543c');
      px(ctx, 0, 16, 32, 7, '#956045');
      px(ctx, 0, 24, 32, 7, '#7f4d36');
      px(ctx, 0, 7, 32, 1, '#613926');
      px(ctx, 0, 15, 32, 1, '#613926');
      px(ctx, 0, 23, 32, 1, '#613926');
      px(ctx, 0, 31, 32, 1, '#553120');
      px(ctx, 18, 0, 1, 8, '#613926');
      px(ctx, 8, 8, 1, 8, '#613926');
      px(ctx, 24, 16, 1, 8, '#613926');
      px(ctx, 12, 24, 1, 8, '#613926');
      px(ctx, 3, 2, 7, 1, '#b17a5e');
      px(ctx, 14, 18, 6, 1, '#ab7458');
    });

    makeCanvas(scene, 'tile_kitchen', 32, 32, (ctx) => {
      px(ctx, 0, 0, 16, 16, '#f4e7d2');
      px(ctx, 16, 16, 16, 16, '#f4e7d2');
      px(ctx, 16, 0, 16, 16, '#e0c7a8');
      px(ctx, 0, 16, 16, 16, '#e0c7a8');
      px(ctx, 0, 15, 32, 1, '#c8ae90');
      px(ctx, 15, 0, 1, 32, '#c8ae90');
      px(ctx, 0, 31, 32, 1, '#bc9f80');
      px(ctx, 31, 0, 1, 32, '#bc9f80');
      px(ctx, 2, 2, 4, 2, '#fff8eb');
      px(ctx, 18, 18, 4, 2, '#fff8eb');
      px(ctx, 18, 2, 3, 1, '#edd7bc');
      px(ctx, 2, 18, 3, 1, '#edd7bc');
    });

    makeCanvas(scene, 'tile_bath', 32, 32, (ctx) => {
      px(ctx, 0, 0, 16, 16, '#d9ecef');
      px(ctx, 16, 16, 16, 16, '#d9ecef');
      px(ctx, 16, 0, 16, 16, '#bcd7dd');
      px(ctx, 0, 16, 16, 16, '#bcd7dd');
      px(ctx, 0, 15, 32, 1, '#9fbec7');
      px(ctx, 15, 0, 1, 32, '#9fbec7');
      px(ctx, 0, 31, 32, 1, '#91b1bb');
      px(ctx, 31, 0, 1, 32, '#91b1bb');
      px(ctx, 2, 2, 4, 2, '#eff8fa');
      px(ctx, 18, 18, 4, 2, '#eff8fa');
    });

    makeCanvas(scene, 'tile_wall_top', 32, 32, (ctx) => {
      px(ctx, 0, 0, 32, 32, '#2d2023');
      px(ctx, 0, 0, 32, 6, '#3f2c2f');
      px(ctx, 0, 6, 32, 2, '#5a3d3b');
      px(ctx, 0, 26, 32, 6, '#1f1517');
    });

    makeCanvas(scene, 'tile_wall_face', 32, 32, (ctx) => {
      px(ctx, 0, 0, 32, 18, '#e8d6bc');
      px(ctx, 0, 0, 32, 2, '#c8b295');
      px(ctx, 8, 2, 2, 16, '#dfd0b3');
      px(ctx, 24, 2, 2, 16, '#dfd0b3');
      px(ctx, 0, 17, 32, 3, '#6b422e');
      px(ctx, 0, 17, 32, 1, '#8d5940');
      px(ctx, 0, 20, 32, 10, '#4f3024');
      px(ctx, 3, 22, 10, 6, '#3f251b');
      px(ctx, 19, 22, 10, 6, '#3f251b');
      px(ctx, 4, 23, 8, 4, '#5a372a');
      px(ctx, 20, 23, 8, 4, '#5a372a');
      px(ctx, 0, 30, 32, 2, '#2c1913');
    });

    makeCanvas(scene, 'tile_wall_bath', 32, 32, (ctx) => {
      px(ctx, 0, 0, 32, 18, '#e0edf0');
      px(ctx, 0, 17, 32, 3, '#7fa0aa');
      px(ctx, 0, 20, 32, 10, '#b9d1d7');
      px(ctx, 0, 25, 32, 1, '#9ab7bf');
      px(ctx, 15, 20, 1, 10, '#9ab7bf');
      px(ctx, 0, 30, 32, 2, '#5c7880');
    });

    makeCanvas(scene, 'furn_window_snow', 96, 60, (ctx) => {
      px(ctx, 0, 0, 96, 60, '#4d2e21');
      px(ctx, 4, 4, 88, 48, '#17233f');
      px(ctx, 4, 4, 88, 12, '#111a33');
      px(ctx, 4, 16, 88, 14, '#1b2b4d');
      px(ctx, 4, 30, 88, 12, '#263c65');
      px(ctx, 68, 10, 12, 12, '#f6eed1');
      px(ctx, 70, 8, 8, 16, '#f6eed1');
      px(ctx, 66, 12, 16, 8, '#f6eed1');
      px(ctx, 16, 12, 2, 2, '#fff8dc');
      px(ctx, 34, 9, 2, 2, '#fff8dc');
      px(ctx, 50, 15, 2, 2, '#fff8dc');
      px(ctx, 4, 39, 88, 13, '#d7e6f5');
      px(ctx, 14, 36, 30, 6, '#e5f0fb');
      px(ctx, 56, 37, 30, 6, '#e5f0fb');
      const pine = (cx) => {
        px(ctx, cx - 2, 26, 4, 14, '#18332c');
        px(ctx, cx - 6, 30, 12, 8, '#1e4238');
        px(ctx, cx - 4, 24, 8, 7, '#1e4238');
        px(ctx, cx - 6, 30, 12, 2, '#eaf3fc');
        px(ctx, cx - 4, 24, 8, 2, '#eaf3fc');
      };
      pine(22); pine(48); pine(76);
      px(ctx, 46, 4, 4, 48, '#4d2e21');
      px(ctx, 4, 26, 88, 4, '#4d2e21');
      px(ctx, 0, 50, 96, 4, '#eef5fc');
      px(ctx, 0, 54, 96, 6, '#69402e');
      px(ctx, 0, 0, 12, 54, '#8d2b2e');
      px(ctx, 4, 0, 4, 52, '#ad3a3e');
      px(ctx, 84, 0, 12, 54, '#8d2b2e');
      px(ctx, 88, 0, 4, 52, '#ad3a3e');
      px(ctx, 0, 0, 96, 6, '#6a2023');
      px(ctx, 2, 2, 92, 2, '#c89b54');
    });

    makeCanvas(scene, 'furn_window_bottom', 96, 28, (ctx) => {
      px(ctx, 0, 0, 96, 28, '#3f2419');
      px(ctx, 4, 4, 88, 20, '#182848');
      px(ctx, 4, 14, 88, 10, '#c8dcef');
      px(ctx, 46, 4, 4, 20, '#4d2e21');
      px(ctx, 22, 4, 2, 20, '#4d2e21');
      px(ctx, 70, 4, 2, 20, '#4d2e21');
      px(ctx, 4, 4, 88, 3, '#eef5fc');
      px(ctx, 0, 0, 96, 3, '#7b5038');
    });

    makeCanvas(scene, 'rug_living', 276, 192, (ctx, w, h) => {
      px(ctx, 0, 0, w, h, '#7d262b');
      px(ctx, 6, 6, w - 12, h - 12, '#9e3236');
      px(ctx, 14, 14, w - 28, h - 28, '#d7b57c');
      px(ctx, 18, 18, w - 36, h - 36, '#8f2c30');
      px(ctx, 28, 28, w - 56, h - 56, '#762226');
      for (let x = 44; x < w - 44; x += 36) {
        px(ctx, x, 38, 12, 12, '#c89b54');
        px(ctx, x + 2, 40, 8, 8, '#762226');
        px(ctx, x, h - 50, 12, 12, '#c89b54');
        px(ctx, x + 2, h - 48, 8, 8, '#762226');
      }
      for (let y = 8; y < h - 8; y += 8) {
        px(ctx, -2, y, 4, 4, '#e5cf9c');
        px(ctx, w - 2, y, 4, 4, '#e5cf9c');
      }
    });

    makeCanvas(scene, 'rug_bedroom', 160, 100, (ctx, w, h) => {
      drawRoundedRect(ctx, 0, 0, w, h, '#b894a8');
      drawRoundedRect(ctx, 6, 6, w - 12, h - 12, '#d5b9c8');
      drawRoundedRect(ctx, 14, 14, w - 28, h - 28, '#f0e2e9');
      px(ctx, 28, 28, w - 56, h - 56, '#e2cbd7');
    });

    makeCanvas(scene, 'rug_dining', 282, 208, (ctx, w, h) => {
      px(ctx, 0, 0, w, h, '#284a36');
      px(ctx, 8, 8, w - 16, h - 16, '#c7a467');
      px(ctx, 12, 12, w - 24, h - 24, '#325a42');
      px(ctx, 22, 22, w - 44, h - 44, '#244130');
      px(ctx, 24, 24, w - 48, h - 48, '#2d513c');
    });

    makeCanvas(scene, 'rug_bath', 102, 70, (ctx, w, h) => {
      drawRoundedRect(ctx, 0, 0, w, h, '#8cb8c2');
      drawRoundedRect(ctx, 6, 6, w - 12, h - 12, '#b6d6de');
      drawRoundedRect(ctx, 14, 14, w - 28, h - 28, '#dceef2');
    });

    makeCanvas(scene, 'furn_tree', 116, 146, (ctx) => {
      ctx.fillStyle = 'rgba(20, 12, 12, 0.35)';
      ctx.fillRect(14, 124, 88, 16);
      px(ctx, 28, 118, 60, 18, '#a32f33');
      px(ctx, 34, 120, 48, 14, '#bf3c40');
      px(ctx, 32, 130, 52, 4, '#f0e1c4');
      px(ctx, 48, 108, 20, 18, '#5a3622');
      px(ctx, 52, 108, 6, 18, '#6f452d');
      const tier = (cy, halfW, h, c1, c2, c3) => {
        for (let i = 0; i < h; i += 4) {
          const w = halfW * (0.42 + (i / h) * 0.58);
          px(ctx, 58 - w, cy + i, w * 2, 5, c1);
          px(ctx, 58 - w + 4, cy + i, w * 2 - 12, 3, c2);
          px(ctx, 58 - w + 10, cy + i + 1, Math.max(4, w * 0.7), 2, c3);
        }
      };
      tier(80, 50, 36, '#143d2c', '#1e573d', '#2b704e');
      tier(54, 42, 34, '#164531', '#236345', '#327f58');
      tier(30, 32, 30, '#194d36', '#28704e', '#388d62');
      tier(14, 20, 22, '#1f5b3f', '#2f7f59', '#42a071');
      const garland = (y, hw, col) => {
        for (let dx = -hw; dx <= hw; dx += 6) {
          const dy = Math.round(Math.sin((dx / hw) * 1.4) * 4);
          px(ctx, 58 + dx - 2, y + dy, 6, 3, col);
        }
      };
      garland(46, 22, '#e8c46b');
      garland(74, 34, '#e8c46b');
      garland(100, 44, '#e8c46b');
      const baubles = [
        [44, 40, '#e54d4d'], [72, 42, '#f4c762'], [58, 52, '#6ec6f5'],
        [36, 66, '#f4c762'], [52, 68, '#e54d4d'], [78, 66, '#f6a8c1'],
        [28, 94, '#e54d4d'], [46, 98, '#f6a8c1'], [66, 96, '#f4c762'], [86, 92, '#6ec6f5'],
        [38, 108, '#f4c762'], [58, 106, '#e54d4d'], [76, 108, '#6ec6f5'],
      ];
      baubles.forEach(([x, y, c]) => {
        px(ctx, x - 3, y - 3, 6, 6, c);
        px(ctx, x - 1, y - 2, 2, 2, '#fff9eb');
      });
      px(ctx, 54, 2, 8, 14, '#ffd966');
      px(ctx, 48, 6, 20, 6, '#ffd966');
      px(ctx, 55, 5, 6, 8, '#fff7cc');
    });

    makeCanvas(scene, 'furn_mini_tree', 56, 76, (ctx) => {
      px(ctx, 18, 58, 20, 14, '#8c3b2c');
      px(ctx, 16, 56, 24, 4, '#a84a38');
      px(ctx, 20, 12, 16, 16, '#1f5b3f');
      px(ctx, 12, 26, 32, 18, '#194d36');
      px(ctx, 6, 40, 44, 18, '#143d2c');
      px(ctx, 16, 34, 6, 4, '#e54d4d');
      px(ctx, 32, 46, 6, 4, '#ffd966');
      px(ctx, 24, 22, 6, 4, '#ffd966');
      px(ctx, 24, 4, 8, 10, '#ffe27c');
      px(ctx, 21, 7, 14, 4, '#ffe27c');
    });

    makeCanvas(scene, 'furn_fireplace', 116, 78, (ctx) => {
      px(ctx, 14, 0, 88, 72, '#6b534c');
      px(ctx, 10, 14, 96, 62, '#7d6159');
      for (let y = 20; y < 74; y += 8) {
        const off = (y / 8) % 2 === 0 ? 0 : 8;
        for (let x = 14 + off; x < 98; x += 18) {
          px(ctx, x, y, 14, 6, '#907066');
        }
      }
      px(ctx, 4, 14, 108, 10, '#4f2c1f');
      px(ctx, 2, 12, 112, 5, '#6e402c');
      for (let x = 12; x < 104; x += 8) {
        px(ctx, x, 17, 10, 6, '#1f5a3f');
        px(ctx, x + 2, 18, 6, 3, '#317c56');
        if (x % 16 === 12) px(ctx, x + 4, 19, 3, 3, '#d93d41');
      }
      const stocking = (x, c1) => {
        px(ctx, x, 24, 8, 13, c1);
        px(ctx, x, 24, 8, 3, '#f7efe1');
        px(ctx, x - 3, 33, 11, 5, c1);
      };
      stocking(20, '#c83b3e'); stocking(54, '#366f4d'); stocking(88, '#c83b3e');
      px(ctx, 32, 34, 52, 38, '#231717');
      px(ctx, 36, 38, 44, 34, '#140c0c');
      px(ctx, 40, 58, 36, 8, '#5a3520');
      px(ctx, 44, 54, 28, 7, '#6f4228');
      px(ctx, 18, 68, 80, 10, '#8d7269');
      px(ctx, 20, 70, 76, 6, '#a58a80');
    });

    makeCanvas(scene, 'furn_presents_a', 64, 46, (ctx) => {
      px(ctx, 4, 10, 28, 32, '#c8373e');
      px(ctx, 4, 10, 28, 6, '#e04e54');
      px(ctx, 16, 10, 4, 32, '#f5d277');
      px(ctx, 4, 22, 28, 4, '#f5d277');
      px(ctx, 12, 4, 12, 6, '#f5d277');
      px(ctx, 34, 18, 26, 24, '#f2e3c6');
      px(ctx, 45, 18, 4, 24, '#c8373e');
      px(ctx, 34, 28, 26, 4, '#c8373e');
      px(ctx, 41, 13, 12, 5, '#c8373e');
    });
    makeCanvas(scene, 'furn_presents_b', 68, 46, (ctx) => {
      px(ctx, 4, 16, 30, 26, '#2d6e4a');
      px(ctx, 4, 16, 30, 6, '#3d8b5f');
      px(ctx, 17, 16, 4, 26, '#f5d277');
      px(ctx, 4, 27, 30, 4, '#f5d277');
      px(ctx, 36, 12, 26, 30, '#e0a2b8');
      px(ctx, 47, 12, 4, 30, '#fff2f6');
      px(ctx, 36, 24, 26, 4, '#fff2f6');
      px(ctx, 43, 6, 12, 6, '#fff2f6');
    });
    makeCanvas(scene, 'furn_presents_c', 52, 42, (ctx) => {
      px(ctx, 8, 12, 34, 26, '#a92c34');
      px(ctx, 23, 12, 4, 26, '#ffd26b');
      px(ctx, 8, 22, 34, 4, '#ffd26b');
      px(ctx, 18, 6, 14, 6, '#ffd26b');
    });

    makeCanvas(scene, 'furn_sofa', 128, 60, (ctx) => {
      ctx.fillStyle = 'rgba(20, 12, 12, 0.35)';
      ctx.fillRect(6, 52, 116, 8);
      drawRoundedRect(ctx, 8, 4, 112, 28, '#6f2228');
      drawRoundedRect(ctx, 12, 8, 104, 20, '#8f3036');
      px(ctx, 44, 10, 2, 18, '#6f2228');
      px(ctx, 82, 10, 2, 18, '#6f2228');
      drawRoundedRect(ctx, 10, 26, 108, 24, '#7d282e');
      px(ctx, 14, 28, 30, 18, '#ab3c42');
      px(ctx, 48, 28, 32, 18, '#ab3c42');
      px(ctx, 84, 28, 30, 18, '#ab3c42');
      drawRoundedRect(ctx, 0, 18, 14, 34, '#6b2025');
      drawRoundedRect(ctx, 114, 18, 14, 34, '#6b2025');
      px(ctx, 18, 18, 18, 16, '#f4e8d2');
      px(ctx, 20, 20, 14, 12, '#e8d3b2');
      px(ctx, 94, 18, 16, 16, '#356847');
      px(ctx, 96, 20, 12, 12, '#4a855f');
      px(ctx, 8, 50, 8, 6, '#3e2318');
      px(ctx, 112, 50, 8, 6, '#3e2318');
    });

    makeCanvas(scene, 'furn_armchair', 58, 58, (ctx) => {
      drawRoundedRect(ctx, 4, 4, 50, 46, '#274d38');
      drawRoundedRect(ctx, 8, 8, 42, 22, '#35684b');
      drawRoundedRect(ctx, 10, 24, 38, 22, '#447f5d');
      drawRoundedRect(ctx, 0, 16, 10, 32, '#214230');
      drawRoundedRect(ctx, 48, 16, 10, 32, '#214230');
      px(ctx, 14, 16, 16, 12, '#f2e0be');
      px(ctx, 6, 48, 8, 6, '#3e2318');
      px(ctx, 44, 48, 8, 6, '#3e2318');
    });

    makeCanvas(scene, 'furn_festive_arrangement', 52, 36, (ctx) => {
      ctx.fillStyle = 'rgba(20, 10, 12, 0.28)';
      ctx.fillRect(6, 26, 40, 7);
      drawRoundedRect(ctx, 7, 10, 38, 21, '#6b4729');
      drawRoundedRect(ctx, 10, 12, 32, 17, '#304f3a');
      px(ctx, 6, 14, 10, 12, '#245238');
      px(ctx, 36, 14, 10, 12, '#245238');
      px(ctx, 13, 6, 26, 8, '#2b6142');
      px(ctx, 14, 24, 24, 8, '#245238');
      px(ctx, 10, 11, 10, 6, '#397852');
      px(ctx, 32, 12, 10, 6, '#397852');
      px(ctx, 18, 24, 8, 5, '#397852');
      px(ctx, 13, 15, 8, 6, '#a92c34');
      px(ctx, 15, 13, 4, 10, '#c83f47');
      px(ctx, 16, 17, 2, 2, '#f5d26a');
      px(ctx, 31, 17, 8, 6, '#a92c34');
      px(ctx, 33, 15, 4, 10, '#c83f47');
      px(ctx, 34, 19, 2, 2, '#f5d26a');
      px(ctx, 22, 11, 8, 12, '#f4e6ca');
      px(ctx, 23, 12, 3, 10, '#fff7e4');
      px(ctx, 25, 8, 2, 4, '#ffae42');
      px(ctx, 25, 6, 2, 3, '#fff09c');
      px(ctx, 10, 21, 2, 2, '#e04f58');
      px(ctx, 40, 22, 2, 2, '#e04f58');
      px(ctx, 29, 9, 4, 4, '#8d5b34');
      px(ctx, 18, 9, 2, 2, '#f5d26a');
    });

    makeCanvas(scene, 'furn_dining_table', 204, 96, (ctx) => {
      ctx.fillStyle = 'rgba(18, 10, 10, 0.35)';
      ctx.fillRect(8, 82, 188, 14);
      px(ctx, 14, 70, 10, 20, '#442618');
      px(ctx, 180, 70, 10, 20, '#442618');
      drawRoundedRect(ctx, 4, 8, 196, 68, '#5a3322');
      drawRoundedRect(ctx, 8, 12, 188, 60, '#f3e7d2');
      px(ctx, 8, 30, 188, 22, '#a32f35');
      px(ctx, 8, 32, 188, 2, '#e4be70');
      px(ctx, 8, 48, 188, 2, '#e4be70');
      const plate = (x, y) => {
        px(ctx, x - 9, y - 6, 18, 12, '#fffaf0');
        px(ctx, x - 7, y - 4, 14, 8, '#ebe0cc');
        px(ctx, x + 10, y - 4, 2, 8, '#d4c3a3');
      };
      plate(38, 20); plate(102, 20); plate(166, 20);
      plate(38, 62); plate(102, 62); plate(166, 62);
      px(ctx, 80, 32, 42, 18, '#efe3ce');
      px(ctx, 86, 34, 30, 12, '#b8622f');
      px(ctx, 90, 36, 20, 6, '#d68246');
      px(ctx, 113, 37, 6, 4, '#f7ead2');
      px(ctx, 32, 33, 22, 16, '#fff8f2');
      px(ctx, 34, 35, 18, 12, '#fce2e8');
      px(ctx, 38, 36, 4, 4, '#d93844');
      px(ctx, 46, 36, 4, 4, '#d93844');
      px(ctx, 42, 40, 4, 4, '#d93844');
      px(ctx, 146, 33, 22, 16, '#27593e');
      px(ctx, 152, 26, 4, 12, '#f7e6c4');
      px(ctx, 153, 22, 2, 4, '#ffda6b');
      px(ctx, 160, 28, 4, 10, '#f7e6c4');
      px(ctx, 161, 24, 2, 4, '#ffda6b');
    });

    // Extra festive table feast overlay (now includes ALL 6 place settings incl. Yuno's 6th mug!)
    makeCanvas(scene, 'prop_feast_table_extra', 196, 80, (ctx) => {
      const mug = (x, y) => {
        px(ctx, x, y, 7, 7, '#a82c36');
        px(ctx, x + 1, y + 1, 5, 2, '#4a2b1c');
        px(ctx, x + 2, y + 1, 2, 1, '#fffaf0');
        px(ctx, x + 7, y + 2, 2, 3, '#a82c36');
      };
      mug(52, 10); mug(116, 10); mug(180, 10);
      mug(52, 52); mug(116, 52); mug(180, 52);
      px(ctx, 64, 29, 14, 10, '#efe3ce');
      px(ctx, 66, 31, 10, 6, '#9c1c2c');
      px(ctx, 68, 32, 3, 2, '#d94858');
      px(ctx, 128, 28, 16, 11, '#efe3ce');
      px(ctx, 130, 30, 6, 5, '#d6974b');
      px(ctx, 137, 31, 5, 5, '#c9863c');
      px(ctx, 133, 28, 5, 4, '#e3ad62');
      px(ctx, 16, 26, 10, 3, '#2d6a47');
      px(ctx, 20, 27, 2, 2, '#d93844');
      px(ctx, 174, 26, 10, 3, '#2d6a47');
      px(ctx, 178, 27, 2, 2, '#d93844');
      px(ctx, 74, 15, 4, 4, '#ffe9a6');
      px(ctx, 126, 15, 4, 4, '#ffe9a6');
    });

    makeCanvas(scene, 'prop_usagi_food_pile', 92, 74, (ctx) => {
      ctx.fillStyle = 'rgba(20, 10, 14, 0.34)';
      ctx.fillRect(6, 56, 80, 16);
      drawRoundedRect(ctx, 8, 44, 76, 24, '#8c2832');
      px(ctx, 10, 46, 72, 20, '#b53844');
      for (let x = 14; x < 78; x += 12) px(ctx, x, 46, 5, 20, '#c94c56');
      px(ctx, 10, 46, 72, 2, '#f0cc7a');
      px(ctx, 10, 64, 72, 2, '#f0cc7a');
      px(ctx, 12, 26, 40, 20, '#f5ecd9');
      px(ctx, 16, 18, 30, 18, '#b8622f');
      px(ctx, 20, 14, 22, 10, '#cf793f');
      px(ctx, 24, 15, 10, 4, '#e69b5c');
      px(ctx, 44, 22, 7, 4, '#f8f0df');
      px(ctx, 50, 22, 32, 24, '#f7efe0');
      px(ctx, 52, 26, 28, 12, '#fff9f2');
      px(ctx, 52, 31, 28, 3, '#f7bac7');
      px(ctx, 56, 16, 20, 12, '#fffdf9');
      px(ctx, 56, 21, 20, 2, '#f7bac7');
      px(ctx, 60, 10, 12, 8, '#fff7ed');
      px(ctx, 64, 5, 5, 6, '#e03140');
      px(ctx, 59, 13, 4, 4, '#e03140');
      px(ctx, 70, 13, 4, 4, '#e03140');
      px(ctx, 54, 24, 4, 4, '#e03140');
      px(ctx, 74, 24, 4, 4, '#e03140');
      px(ctx, 12, 46, 24, 14, '#f5ecd9');
      for (let i = 0; i < 4; i++) px(ctx, 15, 45 - i * 4, 18, 4, i % 2 === 0 ? '#e3a64b' : '#cf8c36');
      px(ctx, 21, 29, 6, 4, '#fff4b3');
      px(ctx, 19, 33, 2, 7, '#a85a1c');
      px(ctx, 34, 40, 28, 20, '#f5ecd9');
      const cookie = (x, y, c) => {
        px(ctx, x, y, 8, 6, c);
        px(ctx, x + 2, y + 1, 2, 2, '#4a2b1c');
        px(ctx, x + 5, y + 3, 2, 2, '#4a2b1c');
      };
      cookie(36, 46, '#d69752'); cookie(45, 48, '#c9843e');
      cookie(40, 41, '#e0a55e'); cookie(48, 42, '#d18e46');
      px(ctx, 43, 31, 6, 6, '#9c5a2c');
      px(ctx, 41, 35, 10, 4, '#9c5a2c');
      px(ctx, 44, 33, 1, 1, '#ffffff');
      px(ctx, 47, 33, 1, 1, '#ffffff');
      px(ctx, 45, 36, 2, 2, '#e03140');
      px(ctx, 64, 44, 14, 14, '#b82e3b');
      px(ctx, 66, 45, 10, 4, '#4d2b1c');
      px(ctx, 67, 45, 4, 2, '#ffffff');
      px(ctx, 70, 46, 3, 2, '#fff5f5');
      px(ctx, 78, 47, 4, 7, '#b82e3b');
      px(ctx, 76, 31, 3, 14, '#ffffff');
      px(ctx, 76, 33, 3, 2, '#d93844');
      px(ctx, 76, 37, 3, 2, '#d93844');
      px(ctx, 76, 41, 3, 2, '#d93844');
      px(ctx, 73, 28, 6, 3, '#ffffff');
      px(ctx, 74, 28, 2, 3, '#d93844');
      px(ctx, 4, 38, 12, 8, '#a85626');
      px(ctx, 2, 41, 5, 3, '#f7f0e2');
    });

    makeCanvas(scene, 'prop_food_snack_plate', 30, 22, (ctx) => {
      ctx.fillStyle = 'rgba(20,10,12,0.28)';
      ctx.fillRect(3, 15, 24, 6);
      px(ctx, 2, 10, 26, 9, '#fff9f0');
      px(ctx, 4, 12, 22, 5, '#e8dcc6');
      px(ctx, 6, 7, 8, 7, '#b87042');
      px(ctx, 5, 4, 10, 4, '#fff7f8');
      px(ctx, 9, 1, 3, 3, '#e03140');
      px(ctx, 16, 7, 8, 6, '#d9984c');
      px(ctx, 18, 9, 2, 2, '#4a2b1c');
      px(ctx, 21, 8, 2, 2, '#4a2b1c');
    });

    makeCanvas(scene, 'prop_food_hand', 14, 14, (ctx) => {
      px(ctx, 3, 4, 8, 7, '#63371e');
      px(ctx, 4, 3, 6, 9, '#d69752');
      px(ctx, 3, 5, 8, 5, '#e3ad68');
      px(ctx, 5, 5, 2, 2, '#4a2b1c');
      px(ctx, 8, 8, 2, 2, '#4a2b1c');
    });

    makeCanvas(scene, 'prop_drink_mug', 14, 16, (ctx) => {
      px(ctx, 2, 5, 9, 9, '#a82c36');
      px(ctx, 3, 6, 7, 3, '#4f2c1c');
      px(ctx, 4, 6, 3, 2, '#fffaf0');
      px(ctx, 11, 7, 2, 4, '#a82c36');
      px(ctx, 4, 2, 1, 2, 'rgba(255,250,240,0.75)');
      px(ctx, 7, 1, 1, 3, 'rgba(255,250,240,0.7)');
    });

    makeCanvas(scene, 'fx_laugh', 16, 16, (ctx) => {
      px(ctx, 7, 0, 2, 4, '#ffe184');
      px(ctx, 1, 4, 4, 2, '#ffd36b');
      px(ctx, 11, 4, 4, 2, '#ffd36b');
      px(ctx, 3, 1, 2, 2, '#fff5cc');
      px(ctx, 11, 1, 2, 2, '#fff5cc');
      px(ctx, 5, 6, 2, 2, '#ff8aa8');
      px(ctx, 9, 6, 2, 2, '#ff8aa8');
    });

    makeCanvas(scene, 'fx_crumb', 8, 8, (ctx) => {
      px(ctx, 2, 2, 3, 3, '#e3ad68');
      px(ctx, 4, 4, 2, 2, '#ffd894');
      px(ctx, 1, 5, 2, 2, '#fff4cc');
    });

    makeCanvas(scene, 'furn_chair', 38, 38, (ctx) => {
      px(ctx, 8, 1, 22, 13, '#5e3622');
      px(ctx, 10, 3, 18, 9, '#7a4830');
      drawRoundedRect(ctx, 6, 13, 26, 18, '#8f3036');
      drawRoundedRect(ctx, 8, 15, 22, 14, '#ab3d43');
      px(ctx, 8, 30, 5, 6, '#442618');
      px(ctx, 25, 30, 5, 6, '#442618');
    });

    makeCanvas(scene, 'furn_chair_back', 38, 38, (ctx) => {
      drawRoundedRect(ctx, 6, 4, 26, 16, '#8f3036');
      drawRoundedRect(ctx, 8, 6, 22, 12, '#ab3d43');
      px(ctx, 7, 16, 24, 15, '#5e3622');
      px(ctx, 9, 18, 20, 11, '#7a4830');
      px(ctx, 8, 31, 5, 6, '#442618');
      px(ctx, 25, 31, 5, 6, '#442618');
    });

    // Separate wooden backrest rail + legs overlay for south chairs so characters sit
    // ON TOP of the red cushion and cleanly BEHIND the wooden backrest!
    makeCanvas(scene, 'furn_chair_back_rail', 38, 38, (ctx) => {
      px(ctx, 7, 16, 24, 15, '#5e3622');
      px(ctx, 9, 18, 20, 11, '#7a4830');
      px(ctx, 7, 16, 24, 2, '#91573b');
      px(ctx, 8, 31, 5, 6, '#442618');
      px(ctx, 25, 31, 5, 6, '#442618');
    });

    makeCanvas(scene, 'furn_sideboard', 100, 48, (ctx) => {
      px(ctx, 2, 6, 96, 40, '#4f2c1e');
      px(ctx, 0, 4, 100, 12, '#6b3d2b');
      px(ctx, 8, 20, 26, 22, '#3d2217');
      px(ctx, 37, 20, 26, 22, '#3d2217');
      px(ctx, 66, 20, 26, 22, '#3d2217');
      px(ctx, 19, 28, 4, 4, '#d9b163');
      px(ctx, 48, 28, 4, 4, '#d9b163');
      px(ctx, 77, 28, 4, 4, '#d9b163');
      px(ctx, 20, 2, 16, 6, '#1f5a3f');
      px(ctx, 24, -2, 4, 8, '#faebd0');
      px(ctx, 70, 2, 16, 6, '#1f5a3f');
      px(ctx, 74, -2, 4, 8, '#faebd0');
    });

    makeCanvas(scene, 'furn_bed', 100, 108, (ctx) => {
      ctx.fillStyle = 'rgba(20, 12, 12, 0.35)';
      ctx.fillRect(4, 96, 92, 12);
      px(ctx, 4, 0, 92, 22, '#5a3423');
      px(ctx, 8, 4, 84, 14, '#72442e');
      px(ctx, 4, 18, 92, 84, '#4f2d1e');
      px(ctx, 10, 18, 80, 76, '#f6efe4');
      drawRoundedRect(ctx, 14, 16, 32, 18, '#fffaf2');
      drawRoundedRect(ctx, 54, 16, 32, 18, '#fffaf2');
      px(ctx, 10, 38, 80, 56, '#9c3037');
      px(ctx, 10, 38, 80, 8, '#f0e2c8');
      for (let y = 50; y < 88; y += 12) {
        for (let x = 14; x < 84; x += 16) px(ctx, x, y, 8, 6, '#b8424a');
      }
      px(ctx, 10, 88, 80, 4, '#2a5a40');
      px(ctx, 4, 94, 92, 10, '#5a3423');
    });

    makeCanvas(scene, 'furn_usagi_bed', 68, 52, (ctx) => {
      drawRoundedRect(ctx, 2, 6, 64, 42, '#b08354');
      drawRoundedRect(ctx, 6, 10, 56, 34, '#fff6ea');
      drawRoundedRect(ctx, 10, 14, 48, 26, '#f6d6de');
      px(ctx, 24, 18, 20, 14, '#fffaf4');
      px(ctx, 18, 2, 8, 10, '#fff6ea');
      px(ctx, 42, 2, 8, 10, '#fff6ea');
      px(ctx, 20, 4, 4, 6, '#f5c2cd');
      px(ctx, 44, 4, 4, 6, '#f5c2cd');
    });

    makeCanvas(scene, 'furn_nightstand', 38, 36, (ctx) => {
      px(ctx, 4, 8, 30, 26, '#5a3423');
      px(ctx, 2, 6, 34, 6, '#754630');
      px(ctx, 10, 18, 18, 10, '#442618');
      px(ctx, 18, 22, 4, 3, '#e0b868');
      px(ctx, 15, 2, 8, 6, '#d9b163');
      px(ctx, 11, -2, 16, 8, '#ffefb8');
    });

    makeCanvas(scene, 'furn_desk', 90, 62, (ctx) => {
      px(ctx, 4, 18, 82, 42, '#4e2d1e');
      px(ctx, 2, 12, 86, 16, '#784933');
      px(ctx, 22, 14, 24, 12, '#faf2e4');
      px(ctx, 25, 16, 8, 2, '#c84242');
      px(ctx, 54, 14, 14, 10, '#f3d9a4');
      px(ctx, 68, 4, 12, 10, '#ffea9f');
      px(ctx, 72, 12, 4, 6, '#b88f46');
      px(ctx, 6, 30, 24, 26, '#3f2317');
      px(ctx, 60, 30, 24, 26, '#3f2317');
      px(ctx, 16, 40, 4, 3, '#e0b868');
      px(ctx, 70, 40, 4, 3, '#e0b868');
    });

    makeCanvas(scene, 'furn_wardrobe', 64, 78, (ctx) => {
      px(ctx, 4, 4, 56, 70, '#5a3423');
      px(ctx, 0, 2, 64, 6, '#734530');
      px(ctx, 8, 12, 22, 56, '#48281b');
      px(ctx, 34, 12, 22, 56, '#48281b');
      px(ctx, 10, 14, 18, 52, '#693e2b');
      px(ctx, 36, 14, 18, 52, '#693e2b');
      px(ctx, 24, 38, 4, 4, '#e5bd6c');
      px(ctx, 36, 38, 4, 4, '#e5bd6c');
      px(ctx, 24, 18, 16, 14, '#246243');
      px(ctx, 28, 22, 8, 6, '#693e2b');
      px(ctx, 29, 17, 6, 4, '#d13d41');
    });

    makeCanvas(scene, 'furn_fridge', 58, 84, (ctx) => {
      drawRoundedRect(ctx, 4, 4, 50, 76, '#eef2f5');
      px(ctx, 6, 6, 46, 26, '#f8fafc');
      px(ctx, 6, 34, 46, 44, '#e4eaef');
      px(ctx, 6, 32, 46, 2, '#b8c3cc');
      px(ctx, 42, 16, 4, 10, '#8d99a3');
      px(ctx, 42, 42, 4, 18, '#8d99a3');
      px(ctx, 14, 40, 12, 12, '#ffe9a8');
      px(ctx, 18, 43, 4, 2, '#d15a5a');
    });

    makeCanvas(scene, 'furn_counter_food', 96, 52, (ctx) => {
      px(ctx, 2, 10, 92, 40, '#623a27');
      px(ctx, 0, 4, 96, 12, '#efe5d4');
      px(ctx, 8, 22, 36, 24, '#4c2c1e');
      px(ctx, 52, 22, 36, 24, '#4c2c1e');
      px(ctx, 24, 32, 4, 3, '#e0b868');
      px(ctx, 68, 32, 4, 3, '#e0b868');
      px(ctx, 14, 6, 34, 10, '#8f99a3');
      px(ctx, 18, 8, 6, 6, '#b8763e');
      px(ctx, 28, 8, 6, 6, '#b8763e');
      px(ctx, 38, 8, 6, 6, '#f7e6d0');
      px(ctx, 62, 4, 18, 10, '#c84242');
      px(ctx, 64, 5, 14, 4, '#fff4e6');
    });

    makeCanvas(scene, 'furn_stove', 64, 58, (ctx) => {
      px(ctx, 2, 10, 60, 44, '#505761');
      px(ctx, 0, 4, 64, 16, '#cfd6de');
      px(ctx, 8, 8, 16, 8, '#23282e');
      px(ctx, 38, 8, 16, 8, '#23282e');
      px(ctx, 10, 2, 16, 12, '#b8353b');
      px(ctx, 12, 2, 12, 4, '#e0585e');
      px(ctx, 8, 26, 48, 24, '#2a2f36');
      px(ctx, 12, 30, 40, 14, '#573626');
      px(ctx, 16, 22, 32, 3, '#d7dde3');
    });

    makeCanvas(scene, 'furn_counter_cocoa', 84, 52, (ctx) => {
      px(ctx, 2, 10, 80, 40, '#623a27');
      px(ctx, 0, 4, 84, 12, '#efe5d4');
      px(ctx, 8, 22, 30, 24, '#4c2c1e');
      px(ctx, 46, 22, 30, 24, '#4c2c1e');
      px(ctx, 12, 4, 10, 10, '#b8393e');
      px(ctx, 26, 4, 10, 10, '#36684b');
      px(ctx, 48, 2, 14, 12, '#c8e4eb');
      px(ctx, 51, 4, 3, 8, '#e04242');
      px(ctx, 56, 4, 3, 8, '#fff7f7');
    });

    makeCanvas(scene, 'furn_island', 148, 64, (ctx) => {
      ctx.fillStyle = 'rgba(20, 12, 12, 0.25)';
      ctx.fillRect(6, 54, 136, 10);
      px(ctx, 4, 14, 140, 44, '#5a3524');
      px(ctx, 0, 6, 148, 16, '#f4ead8');
      px(ctx, 24, 10, 22, 8, '#fffdf9');
      px(ctx, 52, 11, 28, 5, '#c48f5a');
      px(ctx, 98, 8, 26, 12, '#c98042');
      px(ctx, 102, 10, 18, 6, '#e0a260');
    });

    makeCanvas(scene, 'furn_bathtub', 116, 74, (ctx) => {
      drawRoundedRect(ctx, 2, 8, 112, 62, '#c3d5dc');
      drawRoundedRect(ctx, 6, 12, 104, 54, '#f5fafb');
      drawRoundedRect(ctx, 14, 20, 88, 38, '#9fd5e3');
      px(ctx, 22, 24, 20, 14, '#e6f6fa');
      px(ctx, 52, 28, 26, 12, '#e6f6fa');
      px(ctx, 78, 24, 18, 14, '#ffffff');
      px(ctx, 100, 32, 10, 8, '#d4af63');
    });

    makeCanvas(scene, 'furn_sink', 80, 64, (ctx) => {
      px(ctx, 14, 0, 52, 30, '#8d9fa8');
      px(ctx, 18, 4, 44, 22, '#d6eef5');
      px(ctx, 22, 6, 10, 16, '#eef9fc');
      px(ctx, 4, 34, 72, 28, '#dce8eb');
      px(ctx, 2, 30, 76, 8, '#f5fafb');
      px(ctx, 22, 32, 36, 14, '#a2d3df');
      px(ctx, 38, 26, 4, 8, '#c7b071');
    });

    makeCanvas(scene, 'furn_plant', 42, 52, (ctx) => {
      px(ctx, 11, 32, 20, 18, '#9a4633');
      px(ctx, 9, 30, 24, 5, '#b8563f');
      px(ctx, 6, 18, 30, 14, '#245e40');
      px(ctx, 10, 10, 22, 14, '#2e754f');
      px(ctx, 12, 12, 18, 10, '#c8343a');
      px(ctx, 18, 15, 6, 4, '#ffd966');
    });

    makeCanvas(scene, 'furn_switch', 22, 26, (ctx) => {
      px(ctx, 5, 4, 12, 18, '#f5eedf');
      px(ctx, 7, 6, 8, 14, '#d9ccb2');
      px(ctx, 9, 9, 4, 7, '#fffdf7');
    });

    makeCanvas(scene, 'furn_doormat', 84, 38, (ctx) => {
      drawRoundedRect(ctx, 2, 2, 80, 34, '#8d5d39');
      drawRoundedRect(ctx, 6, 6, 72, 26, '#a9734a');
      px(ctx, 14, 12, 56, 14, '#8d5d39');
      px(ctx, 36, 14, 12, 10, '#c83b3e');
    });

    makeCanvas(scene, 'glow_radial', 256, 256, (ctx, w, h) => {
      const grad = ctx.createRadialGradient(w / 2, h / 2, 6, w / 2, h / 2, w / 2);
      grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
      grad.addColorStop(0.35, 'rgba(255, 240, 210, 0.55)');
      grad.addColorStop(0.7, 'rgba(255, 215, 150, 0.16)');
      grad.addColorStop(1, 'rgba(255, 200, 120, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    });

    makeCanvas(scene, 'cinematic_cottage', 640, 420, (ctx, w, h) => {
      px(ctx, 0, 0, w, h, '#0e162c');
      px(ctx, 0, 80, w, 120, '#162344');
      px(ctx, 0, 200, w, 120, '#1f335c');
      ctx.fillStyle = 'rgba(246, 238, 209, 0.14)';
      ctx.beginPath(); ctx.arc(510, 88, 66, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f8f1d4';
      ctx.beginPath(); ctx.arc(510, 88, 30, 0, Math.PI * 2); ctx.fill();
      for (let i = 0; i < 42; i++) {
        const sx = (i * 97 + 19) % w;
        const sy = (i * 53 + 11) % 210;
        px(ctx, sx, sy, i % 5 === 0 ? 3 : 2, i % 5 === 0 ? 3 : 2, '#fff9df');
      }
      px(ctx, 0, 286, w, 140, '#c8dcee');
      px(ctx, 0, 274, 240, 30, '#dceaf7');
      px(ctx, 400, 278, 240, 30, '#dceaf7');
      const drawPine = (cx, baseY, sc) => {
        px(ctx, cx - 6 * sc, baseY - 22 * sc, 12 * sc, 24 * sc, '#3c2519');
        for (let t = 0; t < 3; t++) {
          const hw = (36 - t * 8) * sc;
          const ty = baseY - (22 + t * 24) * sc;
          px(ctx, cx - hw, ty, hw * 2, 26 * sc, '#16382d');
          px(ctx, cx - hw + 4, ty - 2, hw * 2 - 8, 6 * sc, '#e5f1fb');
        }
      };
      drawPine(95, 305, 1.35); drawPine(545, 308, 1.25);
      drawPine(175, 290, 0.85); drawPine(470, 292, 0.9);
      px(ctx, 210, 198, 220, 122, '#69402e');
      px(ctx, 218, 204, 204, 112, '#7d4d37');
      px(ctx, 370, 116, 36, 68, '#7a5f58');
      px(ctx, 364, 110, 48, 10, '#e8f2fc');
      for (let i = 0; i < 86; i += 4) {
        const rw = 16 + i * 1.48;
        px(ctx, 320 - rw, 120 + i, rw * 2, 6, '#3e221b');
        if (i < 12 || i % 16 === 0) px(ctx, 320 - rw, 116 + i, rw * 2, 6, '#e9f3fc');
      }
      px(ctx, 186, 200, 268, 10, '#e9f3fc');
      const bulbCols = ['#ff7a7a', '#ffe07d', '#86f0b0', '#90d2ff'];
      for (let i = 0; i < 16; i++) px(ctx, 196 + i * 16, 209, 5, 5, bulbCols[i % bulbCols.length]);
      const win = (x, y, ww, wh) => {
        px(ctx, x - 4, y - 4, ww + 8, wh + 8, '#3f2419');
        px(ctx, x, y, ww, wh, '#ffd27a');
        px(ctx, x + 4, y + 4, ww - 8, wh - 8, '#ffeaad');
        px(ctx, x + ww / 2 - 2, y, 4, wh, '#3f2419');
        px(ctx, x, y + wh / 2 - 2, ww, 4, '#3f2419');
        px(ctx, x - 6, y + wh + 2, ww + 12, 5, '#edf5fc');
      };
      win(234, 234, 46, 44); win(360, 234, 46, 44);
      px(ctx, 296, 244, 48, 76, '#3e2218');
      px(ctx, 300, 248, 40, 72, '#9e3236');
      px(ctx, 310, 262, 20, 20, '#276644');
      px(ctx, 316, 268, 8, 8, '#9e3236');
      px(ctx, 317, 259, 6, 4, '#f2c762');
      px(ctx, 330, 286, 5, 5, '#f2c762');
      ctx.fillStyle = 'rgba(255, 210, 120, 0.22)';
      ctx.fillRect(284, 318, 72, 68);
      px(ctx, 292, 320, 56, 100, '#c6b39d');
      px(ctx, 300, 320, 40, 100, '#d8c7b2');
    });

    makeCanvas(scene, 'fx_heart', 14, 14, (ctx) => {
      px(ctx, 2, 3, 4, 4, '#ff6d8d'); px(ctx, 8, 3, 4, 4, '#ff6d8d');
      px(ctx, 1, 5, 12, 4, '#ff6d8d'); px(ctx, 3, 9, 8, 2, '#ff6d8d');
      px(ctx, 5, 11, 4, 2, '#ff6d8d'); px(ctx, 3, 4, 2, 2, '#ffc4d2');
    });
    makeCanvas(scene, 'fx_note', 14, 14, (ctx) => {
      px(ctx, 5, 1, 8, 3, '#ffe07d'); px(ctx, 5, 3, 2, 8, '#ffe07d');
      px(ctx, 11, 3, 2, 7, '#ffe07d'); px(ctx, 2, 9, 5, 4, '#ffe07d');
      px(ctx, 8, 8, 5, 4, '#ffe07d');
    });
    makeCanvas(scene, 'fx_excl', 12, 16, (ctx) => {
      px(ctx, 4, 1, 4, 8, '#fff2c2');
      px(ctx, 3, 2, 6, 6, '#ffd262');
      px(ctx, 4, 11, 4, 4, '#ffd262');
      px(ctx, 5, 2, 2, 5, '#fffdf0');
    });
    makeCanvas(scene, 'fx_sparkle', 10, 10, (ctx) => {
      px(ctx, 4, 0, 2, 10, '#fff4cc');
      px(ctx, 0, 4, 10, 2, '#fff4cc');
      px(ctx, 3, 3, 4, 4, '#ffffff');
    });
    makeCanvas(scene, 'fx_snow', 6, 6, (ctx) => {
      px(ctx, 1, 1, 4, 4, '#ffffff');
      px(ctx, 2, 0, 2, 6, '#e5f2ff');
      px(ctx, 0, 2, 6, 2, '#e5f2ff');
    });

    makeCanvas(scene, 'prop_christmas_letter', 26, 20, (ctx) => {
      ctx.fillStyle = 'rgba(20, 10, 12, 0.35)';
      ctx.fillRect(2, 16, 22, 3);
      px(ctx, 1, 3, 24, 14, '#8b6331');
      px(ctx, 2, 4, 22, 12, '#f7ebd1');
      px(ctx, 2, 14, 22, 2, '#e4cea2');
      px(ctx, 3, 5, 20, 1, '#d3ab61');
      px(ctx, 3, 14, 20, 1, '#d3ab61');
      for (let i = 0; i < 8; i++) {
        px(ctx, 3 + i, 5 + i * 0.72, 2, 1, '#d5ba8a');
        px(ctx, 21 - i, 5 + i * 0.72, 2, 1, '#d5ba8a');
      }
      px(ctx, 10, 8, 6, 6, '#6e1828');
      px(ctx, 11, 7, 4, 8, '#8d2436');
      px(ctx, 9, 9, 8, 4, '#8d2436');
      px(ctx, 11, 9, 2, 2, '#d15a6c');
      px(ctx, 12, 10, 2, 2, '#ffd988');
    });

    makeCanvas(scene, 'prop_keepsake_mat', 62, 26, (ctx) => {
      drawRoundedRect(ctx, 1, 2, 60, 22, '#4d1b24');
      drawRoundedRect(ctx, 3, 4, 56, 18, '#7a2333');
      px(ctx, 5, 5, 52, 1, '#d9b164');
      px(ctx, 5, 20, 52, 1, '#d9b164');
      px(ctx, 5, 6, 1, 14, '#d9b164');
      px(ctx, 56, 6, 1, 14, '#d9b164');
    });

    makeCanvas(scene, 'prop_special_gift_open', 68, 56, (ctx) => {
      ctx.fillStyle = 'rgba(18, 10, 14, 0.34)';
      ctx.fillRect(10, 48, 48, 6);
      ctx.fillRect(14, 46, 40, 2);
      px(ctx, 14, 6, 36, 16, '#1c0e13');
      px(ctx, 16, 8, 32, 12, '#9c1b2e');
      px(ctx, 16, 8, 32, 3, '#c93146');
      px(ctx, 16, 17, 32, 3, '#731222');
      px(ctx, 29, 8, 6, 12, '#e8c69f');
      px(ctx, 30, 8, 4, 12, '#f3d9b6');
      px(ctx, 16, 12, 32, 3, '#d7b084');
      px(ctx, 22, 2, 20, 8, '#1c0e13');
      px(ctx, 23, 3, 7, 5, '#e8c69f');
      px(ctx, 34, 3, 7, 5, '#e8c69f');
      px(ctx, 24, 4, 4, 3, '#9a6e46');
      px(ctx, 36, 4, 4, 3, '#9a6e46');
      px(ctx, 30, 4, 4, 4, '#f7e4c8');
      px(ctx, 13, 21, 38, 29, '#1c0e13');
      px(ctx, 15, 22, 34, 9, '#5e231c');
      px(ctx, 16, 23, 32, 7, '#a86f2c');
      px(ctx, 18, 24, 28, 5, '#ffd984');
      px(ctx, 18, 20, 7, 4, '#fdf5e6');
      px(ctx, 21, 18, 4, 3, '#ffffff');
      px(ctx, 38, 20, 8, 4, '#fdf5e6');
      px(ctx, 41, 18, 4, 3, '#fff9ee');
      px(ctx, 28, 21, 7, 3, '#f6e7c8');
      px(ctx, 15, 29, 34, 19, '#7c1424');
      px(ctx, 15, 29, 10, 19, '#6a101e');
      px(ctx, 26, 29, 19, 19, '#9e1c2f');
      px(ctx, 26, 29, 19, 2, '#c83449');
      px(ctx, 46, 29, 3, 19, '#5a0e1a');
      px(ctx, 19, 29, 4, 19, '#d8b286');
      px(ctx, 20, 29, 2, 19, '#efd4b0');
      px(ctx, 34, 29, 4, 19, '#e8c69f');
      px(ctx, 35, 29, 2, 19, '#f7e4c8');
      px(ctx, 29, 37, 1, 7, '#f2d49a');
      px(ctx, 26, 40, 7, 1, '#f2d49a');
      px(ctx, 27, 38, 1, 1, '#e0ba78');
      px(ctx, 31, 38, 1, 1, '#e0ba78');
      px(ctx, 27, 42, 1, 1, '#e0ba78');
      px(ctx, 31, 42, 1, 1, '#e0ba78');
    });
  }

  Object.assign(window.XmasApp, {
    createSeatedTexture,
    generateHouseTextures,
  });
})();
