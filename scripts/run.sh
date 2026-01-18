#!/usr/bin/env bash
set -euo pipefail

FRONTEND_CMD='cd frontend && npm install && npm run dev'
BACKEND_CMD='cd backend && go run server.go'

# Detect GUI (X11 or Wayland)
HAS_GUI=0
if [ -n "${DISPLAY:-}" ] || [ -n "${WAYLAND_DISPLAY:-}" ]; then
  HAS_GUI=1
fi

# 1) GNOME Terminal (GUI Linux)
if command -v gnome-terminal >/dev/null 2>&1 && [ "$HAS_GUI" -eq 1 ]; then
  echo "Using GNOME Terminal..."
  gnome-terminal -- bash -lc "$FRONTEND_CMD; exec bash"
  gnome-terminal -- bash -lc "$BACKEND_CMD; exec bash"
  exit 0
fi

# 2) tmux (no GUI / SSH): single window split into 2 panes
if command -v tmux >/dev/null 2>&1; then
  echo "Using tmux split panes..."
  SESSION="social-network"

  # If session exists, attach to it
  if tmux has-session -t "$SESSION" 2>/dev/null; then
    tmux attach -t "$SESSION"
    exit 0
  fi

  # Create session (one window)
  tmux new-session -d -s "$SESSION" -n dev

  # Split window left/right
  tmux split-window -h -t "$SESSION:dev"

  # Left pane = frontend, right pane = backend
  tmux send-keys -t "$SESSION:dev.0" "$FRONTEND_CMD" C-m
  tmux send-keys -t "$SESSION:dev.1" "$BACKEND_CMD" C-m

  tmux select-pane -t "$SESSION:dev.0"
  tmux attach -t "$SESSION"
  exit 0
fi

# 3) Fallback: background processes (no GUI, no tmux)
echo "No GUI or tmux found, running both in background..."

( cd frontend && npm install && npm run dev ) &
( cd backend && go run server.go ) &

wait
