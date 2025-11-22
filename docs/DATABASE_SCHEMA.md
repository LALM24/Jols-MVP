# JOLS APP - DATABASE SCHEMA DESIGN

## Overview
This document outlines the database structure for the Jols mobile application. The database is designed to handle user profiles, events (jols), messaging, and social features.

**Note:** Security (RLS policies) will be implemented before launch. Currently focused on functionality.

---

## Core Tables

### 1. **users**
Stores user account information and profile data.

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY,                      -- Matches Supabase auth.uid()
  email VARCHAR(255) UNIQUE NOT NULL,
  username VARCHAR(255) UNIQUE NOT NULL,
  profile_pic_url VARCHAR(500),             -- URL to uploaded profile picture
  bio TEXT,                                 -- User bio (max 150 chars)
  age INTEGER,                              -- User age (must be 18+)
  location GEOGRAPHY(POINT, 4326),          -- GPS coordinates using PostGIS
  interests TEXT[],                         -- Array of interest IDs/tags
  profile_completed BOOLEAN DEFAULT false,  -- Whether onboarding is complete
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

**Purpose:** Central user profiles table. Contains all user-provided information from signup and onboarding.

---

### 2. **events** (aka "Jols")
Stores event/party information created by users.

```sql
CREATE TABLE events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id UUID NOT NULL REFERENCES users(id),  -- User who created the event
  title VARCHAR(255) NOT NULL,
  description TEXT,
  location GEOGRAPHY(POINT, 4326),         -- Event location
  address VARCHAR(500),                    -- Human-readable address
  start_time TIMESTAMP NOT NULL,
  end_time TIMESTAMP,
  event_type VARCHAR(50),                  -- "party", "hangout", "concert", etc.
  max_attendees INTEGER,                   -- Optional capacity limit
  photo_url VARCHAR(500),                  -- Event cover photo
  is_public BOOLEAN DEFAULT true,          -- Public or private event
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

**Purpose:** All events/jols created by users. Stores location, timing, and basic event info.

---

### 3. **event_rsvps**
Tracks user attendance/interest in events (Coming, Maybe, Not Coming).

```sql
CREATE TABLE event_rsvps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status VARCHAR(20) NOT NULL,             -- "coming", "maybe", "not_coming"
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(event_id, user_id)               -- One RSVP per user per event
);
```

**Purpose:** Tracks which users are attending/interested in which events.

---

### 4. **messages**
Stores direct messages between users.

```sql
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id UUID NOT NULL REFERENCES users(id),
  recipient_id UUID NOT NULL REFERENCES users(id),
  content TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW()
);
```

**Purpose:** One-on-one messaging between users.

---

### 5. **event_messages**
Stores group chat messages for specific events.

```sql
CREATE TABLE event_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id),
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);
```

**Purpose:** Group chat messages for event attendees to coordinate.

---

### 6. **connections** (Friend System)
Stores user-to-user connections/friendships.

```sql
CREATE TABLE connections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  connected_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status VARCHAR(20) NOT NULL,             -- "connected", "pending", "blocked"
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, connected_user_id)      -- One connection per pair
);
```

**Purpose:** User connections/friend system with pending and blocked states.

---

### 7. **event_photos**
Stores photos taken at events by attendees.

```sql
CREATE TABLE event_photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id),
  photo_url VARCHAR(500) NOT NULL,
  caption TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
```

**Purpose:** Photos shared by attendees during/after events.

---

### 8. **notifications**
Stores notifications for users (new messages, event updates, etc.).

```sql
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type VARCHAR(50) NOT NULL,               -- "new_message", "event_reminder", "friend_request", etc.
  title VARCHAR(255),
  content TEXT,
  related_user_id UUID REFERENCES users(id),  -- User related to notification
  related_event_id UUID REFERENCES events(id),
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW()
);
```

**Purpose:** Push notifications and in-app notifications.

---

## Indexes (For Performance)

```sql
-- User lookups
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);

-- Event queries
CREATE INDEX idx_events_creator ON events(creator_id);
CREATE INDEX idx_events_start_time ON events(start_time);
CREATE INDEX idx_events_location ON events USING GIST(location);

-- RSVP queries
CREATE INDEX idx_event_rsvps_user ON event_rsvps(user_id);
CREATE INDEX idx_event_rsvps_event ON event_rsvps(event_id);

-- Message queries
CREATE INDEX idx_messages_sender ON messages(sender_id);
CREATE INDEX idx_messages_recipient ON messages(recipient_id);
CREATE INDEX idx_event_messages_event ON event_messages(event_id);

-- Connection queries
CREATE INDEX idx_connections_user ON connections(user_id);
CREATE INDEX idx_connections_connected_user ON connections(connected_user_id);

-- Notification queries
CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(is_read);
```

---

## Data Relationships

```
users
├── events (creator_id)
│   ├── event_rsvps (many to many users)
│   ├── event_messages (group chat)
│   └── event_photos
├── messages (one-to-one with other users)
├── event_messages (participating in events)
├── connections (friendships)
└── notifications
```

---

## Storage Buckets (Supabase Storage)

1. **profile-pics** - User profile pictures
2. **event-photos** - Event cover photos and attendee photos

---

## API Endpoints Pattern

When building the backend, endpoints will follow this pattern:

- `GET /users/:id` - Get user profile
- `PUT /users/:id` - Update user profile
- `GET /events` - List events (with filtering)
- `POST /events` - Create event
- `GET /events/:id` - Get event details
- `POST /events/:id/rsvp` - RSVP to event
- `GET /messages/:conversationId` - Get conversation
- `POST /messages` - Send message
- `GET /notifications` - Get user notifications

---

## Next Steps

1. Create the initial migration file with all tables
2. Add indexes for performance
3. Set up storage buckets
4. Create Edge Functions for complex operations
5. Implement RLS policies before launch

