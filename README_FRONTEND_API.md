# Social Network Backend API (Frontend Guide)

Base URL: `http://localhost:9090`
Last synced with backend code: `2026-03-06`

## Global Rules

- Protected routes require `session` cookie.
- Frontend must send cookies: `credentials: "include"`.
- Many `GET` handlers parse JSON bodies. Send at least `{}` where required.
- Auth middleware behavior on protected routes:
  - `401` invalid/missing session cookie
  - `429` rate-limited (per user)
  - `503` maintenance mode for non-admin users
- Public auth routes also have IP throttling (`429`).
- Most success/error responses are `{ "<PathName>": ... }`.
- Image endpoints return raw file bytes (`http.ServeFile`).

## Auth

### `POST /api/login` (public)

- Body:

```json
{ "username": "string", "password": "string" }
```

- Success: `200` + `session` cookie.
- Errors: `400` invalid JSON/credentials, `429`.

### `POST /api/register` (public, multipart/form-data)

- Required fields:
  - `username`
  - `firstname`
  - `lastname`
  - `dateOfBirth` (`YYYY-MM-DD`)
  - `gender` (`male|female`)
  - `email`
  - `password`
- Optional fields:
  - `nickname`
  - `bio`
  - `privacy` (`private` or empty/public default)
  - `avatar` (`jpeg|png|gif`, max configured size default ~2MB)
- Success: `200`.
- Errors: `400` invalid input or duplicate username/email, `429`.

### `POST /api/verify` (public)

- Body:

```json
{ "email": "string", "token": "4-digit-string" }
```

- Success: `201`.
- Errors: `400` not pending/expired/wrong token, `429`.

### `POST /api/resend` (public)

- Body:

```json
{ "email": "string" }
```

- Success: `200`.
- Errors: `400` email not pending, `403` cooldown, `429`.
- Use same lowercase email used at registration.

### `POST /api/login/intra` (public)

- Body:

```json
{ "username": "string", "password": "string" }
```

- Existing user: `200` + `session` cookie.
- New user flow: `200` with prefilled register data + `jwt` cookie.

### `POST /api/register/intra` (public route, requires `jwt` cookie)

- Body:

```json
{ "username": "string" }
```

- Success: `201`.
- Errors: `400` invalid username/jwt flow, `403` missing pending intra user.

### `/api/logout` (protected)

- Handler does not enforce HTTP method; use `POST`.
- Body:

```json
{ "userId": 1 }
```

- Success: `200` and clears `session`.
- Errors: `400` bad JSON, `403` user mismatch.

## Profile

### `GET /api/profile`

- Body:

```json
{ "userId": 1, "avatar": false }
```

- `userId=0` means self.
- `avatar=true` returns image bytes for that user avatar.
- Private profile requires requester to be follower.
- Blocked relationships return forbidden.

### `PATCH /api/profile` (multipart/form-data)

- Optional fields:
  - `username`
  - `firstName`
  - `lastName`
  - `dateOfBirth`
  - `gender`
  - `nickName`
  - `bio`
  - `privacy` (`public|private`)
  - `avatar` file

### `DELETE /api/profile`

- Body:

```json
{ "userId": 1, "type": ["nickname", "bio", "avatar"] }
```

- Only self allowed.

## Follows

### `GET /api/follows`

- Body:

```json
{ "userId": 1 }
```

- `userId=0` means self.
- Private target requires requester to be follower.

### `POST /api/follows`

- Body:

```json
{ "userId": 1 }
```

- Public target: follows immediately (`201`).
- Private target: creates follow notification (`200`).

### `DELETE /api/follows`

- Unfollow:

```json
{ "followedId": 1 }
```

- Remove follower:

```json
{ "followerId": 1 }
```

## Blocks

### `GET /api/blocks`

- No body required.
- Returns both `blocking` and `blockers`.

### `POST /api/blocks`

- Body:

```json
{ "userId": 1 }
```

- Side effect: removes both follow directions.

### `DELETE /api/blocks`

- Body:

```json
{ "userId": 1 }
```

## Notifications

### `GET /api/notifications`

- No body required.
- Returns:

```json
{ "Notifications": { "sent": [], "received": [] } }
```

### `POST /api/notifications`

- Body:

```json
{
  "notificationId": "uuid",
  "action": "accept_follow|reject_follow|accept_request|reject_request|accept_invite|reject_invite"
}
```

### `PATCH /api/notifications`

- Mark one read:

```json
{ "notificationId": "uuid" }
```

- Mark all received read:

```json
{ "notificationId": "" }
```

### `DELETE /api/notifications`

- Body:

```json
{ "notificationId": "uuid" }
```

## Groups

### `GET /api/groups`

- Body options:

```json
{}
```

```json
{ "groupId": 1 }
```

```json
{ "ownerId": 1 }
```

### `POST /api/groups`

- Body:

```json
{ "title": "string", "description": "string" }
```

- Validation: title `3..20`, description `3..300`.

### `PATCH /api/groups`

- Body:

```json
{ "groupId": 1, "title": "optional", "description": "optional" }
```

- Requires group `owner|admin`.

### `DELETE /api/groups`

- Body:

```json
{ "groupId": 1 }
```

- Only owner can delete.

## Group Members

### `GET /api/members`

- Member in group:

```json
{ "groupId": 1, "userId": 1 }
```

- All members in group:

```json
{ "groupId": 1 }
```

- Self memberships:

```json
{}
```

- Group-scoped reads require requester to already be member.

### `POST /api/members`

- Body:

```json
{ "groupId": 1, "userId": 1 }
```

- `userId` omitted/0 -> join request.
- `userId` other user -> invitation.

### `PATCH /api/members`

- Body:

```json
{ "groupId": 1, "userId": 1, "role": "admin|member" }
```

- Requires requester `owner|admin`.

### `DELETE /api/members`

- Body:

```json
{ "groupId": 1, "userId": 1 }
```

- `userId` omitted/0 -> self leaves group.
- Backend currently only blocks non-admin removals when target is owner.

## Group Chats

### `GET /api/chats`

- Single message:

```json
{ "messageId": 1 }
```

- Group chat:

```json
{ "groupId": 1 }
```

- Must be member of group.

### `POST /api/chats` (multipart/form-data)

- Fields:
  - `groupId` required
  - `body` required (`1..250`)
  - `image` optional

### `DELETE /api/chats`

- Body:

```json
{ "messageId": 1 }
```

- Allowed:
  - group `owner|admin`, or
  - sender within configured delete window (`global.TimeToDeleteMessage`)

### `GET /api/chats/images`

- Body:

```json
{ "messageId": 1 }
```

- Must be member of message group.

## Events

### `GET /api/events`

- By event:

```json
{ "eventId": 1 }
```

- By group:

```json
{ "groupId": 1 }
```

- Empty `{}` is currently invalid.

### `POST /api/events`

- Body:

```json
{ "groupId": 1, "description": "string", "time": "YYYY-MM-DD HH:MM:SS" }
```

- `time` must be future; stored as UTC.
- Requester must be group member.

### `PATCH /api/events`

- Body:

```json
{
  "eventId": 1,
  "description": "optional",
  "time": "optional YYYY-MM-DD HH:MM:SS"
}
```

- Only event creator.

### `DELETE /api/events`

- Body:

```json
{ "eventId": 1 }
```

- Event creator or group `owner|admin`.

## Event Interactions

### `GET /api/events/interactions`

- Body:

```json
{ "eventId": 1 }
```

### `POST /api/events/interactions`

- Body:

```json
{ "eventId": 1, "action": "going|interested|not_going" }
```

- Re-posting same action removes then may reinsert depending on prior state.

## Direct Messages

### `GET /api/dms`

- Single message:

```json
{ "messageId": 1 }
```

- Chat with user:

```json
{ "userId": 1 }
```

### `POST /api/dms` (multipart/form-data)

- Fields:
  - `userId` required
  - `body` required (`1..250`)
  - `image` optional
- Requires follow relationship in at least one direction.

### `PATCH /api/dms` (multipart/form-data)

- Fields:
  - `messageId` required
  - `body` optional
  - `image` optional
- Sender only, within delete/edit time window.
- If no `body` and no new `image`, backend removes existing image.

### `DELETE /api/dms`

- Body:

```json
{ "messageId": 1 }
```

- Sender only, within delete window.

### `GET /api/dms/images`

- Body:

```json
{ "messageId": 1 }
```

- Must be sender or receiver.

## Posts

### `GET /api/posts`

- All visible feed:

```json
{}
```

- By user:

```json
{ "userId": 1 }
```

- By post:

```json
{ "postId": 1 }
```

- By group:

```json
{ "groupId": 1 }
```

### `POST /api/posts` (multipart/form-data)

- Fields:
  - `header` required
  - `body` required
  - `privacy` optional `public|private|selected_users`
  - `groupId` optional
  - `selected_users` required when privacy is `selected_users` (comma-separated ids)
  - `image` optional
- If `privacy` omitted, backend uses user profile privacy.

### `PATCH /api/posts`

- Body:

```json
{
  "postId": 1,
  "header": "optional",
  "body": "optional",
  "privacy": "optional public|private|selected_users",
  "selected_users": [1, 2, 3]
}
```

- Author only.

### `DELETE /api/posts`

- Body:

```json
{ "postId": 1 }
```

- Non-group post: author only.
- Group post: author or group `owner|admin`.

### `GET /api/posts/images`

- Body:

```json
{ "postId": 1 }
```

- Access follows post privacy/group/block rules.

## Comments

### `GET /api/comments`

- Body:

```json
{ "postId": 1 }
```

### `POST /api/comments` (multipart/form-data)

- Fields:
  - `postId` required
  - `body` required (`1..250`)
  - `image` optional

### `PATCH /api/comments`

- Body:

```json
{ "commentId": 1, "body": "string" }
```

- Comment author only.
- Current validation only rejects `body` length `> 50`.

### `DELETE /api/comments`

- Body:

```json
{ "commentId": 1 }
```

- Non-group post: comment author or post author.
- Group post: comment author, post author, or group `owner|admin`.

### `GET /api/comments/images`

- Body:

```json
{ "commentId": 1 }
```

## Reactions

### `GET /api/reactions`

- Post:

```json
{ "postId": 1 }
```

- Comment:

```json
{ "commentId": 1 }
```

### `POST /api/reactions`

- Post reaction:

```json
{ "postId": 1, "commentId": 0, "reaction": "like|dislike" }
```

- Comment reaction:

```json
{ "postId": 0, "commentId": 1, "reaction": "like|dislike" }
```

## Reports

### `POST /api/reports`

- Auth: protected (`session` cookie required)
- Body:

```json
{
  "content": "string",
  "objectId": 1,
  "objectType": "users|posts|post_comments|direct_messages|chat_messages|events|groups"
}
```

- `content` must pass same body validation (`1..250` printable).

## WebSocket

### `GET /api/ws`

- Auth via session cookie.
- Server message shape:

```json
{
  "category": "group|direct|notify-group|notify-follow|notify-event|control",
  "action": "new|modify|delete|close",
  "objectId": 123
}
```

## Admin Routes

All admin routes are protected. Most are role-gated inside handlers.
The routed users endpoint is `/api/admin/users -> controlUsers` (the legacy `administrator/users` package is not wired in `routes.go`).

### `GET /api/admin/reports`

- Body:

```json
{ "reportId": 0 }
```

- Moderator+: allowed.
- Moderator can only access report types `posts` and `post_comments`.

### `GET /api/admin/maintenance`

- Any authenticated user can query when maintenance middleware allows request.
- Response includes current mode.

### `POST /api/admin/maintenance`

- Body:

```json
{ "mode": true }
```

- Owner only.

### `GET /api/admin/messages`

- Body:

```json
{ "messageId": 1, "groups": true, "reportId": 1, "note": "string" }
```

- Admin only.
- `groups=true` fetches group message; else direct message.

### `GET /api/admin/images`

- Body:

```json
{ "imageId": "filename.ext", "reportId": 1, "note": "string" }
```

- Admin only.

### `GET /api/admin/logs`

- Body:

```json
{ "logId": 0 }
```

- Admin only.

### `/api/admin/users`

- Requires role not equal to plain `user`.

#### `GET`

- Body:

```json
{ "userId": 0 }
```

- `userId=0` returns all users.

#### `PATCH`

- Body:

```json
{ "userId": 1, "role": "owner|admin|moderator|user" }
```

- Admin+ only.
- Cannot target owner.
- Admin cannot assign `owner` or `admin`.

#### `PUT` (ban/unban toggle)

- Body:

```json
{ "userId": 1, "expiry": "2026-02-26T15:04:05Z" }
```

- `expiry` optional, must be future when provided.
- Moderator cannot ban/unban.
- Success status is `201` for both ban and unban operations.

#### `DELETE`

- Body:

```json
{ "userId": 1 }
```

- Moderator forbidden.
- Cannot delete owner (`400` invalid request in current implementation).

### `/api/admin/posts`

- Requires role not `user`.

#### `GET`

- Body:

```json
{ "reportId": 0, "postId": 1, "reason": "string" }
```

- Must include `postId` and either `reportId` or `reason`.

#### `PATCH`

- Body:

```json
{
  "reportId": 1,
  "post": {
    "postId": 1,
    "header": "optional",
    "body": "optional",
    "privacy": "optional",
    "selected_users": [1, 2]
  }
}
```

- Requires `reportId`.
- Non-admin cannot moderate group posts.

#### `DELETE`

- Body:

```json
{ "reportId": 0, "postId": 1, "reason": "string" }
```

- Must include `postId` and either `reportId` or `reason`.
- Non-admin cannot moderate group posts.

### `/api/admin/comments`

- Requires role not `user`.

#### `GET`

- Body:

```json
{ "reportId": 0, "commentId": 1, "reason": "string" }
```

- Must include `commentId` and either `reportId` or `reason`.

#### `PATCH`

- Body:

```json
{ "reportId": 1, "comment": { "commentId": 1, "body": "string" } }
```

- Requires `reportId`.
- Non-admin cannot moderate comments under group posts.
- Rejects body length `> 50`.

#### `DELETE`

- Body:

```json
{ "reportId": 0, "commentId": 1, "reason": "string" }
```

- Must include `commentId` and either `reportId` or `reason`.

### `/api/admin/config` (admin+)

#### `GET`

- No body required.
- Returns:

```json
{
  "maxFileSize": 2000000,
  "timeToCleanLogs": 1,
  "timeToDeleteMessage": 1,
  "logsLifeSpan": 23,
  "numberOfMaxLogs": 2000
}
```

#### `PATCH`

- Body:

```json
{
  "maxFileSize": 0,
  "timeToCleanLogs": 0,
  "timeToDeleteMessage": 0,
  "logsLifeSpan": 0,
  "numberOfMaxLogs": 0
}
```

- `0` keeps current value.
- Negative value resets to backend defaults.
- Upper/lower bounds are enforced server-side.
