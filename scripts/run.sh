
set -e

FRONTEND_CMD="cd frontend && npm install && npm run dev"
BACKEND_CMD="cd backend && go run server.go"

# 1️⃣ GNOME Terminal (GUI Linux)
if command -v gnome-terminal >/dev/null 2>&1 && [ -n "${DISPLAY:-}" ]; then
  echo "Using GNOME Terminal..."
  gnome-terminal -- bash -c "$FRONTEND_CMD; exec bash"
  gnome-terminal -- bash -c "$BACKEND_CMD; exec bash"
  exit 0
fi

# 2️⃣ tmux (headless or SSH)
if command -v tmux >/dev/null 2>&1; then
  echo "Using tmux..."
  SESSION="social-network"

  tmux new-session -d -s "$SESSION" -n frontend
  tmux send-keys -t "$SESSION:frontend" "$FRONTEND_CMD" C-m

  tmux new-window -t "$SESSION" -n backend
  tmux send-keys -t "$SESSION:backend" "$BACKEND_CMD" C-m

  tmux attach -t "$SESSION"
  exit 0
fi

# 3️⃣ Fallback: background processes
echo "No GUI or tmux found, running in background..."

( cd frontend && npm install && npm run dev ) &
( cd backend && go run server.go ) &

wait
