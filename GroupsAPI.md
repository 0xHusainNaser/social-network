# 📘 Groups & Chat API Documentation

This document describes how to interact with the Groups, Members, and Chats endpoints.  
All requests assume a base path such as `/api` and use JSON unless explicitly stated otherwise.

---

## 📌 `/api/groups`

### **GET** — Retrieve group information

The behavior of this endpoint depends on the request body.

#### Retrieve all groups
```json
{}
```

#### Retrieve a group by its ID
```json
{
  "groupId": 1
}
```

#### Retrieve all groups created by a specific user
```json
{
  "ownerId": 1
}
```

---

### **POST** — Create a new group
```json
{
  "title": "string",
  "description": "string"
}
```

**Requirements**
- `title` is required
- `description` is required

---

### **PATCH** — Update a group
```json
{
  "groupId": 1,
  "title": "string",
  "description": "string"
}
```

**Requirements**
- Must be the **group owner or an admin**
- `groupId` is required
- At least one of `title` or `description` must be provided

---

### **DELETE** — Delete groups

#### Delete a group by ID
```json
{
  "groupId": 1
}
```

**Requirements**
- Must be the **group owner**

#### Delete all groups created by a specific user
```json
{
  "ownerId": 1
}
```

---

## 👥 `/api/members`

### **GET** — Retrieve membership data

#### Retrieve information about a specific group member
```json
{
  "groupId": 1,
  "userId": 1
}
```

**Requirements**
- Requesting user must be **a member of the group**

---

#### Retrieve all members of a group
```json
{
  "groupId": 1
}
```

**Requirements**
- Requesting user must be **a member of the group**

---

#### Retrieve all groups a user belongs to
```json
{
  "userId": 1
}
```

**Requirements**
- `userId` must belong to the **authenticated user**

---

#### Retrieve all groups for the authenticated user
```json
{}
```

---

### **POST** — Request to join a group or invite a user
```json
{
  "groupId": 1,
  "userId": 1
}
```

**Behavior**
- If `userId` equals the authenticated user → join request
- If `userId` refers to another user → invitation
- If `userId` is omitted → treated as a self join request

**Requirements**
- `groupId` is required
- Inviting another user requires the requester to be **a group member**

---

### **PATCH** — Update a member’s role
```json
{
  "groupId": 1,
  "user": 1,
  "role": "admin"
}
```

**Requirements**
- Must be an **admin or the group owner**
- `role` must be one of:
  - `"admin"`
  - `"member"`

---

### **DELETE** — Remove a member from a group
```json
{
  "groupId": 1,
  "user": 1
}
```

**Requirements**
- Must be an **admin or the group owner**
- The **group owner cannot be removed**

---

## 💬 `/api/chats`

### **GET** — Retrieve chat messages

#### Retrieve a specific message
```json
{
  "messageId": 1,
  "groupId": 1
}
```

**Requirements**
- Requesting user must be **a member of the group**

---

#### Retrieve all messages in a group
```json
{
  "groupId": 1
}
```

**Requirements**
- Requesting user must be **a member of the group**

---

### **POST** — Send a message
> ⚠️ This endpoint **must use `multipart/form-data`**, not JSON.

```
groupId: 1
body: "string"
image: <file>
```

**Requirements**
- Requesting user must be **a member of the group**
- `groupId` and `body` are required
- `image` is optional

---

### **DELETE** — Delete messages

#### Delete a specific message
```json
{
  "messageId": 1
}
```

**Requirements**
- Must be the **message sender within the allowed time window**
- Or an **admin or the group owner**

---

#### Delete all messages in a group
```json
{
  "groupId": 1
}
```

**Requirements**
- Must be the **group owner**

---
