# Quick Start Guide - Weekend Planning Backend

## Prerequisites

- Node.js v16+ 
- npm v8+
- MongoDB Atlas account
- Firebase account (optional)
- Cloudinary account

## Step 1: Install Dependencies

```bash
cd backend
npm install
```

## Step 2: Setup Environment Variables

```bash
cp .env.example .env
```

Edit `.env` and add your credentials:

```env
# Server
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:3000

# MongoDB
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/weekend-planning

# JWT
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_REFRESH_SECRET=your_super_secret_refresh_key_change_this_in_production

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Email
EMAIL_SERVICE=gmail
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_password
```

## Step 3: Setup MongoDB

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free account
3. Create a cluster
4. Get your connection string
5. Add your IP to whitelist
6. Copy connection string to `.env`

## Step 4: Setup Firebase (Optional)

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create new project
3. Go to Project Settings → Service Accounts
4. Generate new private key
5. Save as `firebase-service-account.json` in backend root
6. Copy project ID to `.env`

## Step 5: Setup Cloudinary

1. Go to [Cloudinary](https://cloudinary.com)
2. Sign up for free account
3. Go to Dashboard
4. Copy Cloud Name, API Key, and API Secret
5. Add to `.env`

## Step 6: Start the Server

```bash
npm run dev
```

Server will start at: `http://localhost:5000`

## Testing the API

### 1. Test Health Endpoint
```bash
curl http://localhost:3000/health
```

### 2. Register a User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "SecurePass123",
    "confirmPassword": "SecurePass123"
  }'
```

### 3. Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePass123"
  }'
```

### 4. Get Profile (with token)
```bash
curl http://localhost:5000/api/auth/profile \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Database Collections

The following collections will be created automatically:

- `users` - User accounts
- `groups` - Planning groups
- `events` - Group events
- `polls` - Group polls
- `messages` - Chat messages
- `notifications` - User notifications
- `activities` - Available activities
- `feedback` - User feedback
- `reports` - Moderation reports

## Project Structure Overview

```
backend/
├── src/
│   ├── config/          # Database, Firebase, Socket configs
│   ├── controllers/     # Request handlers (10 files)
│   ├── middleware/      # Auth, validation, error handling
│   ├── models/          # MongoDB schemas (9 models)
│   ├── routes/          # API routes (10 route files)
│   ├── services/        # Business logic & algorithms
│   │   ├── recommendationService.js    # Graph-based recommendations
│   │   ├── schedulingService.js       # Greedy scheduling algorithm
│   │   ├── notificationService.js     # Notification handling
│   │   └── socialGraphService.js      # Social network analysis
│   ├── sockets/         # WebSocket setup
│   ├── utils/           # Helper functions
│   ├── app.js           # Express app setup
│   └── server.js        # Server entry point
├── package.json
├── .env.example
├── .gitignore
├── README.md
└── API_DOCUMENTATION.md
```

## Key Features Implemented

### ✅ Authentication System
- User registration & login
- JWT token generation
- OTP verification
- Password reset functionality
- Session handling

### ✅ User Management
- Profile management
- Friend system (add/remove friends)
- Follow system
- User search
- Friend recommendations using graph algorithms

### ✅ Group Scheduling
- Create & manage groups
- Invite & remove members
- Shared availability calculation
- Greedy scheduling algorithm for optimal meeting times

### ✅ Activity Suggestions
- Graph-based recommendation engine
- Location-based nearby activities
- Trending activities
- Activity reviews & ratings

### ✅ Polls & Voting
- Create polls with multiple options
- Real-time voting via Socket.io
- Poll expiration & status management
- Vote analytics

### ✅ Real-time Chat
- Group chat messaging
- Direct messages
- Media sharing support
- Typing indicators
- Emoji reactions
- Message editing & deletion

### ✅ Notifications
- Push notifications
- Email notifications
- In-app notifications
- Unread count tracking

### ✅ Social Features
- Social graph using graph theory
- Community discovery with BFS/DFS
- Mutual connection finding
- Friend recommendation engine

### ✅ Admin Dashboard
- Platform analytics
- User management
- Report moderation
- Feedback management
- User engagement tracking

## Common Commands

```bash
# Start development server with auto-reload
npm run dev

# Start production server
npm start

# Run linter
npm run lint

# Run tests
npm test
```

## Troubleshooting

### MongoDB Connection Error
- Check MongoDB Atlas connection string
- Ensure your IP is whitelisted
- Verify credentials in `.env`

### Firebase Initialization Error
- Ensure `firebase-service-account.json` exists
- Check FIREBASE_PROJECT_ID in `.env`
- Firebase is optional, app works without it

### Email Not Sending
- Enable "Less secure apps" for Gmail
- Use app-specific password for Gmail
- Check EMAIL_USER and EMAIL_PASSWORD

### Cloudinary Upload Error
- Verify CLOUDINARY_API_KEY and API_SECRET
- Check CLOUDINARY_CLOUD_NAME
- Ensure Multer middleware is properly configured

## Performance Tips

1. **Database Indexing**: Already configured for common queries
2. **Pagination**: Use limit & page parameters
3. **Caching**: Implement Redis for session caching
4. **Rate Limiting**: Already implemented for sensitive endpoints
5. **Real-time**: Socket.io reduces HTTP polling

## Security Checklist

- ✅ Passwords hashed with bcrypt
- ✅ JWT authentication implemented
- ✅ Rate limiting enabled
- ✅ CORS configured
- ✅ Input validation & sanitization
- ✅ Helmet headers for security
- ✅ Environment variables for secrets
- ✅ Role-based access control

## Next Steps

1. **Frontend Setup**: Connect React/Vue frontend
2. **Testing**: Write unit & integration tests
3. **Deployment**: Deploy to production server
4. **Monitoring**: Setup error tracking (Sentry)
5. **Optimization**: Implement caching strategies

## Support & Documentation

- Full API Documentation: See [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)
- README: See [README.md](./README.md)
- Backend Architecture: Production-ready MVC architecture
- Code Quality: Follows ES6+ best practices

## Production Deployment

Before deploying to production:

1. Set `NODE_ENV=production` in `.env`
2. Use strong JWT secrets
3. Enable HTTPS
4. Setup proper error logging
5. Configure MongoDB replica sets
6. Use PM2 for process management
7. Setup monitoring & alerts
8. Enable backups

```bash
# Using PM2
pm2 start src/server.js --name "weekend-planning"
pm2 startup
pm2 save
```

---

**🎉 You're all set! The backend is now running.**

Visit `http://localhost:5000/health` to verify the server is running.

For API endpoints, refer to [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)
