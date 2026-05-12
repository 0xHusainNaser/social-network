# Social Network Backend API (Frontend Guide)

Base URL: `http://localhost:9090`
Last synced with backend code: `2026-05-12`

## Global Rules

- Protected routes require `session` cookie.
- Frontend must send cookies: `credentials: "include"`.
- The backend uses `PUT` for read/fetch operations. Most `PUT` handlers parse JSON bodies, so send at least `{}` where required.
- Current CORS middleware advertises `GET, POST, PATCH, DELETE, OPTIONS` but omits `PUT`. Cross-origin browser `PUT` requests can fail preflight until `PUT` is added server-side or calls are proxied through the same origin.
- Auth middleware behavior on protected routes:
  - `401` invalid/missing session cookie
  - `429` rate-limited (per user)
  - `503` maintenance mode for non-admin users
- Middleware `401`, `429`, and `503` responses use `http.Error` plain text, not the JSON helper shape below.
- Public auth routes also have IP throttling (`429`).
- Most success/error responses are `{ "<PathName>": ... }`.
- Standard success helpers:
  - Fetch/read response: `200 { "<PathName>": <payload> }`
  - Created response: `201 { "<PathName>": "Created Successfully" }`
  - OK response: `200 { "<PathName>": "Operation Completed Successfully" }`
- Standard error helpers:
  - Invalid JSON: `400 { "<PathName>": "Invalid JSON" }`
  - Invalid input: `400 { "<PathName>": "Invalid Request Input" }`
  - Invalid method: `405 { "<PathName>": "Method Not Allowed" }`
  - Forbidden: `403 { "<PathName>": "Forbidden Operation" }`
  - Blocked: `403 { "<PathName>": "Operation Blocked" }`
  - Missing DB row: `404 { "<PathName>": "Couldn't Find The Resource" }`
  - Other DB errors: `500 { "<PathName>": "DB error has occurred" }`
- Many response payloads come from Go structs without `json` tags, so keys are often `PascalCase` instead of `camelCase`.
- Image endpoints return raw file bytes (`http.ServeFile`).

## Auth

### `POST /api/login` (public)

- Body:

```json
{ "username": "string", "password": "string" }
```

- Success: `200` + `session` cookie.
- Success response:

```json
{ "Login": "Operation Completed Successfully" }
```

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
- Success response:

```json
{ "Register": "Operation Completed Successfully" }
```

- Errors: `400` invalid input or duplicate username/email, `429`.
- Field validation errors are shaped differently:

```json
{ "error": ["username"] }
```

### `POST /api/verify` (public)

- Body:

```json
{ "email": "string", "token": "4-digit-string" }
```

- Success: `201`.
- Success response:

```json
{ "Verify": "Created Successfully" }
```

- Errors: `400` not pending/expired/wrong token, `429`.

### `POST /api/resend` (public)

- Body:

```json
{ "email": "string" }
```

- Success: `200`.
- Success response:

```json
{ "Resend": "Operation Completed Successfully" }
```

- Errors: `400` email not pending, `403` cooldown, `429`.
- Use same lowercase email used at registration.

### `PUT /api/register/check` (public)

- Body can include `username`, `email`, or both:

```json
{ "username": "alice", "email": "alice@example.com" }
```

- Success response uses `true` when the value is available and `false` when already taken:

```json
{
  "Register": {
    "username": true,
    "email": false
  }
}
```

### `POST /api/login/intra` (public)

- Body:

```json
{ "username": "string", "password": "string" }
```

- Existing user: `200` + `session` cookie.
- New user flow: `200` with prefilled register data + `jwt` cookie.
- Existing user response:

```json
{ "Intra": "Operation Completed Successfully" }
```

- New user response is wrapped under `Intra` and uses PascalCase keys because it returns `global.RegisterRequest`:

```json
{
  "Intra": {
    "Username": "",
    "FirstName": "Alice",
    "LastName": "Doe",
    "DateOfBirth": "1999-01-01",
    "Gender": "female",
    "Email": "alice@example.com",
  }
}
```

### `POST /api/register/intra` (public route, requires `jwt` cookie)

- Body:

```json
{ "username": "string" }
```

- Success: `201`.
- Success response:

```json
{ "Intra": "Created Successfully" }
```

- Errors: `400` invalid username/jwt flow, `403` missing pending intra user.

### `/api/logout` (protected)

- Handler does not enforce HTTP method; use `POST` from the frontend.
- Body:

```json
{ "userId": 1 }
```

- Success: `200` and clears `session`.
- Success response:

```json
{ "Logout": "Operation Completed Successfully" }
```

- Errors: `400` bad JSON, `403` user mismatch.

## Profile

### `PUT /api/profile`

- Body:

```json
{ "userId": 1, "avatar": false }
```

- `userId=0` means self.
- `avatar=true` returns image bytes for that user avatar.
- Private profile requires requester to be follower.
- Blocked relationships return forbidden.
- Success response when `avatar=false`:

```json
{
  "Profile": {
    "ID": 1,
    "Username": "alice",
    "FirstName": "Alice",
    "LastName": "Doe",
    "DateOfBirth": "1999-01-01",
    "Gender": "female",
    "Email": "alice@example.com",
    "CreatedAt": "2026-03-01 12:00:00",
    "HasAvatar": true,
    "Nickname": "ali",
    "Bio": "hello",
    "Privacy": 0
  }
}
```

- If target profile is private and requester is not a follower, the backend returns a limited profile object. Note that `UserId` is currently the requester id, not the target id:

```json
{
  "Profile": {
    "UserId": 1,
    "Username": "alice",
    "Privacy": 1
  }
}
```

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
- Success response:

```json
{ "Profile": "Operation Completed Successfully" }
```

### `DELETE /api/profile`

- Body:

```json
{ "userId": 1, "type": ["nickname", "bio", "avatar"] }
```

- Only self allowed.
- Success response:

```json
{ "Profile": "Operation Completed Successfully" }
```

## Follows

### `PUT /api/follows`

- Body:

```json
{ "userId": 1 }
```

- `userId=0` means self.
- Private target requires requester to be follower.
- Success response:

```json
{
  "Follows": {
    "following": {
      "2": "bob"
    },
    "followers": {
      "3": "charlie"
    }
  }
}
```

### `POST /api/follows`

- Body:

```json
{ "userId": 1 }
```

- Public target: follows immediately (`201`).
- Private target: creates follow notification (`200`).
- Public target response:

```json
{ "Follows": "Created Successfully" }
```

- Private target response:

```json
{ "Follows": "Operation Completed Successfully" }
```

### `DELETE /api/follows`

- Unfollow:

```json
{ "followedId": 1 }
```

- Remove follower:

```json
{ "followerId": 1 }
```

- Success response:

```json
{ "Follows": "Operation Completed Successfully" }
```

## Blocks

### `PUT /api/blocks`

- No body required.
- Returns both `blocking` and `blockers`.
- Success response:

```json
{
  "Blocks": {
    "blocking": {
      "7": "blocked_user"
    },
    "blockers": {
      "9": "blocked_by_user"
    }
  }
}
```

### `POST /api/blocks`

- Body:

```json
{ "userId": 1 }
```

- Side effect: removes both follow directions.
- Success response:

```json
{ "Blocks": "Created Successfully" }
```

### `DELETE /api/blocks`

- Body:

```json
{ "userId": 1 }
```

- Success response:

```json
{ "Blocks": "Operation Completed Successfully" }
```

## Users Lookup

### `PUT /api/users`

- All visible users except self and users in either block direction:

```json
{}
```

- Username for a user id:

```json
{ "userId": 1 }
```

- Success response for all users:

```json
{
  "Users": {
    "2": "bob",
    "3": "charlie"
  }
}
```

- Success response for one id:

```json
{
  "Users": "alice"
}
```

- `username -> userId` lookup is present in comments but currently disabled; sending `{"username":"alice"}` returns `400`.

## Notifications

### `PUT /api/notifications`

- All sent/received notifications:

```json
{}
```

- One notification visible to the sender or receiver:

```json
{ "notificationId": "uuid" }
```

- Success response:

```json
{
  "Notifications": {
    "sent": [
      {
        "notificationId": "uuid",
        "senderId": 1,
        "receiverId": 2,
        "objectId": 10,
        "object": "follow",
        "action": "pending",
        "isRead": false,
        "createdAt": "2026-03-24 10:00:00"
      }
    ],
    "received": []
  }
}
```

### `POST /api/notifications`

- Body:

```json
{
  "notificationId": "uuid",
  "action": "accept_follow|reject_follow|accept_request|reject_request|accept_invite|reject_invite|accept_event|reject_event"
}
```

- Success response:

```json
{ "Notifications": "Operation Completed Successfully" }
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

- Success response:

```json
{ "Notifications": "Operation Completed Successfully" }
```

### `DELETE /api/notifications`

- Body:

```json
{ "notificationId": "uuid" }
```

- Success response:

```json
{ "Notifications": "Operation Completed Successfully" }
```

## Groups

### `PUT /api/groups`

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

- Success response for a single group:

```json
{
  "Groups": {
    "groupId": 1,
    "ownerId": 1,
    "title": "Go Fans",
    "description": "Group for Go devs",
    "timestamp": "2026-03-24 10:00:00"
  }
}
```

- Success response for list reads (`{}` or `{ "ownerId": 1 }`): same object shape inside an array.

### `POST /api/groups`

- Body:

```json
{ "title": "string", "description": "string" }
```

- Validation: title `3..20`, description `3..300`.
- Success response:

```json
{ "Groups": "Created Successfully" }
```

### `PATCH /api/groups`

- Body:

```json
{ "groupId": 1, "title": "optional", "description": "optional" }
```

- Requires group `owner|admin`.
- Success response:

```json
{ "Groups": "Operation Completed Successfully" }
```

### `DELETE /api/groups`

- Body:

```json
{ "groupId": 1 }
```

- Only owner can delete.
- Success response:

```json
{ "Groups": "Operation Completed Successfully" }
```

## Group Members

### `PUT /api/members`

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
- Success response for one member:

```json
{
  "GroupMembers": {
    "groupId": 1,
    "userId": 2,
    "username": "bob",
    "role": "member",
    "joinedAt": "2026-03-24 10:00:00"
  }
}
```

- Success response for group member list or self memberships: same object shape inside an array.

### `POST /api/members`

- Body:

```json
{ "groupId": 1, "userId": 1 }
```

- `userId` omitted/0 -> join request.
- `userId` other user -> invitation.
- Success response:

```json
{ "GroupMembers": "Operation Completed Successfully" }
```

### `PATCH /api/members`

- Body:

```json
{ "groupId": 1, "userId": 1, "role": "admin|member" }
```

- Requires requester `owner|admin`.
- Success response:

```json
{ "GroupMembers": "Operation Completed Successfully" }
```

### `DELETE /api/members`

- Body:

```json
{ "groupId": 1, "userId": 1 }
```

- `userId` omitted/0 -> self leaves group.
- Backend currently only blocks non-admin removals when target is owner.
- Success response:

```json
{ "GroupMembers": "Operation Completed Successfully" }
```

## Group Chats

### `PUT /api/chats`

- Single message:

```json
{ "messageId": 1 }
```

- Group chat:

```json
{ "groupId": 1 }
```

- Must be member of group.
- Success response for one message:

```json
{
  "GroupChats": {
    "messageId": 1,
    "groupId": 1,
    "userId": 2,
    "body": "hello team",
    "hasImage": false,
    "timestamp": "2026-03-24 10:00:00"
  }
}
```

- Success response for group chat: same object shape inside an array.

### `POST /api/chats` (multipart/form-data)

- Fields:
  - `groupId` required
  - `body` required (`1..250`)
  - `image` optional
- Success response:

```json
{ "GroupChats": "Created Successfully" }
```

### `DELETE /api/chats`

- Body:

```json
{ "messageId": 1 }
```

- Allowed:
  - group `owner|admin`, or
  - sender within configured delete window (`global.TimeToDeleteMessage`)
- Success response:

```json
{ "GroupChats": "Operation Completed Successfully" }
```

### `PUT /api/chats/images`

- Body:

```json
{ "messageId": 1 }
```

- Must be member of message group.
- Success response: raw image bytes with normal file response headers, not JSON.

## Events

### `PUT /api/events`

- By event:

```json
{ "eventId": 1 }
```

- By group:

```json
{ "groupId": 1 }
```

- Empty `{}` is currently invalid.
- Success response for one event:

```json
{
  "Events": {
    "eventId": 1,
    "userId": 2,
    "groupId": 1,
    "description": "Friday meetup",
    "time": "2026-03-30 18:00:00",
    "createdAt": "2026-03-24 10:00:00"
  }
}
```

- Success response for group events: same object shape inside an array.

### `POST /api/events`

- Body:

```json
{ "groupId": 1, "description": "string", "time": "YYYY-MM-DD HH:MM:SS" }
```

- `time` must be future; stored as UTC.
- Requester must be group member.
- Success response:

```json
{ "Events": "Created Successfully" }
```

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
- Success response:

```json
{ "Events": "Operation Completed Successfully" }
```

### `DELETE /api/events`

- Body:

```json
{ "eventId": 1 }
```

- Event creator or group `owner|admin`.
- Success response:

```json
{ "Events": "Operation Completed Successfully" }
```

## Event Interactions

### `PUT /api/events/interactions`

- Body:

```json
{ "eventId": 1 }
```

- Success response:

```json
{
  "EventInteractions": [
    {
      "interactionId": 1,
      "userId": 2,
      "eventId": 1,
      "action": "going",
      "createdAt": "2026-03-24 10:00:00"
    }
  ]
}
```

### `POST /api/events/interactions`

- Body:

```json
{ "eventId": 1, "action": "going|interested|not_going" }
```

- Re-posting same action removes then may reinsert depending on prior state.
- Success response:

```json
{ "EventInteractions": "Created Successfully" }
```

## Direct Messages

### `PUT /api/dms`

- Single message:

```json
{ "messageId": 1 }
```

- Chat with user:

```json
{ "userId": 1 }
```

- Success response for one message:

```json
{
  "DirectMessages": {
    "messageId": 1,
    "sender": {
      "userId": 1,
      "username": "alice"
    },
    "receiver": {
      "userId": 2,
      "username": "bob"
    },
    "body": "hi",
    "hasImage": false,
    "createdAt": "2026-03-24 10:00:00"
  }
}
```

- Success response for chat history: same object shape inside an array.

### `POST /api/dms` (multipart/form-data)

- Fields:
  - `userId` required
  - `body` required (`1..250`)
  - `image` optional
- Requires follow relationship in at least one direction.
- Success response is `200`, not `201`, and returns the inserted message id:

```json
{ "DirectMessages": 123 }
```

### `PATCH /api/dms` (multipart/form-data)

- Fields:
  - `messageId` required
  - `body` optional
  - `image` optional
- Sender only, within delete/edit time window.
- If no `body` and no new `image`, backend removes existing image.
- Success response:

```json
{ "DirectMessages": "Operation Completed Successfully" }
```

### `DELETE /api/dms`

- Body:

```json
{ "messageId": 1 }
```

- Sender only, within delete window.
- Success response:

```json
{ "DirectMessages": "Operation Completed Successfully" }
```

### `PUT /api/dms/images`

- Body:

```json
{ "messageId": 1 }
```

- Must be sender or receiver.
- Success response: raw image bytes with normal file response headers, not JSON.

## Posts

### `PUT /api/posts`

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

- Success response for one post:

```json
{
  "Posts": {
    "ID": 1,
    "UserID": 2,
    "GroupID": 0,
    "Header": "First post",
    "Body": "Hello world",
    "HasImage": true,
    "Privacy": 0,
    "CreatedAt": "2026-03-24 10:00:00",
    "Comment": [
      {
        "ID": 11,
        "PostID": 1,
        "UserID": 3,
        "Body": "nice",
        "HasImage": false,
        "TimeStamp": "2026-03-24 10:05:00",
        "Reactions": {
          "CommentID": 11,
          "Likes": 2,
          "DisLikes": 0
        }
      }
    ],
    "Reactions": {
      "PostID": 1,
      "Likes": 5,
      "DisLikes": 1
    },
    "SelectedUsersID": []
  }
}
```

- Feed, user, and group reads return the same post shape inside an array.

### `POST /api/posts` (multipart/form-data)

- Fields:
  - `header` required
  - `body` required
  - `privacy` optional `public|private|selected_users`
  - `groupId` optional
  - `selected_users` required when privacy is `selected_users` (comma-separated ids)
  - `image` optional
- If `privacy` omitted, backend uses user profile privacy.
- Success response is `200`, not `201`, and returns the inserted post id:

```json
{ "Posts": 123 }
```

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
- Success response:

```json
{ "Posts": "Operation Completed Successfully" }
```

### `DELETE /api/posts`

- Body:

```json
{ "postId": 1 }
```

- Non-group post: author only.
- Group post: author or group `owner|admin`.
- Success response:

```json
{ "Posts": "Operation Completed Successfully" }
```

### `PUT /api/posts/images`

- Body:

```json
{ "postId": 1 }
```

- Access follows post privacy/group/block rules.
- Success response: raw image bytes with normal file response headers, not JSON.

## Comments

### `PUT /api/comments`

- Body:

```json
{ "postId": 1 }
```

- Success response:

```json
{
  "Comments": [
    {
      "ID": 11,
      "PostID": 1,
      "UserID": 3,
      "Body": "nice",
      "HasImage": false,
      "TimeStamp": "2026-03-24 10:05:00",
      "Reactions": {
        "CommentID": 11,
        "Likes": 2,
        "DisLikes": 0
      }
    }
  ]
}
```

### `POST /api/comments` (multipart/form-data)

- Fields:
  - `postId` required
  - `body` required (`1..250`)
  - `image` optional
- Success response:

```json
{ "Comments": "Created Successfully" }
```

### `PATCH /api/comments`

- Body:

```json
{ "commentId": 1, "body": "string" }
```

- Comment author only.
- Current validation only rejects `body` length `> 50`.
- Success response:

```json
{ "Comments": "Operation Completed Successfully" }
```

### `DELETE /api/comments`

- Body:

```json
{ "commentId": 1 }
```

- Non-group post: comment author or post author.
- Group post: comment author, post author, or group `owner|admin`.
- Success response:

```json
{ "Comments": "Operation Completed Successfully" }
```

### `PUT /api/comments/images`

- Body:

```json
{ "commentId": 1 }
```

- Success response: raw image bytes with normal file response headers, not JSON.

## Reactions

### `PUT /api/reactions`

- Post:

```json
{ "postId": 1 }
```

- Comment:

```json
{ "commentId": 1 }
```

- Success response for post reactions:

```json
{
  "Reactions": {
    "PostID": 1,
    "Likes": 5,
    "DisLikes": 1
  }
}
```

- Success response for comment reactions:

```json
{
  "Reactions": {
    "CommentID": 11,
    "Likes": 2,
    "DisLikes": 0
  }
}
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

- Success response:

```json
{ "Reactions": "Created Successfully" }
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
- Success response:

```json
{ "Reports": "Created Successfully" }
```

## WebSocket

### `/api/ws`

- Auth via `session` cookie.
- The handler does not enforce a method; browser WebSocket clients open it with a normal WebSocket handshake (`GET` upgrade), for example `ws://localhost:9090/api/ws`.
- Successful connection upgrades to WebSocket, so there is no normal JSON response body.
- Server message shape after upgrade:

```json
{
  "category": "group|direct|notify-group|notify-follow|notify-event|control",
  "action": "new|modify|delete|close",
  "objectId": "123"
}
```

## Admin Routes

All admin routes are protected. Most are role-gated inside handlers.
The routed users endpoint is `/api/admin/users -> controlUsers` (the legacy `administrator/users` package is not wired in `routes.go`).

### `PUT /api/admin/reports`

- Body:

```json
{ "reportId": 0 }
```

- Moderator+: allowed.
- Moderator can only access report types `posts` and `post_comments`.
- Success response for one report:

```json
{
  "Reports": {
    "reportId": 1,
    "content": "spam",
    "objectId": 10,
    "objectType": "posts",
    "reporterId": 2,
    "createdAt": "2026-03-24 10:00:00"
  }
}
```

- List reads return the same object shape inside an array.

### `PUT /api/admin/maintenance`

- Any authenticated user can query when maintenance middleware allows request.
- Response includes current mode.
- Success response:

```json
{
  "Maintenance": {
    "maintenance": false
  }
}
```

### `POST /api/admin/maintenance`

- Body:

```json
{ "mode": true }
```

- Owner only.
- Success response:

```json
{ "Maintenance": "Operation Completed Successfully" }
```

### `PUT /api/admin/messages`

- Body:

```json
{ "messageId": 1, "groups": true, "reportId": 1, "note": "string" }
```

- Admin only.
- `groups=true` fetches group message; else direct message.
- Success response when `groups=true`:

```json
{
  "Admin-Messages": {
    "messageId": 1,
    "groupId": 1,
    "userId": 2,
    "body": "hello team",
    "image": {
      "Data": null,
      "Name": "photo.png",
      "Type": "image/png",
      "Size": 12345
    },
    "timestamp": "2026-03-24 10:00:00"
  }
}
```

- Success response when `groups=false`:

```json
{
  "Admin-Messages": {
    "messageId": 1,
    "sender": {
      "userId": 1,
      "username": "alice"
    },
    "receiver": {
      "userId": 2,
      "username": "bob"
    },
    "body": "hi",
    "image": "photo.png",
    "createdAt": "2026-03-24 10:00:00"
  }
}
```

### `PUT /api/admin/images`

- Body:

```json
{ "imageId": "filename.ext", "reportId": 1, "note": "string" }
```

- Admin only.
- Response key used for JSON errors is `AdminImages`.
- Success response: raw image bytes with normal file response headers, not JSON.

### `PUT /api/admin/logs`

- Body:

```json
{ "logId": 0 }
```

- Admin only.
- Success response for one log:

```json
{
  "Logs": {
    "logId": 1,
    "level": "INFO",
    "userId": 1,
    "method": "PUT",
    "url": "/api/posts",
    "headers": "{}",
    "body": "{}",
    "response": "{}",
    "note": "",
    "createdAt": "2026-03-24 10:00:00"
  }
}
```

- List reads return the same object shape inside an array.

### `/api/admin/users`

- Requires role not equal to plain `user`.

#### `PUT`

- Body:

```json
{ "userId": 0 }
```

- `userId=0` returns all users.
- Success response for one user:

```json
{
  "Admin-Users": {
    "ID": 1,
    "Role": "user",
    "Username": "alice",
    "FirstName": "Alice",
    "LastName": "Doe",
    "DateOfBirth": "1999-01-01",
    "Gender": "female",
    "Email": "alice@example.com",
    "CreatedAt": "2026-03-24 10:00:00",
    "Avatar": "avatar.png",
    "Nickname": "ali",
    "Bio": "hello",
    "Privacy": 0
  }
}
```

- `userId=0` returns an array of simpler user objects:

```json
{
  "Admin-Users": [
    {
      "ID": 1,
      "Username": "alice",
      "Role": "user"
    }
  ]
}
```

#### `PATCH`

- Body:

```json
{ "userId": 1, "role": "owner|admin|moderator|user" }
```

- Admin+ only.
- Cannot target owner.
- Admin cannot assign `owner` or `admin`.
- Success response:

```json
{ "Admin-Users": "Operation Completed Successfully" }
```

#### `POST` (ban/unban toggle)

- Body:

```json
{ "userId": 1, "expiry": "2026-02-26T15:04:05Z" }
```

- `expiry` optional, must be future when provided.
- Moderator cannot ban/unban.
- Success status is `201` for both ban and unban operations.
- Success response:

```json
{ "Admin-Users": "Created Successfully" }
```

#### `DELETE`

- Body:

```json
{ "userId": 1 }
```

- Moderator forbidden.
- Cannot delete owner (`400` invalid request in current implementation).
- Success response:

```json
{ "Admin-Users": "Operation Completed Successfully" }
```

### `/api/admin/posts`

- Requires role not `user`.

#### `PUT`

- Body:

```json
{ "reportId": 0, "postId": 1, "reason": "string" }
```

- Must include `postId` and either `reportId` or `reason`.
- Success response:

```json
{
  "Admin-Posts": {
    "ID": 1,
    "UserID": 2,
    "GroupID": 0,
    "Header": "First post",
    "Body": "Hello world",
    "Image": "photo.png",
    "Privacy": 0,
    "CreatedAt": "2026-03-24 10:00:00",
    "Comment": null,
    "Reactions": {
      "PostID": 0,
      "Likes": 0,
      "DisLikes": 0
    },
    "SelectedUsersID": null
  }
}
```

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
- Success response:

```json
{ "Admin-Posts": "Operation Completed Successfully" }
```

#### `DELETE`

- Body:

```json
{ "reportId": 0, "postId": 1, "reason": "string" }
```

- Must include `postId` and either `reportId` or `reason`.
- Non-admin cannot moderate group posts.
- Success response:

```json
{ "Admin-Posts": "Operation Completed Successfully" }
```

### `/api/admin/comments`

- Requires role not `user`.

#### `PUT`

- Body:

```json
{ "reportId": 0, "commentId": 1, "reason": "string" }
```

- Must include `commentId` and either `reportId` or `reason`.
- Success response:

```json
{
  "Admin-Comments": {
    "ID": 11,
    "PostID": 1,
    "UserID": 3,
    "Body": "nice",
    "Image": "comment.png",
    "TimeStamp": "2026-03-24 10:05:00",
    "Reactions": {
      "CommentID": 0,
      "Likes": 0,
      "DisLikes": 0
    }
  }
}
```

#### `PATCH`

- Body:

```json
{ "reportId": 1, "comment": { "commentId": 1, "body": "string" } }
```

- Requires `reportId`.
- Non-admin cannot moderate comments under group posts.
- Rejects body length `> 50`.
- Success response:

```json
{ "Admin-Comments": "Operation Completed Successfully" }
```

#### `DELETE`

- Body:

```json
{ "reportId": 0, "commentId": 1, "reason": "string" }
```

- Must include `commentId` and either `reportId` or `reason`.
- Success response:

```json
{ "Admin-Comments": "Operation Completed Successfully" }
```

### `/api/admin/config` (admin+)

#### `PUT`

- No body required.
- Returns:

```json
{
  "Config": {
    "maxFileSize": 2000000,
    "timeToCleanLogs": 1,
    "timeToDeleteMessage": 1,
    "logsLifeSpan": 23,
    "numberOfMaxLogs": 2000
  }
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
- Success response:

```json
{ "Config": "Operation Completed Successfully" }
```
