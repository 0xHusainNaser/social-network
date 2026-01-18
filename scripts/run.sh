#!/usr/bin/env bash
set -euo pipefail

SESSION="social-network"

FRONTEND_CMD='cd frontend && npm install && npm run dev -- --port 8080'
BACKEND_CMD='cd backend && go run server.go'

# Ensure tmux exists
if ! command -v tmux >/dev/null 2>&1; then
  echo "tmux is not installed. Please install tmux."
  exit 1
fi

# If already inside tmux, do nothing
if [ -n "${TMUX:-}" ]; then
  echo "Already inside tmux. Session '$SESSION' not reattached."
  exit 0
fi

# If session exists, attach
if tmux has-session -t "$SESSION" 2>/dev/null; then
  tmux attach -t "$SESSION"
  exit 0
fi

# Create new tmux session
tmux new-session -d -s "$SESSION" -n dev

# Split window vertically (left/right)
tmux split-window -h -t "$SESSION:dev"

# Run commands
tmux send-keys -t "$SESSION:dev.0" "$FRONTEND_CMD" C-m
tmux send-keys -t "$SESSION:dev.1" "$BACKEND_CMD" C-m

# Focus frontend pane
tmux select-pane -t "$SESSION:dev.0"

# Attach
tmux attach -t "$SESSION"
