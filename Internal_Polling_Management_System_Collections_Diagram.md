# Internal Polling Management System – MongoDB Collection Diagram

This project uses **3 MongoDB collections**: `users`, `polls`, and `votes`.

## Collections and fields

### 1. `users`
Stores registered accounts and their access role.

| Field | Type | Purpose |
|---|---|---|
| `_id` | ObjectId (PK) | Unique user ID |
| `name` | String | User's name |
| `email` | String (unique) | Login email |
| `passwordHash` | String | Hashed password; never store plain-text passwords |
| `role` | String | `USER` or `ADMIN` |
| `active` | Boolean | Whether the account is active |
| `createdAt`, `updatedAt` | Date | Record timestamps |

### 2. `polls`
Stores polls created by administrators. Poll options are embedded in the poll document, so a separate options collection is not required for this design.

| Field | Type | Purpose |
|---|---|---|
| `_id` | ObjectId (PK) | Unique poll ID |
| `title` | String | Poll title |
| `description` | String | Poll description |
| `options` | Array (embedded) | Available choices for the poll |
| `status` | String | `ACTIVE` or `CLOSED` |
| `createdBy` | ObjectId (FK) | References `users._id` for the admin who created it |
| `createdAt`, `updatedAt` | Date | Record timestamps |

### 3. `votes`
Stores each user's selected option for a poll.

| Field | Type | Purpose |
|---|---|---|
| `_id` | ObjectId (PK) | Unique vote ID |
| `pollId` | ObjectId (FK) | References `polls._id` |
| `userId` | ObjectId (FK) | References `users._id` |
| `optionId` | String / option reference | Selected poll option |
| `votedAt` | Date | Date and time of voting |

**Important:** Create a unique compound index on `{ pollId: 1, userId: 1 }`. This prevents the same user from voting more than once in the same poll.

## Relationships

- **Users → Polls (1:M):** One admin can create many polls. Each poll has one creator.
- **Users → Votes (1:M):** One user can cast votes in many polls. Each vote belongs to one user.
- **Polls → Votes (1:M):** One poll can receive many votes. Each vote belongs to one poll.
- **Poll options:** Embedded inside the `polls` document; they are not a separate collection.

## Application behaviour represented by the model

- Users register and log in using the `users` collection.
- Admins create and manage polls using the `polls` collection.
- Users view active polls and submit a vote stored in `votes`.
- The unique `(pollId, userId)` index enforces one vote per user per poll at database level.
- Results are calculated dynamically by counting vote documents grouped by `pollId` and `optionId`; totals should not be hard-coded.

## Mermaid source

Paste this into [Mermaid Live Editor](https://mermaid.live) if you want to edit the diagram:

```mermaid
erDiagram
    USERS ||--o{ POLLS : creates
    USERS ||--o{ VOTES : casts
    POLLS ||--o{ VOTES : receives

    USERS {
        ObjectId _id PK
        string name
        string email UK
        string passwordHash
        string role "USER or ADMIN"
        boolean active
        date createdAt
        date updatedAt
    }

    POLLS {
        ObjectId _id PK
        string title
        string description
        array options "embedded choices"
        string status "ACTIVE or CLOSED"
        ObjectId createdBy FK
        date createdAt
        date updatedAt
    }

    VOTES {
        ObjectId _id PK
        ObjectId pollId FK
        ObjectId userId FK
        string optionId
        date votedAt
        string uniqueKey "pollId + userId"
    }
```

> This diagram describes the three-collection design for the project. If your actual Mongoose schemas use different field names, update the diagram to match those files.
