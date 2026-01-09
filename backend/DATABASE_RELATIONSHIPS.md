# Database Relationships - BetterTrello

## Overview
This document describes all database relationships implemented in the BetterTrello application.

---

## 1-to-1 Relationship (Un à Un)

### User ↔ Profile
Each user has exactly one profile containing extended information.

```javascript
// Profile Model
const profileSchema = new mongoose.Schema({
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true,
    unique: true  // Ensures 1-to-1 relationship
  },
  bio: String,
  phone: String,
  location: String,
  // ...
});
```

**Usage:**
```javascript
// Get user's profile
const profile = await Profile.findOne({ user: userId });

// Populate user in profile
const profile = await Profile.findOne({ user: userId }).populate('user');
```

---

## 1-to-Many Relationships (Un à Plusieurs)

### Example 1: User → Workspaces (Owner)
One user can own many workspaces.

```javascript
// Workspace Model
const workspaceSchema = new mongoose.Schema({
  owner: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  // ...
});
```

**Usage:**
```javascript
// Get all workspaces owned by a user
const workspaces = await Workspace.find({ owner: userId });

// Populate owner in workspace
const workspace = await Workspace.findById(id).populate('owner');
```

### Example 2: Workspace → Boards
One workspace contains many boards.

```javascript
// Board Model
const boardSchema = new mongoose.Schema({
  workspace: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Workspace', 
    required: true 
  },
  // ...
});
```

**Usage:**
```javascript
// Get all boards in a workspace
const boards = await Board.find({ workspace: workspaceId });

// Populate workspace in board
const board = await Board.findById(id).populate('workspace');
```

### Example 3: Board → Lists
One board contains many lists.

```javascript
// List Model
const listSchema = new mongoose.Schema({
  board: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Board', 
    required: true 
  },
  position: Number,
  // ...
});
```

### Example 4: List → Cards
One list contains many cards.

```javascript
// Card Model
const cardSchema = new mongoose.Schema({
  list: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'List', 
    required: true 
  },
  position: Number,
  // ...
});
```

### Example 5: Card → Comments
One card can have many comments.

```javascript
// Comment Model
const commentSchema = new mongoose.Schema({
  card: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Card', 
    required: true 
  },
  author: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  content: String,
  // ...
});
```

### Example 6: Board → Labels
One board can have many labels.

```javascript
// Label Model
const labelSchema = new mongoose.Schema({
  board: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Board', 
    required: true 
  },
  name: String,
  color: String,
});
```

---

## Many-to-Many Relationships (Plusieurs à Plusieurs)

### Example 1: Workspace ↔ Users (Members)
Many users can be members of many workspaces.

```javascript
// Workspace Model
const workspaceSchema = new mongoose.Schema({
  members: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  }],
  // ...
});
```

**Usage:**
```javascript
// Add member to workspace
workspace.members.push(userId);
await workspace.save();

// Get workspace with populated members
const workspace = await Workspace.findById(id).populate('members');

// Find all workspaces where user is a member
const workspaces = await Workspace.find({ members: userId });
```

### Example 2: Card ↔ Users (Assignees)
Many users can be assigned to many cards.

```javascript
// Card Model
const cardSchema = new mongoose.Schema({
  assignees: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  }],
  // ...
});
```

**Usage:**
```javascript
// Assign user to card
card.assignees.push(userId);
await card.save();

// Get card with populated assignees
const card = await Card.findById(id).populate('assignees');

// Find all cards assigned to a user
const cards = await Card.find({ assignees: userId });
```

### Example 3: Card ↔ Labels
Many cards can have many labels.

```javascript
// Card Model
const cardSchema = new mongoose.Schema({
  labels: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Label' 
  }],
  // ...
});
```

**Usage:**
```javascript
// Add label to card
card.labels.push(labelId);
await card.save();

// Get card with populated labels
const card = await Card.findById(id).populate('labels');

// Find all cards with a specific label
const cards = await Card.find({ labels: labelId });
```

---

## Entity Relationship Diagram

```
┌─────────────┐     1:1      ┌─────────────┐
│    User     │─────────────▶│   Profile   │
└─────────────┘              └─────────────┘
       │
       │ 1:N (owner)
       ▼
┌─────────────┐     N:M      ┌─────────────┐
│  Workspace  │◀────────────▶│    User     │
└─────────────┘  (members)   └─────────────┘
       │
       │ 1:N
       ▼
┌─────────────┐
│    Board    │
└─────────────┘
       │
       ├──────────────┐
       │ 1:N          │ 1:N
       ▼              ▼
┌─────────────┐  ┌─────────────┐
│    List     │  │    Label    │
└─────────────┘  └─────────────┘
       │              │
       │ 1:N          │ N:M
       ▼              │
┌─────────────┐◀──────┘
│    Card     │
└─────────────┘
       │
       ├──────────────┬──────────────┐
       │ 1:N          │ N:M          │ N:M
       ▼              ▼              ▼
┌─────────────┐  ┌─────────────┐  ┌─────────────┐
│   Comment   │  │    User     │  │    Label    │
└─────────────┘  │ (assignees) │  └─────────────┘
                 └─────────────┘
```

---

## Summary

| Relationship Type | Example | Description |
|------------------|---------|-------------|
| **1-to-1** | User ↔ Profile | Each user has one profile |
| **1-to-Many** | User → Workspaces | User owns many workspaces |
| **1-to-Many** | Workspace → Boards | Workspace has many boards |
| **1-to-Many** | Board → Lists | Board has many lists |
| **1-to-Many** | Board → Labels | Board has many labels |
| **1-to-Many** | List → Cards | List has many cards |
| **1-to-Many** | Card → Comments | Card has many comments |
| **Many-to-Many** | Workspace ↔ Users | Users can be members of multiple workspaces |
| **Many-to-Many** | Card ↔ Users | Users can be assigned to multiple cards |
| **Many-to-Many** | Card ↔ Labels | Cards can have multiple labels |
