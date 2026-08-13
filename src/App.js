import { useEffect, useRef, useState } from 'react';
import './App.css';

const COLS = 13;
const ROWS = 11;
const TILE = 40;

const DIRS = {
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
};

function App() {
  const canvasRef = useRef(null);
  const stateRef = useRef(null);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    canvas.width = COLS * TILE;
    canvas.height = ROWS * TILE;

    const reset = () => ({
      frog: { x: 6, y: ROWS - 1 },
      cars: [],
      score: 0,
      gameOver: false,
      t: 0,
      safeRows: new Set(),
    });

    const makeLane = (y, speed, dir, count, color) => {
      const cars = [];
      for (let i = 0; i < count; i++) {
        cars.push({ x: (i * (COLS / count)) , len: 1 + Math.floor(Math.random() * 2), color });
      }
      return { y, speed, dir, cars };
    };

    const s = reset();
    s.lanes = [
      makeLane(7, 1.2, 1, 3, '#ff5252'),
      makeLane(6, 0.8, -1, 2, '#ff9800'),
      makeLane(5, 1.6, 1, 4, '#ffeb3b'),
      makeLane(4, 1.0, -1, 3, '#4caf50'),
      makeLane(3, 1.4, 1, 3, '#2196f3'),
    ];
    stateRef.current = s;

    const drawFrog = (x, y, color = '#7CFC00') => {
      ctx.fillStyle = color;
      const px = x * TILE;
      const py = y * TILE;
      ctx.fillRect(px + 8, py + 10, TILE - 16, TILE - 16);
      ctx.fillStyle = '#000';
      ctx.fillRect(px + 12, py + 14, 5, 5);
      ctx.fillRect(px + TILE - 17, py + 14, 5, 5);
      ctx.fillRect(px + 14, py + TILE - 16, TILE - 28, 5);
    };

    const loop = () => {
      const st = stateRef.current;
      if (!st || st.gameOver) return;
      st.t++;

      ctx.fillStyle = '#1b5e20';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#37474f';
      for (let y = 3; y <= 7; y++) {
        ctx.fillRect(0, y * TILE, canvas.width, TILE);
      }
      ctx.fillStyle = '#fff';
      for (let y = 3; y < 8; y++) {
        for (let x = 1; x < COLS; x += 2) {
          ctx.fillRect(x * TILE, y * TILE + TILE / 2 - 2, TILE - 6, 4);
        }
      }

      ctx.fillStyle = '#33691e';
      ctx.fillRect(0, 0, canvas.width, 3 * TILE);

      for (const lane of st.lanes) {
        for (const car of lane.cars) {
          car.x += lane.speed * lane.dir * 0.04;
          if (lane.dir === 1 && car.x > COLS) car.x = -car.len;
          if (lane.dir === -1 && car.x < -car.len) car.x = COLS;
          ctx.fillStyle = car.color;
          ctx.fillRect(car.x * TILE, lane.y * TILE + 6, car.len * TILE - 6, TILE - 12);
        }
      }

      for (const lane of st.lanes) {
        if (lane.y === st.frog.y) {
          for (const car of lane.cars) {
            if (st.frog.x + 1 > car.x && st.frog.x < car.x + car.len) {
              st.gameOver = true;
            }
          }
        }
      }

      drawFrog(st.frog.x, st.frog.y);

      if (st.gameOver) {
        setMessage('Você foi atropelado!');
        setBest((b) => Math.max(b, st.score));
        return;
      }

      if (st.frog.y === 0) {
        const key = st.frog.x;
        if (!st.safeRows.has(key)) {
          st.safeRows.add(key);
          st.score += 10;
          setScore(st.score);
        }
        st.frog.x = 6;
        st.frog.y = ROWS - 1;
      }

      requestAnimationFrame(loop);
    };

    requestAnimationFrame(loop);

    const onKey = (e) => {
      const st = stateRef.current;
      if (!st) return;
      const d = DIRS[e.key];
      if (!d) return;
      e.preventDefault();
      if (st.gameOver) {
        Object.assign(st, reset());
        st.lanes = [
          makeLane(7, 1.2, 1, 3, '#ff5252'),
          makeLane(6, 0.8, -1, 2, '#ff9800'),
          makeLane(5, 1.6, 1, 4, '#ffeb3b'),
          makeLane(4, 1.0, -1, 3, '#4caf50'),
          makeLane(3, 1.4, 1, 3, '#2196f3'),
        ];
        setMessage('');
        setScore(0);
        requestAnimationFrame(loop);
        return;
      }
      const [dx, dy] = d;
      st.frog.x = Math.max(0, Math.min(COLS - 1, st.frog.x + dx));
      st.frog.y = Math.max(0, Math.min(ROWS - 1, st.frog.y + dy));
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="App">
      <h1>🐸 Sapo na Estrada</h1>
      <p className="score">Pontos: {score} | Recorde: {best}</p>
      <canvas ref={canvasRef} className="game" />
      <p className="hint">Use as setas do teclado para atravessar. {message}</p>
    </div>
  );
}

export default App;
