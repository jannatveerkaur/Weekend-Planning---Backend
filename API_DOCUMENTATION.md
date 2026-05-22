# API Documentation - Weekend Planning Backend

## Base URL
```
http://localhost:5000/api
```

## Authentication
All protected endpoints require a Bearer token in the Authorization header:
```
Authorization: Bearer YOUR_JWT_TOKEN
```

---

## Auth Endpoints

### Register User
```http
POST /auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123",
  "confirmPassword": "SecurePass123"
}

Response: 201
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "id": "userId",
      "name": "John Doe",
      "email": "john@example.com"
    }
  }
}
```

### Login User
```http
POST /auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "SecurePass123"
}

Response: 200
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
    "user": { ... }
  }
}
```

### Verify OTP
```http
POST /auth/verify-otp
Content-Type: application/json

{
  "email": "john@example.com",
  "otpCode": "123456"
}

Response: 200
```

### Forgot Password
```http
POST /auth/forgot-password
Content-Type: application/json

{
  "email": "john@example.com"
}

Response: 200
```

### Reset Password
```http
POST /auth/reset-password
Content-Type: application/json

{
  "resetToken": "token",
  "password": "NewPassword123",
  "confirmPassword": "NewPassword123"
}

Response: 200
```

### Get Profile
```http
GET /auth/profile
Authorization: Bearer TOKEN

Response: 200
{
  "success": true,
  "message": "Profile retrieved successfully",
  "data": { ... user data ... }
}
```

---

## User Endpoints

### Update Profile
```http
PATCH /users/profile
Authorization: Bearer TOKEN
Content-Type: application/json

{
  "name": "Jane Doe",
  "bio": "Love traveling!",
  "interests": ["travel", "food", "music"],
  "location": { "type": "Point", "coordinates": [73.8567, 18.5204] },
  "locationName": "Mumbai, India"
}

Response: 200
```

### Upload Profile Image
```http
POST /users/profile/image
Authorization: Bearer TOKEN
Content-Type: multipart/form-data

file: <image_file>

Response: 200
{
  "success": true,
  "message": "Profile image uploaded successfully",
  "data": {
    "profileImage": "https://cloudinary-url.jpg"
  }
}
```

### Search Users
```http
GET /users/search?query=john&page=1&limit=10
Authorization: Bearer TOKEN

Response: 200
{
  "success": true,
  "message": "Users found",
  "data": [ ... users ... ],
  "pagination": { page, limit, total, pages }
}
```

### Get User By ID
```http
GET /users/:userId
Authorization: Bearer TOKEN

Response: 200
```

### Add Friend
```http
POST /users/friends/add
Authorization: Bearer TOKEN
Content-Type: application/json

{
  "friendId": "userId"
}

Response: 200
```

### Get Friends List
```http
GET /users/friends?page=1&limit=10
Authorization: Bearer TOKEN

Response: 200
{
  "success": true,
  "data": [ ... friends ... ],
  "pagination": { ... }
}
```

### Get Suggested Friends
```http
GET /users/suggested-friends
Authorization: Bearer TOKEN

Response: 200
```

### Follow User
```http
POST /users/:userId/follow
Authorization: Bearer TOKEN

Response: 200
```

---

## Group Endpoints

### Create Group
```http
POST /groups
Authorization: Bearer TOKEN
Content-Type: application/json

{
  "name": "Weekend Warriors",
  "description": "Friends planning weekend adventures",
  "theme": "adventure",
  "category": "friends",
  "isPrivate": false,
  "maxMembers": 50
}

Response: 201
{
  "success": true,
  "data": { ... group data ... }
}
```

### Get Group by ID
```http
GET /groups/:groupId
Authorization: Bearer TOKEN

Response: 200
```

### Update Group
```http
PATCH /groups/:groupId
Authorization: Bearer TOKEN
Content-Type: application/json

{
  "name": "Updated Name",
  "description": "Updated description",
  "theme": "relaxation"
}

Response: 200
```

### Join Group
```http
POST /groups/:groupId/join
Authorization: Bearer TOKEN
Content-Type: application/json

{
  "invitationCode": "ABC123XY"
}

Response: 200
```

### Leave Group
```http
POST /groups/:groupId/leave
Authorization: Bearer TOKEN

Response: 200
```

### Invite Member
```http
POST /groups/:groupId/invite
Authorization: Bearer TOKEN
Content-Type: application/json

{
  "userId": "memberId"
}

Response: 200
```

### Remove Member
```http
DELETE /groups/:groupId/member/:memberId
Authorization: Bearer TOKEN

Response: 200
```

### Get User's Groups
```http
GET /groups/user/my-groups?page=1&limit=10
Authorization: Bearer TOKEN

Response: 200
```

### Search Groups
```http
GET /groups/search?query=warriors&category=friends&page=1&limit=10
Authorization: Bearer TOKEN

Response: 200
```

---

## Event Endpoints

### Create Event
```http
POST /events
Authorization: Bearer TOKEN
Content-Type: application/json

{
  "title": "Movie Night",
  "description": "Let's watch a movie together",
  "groupId": "groupId",
  "startTime": "2024-05-25T19:00:00Z",
  "endTime": "2024-05-25T21:00:00Z",
  "location": "PVR Cinemas, Mumbai",
  "activity": "movie",
  "cost": 300
}

Response: 201
```

### Get Event by ID
```http
GET /events/:eventId
Authorization: Bearer TOKEN

Response: 200
```

### Update Event
```http
PATCH /events/:eventId
Authorization: Bearer TOKEN
Content-Type: application/json

{
  "title": "Updated Title",
  "startTime": "2024-05-25T20:00:00Z"
}

Response: 200
```

### RSVP to Event
```http
POST /events/:eventId/rsvp
Authorization: Bearer TOKEN
Content-Type: application/json

{
  "status": "going"
}

Response: 200
```

### Get Group Events
```http
GET /events/group/:groupId?page=1&limit=10
Authorization: Bearer TOKEN

Response: 200
```

### Get User's Events
```http
GET /events/user/my-events?page=1&limit=10
Authorization: Bearer TOKEN

Response: 200
```

---

## Poll Endpoints

### Create Poll
```http
POST /polls
Authorization: Bearer TOKEN
Content-Type: application/json

{
  "title": "Where should we eat?",
  "description": "Pick your favorite restaurant",
  "groupId": "groupId",
  "pollType": "activity",
  "options": [
    { "text": "Pizza Place" },
    { "text": "Sushi Bar" },
    { "text": "Burger Joint" }
  ],
  "expiresAt": "2024-05-25T20:00:00Z",
  "isMultipleChoice": false
}

Response: 201
```

### Get Poll by ID
```http
GET /polls/:pollId
Authorization: Bearer TOKEN

Response: 200
```

### Vote on Poll
```http
POST /polls/:pollId/vote
Authorization: Bearer TOKEN
Content-Type: application/json

{
  "optionIds": ["optionId1", "optionId2"]
}

Response: 200
```

### Get Group Polls
```http
GET /polls/group/:groupId?page=1&limit=10
Authorization: Bearer TOKEN

Response: 200
```

### Close Poll
```http
PATCH /polls/:pollId/close
Authorization: Bearer TOKEN

Response: 200
```

---

## Activity Endpoints

### Get Recommended Activities
```http
GET /activities/recommended?limit=10
Authorization: Bearer TOKEN

Response: 200
```

### Get Trending Activities
```http
GET /activities/trending?limit=10

Response: 200
```

### Get Nearby Activities
```http
GET /activities/nearby?longitude=73.8567&latitude=18.5204&radius=5&limit=10

Response: 200
```

### Search Activities
```http
GET /activities/search?query=restaurant&category=restaurant&page=1&limit=10

Response: 200
```

### Add Review
```http
POST /activities/:activityId/review
Authorization: Bearer TOKEN
Content-Type: application/json

{
  "rating": 5,
  "comment": "Amazing place! Highly recommend."
}

Response: 200
```

---

## Chat Endpoints

### Send Message
```http
POST /chat/messages
Authorization: Bearer TOKEN
Content-Type: application/json

{
  "content": "Hey everyone!",
  "groupId": "groupId",
  "messageType": "text"
}

Response: 201
```

### Get Group Messages
```http
GET /chat/messages/group/:groupId?page=1&limit=50
Authorization: Bearer TOKEN

Response: 200
```

### Get Direct Messages
```http
GET /chat/messages/direct/:userId?page=1&limit=50
Authorization: Bearer TOKEN

Response: 200
```

### Edit Message
```http
PATCH /chat/messages/:messageId
Authorization: Bearer TOKEN
Content-Type: application/json

{
  "content": "Edited message content"
}

Response: 200
```

### Add Reaction
```http
POST /chat/messages/:messageId/reaction
Authorization: Bearer TOKEN
Content-Type: application/json

{
  "emoji": "👍"
}

Response: 200
```

---

## Notification Endpoints

### Get Notifications
```http
GET /notifications?page=1&limit=20
Authorization: Bearer TOKEN

Response: 200
```

### Get Unread Count
```http
GET /notifications/unread/count
Authorization: Bearer TOKEN

Response: 200
{
  "success": true,
  "data": { "unreadCount": 5 }
}
```

### Mark as Read
```http
POST /notifications/mark-read
Authorization: Bearer TOKEN
Content-Type: application/json

{
  "notificationIds": ["notifId1", "notifId2"]
}

Response: 200
```

### Delete Notification
```http
DELETE /notifications/:notificationId
Authorization: Bearer TOKEN

Response: 200
```

---

## Social Endpoints

### Get Network Statistics
```http
GET /social/network/stats
Authorization: Bearer TOKEN

Response: 200
{
  "success": true,
  "data": {
    "directConnections": 25,
    "secondDegreeConnections": 150,
    "totalNetworkReach": 175,
    "communityCount": 5
  }
}
```

### Discover Communities
```http
GET /social/communities/discover?maxDistance=2
Authorization: Bearer TOKEN

Response: 200
```

### Find Similar Communities
```http
GET /social/communities/similar
Authorization: Bearer TOKEN

Response: 200
```

---

## Calendar Endpoints

### Get Group Availability
```http
GET /calendar/availability/group?groupId=groupId&dayOfWeek=Monday&slotDuration=60
Authorization: Bearer TOKEN

Response: 200
{
  "success": true,
  "data": {
    "day": "Monday",
    "slots": [
      { "start": "10:00", "end": "11:00" },
      { "start": "14:00", "end": "15:00" }
    ]
  }
}
```

### Optimize Meeting Time
```http
GET /calendar/optimize/:groupId
Authorization: Bearer TOKEN

Response: 200
```

### Detect Scheduling Conflicts
```http
POST /calendar/conflicts/detect
Authorization: Bearer TOKEN
Content-Type: application/json

{
  "groupId": "groupId",
  "proposedTime": {
    "date": "2024-05-25",
    "time": "19:00"
  }
}

Response: 200
```

---

## Admin Endpoints

### Get Platform Statistics
```http
GET /admin/stats/platform
Authorization: Bearer ADMIN_TOKEN

Response: 200
{
  "success": true,
  "data": {
    "totalUsers": 1000,
    "activeUsers": 750,
    "totalGroups": 250,
    "totalEvents": 1500
  }
}
```

### Get All Users
```http
GET /admin/users?page=1&limit=20&role=user&status=active
Authorization: Bearer ADMIN_TOKEN

Response: 200
```

### Ban User
```http
POST /admin/users/:userId/ban
Authorization: Bearer ADMIN_TOKEN
Content-Type: application/json

{
  "reason": "Violation of terms"
}

Response: 200
```

### Get Reports
```http
GET /admin/reports?page=1&limit=20&status=new
Authorization: Bearer ADMIN_TOKEN

Response: 200
```

### Resolve Report
```http
PATCH /admin/reports/:reportId
Authorization: Bearer ADMIN_TOKEN
Content-Type: application/json

{
  "action": "ban",
  "resolution": "User banned for harassment"
}

Response: 200
```

---

## Error Responses

All errors follow this format:

```json
{
  "success": false,
  "message": "Error description"
}
```

### Common Status Codes
- `200`: Success
- `201`: Created
- `400`: Bad Request
- `401`: Unauthorized
- `403`: Forbidden
- `404`: Not Found
- `429`: Too Many Requests
- `500`: Server Error

---

## Rate Limiting

- **General API**: 100 requests per 15 minutes
- **Authentication**: 5 requests per 15 minutes
- **Password Reset**: 3 requests per hour
- **Polling**: 30 requests per minute

---

## WebSocket Events (Socket.io)

### Events to Listen

```javascript
// Connection
socket.on('connection')

// User online/offline
socket.on('userOnline', { userId })
socket.on('userOffline', { userId })

// Group messages
socket.on('receiveGroupMessage', { messageId, sender, content, timestamp })

// Typing indicator
socket.on('typing', { userId, groupId, isTyping })

// Vote updates
socket.on('pollVoteUpdate', { pollId, options, totalVotes })

// RSVP updates
socket.on('eventRsvpUpdate', { eventId, userId, status })
```

### Emit Events

```javascript
// Join group
socket.emit('joinGroup', groupId)

// Send group message
socket.emit('sendGroupMessage', { groupId, content, messageType })

// Send direct message
socket.emit('sendDirectMessage', { recipientId, content })

// Typing indicator
socket.emit('typing', { groupId, isTyping })

// Vote update
socket.emit('voteUpdated', { groupId, pollId, options, totalVotes })
```

---

For more information, visit the README.md file.
