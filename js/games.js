/* ═══════════════════════════════════════════════════════════
   GAMES.JS — 5 Playable Games + 2000s Gallery (Wikipedia API)
   ═══════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  const modal = document.getElementById('game-modal');
  const container = document.getElementById('game-container');
  const scoreEl = document.getElementById('modal-score');
  const titleEl = document.getElementById('modal-title');
  const hintEl = document.getElementById('modal-hint');
  if (!modal) return; // Not on games page

  let currentGame = null;

  /* ─── MODAL MANAGEMENT ─── */
  function openModal(name, hint) {
    titleEl.textContent = name;
    hintEl.textContent = hint;
    scoreEl.textContent = '0';
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeModal() {
    modal.classList.remove('open');
    document.body.style.overflow = '';
    if (currentGame && currentGame.destroy) currentGame.destroy();
    currentGame = null;
    container.innerHTML = '';
  }

  document.getElementById('modal-close').addEventListener('click', closeModal);
  document.getElementById('modal-backdrop').addEventListener('click', closeModal);
  document.getElementById('modal-restart').addEventListener('click', () => {
    if (currentGame && currentGame.restart) currentGame.restart();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
  });

  /* ═══════════════════════════════════════
     GAME 1: SNAKE
     ═══════════════════════════════════════ */
  class SnakeGame {
    constructor(el, scoreEl) {
      this.scoreEl = scoreEl;
      this.size = 20;
      this.canvas = document.createElement('canvas');
      this.canvas.width = 400; this.canvas.height = 400;
      el.appendChild(this.canvas);
      this.ctx = this.canvas.getContext('2d');
      this.cellSize = this.canvas.width / this.size;
      this._onKey = this._onKey.bind(this);
      document.addEventListener('keydown', this._onKey);
      this.restart();
    }
    restart() {
      this.snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
      this.dir = { x: 1, y: 0 };
      this.nextDir = { x: 1, y: 0 };
      this.food = this._spawnFood();
      this.score = 0; this.alive = true;
      this.scoreEl.textContent = '0';
      if (this._interval) clearInterval(this._interval);
      this._interval = setInterval(() => this.update(), 110);
    }
    _spawnFood() {
      let pos;
      do {
        pos = { x: Math.floor(Math.random() * this.size), y: Math.floor(Math.random() * this.size) };
      } while (this.snake.some(s => s.x === pos.x && s.y === pos.y));
      return pos;
    }
    _onKey(e) {
      const map = { ArrowUp: { x: 0, y: -1 }, ArrowDown: { x: 0, y: 1 }, ArrowLeft: { x: -1, y: 0 }, ArrowRight: { x: 1, y: 0 } };
      const d = map[e.key];
      if (d && !(d.x === -this.dir.x && d.y === -this.dir.y)) {
        e.preventDefault();
        this.nextDir = d;
      }
    }
    update() {
      if (!this.alive) return;
      this.dir = { ...this.nextDir };
      const head = { x: this.snake[0].x + this.dir.x, y: this.snake[0].y + this.dir.y };
      if (head.x < 0 || head.x >= this.size || head.y < 0 || head.y >= this.size ||
          this.snake.some(s => s.x === head.x && s.y === head.y)) {
        this.alive = false; this.draw(); return;
      }
      this.snake.unshift(head);
      if (head.x === this.food.x && head.y === this.food.y) {
        this.score += 10;
        this.scoreEl.textContent = this.score;
        this.food = this._spawnFood();
      } else {
        this.snake.pop();
      }
      this.draw();
    }
    draw() {
      const ctx = this.ctx; const cs = this.cellSize;
      ctx.fillStyle = '#06070d'; ctx.fillRect(0, 0, 400, 400);
      // Grid
      ctx.strokeStyle = 'rgba(0,229,255,0.04)'; ctx.lineWidth = 0.5;
      for (let i = 0; i <= this.size; i++) {
        ctx.beginPath(); ctx.moveTo(i * cs, 0); ctx.lineTo(i * cs, 400); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i * cs); ctx.lineTo(400, i * cs); ctx.stroke();
      }
      // Food
      ctx.fillStyle = '#39ff8a';
      ctx.shadowColor = 'rgba(57,255,138,0.6)'; ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(this.food.x * cs + cs / 2, this.food.y * cs + cs / 2, cs / 2 - 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      // Snake
      this.snake.forEach((s, i) => {
        const alpha = 1 - (i / this.snake.length) * 0.6;
        ctx.fillStyle = i === 0 ? '#00e5ff' : `rgba(0,229,255,${alpha})`;
        if (i === 0) { ctx.shadowColor = 'rgba(0,229,255,0.5)'; ctx.shadowBlur = 8; }
        ctx.fillRect(s.x * cs + 1, s.y * cs + 1, cs - 2, cs - 2);
        ctx.shadowBlur = 0;
      });
      // Game over
      if (!this.alive) {
        ctx.fillStyle = 'rgba(6,7,13,0.8)'; ctx.fillRect(0, 0, 400, 400);
        ctx.fillStyle = '#00e5ff'; ctx.font = "bold 20px 'Press Start 2P', monospace";
        ctx.textAlign = 'center';
        ctx.fillText('GAME OVER', 200, 185);
        ctx.font = "14px 'Space Grotesk', sans-serif";
        ctx.fillStyle = 'rgba(234,232,224,0.5)';
        ctx.fillText('Score: ' + this.score, 200, 220);
        ctx.fillText('Press ↻ to restart', 200, 250);
      }
    }
    destroy() { clearInterval(this._interval); document.removeEventListener('keydown', this._onKey); }
  }

  /* ═══════════════════════════════════════
     GAME 2: TIC-TAC-TOE (vs AI)
     ═══════════════════════════════════════ */
  class TicTacToe {
    constructor(el, scoreEl) {
      this.scoreEl = scoreEl; this.el = el;
      this.restart();
    }
    restart() {
      this.board = Array(9).fill(null);
      this.human = 'X'; this.ai = 'O'; this.turn = 'X'; this.over = false;
      this.scoreEl.textContent = '0';
      this.render();
    }
    render() {
      this.el.innerHTML = '';
      const wrap = document.createElement('div');
      wrap.style.display = 'flex'; wrap.style.flexDirection = 'column'; wrap.style.alignItems = 'center';
      const grid = document.createElement('div');
      grid.className = 'ttt-board';
      this.board.forEach((val, i) => {
        const cell = document.createElement('div');
        cell.className = 'ttt-cell' + (val === 'X' ? ' x' : val === 'O' ? ' o' : '');
        cell.textContent = val || '';
        if (!val && !this.over) {
          cell.addEventListener('click', () => this.move(i));
        }
        grid.appendChild(cell);
      });
      const status = document.createElement('div');
      status.className = 'ttt-status';
      const w = this.checkWin();
      if (w) { status.textContent = w === this.human ? 'YOU WIN!' : 'AI WINS!'; }
      else if (!this.board.includes(null)) { status.textContent = 'DRAW'; }
      wrap.appendChild(grid); wrap.appendChild(status);
      this.el.appendChild(wrap);
    }
    move(i) {
      if (this.board[i] || this.over || this.turn !== this.human) return;
      this.board[i] = this.human;
      if (this.checkWin() || !this.board.includes(null)) { this.over = true; this.render(); return; }
      this.turn = this.ai;
      this.render();
      setTimeout(() => {
        const aiMove = this.bestMove();
        if (aiMove !== -1) this.board[aiMove] = this.ai;
        if (this.checkWin() || !this.board.includes(null)) this.over = true;
        this.turn = this.human;
        this.render();
      }, 300);
    }
    checkWin() {
      const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
      for (const [a, b, c] of lines) {
        if (this.board[a] && this.board[a] === this.board[b] && this.board[a] === this.board[c]) return this.board[a];
      }
      return null;
    }
    minimax(isMax, depth) {
      const w = this.checkWin();
      if (w === this.ai) return 10 - depth;
      if (w === this.human) return depth - 10;
      if (!this.board.includes(null)) return 0;
      let best = isMax ? -Infinity : Infinity;
      for (let i = 0; i < 9; i++) {
        if (!this.board[i]) {
          this.board[i] = isMax ? this.ai : this.human;
          const score = this.minimax(!isMax, depth + 1);
          this.board[i] = null;
          best = isMax ? Math.max(best, score) : Math.min(best, score);
        }
      }
      return best;
    }
    bestMove() {
      let best = -Infinity, move = -1;
      for (let i = 0; i < 9; i++) {
        if (!this.board[i]) {
          this.board[i] = this.ai;
          const score = this.minimax(false, 0);
          this.board[i] = null;
          if (score > best) { best = score; move = i; }
        }
      }
      return move;
    }
    destroy() {}
  }

  /* ═══════════════════════════════════════
     GAME 3: 2048
     ═══════════════════════════════════════ */
  class Game2048 {
    constructor(el, scoreEl) {
      this.el = el; this.scoreEl = scoreEl;
      this._onKey = this._onKey.bind(this);
      document.addEventListener('keydown', this._onKey);
      // Touch support
      this._onTouchStart = this._onTouchStart.bind(this);
      this._onTouchEnd = this._onTouchEnd.bind(this);
      this.restart();
    }
    restart() {
      this.grid = Array(16).fill(0);
      this.score = 0; this.over = false;
      this.scoreEl.textContent = '0';
      this.addTile(); this.addTile();
      this.render();
      // Reattach touch
      this.el.addEventListener('touchstart', this._onTouchStart, { passive: true });
      this.el.addEventListener('touchend', this._onTouchEnd);
    }
    addTile() {
      const empty = this.grid.reduce((a, v, i) => v === 0 ? [...a, i] : a, []);
      if (!empty.length) return;
      this.grid[empty[Math.floor(Math.random() * empty.length)]] = Math.random() < 0.9 ? 2 : 4;
    }
    _onKey(e) {
      const map = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' };
      if (map[e.key]) { e.preventDefault(); this.move(map[e.key]); }
    }
    _onTouchStart(e) { this._tx = e.touches[0].clientX; this._ty = e.touches[0].clientY; }
    _onTouchEnd(e) {
      const dx = e.changedTouches[0].clientX - this._tx;
      const dy = e.changedTouches[0].clientY - this._ty;
      if (Math.abs(dx) < 30 && Math.abs(dy) < 30) return;
      if (Math.abs(dx) > Math.abs(dy)) this.move(dx > 0 ? 'right' : 'left');
      else this.move(dy > 0 ? 'down' : 'up');
    }
    move(dir) {
      if (this.over) return;
      const prev = [...this.grid];
      const getRow = (r) => [this.grid[r * 4], this.grid[r * 4 + 1], this.grid[r * 4 + 2], this.grid[r * 4 + 3]];
      const setRow = (r, vals) => { for (let i = 0; i < 4; i++) this.grid[r * 4 + i] = vals[i]; };
      const getCol = (c) => [this.grid[c], this.grid[c + 4], this.grid[c + 8], this.grid[c + 12]];
      const setCol = (c, vals) => { for (let i = 0; i < 4; i++) this.grid[c + i * 4] = vals[i]; };

      const merge = (line) => {
        let arr = line.filter(v => v);
        for (let i = 0; i < arr.length - 1; i++) {
          if (arr[i] === arr[i + 1]) { arr[i] *= 2; this.score += arr[i]; arr.splice(i + 1, 1); }
        }
        while (arr.length < 4) arr.push(0);
        return arr;
      };

      if (dir === 'left') for (let r = 0; r < 4; r++) setRow(r, merge(getRow(r)));
      if (dir === 'right') for (let r = 0; r < 4; r++) setRow(r, merge(getRow(r).reverse()).reverse());
      if (dir === 'up') for (let c = 0; c < 4; c++) setCol(c, merge(getCol(c)));
      if (dir === 'down') for (let c = 0; c < 4; c++) setCol(c, merge(getCol(c).reverse()).reverse());

      if (this.grid.some((v, i) => v !== prev[i])) {
        this.addTile();
        this.scoreEl.textContent = this.score;
      }
      if (!this.canMove()) this.over = true;
      this.render();
    }
    canMove() {
      if (this.grid.includes(0)) return true;
      for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
        const v = this.grid[r * 4 + c];
        if (c < 3 && v === this.grid[r * 4 + c + 1]) return true;
        if (r < 3 && v === this.grid[(r + 1) * 4 + c]) return true;
      }
      return false;
    }
    render() {
      this.el.innerHTML = '';
      const wrap = document.createElement('div'); wrap.className = 'game-2048';
      const board = document.createElement('div'); board.className = 'game-2048-board';
      this.grid.forEach(v => {
        const t = document.createElement('div');
        t.className = 'tile-2048';
        if (v) { t.textContent = v; t.dataset.val = v; }
        board.appendChild(t);
      });
      wrap.appendChild(board);
      if (this.over) {
        const msg = document.createElement('div');
        msg.style.cssText = "color:var(--neon-pink);font-family:'Press Start 2P',monospace;font-size:12px;margin-top:12px;";
        msg.textContent = this.grid.includes(2048) ? 'YOU WIN!' : 'GAME OVER';
        wrap.appendChild(msg);
      }
      this.el.appendChild(wrap);
    }
    destroy() {
      document.removeEventListener('keydown', this._onKey);
      this.el.removeEventListener('touchstart', this._onTouchStart);
      this.el.removeEventListener('touchend', this._onTouchEnd);
    }
  }

  /* ═══════════════════════════════════════
     GAME 4: MEMORY MATCH
     ═══════════════════════════════════════ */
  class MemoryMatch {
    constructor(el, scoreEl) {
      this.el = el; this.scoreEl = scoreEl;
      this.emojis = ['🎮', '🕹️', '👾', '🏆', '⚡', '🔥', '💎', '🚀'];
      this.restart();
    }
    restart() {
      this.moves = 0; this.matched = 0; this.flipped = []; this.locked = false;
      this.scoreEl.textContent = '0';
      const pairs = [...this.emojis, ...this.emojis];
      this.cards = pairs.sort(() => Math.random() - 0.5);
      this.revealed = Array(16).fill(false);
      this.matchedArr = Array(16).fill(false);
      this.render();
    }
    render() {
      this.el.innerHTML = '';
      const board = document.createElement('div'); board.className = 'memory-board';
      this.cards.forEach((emoji, i) => {
        const card = document.createElement('div');
        card.className = 'memory-card' + (this.revealed[i] ? ' flipped' : '') + (this.matchedArr[i] ? ' matched flipped' : '');
        card.innerHTML = `<div class="memory-card__inner">
          <div class="memory-card__front">?</div>
          <div class="memory-card__back">${emoji}</div>
        </div>`;
        if (!this.matchedArr[i]) {
          card.addEventListener('click', () => this.flip(i));
        }
        board.appendChild(card);
      });
      this.el.appendChild(board);
    }
    flip(i) {
      if (this.locked || this.revealed[i] || this.matchedArr[i]) return;
      this.revealed[i] = true;
      this.flipped.push(i);
      this.render();
      if (this.flipped.length === 2) {
        this.moves++;
        this.scoreEl.textContent = this.moves;
        this.locked = true;
        const [a, b] = this.flipped;
        if (this.cards[a] === this.cards[b]) {
          this.matchedArr[a] = this.matchedArr[b] = true;
          this.matched++;
          this.flipped = []; this.locked = false;
          this.render();
          if (this.matched === 8) {
            setTimeout(() => alert('You won in ' + this.moves + ' moves!'), 300);
          }
        } else {
          setTimeout(() => {
            this.revealed[a] = this.revealed[b] = false;
            this.flipped = []; this.locked = false;
            this.render();
          }, 800);
        }
      }
    }
    destroy() {}
  }

  /* ═══════════════════════════════════════
     GAME 5: MINESWEEPER
     ═══════════════════════════════════════ */
  class Minesweeper {
    constructor(el, scoreEl) {
      this.el = el; this.scoreEl = scoreEl;
      this.rows = 9; this.cols = 9; this.mineCount = 10;
      this.restart();
    }
    restart() {
      this.board = []; this.revealed = []; this.flagged = []; this.over = false; this.won = false;
      this.scoreEl.textContent = '0';
      // Init
      for (let r = 0; r < this.rows; r++) {
        this.board[r] = []; this.revealed[r] = []; this.flagged[r] = [];
        for (let c = 0; c < this.cols; c++) {
          this.board[r][c] = 0; this.revealed[r][c] = false; this.flagged[r][c] = false;
        }
      }
      // Place mines
      let placed = 0;
      while (placed < this.mineCount) {
        const r = Math.floor(Math.random() * this.rows);
        const c = Math.floor(Math.random() * this.cols);
        if (this.board[r][c] !== -1) { this.board[r][c] = -1; placed++; }
      }
      // Numbers
      for (let r = 0; r < this.rows; r++) for (let c = 0; c < this.cols; c++) {
        if (this.board[r][c] === -1) continue;
        let count = 0;
        for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr, nc = c + dc;
          if (nr >= 0 && nr < this.rows && nc >= 0 && nc < this.cols && this.board[nr][nc] === -1) count++;
        }
        this.board[r][c] = count;
      }
      this.render();
    }
    reveal(r, c) {
      if (this.over || this.revealed[r][c] || this.flagged[r][c]) return;
      this.revealed[r][c] = true;
      if (this.board[r][c] === -1) {
        this.over = true;
        // Reveal all mines
        for (let i = 0; i < this.rows; i++) for (let j = 0; j < this.cols; j++) {
          if (this.board[i][j] === -1) this.revealed[i][j] = true;
        }
        this.render();
        return;
      }
      if (this.board[r][c] === 0) {
        for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr, nc = c + dc;
          if (nr >= 0 && nr < this.rows && nc >= 0 && nc < this.cols) this.reveal(nr, nc);
        }
      }
      // Check win
      let safe = 0, revealed = 0;
      for (let i = 0; i < this.rows; i++) for (let j = 0; j < this.cols; j++) {
        if (this.board[i][j] !== -1) safe++;
        if (this.revealed[i][j] && this.board[i][j] !== -1) revealed++;
      }
      if (revealed === safe) { this.won = true; this.over = true; }
      this.render();
    }
    flag(r, c) {
      if (this.over || this.revealed[r][c]) return;
      this.flagged[r][c] = !this.flagged[r][c];
      const flags = this.flagged.flat().filter(Boolean).length;
      this.scoreEl.textContent = this.mineCount - flags;
      this.render();
    }
    render() {
      this.el.innerHTML = '';
      const wrap = document.createElement('div');
      const grid = document.createElement('div');
      grid.className = 'mines-board';
      grid.style.gridTemplateColumns = `repeat(${this.cols}, 32px)`;
      for (let r = 0; r < this.rows; r++) for (let c = 0; c < this.cols; c++) {
        const cell = document.createElement('div');
        cell.className = 'mines-cell';
        if (this.revealed[r][c]) {
          cell.classList.add('revealed');
          if (this.board[r][c] === -1) { cell.classList.add('mine'); cell.textContent = '💣'; }
          else if (this.board[r][c] > 0) { cell.textContent = this.board[r][c]; cell.dataset.num = this.board[r][c]; }
        } else if (this.flagged[r][c]) {
          cell.classList.add('flagged');
        }
        cell.addEventListener('click', () => this.reveal(r, c));
        cell.addEventListener('contextmenu', e => { e.preventDefault(); this.flag(r, c); });
        grid.appendChild(cell);
      }
      wrap.appendChild(grid);
      if (this.over) {
        const msg = document.createElement('div');
        msg.style.cssText = "text-align:center;margin-top:12px;font-family:'Press Start 2P',monospace;font-size:12px;color:" + (this.won ? 'var(--neon-blue)' : 'var(--neon-pink)');
        msg.textContent = this.won ? 'YOU WIN!' : 'BOOM!';
        wrap.appendChild(msg);
      }
      this.el.appendChild(wrap);
    }
    destroy() {}
  }

  /* ─── GAME LAUNCHER ─── */
  const games = {
    snake: { name: 'Snake', hint: 'Arrow keys to move', create: (el, s) => new SnakeGame(el, s) },
    tictactoe: { name: 'Tic-Tac-Toe', hint: 'Click a cell. You\'re X.', create: (el, s) => new TicTacToe(el, s) },
    '2048': { name: '2048', hint: 'Arrow keys or swipe to slide tiles', create: (el, s) => new Game2048(el, s) },
    memory: { name: 'Memory Match', hint: 'Click cards to flip. Find all pairs.', create: (el, s) => new MemoryMatch(el, s) },
    minesweeper: { name: 'Minesweeper', hint: 'Click to reveal · Right-click to flag', create: (el, s) => new Minesweeper(el, s) }
  };

  document.querySelectorAll('.game-card').forEach(card => {
    card.addEventListener('click', () => {
      const key = card.dataset.game;
      const g = games[key];
      if (!g) return;
      container.innerHTML = '';
      openModal(g.name, g.hint);
      currentGame = g.create(container, scoreEl);
    });
  });

  /* ═══════════════════════════════════════════════════════════
     COMMUNITY GAME LIBRARY — RAWG.io API powered
     Glassmorphism Netflix-style · All eras
     ═══════════════════════════════════════════════════════════ */

  const API = RAWG_CONFIG.BASE;
  const KEY = RAWG_CONFIG.KEY;

  function esc(s) {
    const d = document.createElement('div'); d.textContent = s; return d.innerHTML;
  }

  /* ── RAWG fetch helper with caching ── */
  const apiCache = new Map();
  async function rawg(path, params = {}) {
    params.key = KEY;
    const qs = new URLSearchParams(params).toString();
    const url = `${API}${path}?${qs}`;
    if (apiCache.has(url)) return apiCache.get(url);
    const r = await fetch(url);
    if (!r.ok) throw new Error(`RAWG ${r.status}`);
    const d = await r.json();
    apiCache.set(url, d);
    return d;
  }

  /* ── Curated slug lists for special rows ── */
  const CURATED = {
    cafe: [
      'grand-theft-auto-san-andreas','counter-strike','need-for-speed-most-wanted-2005',
      'age-of-empires-ii-definitive-edition','project-igi','grand-theft-auto-vice-city-2',
      'prince-of-persia-the-sands-of-time','max-payne','hitman-blood-money',
      'road-rash','need-for-speed-underground-2','dangerous-dave'
    ],
    indian: [
      'raji-an-ancient-epic','valorant','pubg-battlegrounds',
      'free-fire','call-of-duty-mobile','among-us'
    ]
  };

  /* ── Row definitions: mix of curated slugs and RAWG API queries ── */
  const ROW_DEFS = [
    { id: 'cafe', title: '☕ Cyber Café Legends', type: 'curated', slugs: CURATED.cafe },
    { id: 'trending', title: '🔥 Trending Now', type: 'api', params: { ordering: '-added', page_size: 20, dates: '2024-01-01,2026-12-31' }},
    { id: 'toprated', title: '👑 Highest Rated of All Time', type: 'api', params: { ordering: '-metacritic', page_size: 20, metacritic: '90,100' }},
    { id: '90s', title: '📼 90s Classics', type: 'api', params: { ordering: '-metacritic', page_size: 20, dates: '1990-01-01,1999-12-31' }},
    { id: '2000s', title: '💿 2000s Golden Era', type: 'api', params: { ordering: '-metacritic', page_size: 20, dates: '2000-01-01,2009-12-31' }},
    { id: '2010s', title: '🎮 2010s Masterpieces', type: 'api', params: { ordering: '-metacritic', page_size: 20, dates: '2010-01-01,2019-12-31' }},
    { id: 'modern', title: '🚀 Modern Hits (2020+)', type: 'api', params: { ordering: '-metacritic', page_size: 20, dates: '2020-01-01,2026-12-31' }},
    { id: 'indian', title: '🇮🇳 India Faves', type: 'curated', slugs: CURATED.indian }
  ];

  /* ── Category → Row mapping for filter pills ── */
  const PILL_TO_ROWS = {
    all: null,
    cafe: ['cafe'],
    '90s': ['90s'],
    '2000s': ['2000s'],
    '2010s': ['2010s'],
    modern: ['modern'],
    indian: ['indian'],
    trending: ['trending'],
    toprated: ['toprated']
  };

  const rowsContainer = document.getElementById('library-rows');
  const loadingEl = document.getElementById('library-loading');

  /* ── Fetch games for a row definition ── */
  async function fetchRowGames(def) {
    if (def.type === 'curated') {
      const results = await Promise.allSettled(
        def.slugs.map(slug => rawg(`/games/${slug}`).catch(() => null))
      );
      return results.map(r => r.value).filter(Boolean);
    }
    const data = await rawg('/games', def.params);
    return data.results || [];
  }

  /* ── Build a single card element ── */
  function buildCard(game) {
    const card = document.createElement('div');
    card.className = 'lib-card';

    const year = game.released ? game.released.slice(0, 4) : '—';
    const genre = (game.genres || []).map(g => g.name).slice(0, 2).join(', ') || '—';
    const metacritic = game.metacritic || '—';
    const ratingStars = Math.round(game.rating || 0);
    const starHTML = Array.from({ length: 5 }, (_, i) =>
      `<span style="color:${i < ratingStars ? '#ffd700' : 'rgba(255,255,255,0.15)'}">${i < ratingStars ? '★' : '☆'}</span>`
    ).join('');

    const imgHTML = game.background_image
      ? `<img class="lib-card__image" src="${esc(game.background_image)}" alt="${esc(game.name)}" loading="lazy">`
      : `<div class="lib-card__placeholder">NO SIGNAL</div>`;

    card.innerHTML = `
      ${imgHTML}
      <div class="lib-card__body">
        <div class="lib-card__title">${esc(game.name)}</div>
        <div class="lib-card__row2">
          <span class="lib-card__year">${year}</span>
          <span class="lib-card__genre">${esc(genre)}</span>
          ${metacritic !== '—' ? `<span class="lib-card__rating">⬥ ${metacritic}</span>` : ''}
        </div>
      </div>
      <div class="lib-card__hover-info">
        <span>▶ EXPLORE</span>
        <div class="lib-card__hover-stars">${starHTML}</div>
        <small>${esc(genre)} · ${year}</small>
      </div>`;

    card.addEventListener('click', () => openDetail(game.id || game.slug));
    return card;
  }

  /* ── Build a full row ── */
  function buildRow(def, games) {
    if (!games.length) return null;
    const row = document.createElement('div');
    row.className = 'lib-row';
    row.dataset.rowId = def.id;
    row.innerHTML = `
      <div class="lib-row__header">
        <h3 class="lib-row__title">${def.title}</h3>
        <span class="lib-row__count">${games.length} titles</span>
      </div>
      <div class="lib-row__scroll-wrapper">
        <button class="lib-row__arrow lib-row__arrow--left" aria-label="Scroll left">‹</button>
        <div class="lib-row__track"></div>
        <button class="lib-row__arrow lib-row__arrow--right" aria-label="Scroll right">›</button>
      </div>`;

    const track = row.querySelector('.lib-row__track');
    games.forEach(g => track.appendChild(buildCard(g)));

    const arrowL = row.querySelector('.lib-row__arrow--left');
    const arrowR = row.querySelector('.lib-row__arrow--right');
    arrowL.addEventListener('click', () => track.scrollBy({ left: -520, behavior: 'smooth' }));
    arrowR.addEventListener('click', () => track.scrollBy({ left: 520, behavior: 'smooth' }));

    return row;
  }

  /* ── Render all rows (or filtered subset) ── */
  let allRowElements = [];

  async function renderLibrary() {
    if (!rowsContainer) return;
    rowsContainer.innerHTML = '';
    if (loadingEl) loadingEl.style.display = 'flex';
    allRowElements = [];

    const results = await Promise.allSettled(
      ROW_DEFS.map(async def => {
        const games = await fetchRowGames(def);
        return { def, games };
      })
    );

    if (loadingEl) loadingEl.style.display = 'none';

    results.forEach(r => {
      if (r.status !== 'fulfilled') return;
      const { def, games } = r.value;
      const row = buildRow(def, games);
      if (row) {
        allRowElements.push({ id: def.id, el: row });
        rowsContainer.appendChild(row);
      }
    });
  }

  /* ── Filter pills ── */
  const filtersContainer = document.getElementById('library-filters');
  if (filtersContainer) {
    filtersContainer.addEventListener('click', e => {
      const pill = e.target.closest('.lib-pill');
      if (!pill) return;
      filtersContainer.querySelectorAll('.lib-pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      const cat = pill.dataset.category;
      const allowed = PILL_TO_ROWS[cat];

      allRowElements.forEach(({ id, el }) => {
        el.style.display = (!allowed || allowed.includes(id)) ? '' : 'none';
      });
    });
  }

  /* ── Search bar ── */
  const searchInput = document.getElementById('library-search');
  let searchDebounce;
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      clearTimeout(searchDebounce);
      const q = searchInput.value.trim();
      if (!q) {
        // Restore original rows
        allRowElements.forEach(({ el }) => el.style.display = '');
        // Remove search results row
        const sr = rowsContainer.querySelector('[data-row-id="search"]');
        if (sr) sr.remove();
        return;
      }
      searchDebounce = setTimeout(async () => {
        // Hide all normal rows
        allRowElements.forEach(({ el }) => el.style.display = 'none');
        // Remove old search row
        const old = rowsContainer.querySelector('[data-row-id="search"]');
        if (old) old.remove();

        if (loadingEl) loadingEl.style.display = 'flex';
        try {
          const data = await rawg('/games', { search: q, page_size: 20 });
          const games = data.results || [];
          const def = { id: 'search', title: `🔍 Results for "${esc(q)}"` };
          const row = buildRow(def, games);
          if (row) {
            rowsContainer.prepend(row);
          } else {
            const noRes = document.createElement('p');
            noRes.style.cssText = 'color:var(--text-muted);text-align:center;padding:40px;';
            noRes.dataset.rowId = 'search';
            noRes.textContent = `No results for "${q}"`;
            rowsContainer.prepend(noRes);
          }
        } catch { /* search failed silently */ }
        if (loadingEl) loadingEl.style.display = 'none';
      }, 400);
    });
  }

  /* ═══════════════════════════════════════════
     DETAIL OVERLAY — full RAWG data
     ═══════════════════════════════════════════ */
  const overlay = document.getElementById('detail-overlay');
  const detailSheet = document.getElementById('detail-sheet');

  function closeDetail() {
    if (!overlay) return;
    overlay.classList.remove('open');
    document.body.style.overflow = '';
    // Remove iframes to stop video playback
    detailSheet.querySelectorAll('iframe').forEach(f => f.remove());
  }

  if (overlay) {
    document.getElementById('detail-backdrop').addEventListener('click', closeDetail);
    document.getElementById('detail-close').addEventListener('click', closeDetail);
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && overlay.classList.contains('open')) closeDetail();
    });

    // Tab switching
    overlay.addEventListener('click', e => {
      const tab = e.target.closest('.detail__tab');
      if (!tab) return;
      overlay.querySelectorAll('.detail__tab').forEach(t => t.classList.remove('active'));
      overlay.querySelectorAll('.detail__panel').forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      const panel = document.getElementById('panel-' + tab.dataset.tab);
      if (panel) panel.classList.add('active');
    });
  }

  /* Store name mapping */
  const STORE_ICONS = {
    1: { name: 'Steam', icon: '🎮' },
    2: { name: 'Xbox Store', icon: '🟢' },
    3: { name: 'PlayStation Store', icon: '🔵' },
    4: { name: 'App Store', icon: '🍎' },
    5: { name: 'GOG', icon: '🎯' },
    6: { name: 'Nintendo Store', icon: '🔴' },
    7: { name: 'Xbox 360 Store', icon: '🟢' },
    8: { name: 'Google Play', icon: '▶️' },
    9: { name: 'itch.io', icon: '🕹️' },
    11: { name: 'Epic Games', icon: '⚡' }
  };

  async function openDetail(gameId) {
    if (!overlay) return;
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    detailSheet.scrollTop = 0;

    // Reset to overview tab
    overlay.querySelectorAll('.detail__tab').forEach(t => t.classList.remove('active'));
    overlay.querySelectorAll('.detail__panel').forEach(p => p.classList.remove('active'));
    overlay.querySelector('[data-tab="overview"]').classList.add('active');
    document.getElementById('panel-overview').classList.add('active');

    const titleEl = document.getElementById('detail-title');
    const metaEl = document.getElementById('detail-meta');
    const taglineEl = document.getElementById('detail-tagline');
    const heroEl = document.getElementById('detail-hero');
    const descEl = document.getElementById('detail-desc');
    const infoEl = document.getElementById('detail-info');
    const statsEl = document.getElementById('detail-stats');
    const ratingsEl = document.getElementById('detail-ratings');
    const tagsEl = document.getElementById('detail-tags');
    const mediaEl = document.getElementById('detail-media');
    const achievementsEl = document.getElementById('detail-achievements');
    const similarEl = document.getElementById('detail-similar');
    const storesEl = document.getElementById('detail-stores');

    // Loading state
    titleEl.textContent = 'Loading…';
    taglineEl.textContent = '';
    metaEl.innerHTML = '';
    heroEl.style.backgroundImage = 'none';
    descEl.innerHTML = '<div class="glass-loader"><div class="loader-ring"></div><span>Loading from RAWG…</span></div>';
    infoEl.innerHTML = '';
    statsEl.innerHTML = '';
    ratingsEl.innerHTML = '';
    tagsEl.innerHTML = '';
    mediaEl.innerHTML = '<div class="glass-loader"><div class="loader-ring"></div><span>Loading media…</span></div>';
    achievementsEl.innerHTML = '<div class="glass-loader"><div class="loader-ring"></div><span>Loading achievements…</span></div>';
    similarEl.innerHTML = '<div class="glass-loader"><div class="loader-ring"></div><span>Finding similar games…</span></div>';
    storesEl.innerHTML = '<div class="glass-loader"><div class="loader-ring"></div><span>Loading stores…</span></div>';

    try {
      const game = await rawg(`/games/${gameId}`);

      // ── HERO
      if (game.background_image) {
        heroEl.style.backgroundImage = `url(${game.background_image})`;
      }
      titleEl.textContent = game.name;
      taglineEl.textContent = game.description_raw ? game.description_raw.split('.')[0] + '.' : '';

      // ── META TAGS
      const year = game.released ? game.released.slice(0, 4) : '—';
      const genres = (game.genres || []).map(g => g.name).join(', ');
      const platforms = (game.platforms || []).map(p => p.platform.name).slice(0, 4).join(', ');

      let metaHTML = `
        <span class="detail__meta-tag detail__meta-tag--accent">${year}</span>
        <span class="detail__meta-tag">${esc(genres)}</span>`;
      if (game.metacritic) {
        metaHTML += `<span class="detail__meta-tag detail__meta-tag--green">⬥ ${game.metacritic}</span>`;
      }
      if (game.esrb_rating) {
        metaHTML += `<span class="detail__meta-tag detail__meta-tag--esrb">${esc(game.esrb_rating.name)}</span>`;
      }
      metaHTML += `<span class="detail__meta-tag">${esc(platforms)}</span>`;
      if (game.playtime) {
        metaHTML += `<span class="detail__meta-tag">🕐 ${game.playtime}h avg</span>`;
      }
      metaEl.innerHTML = metaHTML;

      // ── DESCRIPTION (clean HTML from RAWG)
      descEl.innerHTML = game.description || `<p>${esc(game.description_raw || 'No description available.')}</p>`;
      // Strip any embedded scripts for safety
      descEl.querySelectorAll('script,style,link').forEach(el => el.remove());

      // ── SIDEBAR INFO
      const devs = (game.developers || []).map(d => d.name).join(', ') || '—';
      const pubs = (game.publishers || []).map(p => p.name).join(', ') || '—';
      const allPlatforms = (game.platforms || []).map(p => p.platform.name).join(', ') || '—';
      infoEl.innerHTML = `
        <div class="detail__info-row"><span class="detail__info-label">Developer</span><span class="detail__info-value">${esc(devs)}</span></div>
        <div class="detail__info-row"><span class="detail__info-label">Publisher</span><span class="detail__info-value">${esc(pubs)}</span></div>
        <div class="detail__info-row"><span class="detail__info-label">Released</span><span class="detail__info-value">${esc(game.released || '—')}</span></div>
        <div class="detail__info-row"><span class="detail__info-label">Platforms</span><span class="detail__info-value">${esc(allPlatforms)}</span></div>
        <div class="detail__info-row"><span class="detail__info-label">Genre</span><span class="detail__info-value">${esc(genres)}</span></div>
        ${game.website ? `<div class="detail__info-row"><span class="detail__info-label">Website</span><span class="detail__info-value"><a href="${esc(game.website)}" target="_blank" rel="noopener noreferrer" style="color:var(--neon-pink);text-decoration:none">Visit →</a></span></div>` : ''}`;

      // ── STATS
      const ratingRound = game.rating ? game.rating.toFixed(1) : '—';
      statsEl.innerHTML = `
        <div class="detail__stat-card">
          <div class="detail__stat-value">${game.metacritic || '—'}</div>
          <div class="detail__stat-label">Metacritic</div>
        </div>
        <div class="detail__stat-card">
          <div class="detail__stat-value">${ratingRound}</div>
          <div class="detail__stat-label">RAWG Rating</div>
        </div>
        <div class="detail__stat-card">
          <div class="detail__stat-value">${game.ratings_count ? game.ratings_count.toLocaleString() : '—'}</div>
          <div class="detail__stat-label">Reviews</div>
        </div>
        <div class="detail__stat-card">
          <div class="detail__stat-value">${game.added ? game.added.toLocaleString() : '—'}</div>
          <div class="detail__stat-label">Wishlisted</div>
        </div>`;

      // ── RATINGS VISUAL BARS
      if (game.ratings && game.ratings.length) {
        const total = game.ratings.reduce((s, r) => s + r.count, 0) || 1;
        const colorMap = { exceptional: 'exceptional', recommended: 'recommended', meh: 'meh', skip: 'skip' };
        let barsHTML = '<h4>Rating Breakdown</h4>';
        game.ratings.sort((a, b) => b.count - a.count).forEach(r => {
          const pct = ((r.count / total) * 100).toFixed(1);
          const cls = colorMap[r.title] || 'recommended';
          barsHTML += `
            <div class="rating-bar">
              <span class="rating-bar__label">${esc(r.title)}</span>
              <div class="rating-bar__track"><div class="rating-bar__fill rating-bar__fill--${cls}" style="width:${pct}%"></div></div>
              <span class="rating-bar__count">${r.count}</span>
            </div>`;
        });
        ratingsEl.innerHTML = barsHTML;
      } else {
        ratingsEl.innerHTML = '';
      }

      // ── TAGS
      if (game.tags && game.tags.length) {
        tagsEl.innerHTML = game.tags.slice(0, 20).map(t =>
          `<span class="detail__tag">${esc(t.name)}</span>`
        ).join('');
      } else {
        tagsEl.innerHTML = '';
      }

      // ── MEDIA TAB (screenshots + trailers — parallel fetch)
      const [ssData, mvData] = await Promise.allSettled([
        rawg(`/games/${gameId}/screenshots`, { page_size: 12 }),
        rawg(`/games/${gameId}/movies`, { page_size: 6 })
      ]);

      let mediaHTML = '';

      // Trailers from RAWG movies endpoint
      const movies = mvData.status === 'fulfilled' ? (mvData.value.results || []) : [];
      if (movies.length) {
        mediaHTML += `<div class="detail__media-section"><h3>Trailers & Clips (${movies.length})</h3>`;
        movies.forEach(mv => {
          const src = mv.data && (mv.data.max || mv.data['480']);
          if (src) {
            mediaHTML += `
              <div class="detail__video-wrap" style="margin-bottom:16px">
                <video controls preload="none" poster="${esc(mv.preview || '')}" style="position:absolute;inset:0;width:100%;height:100%;border:none;background:#000">
                  <source src="${esc(src)}" type="video/mp4">
                </video>
              </div>`;
          }
        });
        mediaHTML += '</div>';
      }

      // If no RAWG movies, try YouTube (game.clip or search)
      if (!movies.length && game.clip && game.clip.video) {
        mediaHTML += `
          <div class="detail__media-section"><h3>Clip</h3>
            <div class="detail__video-wrap">
              <video controls preload="none" poster="${esc(game.clip.preview || '')}" style="position:absolute;inset:0;width:100%;height:100%;border:none;background:#000">
                <source src="${esc(game.clip.video)}" type="video/mp4">
              </video>
            </div>
          </div>`;
      }

      // Screenshots
      const screenshots = ssData.status === 'fulfilled' ? (ssData.value.results || []) : [];
      if (screenshots.length) {
        mediaHTML += `<div class="detail__media-section"><h3>Screenshots (${screenshots.length})</h3><div class="detail__screenshots">`;
        screenshots.forEach(ss => {
          mediaHTML += `<div class="detail__screenshot" data-full="${esc(ss.image)}"><img src="${esc(ss.image)}" alt="Screenshot" loading="lazy"></div>`;
        });
        mediaHTML += '</div></div>';
      }

      // Also show the additional background images if available
      if (game.background_image_additional) {
        mediaHTML += `<div class="detail__media-section"><h3>Additional Art</h3><div class="detail__screenshots">
          <div class="detail__screenshot" data-full="${esc(game.background_image_additional)}"><img src="${esc(game.background_image_additional)}" alt="Additional art" loading="lazy"></div>
        </div></div>`;
      }

      if (!mediaHTML) mediaHTML = '<p style="color:var(--text-muted);text-align:center;padding:40px">No media available for this title.</p>';
      mediaEl.innerHTML = mediaHTML;

      // Wire screenshot lightbox
      mediaEl.querySelectorAll('.detail__screenshot').forEach(el => {
        el.addEventListener('click', () => {
          const full = el.dataset.full;
          if (full) openLightbox(full);
        });
      });

      // ── ACHIEVEMENTS TAB (lazy load on tab click)
      let achievementsLoaded = false;
      const achTab = overlay.querySelector('[data-tab="achievements"]');
      if (achTab) {
        const loadAch = async () => {
          if (achievementsLoaded) return;
          achievementsLoaded = true;
          try {
            const achData = await rawg(`/games/${gameId}/achievements`, { page_size: 20 });
            const achs = achData.results || [];
            if (!achs.length) {
              achievementsEl.innerHTML = '<p style="color:var(--text-muted);text-align:center;padding:40px">No achievements data available.</p>';
              return;
            }
            achievementsEl.innerHTML = `<div class="achievement-grid">` +
              achs.map(a => `
                <div class="achievement-card">
                  ${a.image ? `<img class="achievement-card__icon" src="${esc(a.image)}" alt="${esc(a.name)}" loading="lazy">` : ''}
                  <div class="achievement-card__info">
                    <div class="achievement-card__name">${esc(a.name)}</div>
                    <div class="achievement-card__desc">${esc(a.description || '')}</div>
                  </div>
                  <span class="achievement-card__pct">${a.percent}%</span>
                </div>`
              ).join('') + '</div>';
          } catch {
            achievementsEl.innerHTML = '<p style="color:var(--text-muted);text-align:center;padding:40px">Failed to load achievements.</p>';
          }
        };
        achTab.addEventListener('click', loadAch, { once: true });
      }

      // ── SIMILAR GAMES TAB (lazy load)
      let similarLoaded = false;
      const simTab = overlay.querySelector('[data-tab="similar"]');
      if (simTab) {
        const loadSim = async () => {
          if (similarLoaded) return;
          similarLoaded = true;
          try {
            const simData = await rawg(`/games/${gameId}/suggested`, { page_size: 16 });
            let sims = (simData.results || []);
            // Fallback: game-series
            if (!sims.length) {
              const serData = await rawg(`/games/${gameId}/game-series`, { page_size: 16 });
              sims = serData.results || [];
            }
            if (!sims.length) {
              similarEl.innerHTML = '<p style="color:var(--text-muted);text-align:center;padding:40px">No similar games found.</p>';
              return;
            }
            similarEl.innerHTML = '<div class="similar-row">' +
              sims.map(s => `
                <div class="similar-card" data-game-id="${s.id || s.slug}">
                  ${s.background_image ? `<img class="similar-card__img" src="${esc(s.background_image)}" alt="${esc(s.name)}" loading="lazy">` : '<div style="height:110px;background:rgba(255,255,255,0.02)"></div>'}
                  <div class="similar-card__body">
                    <div class="similar-card__title">${esc(s.name)}</div>
                    <div class="similar-card__meta">${s.released ? s.released.slice(0,4) : '—'} · ${ s.metacritic ? '⬥ ' + s.metacritic : (s.rating ? '★ ' + s.rating.toFixed(1) : '')}</div>
                  </div>
                </div>`
              ).join('') + '</div>';

            // Wire clicks on similar cards
            similarEl.querySelectorAll('.similar-card').forEach(c => {
              c.addEventListener('click', () => {
                closeDetail();
                setTimeout(() => openDetail(c.dataset.gameId), 300);
              });
            });
          } catch {
            similarEl.innerHTML = '<p style="color:var(--text-muted);text-align:center;padding:40px">Failed to load similar games.</p>';
          }
        };
        simTab.addEventListener('click', loadSim, { once: true });
      }

      // ── STORES TAB (lazy load)
      let storesLoaded = false;
      const stTab = overlay.querySelector('[data-tab="stores"]');
      if (stTab) {
        const loadSt = async () => {
          if (storesLoaded) return;
          storesLoaded = true;
          try {
            const stData = await rawg(`/games/${gameId}/stores`);
            const stores = stData.results || [];
            if (!stores.length) {
              storesEl.innerHTML = '<p style="color:var(--text-muted);text-align:center;padding:40px">No store links available.</p>';
              return;
            }
            storesEl.innerHTML = '<div class="store-grid">' +
              stores.map(s => {
                const storeId = s.store_id;
                const info = STORE_ICONS[storeId] || { name: 'Store', icon: '🛒' };
                const href = s.url || '#';
                return `
                  <a href="${esc(href)}" target="_blank" rel="noopener noreferrer" class="store-link">
                    <span class="store-link__icon">${info.icon}</span>
                    ${esc(info.name)}
                  </a>`;
              }).join('') + '</div>';
          } catch {
            storesEl.innerHTML = '<p style="color:var(--text-muted);text-align:center;padding:40px">Failed to load store links.</p>';
          }
        };
        stTab.addEventListener('click', loadSt, { once: true });
      }

    } catch (err) {
      descEl.innerHTML = `<p style="color:#ff6680">Failed to load game data. ${esc(err.message)}</p>`;
    }
  }

  /* ── Screenshot lightbox ── */
  let lightboxEl = null;
  function openLightbox(src) {
    if (!lightboxEl) {
      lightboxEl = document.createElement('div');
      lightboxEl.className = 'lightbox';
      lightboxEl.addEventListener('click', () => {
        lightboxEl.classList.remove('open');
      });
      document.body.appendChild(lightboxEl);
    }
    lightboxEl.innerHTML = `<img src="${esc(src)}" alt="Screenshot">`;
    requestAnimationFrame(() => lightboxEl.classList.add('open'));
  }

  // ─── INIT LIBRARY ───
  renderLibrary();

})();
