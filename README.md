```
social-network/
├── docker-compose.yml
├── README.md
│
├── backend/
│   ├── Dockerfile
│   ├── go.mod
│   ├── go.sum
│   ├── server.go
│   │
│   └── pkg/
│       ├── db/
│       │   ├── sqlite/
│       │   │   └── sqlite.go
│       │   └── migrations/
│       │       └── sqlite/
│       │           ├── 000001_create_users_table.up.sql
│       │           ├── 000001_create_users_table.down.sql
│       │           ├── 000002_create_follow_requests_table.up.sql
│       │           ├── 000002_create_follow_requests_table.down.sql
│       │           ├── 000003_create_follows_table.up.sql
│       │           ├── 000003_create_follows_table.down.sql
│       │           ├── 000004_create_posts_table.up.sql
│       │           ├── 000004_create_posts_table.down.sql
│       │           ├── 000005_create_comments_table.up.sql
│       │           ├── 000005_create_comments_table.down.sql
│       │           ├── 000006_create_groups_table.up.sql
│       │           ├── 000006_create_groups_table.down.sql
│       │           ├── 000007_create_group_members_table.up.sql
│       │           ├── 000007_create_group_members_table.down.sql
│       │           ├── 000008_create_group_events_table.up.sql
│       │           ├── 000008_create_group_events_table.down.sql
│       │           ├── 000009_create_group_event_responses_table.up.sql
│       │           ├── 000009_create_group_event_responses_table.down.sql
│       │           ├── 000010_create_notifications_table.up.sql
│       │           ├── 000010_create_notifications_table.down.sql
│       │           ├── 000011_create_private_messages_table.up.sql
│       │           ├── 000011_create_private_messages_table.down.sql
│       │           ├── 000012_create_group_messages_table.up.sql
│       │           └── 000012_create_group_messages_table.down.sql
│       │
│       ├── auth/
│       │   ├── handlers.go        # register/login/logout
│       │   ├── middleware.go      # auth-required middleware
│       │   └── password.go        # bcrypt
│       │
│       ├── sessions/
│       │   ├── store.go           # session storage (DB or memory)
│       │   └── cookies.go         # set/clear cookies
│       │
│       ├── users/
│       │   ├── handlers.go        # profile endpoints, public/private toggle
│       │   └── repo.go
│       │
│       ├── follows/
│       │   ├── handlers.go        # follow request/accept/decline/unfollow
│       │   └── repo.go
│       │
│       ├── posts/
│       │   ├── handlers.go        # create post, get feed, privacy rules
│       │   └── repo.go
│       │
│       ├── groups/
│       │   ├── handlers.go        # create group, invite, join requests
│       │   ├── events.go          # create events, responses
│       │   └── repo.go
│       │
│       ├── notifications/
│       │   ├── handlers.go        # list/mark read
│       │   └── repo.go
│       │
│       ├── chat/
│       │   ├── ws_private.go      # websocket private chat
│       │   ├── ws_group.go        # websocket group chat
│       │   └── hub.go             # manage connections
│       │
│       ├── uploads/
│       │   ├── handlers.go        # JPEG/PNG/GIF upload endpoints
│       │   └── storage.go         # save to filesystem, store path in DB
│       │
│       └── httpx/
│           ├── router.go          # route setup (net/http)
│           └── response.go        # JSON helpers, errors
│
├── frontend/
│   ├── Dockerfile
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   │
│   └── src/
│       ├── main.jsx
│       ├── app.jsx
│       │
│       ├── api/
│       │   ├── client.js          # fetch wrapper (with credentials)
│       │   ├── auth.js
│       │   ├── posts.js
│       │   ├── groups.js
│       │   └── notifications.js
│       │
│       ├── routes/
│       │   ├── Login.jsx
│       │   ├── Register.jsx
│       │   ├── Feed.jsx
│       │   ├── Profile.jsx
│       │   ├── Groups.jsx
│       │   ├── GroupDetails.jsx
│       │   ├── Chat.jsx
│       │   └── NotFound.jsx
│       │
│       ├── components/
│       │   ├── Navbar.jsx          # notifications icon always visible
│       │   ├── PostCard.jsx
│       │   ├── PostForm.jsx
│       │   ├── CommentList.jsx
│       │   ├── GroupCard.jsx
│       │   ├── EventCard.jsx
│       │   └── Avatar.jsx
│       │
│       ├── state/
│       │   ├── authStore.js        # logged-in user
│       │   └── notificationsStore.js
│       │
│       ├── ws/
│       │   ├── privateChat.js
│       │   └── groupChat.js
│       │
│       └── styles/
│           └── app.css
│
└── scripts/
    └── dev.sh
```