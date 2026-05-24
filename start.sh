#!/bin/zsh

tmux new-session -d -s dev

# Backend
tmux send-keys -t dev "cd backend/ && go run server.go" C-m

# Split window
tmux split-window -h -t dev

# Frontend
tmux send-keys -t dev "cd frontend/ && npm run dev" C-m

# Optional: equal split
tmux select-layout -t dev even-horizontal

# Attach
tmux attach -t dev