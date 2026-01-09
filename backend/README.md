# BetterTrello Backend API

A RESTful API for project management, built with Express.js and MongoDB.

## Quick Start

```bash
# Install dependencies
npm install

# Seed admin user (optional)
npm run seed:admin
# Admin: admin@bettertrello.com / admin123

# Start development server
npm run dev
```

## Environment Variables

Copy `.env.example` to `.env` and configure:

- `PORT` - Server port (default: 5000)
- `MONGODB_URI` - MongoDB connection string
- `DB_NAME` - Database name (default: bettertrello)
- `JWT_SECRET` - Secret key for JWT tokens
- `JWT_EXPIRE` - Token expiration (default: 7d)

## User Roles

- `user` - Basic user, can view and interact with assigned content
- `projectmanager` - Can create workspaces, boards, lists, cards
- `admin` - Full access including user management

## API Endpoints

### Auth
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login user

### Users
- `GET /api/users/profile` - Get profile
- `PUT /api/users/profile` - Update profile
- `PUT /api/users/password` - Change password
- `DELETE /api/users/account` - Delete account

### Workspaces
- `POST /api/workspaces` - Create workspace
- `GET /api/workspaces` - List workspaces (paginated)
- `GET /api/workspaces/:id` - Get workspace
- `PUT /api/workspaces/:id` - Update workspace
- `DELETE /api/workspaces/:id` - Delete workspace
- `POST /api/workspaces/:id/members` - Add member
- `DELETE /api/workspaces/:id/members/:userId` - Remove member

### Boards
- `POST /api/boards` - Create board
- `GET /api/boards` - List boards (paginated)
- `GET /api/boards/:id` - Get board
- `PUT /api/boards/:id` - Update board
- `DELETE /api/boards/:id` - Delete board

### Lists
- `POST /api/lists` - Create list
- `GET /api/lists/board/:boardId` - Get lists by board
- `PUT /api/lists/board/:boardId/reorder` - Reorder lists
- `GET /api/lists/:id` - Get list
- `PUT /api/lists/:id` - Update list
- `DELETE /api/lists/:id` - Delete list

### Cards
- `POST /api/cards` - Create card
- `GET /api/cards/list/:listId` - Get cards by list (paginated)
- `PUT /api/cards/list/:listId/reorder` - Reorder cards
- `GET /api/cards/:id` - Get card
- `PUT /api/cards/:id` - Update card
- `PUT /api/cards/:id/move` - Move card to another list
- `DELETE /api/cards/:id` - Delete card
- `POST /api/cards/:id/assignees` - Assign user
- `DELETE /api/cards/:id/assignees/:userId` - Unassign user
- `POST /api/cards/:cardId/labels/:labelId` - Apply label
- `DELETE /api/cards/:cardId/labels/:labelId` - Remove label

### Comments
- `POST /api/comments` - Create comment
- `GET /api/comments/card/:cardId` - Get comments by card
- `PUT /api/comments/:id` - Update comment
- `DELETE /api/comments/:id` - Delete comment

### Labels
- `POST /api/labels` - Create label
- `GET /api/labels/board/:boardId` - Get labels by board
- `PUT /api/labels/:id` - Update label
- `DELETE /api/labels/:id` - Delete label

### Admin (admin role required)
- `GET /api/admin/users` - List all users (paginated)
- `PUT /api/admin/users/:id/role` - Update user role
- `DELETE /api/admin/users/:id` - Delete user
- `GET /api/admin/stats` - Get system stats

## Testing

```bash
npm test
```
