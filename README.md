# Weekend Planning Backend

> A production-ready, scalable backend for the Weekend Planning social platform built with Node.js, Express, MongoDB, and real-time Socket.io

## Features

### Core Features
- **Authentication System**: JWT, Firebase auth, OTP verification, email verification
- **User Management**: Profile management, friend system, follow system, user search
- **Group Scheduling**: Create groups, manage members, schedule availability
- **Activity Suggestions**: AI-powered recommendations using graph algorithms
- **Polls & Voting**: Real-time voting system with Socket.io
- **Real-time Chat**: Group chat and direct messaging with WebSockets
- **Notifications**: Push notifications, email alerts, in-app notifications
- **Social Features**: Friend recommendations, community discovery using graph theory
- **Admin Dashboard**: User management, analytics, reporting

### Technology Stack
- **Framework**: Node.js + Express.js
- **Database**: MongoDB with Mongoose
- **Real-time**: Socket.io (WebSocket)
- **Authentication**: JWT + Firebase
- **File Storage**: Cloudinary
- **Email**: Nodemailer
- **Security**: Helmet, CORS, Rate limiting, bcrypt

### Advanced Features
- **Greedy Scheduling Algorithm**: Find optimal meeting times
- **Graph Data Structures**: Recommendation engine, social graph analysis
- **Real-time Updates**: Live voting, message delivery, online status
- **Scalable Architecture**: Modular, service-based architecture

## Project Structure

```
backend/
├── src/
│   ├── config/           # Database, Firebase, Cloudinary configs
│   ├── controllers/      # Request handlers
│   ├── middleware/       # Auth, validation, error handling
│   ├── models/          # MongoDB schemas
│   ├── routes/          # API routes
│   ├── services/        # Business logic, algorithms
│   ├── sockets/         # Socket.io setup
│   ├── utils/           # Helper functions
│   ├── app.js           # Express app
│   └── server.js        # Entry point
├── package.json
├── .env.example
└── README.md
```

## Installation

1. **Clone the repository**
   ```bash
   git clone <repo-url>
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Setup environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Configure MongoDB**
   - Create a MongoDB Atlas account
   - Get your connection string
   - Add it to `.env` as `MONGODB_URI`

5. **Setup Firebase**
   - Create Firebase project
   - Download service account key
   - Save as `firebase-service-account.json`
   - Add credentials to `.env`

6. **Setup Cloudinary**
   - Create Cloudinary account
   - Get API credentials
   - Add to `.env`

## Running the Server

### Development
```bash
npm run dev
```

### Production
```bash
npm start
```

The server will start on `http://localhost:5000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/verify-otp` - Verify OTP
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password
- `GET /api/auth/profile` - Get user profile

### Users
- `GET /api/users/search` - Search users
- `GET /api/users/:userId` - Get user by ID
- `PATCH /api/users/profile` - Update profile
- `POST /api/users/profile/image` - Upload profile image
- `POST /api/users/friends/add` - Add friend
- `GET /api/users/friends` - Get friends list
- `GET /api/users/suggested-friends` - Get friend suggestions

### Groups
- `POST /api/groups` - Create group
- `GET /api/groups/:groupId` - Get group details
- `PATCH /api/groups/:groupId` - Update group
- `POST /api/groups/:groupId/join` - Join group
- `POST /api/groups/:groupId/invite` - Invite member
- `DELETE /api/groups/:groupId/member/:memberId` - Remove member

### Events
- `POST /api/events` - Create event
- `GET /api/events/:eventId` - Get event details
- `POST /api/events/:eventId/rsvp` - RSVP to event
- `GET /api/events/group/:groupId` - Get group events
- `GET /api/events/user/my-events` - Get user's events

### Polls
- `POST /api/polls` - Create poll
- `GET /api/polls/:pollId` - Get poll details
- `POST /api/polls/:pollId/vote` - Vote on poll
- `GET /api/polls/group/:groupId` - Get group polls

### Activities
- `GET /api/activities/recommended` - Get recommendations
- `GET /api/activities/trending` - Get trending activities
- `GET /api/activities/nearby` - Get nearby activities
- `GET /api/activities/search` - Search activities
- `POST /api/activities/:activityId/review` - Add review

### Chat
- `POST /api/chat/messages` - Send message
- `GET /api/chat/messages/group/:groupId` - Get group messages
- `GET /api/chat/messages/direct/:userId` - Get direct messages
- `POST /api/chat/messages/:messageId/reaction` - Add emoji reaction

### Notifications
- `GET /api/notifications` - Get notifications
- `POST /api/notifications/mark-read` - Mark as read
- `GET /api/notifications/unread/count` - Get unread count

### Social
- `GET /api/social/network/stats` - Get network statistics
- `GET /api/social/communities/discover` - Discover communities
- `GET /api/social/communities/similar` - Find similar communities

### Calendar
- `GET /api/calendar/availability/group` - Get group availability
- `GET /api/calendar/optimize/:groupId` - Get optimal meeting times
- `POST /api/calendar/conflicts/detect` - Detect conflicts

### Admin
- `GET /api/admin/stats/platform` - Platform analytics
- `GET /api/admin/users` - Get all users
- `POST /api/admin/users/:userId/ban` - Ban user
- `GET /api/admin/reports` - Get reports
- `PATCH /api/admin/reports/:reportId` - Resolve report

## Socket.io Events

### Connection
```javascript
// Connect
io.emit('connection')

// Events
socket.on('joinGroup', (groupId) => {})
socket.on('sendGroupMessage', (data) => {})
socket.on('typing', (data) => {})
socket.on('voteUpdated', (data) => {})
socket.on('userOnline', (userId) => {})
```

## Authentication

The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer YOUR_JWT_TOKEN
```

## Error Handling

All errors follow a consistent format:

```json
{
  "success": false,
  "message": "Error description"
}
```

## Database Models

- **User**: User accounts and profiles
- **Group**: Planning groups
- **Event**: Group events/activities
- **Poll**: Group polls/voting
- **Message**: Chat messages
- **Notification**: User notifications
- **Activity**: Available activities/venues
- **Feedback**: User feedback
- **Report**: Content moderation reports

## Algorithms & Data Structures

### Greedy Scheduling Algorithm
- Finds optimal meeting times for groups
- Minimizes scheduling conflicts
- O(n) time complexity

### Social Graph (Graph Theory)
- BFS for friend recommendations
- DFS for community discovery
- Connection strength calculation
- Community detection

### Recommendation Engine
- Interest-based matching
- Location-based suggestions
- Popularity ranking
- Graph-based filtering

## Security Features

- Password hashing with bcrypt
- JWT token authentication
- Rate limiting
- CORS protection
- Helmet headers
- Input validation & sanitization
- SQL injection prevention
- XSS protection

## Performance Optimization

- Database indexing
- Pagination
- Caching strategies
- Efficient queries
- Real-time updates via Socket.io
- CDN integration (Cloudinary)

## Deployment

### Using PM2
```bash
npm install -g pm2
pm2 start src/server.js --name "weekend-planning"
pm2 save
pm2 startup
```

### Using Docker
```dockerfile
FROM node:16
WORKDIR /app
COPY package.json .
RUN npm install
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

### Cloud Platforms
- Heroku
- Railway
- Render
- AWS EC2
- DigitalOcean
- Google Cloud

## Environment Variables

See `.env.example` for all required environment variables.

## Testing

```bash
npm test
```

## Contributing

1. Create a feature branch
2. Make changes
3. Submit pull request
4. Code review

## License

MIT

## Support

For issues and questions, please create an issue in the repository.

## Author

Weekend Planning Team

---

**Made with ❤️ for social event planning**
