# BetterTrello Frontend

React-based frontend for the BetterTrello project management application.

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm start
```

The app will run at http://localhost:3000

## Features

- User authentication (login/register)
- Dashboard with workspaces and boards overview
- Workspace management with member support
- Kanban boards with drag-and-drop
- Cards with labels, comments, and assignees
- User settings and profile management
- Admin panel for user management (admin role)

## Tech Stack

- React 18
- React Router v6
- Axios for API calls
- react-beautiful-dnd for drag-and-drop

## Default Admin Account

After running `npm run seed:admin` in the backend:
- Email: admin@bettertrello.com
- Password: admin123
