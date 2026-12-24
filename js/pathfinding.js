// Lightweight BFS tile-grid pathfinder so NPCs smoothly walk between ALL 5 rooms and around furniture.
// Pure Vanilla JS attached to window.XmasApp.

(function () {
  window.XmasApp = window.XmasApp || {};

  class HousePathfinder {
    constructor(solidRects, extraObstacleRects = []) {
      this.cols = window.XmasApp.MAP_COLS;
      this.rows = window.XmasApp.MAP_ROWS;
      this.grid = Array.from({ length: this.rows }, () => Array(this.cols).fill(0));
      this.solidRects = [...solidRects, ...extraObstacleRects];
      this.bake(this.solidRects, 10);
    }

    bake(solidRects, pad = 10, extraObstacleRects = []) {
      const TILE = window.XmasApp.TILE;
      const all = extraObstacleRects.length ? [...solidRects, ...extraObstacleRects] : solidRects;
      this.solidRects = all;
      for (let y = 0; y < this.rows; y++) {
        for (let x = 0; x < this.cols; x++) {
          const cx = x * TILE + TILE / 2;
          const cy = y * TILE + TILE / 2;
          let blocked = false;
          for (const r of all) {
            if (cx >= r.x - pad && cx <= r.x + r.w + pad && cy >= r.y - pad && cy <= r.y + r.h + pad) {
              blocked = true;
              break;
            }
          }
          this.grid[y][x] = blocked ? 1 : 0;
        }
      }
    }

    isBlockedAt(px, py, radius = 10) {
      for (const r of this.solidRects) {
        const cx = Math.max(r.x, Math.min(px, r.x + r.w));
        const cy = Math.max(r.y, Math.min(py, r.y + r.h));
        const dx = px - cx;
        const dy = py - cy;
        if (dx * dx + dy * dy < radius * radius) return true;
      }
      return false;
    }

    toTile(px, py) {
      const TILE = window.XmasApp.TILE;
      return {
        x: Math.max(0, Math.min(this.cols - 1, Math.floor(px / TILE))),
        y: Math.max(0, Math.min(this.rows - 1, Math.floor(py / TILE))),
      };
    }

    nearestOpenTile(tx, ty) {
      if (this.grid[ty]?.[tx] === 0) return { x: tx, y: ty };
      let best = null;
      let bestDist = Infinity;
      for (let radius = 1; radius <= 7; radius++) {
        for (let dy = -radius; dy <= radius; dy++) {
          for (let dx = -radius; dx <= radius; dx++) {
            if (Math.abs(dx) !== radius && Math.abs(dy) !== radius) continue;
            const nx = tx + dx;
            const ny = ty + dy;
            if (nx >= 0 && nx < this.cols && ny >= 0 && ny < this.rows && this.grid[ny][nx] === 0) {
              const d = dx * dx + dy * dy;
              if (d < bestDist) {
                bestDist = d;
                best = { x: nx, y: ny };
              }
            }
          }
        }
        if (best) return best;
      }
      return { x: tx, y: ty };
    }

    findOpenPoint(px, py, radius = 10) {
      const TILE = window.XmasApp.TILE;
      if (!this.isBlockedAt(px, py, radius)) {
        const raw = this.toTile(px, py);
        if (this.grid[raw.y]?.[raw.x] === 0) return { x: px, y: py };
      }
      const raw = this.toTile(px, py);
      const open = this.nearestOpenTile(raw.x, raw.y);
      return { x: open.x * TILE + TILE / 2, y: open.y * TILE + TILE / 2 };
    }

    findPath(startX, startY, goalX, goalY) {
      const TILE = window.XmasApp.TILE;
      const rawS = this.toTile(startX, startY);
      const rawG = this.toTile(goalX, goalY);
      const start = this.nearestOpenTile(rawS.x, rawS.y);
      const goal = this.nearestOpenTile(rawG.x, rawG.y);

      const finalGoal = this.grid[rawG.y]?.[rawG.x] === 0
        ? { x: goalX, y: goalY }
        : { x: goal.x * TILE + TILE / 2, y: goal.y * TILE + TILE / 2 };

      if (start.x === goal.x && start.y === goal.y) {
        return [finalGoal];
      }

      const key = (x, y) => `${x},${y}`;
      const q = [start];
      const came = new Map();
      came.set(key(start.x, start.y), null);
      const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];

      let found = false;
      while (q.length > 0) {
        const cur = q.shift();
        if (cur.x === goal.x && cur.y === goal.y) {
          found = true;
          break;
        }
        for (const [dx, dy] of dirs) {
          const nx = cur.x + dx;
          const ny = cur.y + dy;
          if (nx < 0 || nx >= this.cols || ny < 0 || ny >= this.rows) continue;
          if (this.grid[ny][nx] === 1) continue;
          const nk = key(nx, ny);
          if (came.has(nk)) continue;
          came.set(nk, cur);
          q.push({ x: nx, y: ny });
        }
      }

      if (!found) return [];

      const rev = [];
      let cur = goal;
      while (cur && !(cur.x === start.x && cur.y === start.y)) {
        rev.push({ x: cur.x * TILE + TILE / 2, y: cur.y * TILE + TILE / 2 });
        cur = came.get(key(cur.x, cur.y));
      }
      rev.reverse();

      const smooth = [];
      for (let i = 0; i < rev.length; i++) {
        if (i === 0 || i === rev.length - 1) {
          smooth.push(rev[i]);
        } else {
          const p = rev[i - 1];
          const c = rev[i];
          const n = rev[i + 1];
          const sameX = Math.abs(p.x - c.x) < 1 && Math.abs(c.x - n.x) < 1;
          const sameY = Math.abs(p.y - c.y) < 1 && Math.abs(c.y - n.y) < 1;
          if (!sameX && !sameY) smooth.push(c);
        }
      }
      if (smooth.length > 0) {
        smooth[smooth.length - 1] = finalGoal;
      } else {
        smooth.push(finalGoal);
      }
      return smooth;
    }
  }

  window.XmasApp.HousePathfinder = HousePathfinder;
})();
