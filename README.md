# EventHive – Event & Ticket Booking Platform API

A RESTful backend API for **EventHive**, an event and ticket booking platform where organizers can create and manage events, and authenticated users can book and manage event tickets.

Built with **Node.js, TypeScript, Express.js, and PostgreSQL**, following a modular and layered architecture.

## Live Deployment

- **Live API:** https://b8a2-express-postgress-typescript.onrender.com/
- **GitHub Repository:** https://github.com/Whitey1234/B8A2-express-postgress-typescript

**Interview Video Link:** https://drive.google.com/file/d/1oAvssBRZlYaSIKWO7CYNmcnGroEhUGEJ/view?usp=drive_link


### API Status

The root endpoint returns:

```json
{
  "success": true,
  "message": "EventHive API is running!"
}
```

## Features

### Authentication & Authorization
- User registration and login.
- Secure password hashing using bcrypt.
- JWT-based authentication.
- Role-based authorization for attendees and organizers.
- Protected API endpoints.

### Event Management
- Organizers can create events.
- Retrieve all events.
- Search events by title and description.
- Retrieve event details with organizer information.
- Update event information.
- Delete events with booking validation.
- Automatic available-seat calculation.

### Booking Management
- Authenticated users can book event tickets.
- Organizers cannot book their own events.
- Automatic ticket availability management.
- Booking cancellation.
- Automatic seat restoration after cancellation.
- Transaction-based booking operations.

## Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| TypeScript | Type safety |
| Express.js 5 | Backend framework |
| PostgreSQL | Relational database |
| pg | PostgreSQL connection and queries |
| JWT | Authentication |
| bcrypt | Password hashing |
| Zod | Request validation |
| dotenv | Environment configuration |
| cors | Cross-origin resource sharing |

## Project Architecture

The project follows a modular, layered architecture to keep the code organized, maintainable, and scalable.

```text
src/
├── config/
│   ├── db.ts
│   └── env.ts
├── database/
│   └── init.ts
├── middlewares/
│   ├── auth.middleware.ts
│   ├── error.middleware.ts
│   ├── role.middleware.ts
│   └── validateRequest.ts
├── modules/
│   ├── auth/
│   │   ├── auth.route.ts
│   │   ├── auth.controller.ts
│   │   ├── auth.service.ts
│   │   ├── auth.repository.ts
│   │   └── auth.validation.ts
│   ├── event/
│   │   ├── event.route.ts
│   │   ├── event.controller.ts
│   │   ├── event.service.ts
│   │   ├── event.repository.ts
│   │   └── event.validation.ts
│   └── booking/
│       ├── booking.route.ts
│       ├── booking.controller.ts
│       ├── booking.service.ts
│       ├── booking.repository.ts
│       └── booking.validation.ts
├── types/
│   ├── index.ts
│   └── express.d.ts
├── utils/
│   └── AppError.ts
├── app.ts
└── server.ts
```

### Request Flow

```text
Client Request
     |
     v
    Route
     |
     v
 Middleware
     |
     v
  Controller
     |
     v
   Service
     |
     v
 Repository
     |
     v
 PostgreSQL
```

## Database Design

The application uses PostgreSQL with three main relational tables.

### 1. Users

Stores attendee and organizer information.

| Column | Description |
|---|---|
| id | Primary key |
| name | User name |
| email | Unique email address |
| password | Hashed password |
| role | attendee or organizer |
| created_at | Creation timestamp |
| updated_at | Last update timestamp |

### 2. Events

Stores event information created by organizers.

| Column | Description |
|---|---|
| id | Primary key |
| title | Event title |
| description | Event description |
| category | Event category |
| date | Event date and time |
| location | Event location |
| total_seats | Total available capacity |
| available_seats | Remaining seats |
| price | Ticket price |
| organizer_id | Event owner's user ID |
| created_at | Creation timestamp |
| updated_at | Last update timestamp |

### 3. Bookings

Stores ticket booking information.

| Column | Description |
|---|---|
| id | Primary key |
| event_id | Related event ID |
| attendee_id | User who booked tickets |
| tickets_booked | Number of tickets |
| total_price | Total booking amount |
| status | confirmed or cancelled |
| created_at | Creation timestamp |
| updated_at | Last update timestamp |

### Database Constraints

- Unique email addresses.
- Foreign key relationships.
- Positive ticket and seat counts.
- Valid user roles.
- Valid booking statuses.
- Event deletion cascades to its bookings.
- Confirmed bookings prevent event deletion.
- Database transactions protect booking and cancellation operations.

## User Roles

### Attendee
- Register and log in.
- Browse and search events.
- View event details.
- Book tickets.
- View personal bookings.
- Cancel eligible bookings.

### Organizer
- Register and log in.
- Create events.
- View and search events.
- Update and delete owned events.
- View and manage personal bookings.
- Book other organizers' events.
- Cannot book their own events.

## Installation & Setup

### Prerequisites

Make sure you have installed:

- Node.js 22.x or later
- npm
- PostgreSQL database
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Whitey1234/B8A2-express-postgress-typescript.git
```

### 2. Navigate to the Project

```bash
cd B8A2-express-postgress-typescript
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the project root directory.

You can use `.env.example` as a reference.

```env
PORT=5000
NODE_ENV=development
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRES_IN=7d
```

Replace the placeholder values with your own database connection string and JWT secret.

**Important:** Never commit your actual `.env` file or expose database credentials.

### 5. Run the Development Server

```bash
npm run dev
```

### 6. Build the Project

```bash
npm run build
```

### 7. Start the Production Server

```bash
npm start
```

The application initializes the database tables when the server starts.

## Environment Variables

| Variable | Description |
|---|---|
| PORT | Server port |
| NODE_ENV | Application environment |
| DATABASE_URL | PostgreSQL connection string |
| JWT_SECRET | Secret used to sign JWT tokens |
| JWT_EXPIRES_IN | JWT expiration duration |

## API Documentation

### Base URL

Local:

```text
http://localhost:5000
```

Production:

```text
https://b8a2-express-postgress-typescript.onrender.com
```

All API endpoints use the `/api/v1` prefix.

### Standard Response Format

Successful response:

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

Error response:

```json
{
  "success": false,
  "message": "Error message"
}
```

Validation errors may also include an `errors` array.

---

## 1. Authentication APIs

### Register User

**POST** `/api/v1/auth/signup`

Access: Public

Request Body:

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "attendee"
}
```

The `role` field is optional. If omitted, the default role is `attendee`.

Supported roles:
- attendee
- organizer

Success Status: `201 Created`

Success Message: `User registered successfully`

The response contains the registered user's information without the password.

Possible Errors:
- `400` – Validation error
- `409` – Email already exists

### Login User

**POST** `/api/v1/auth/login`

Access: Public

Request Body:

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

Success Status: `200 OK`

Success Message: `Login successful`

Response Data includes:
- JWT token
- User ID
- Name
- Email
- Role

Possible Errors:
- `400` – Validation error
- `401` – Invalid email or password

---

## 2. Event Management APIs

### Create Event

**POST** `/api/v1/events`

Access: Organizer only

Authentication: Required

Request Body:

```json
{
  "title": "Tech Conference 2026",
  "description": "A technology conference for developers.",
  "category": "Technology",
  "date": "2026-12-20T10:00:00.000Z",
  "location": "Dhaka, Bangladesh",
  "total_seats": 100,
  "price": 500
}
```

The `organizer_id` is automatically taken from the authenticated user's JWT token.

The `available_seats` value is initialized from `total_seats`.

Success Status: `201 Created`

Possible Errors:
- `400` – Validation error
- `401` – Unauthorized
- `403` – Organizer access required

### Get All Events

**GET** `/api/v1/events`

Access: Public

Optional Query Parameter:

`search` – Search events by title or description.

Example:

```text
GET /api/v1/events?search=technology
```

Success Status: `200 OK`

Returns all matching events ordered by newest first.

An empty result returns an empty data array.

### Get Single Event

**GET** `/api/v1/events/:id`

Access: Public

Example:

```text
GET /api/v1/events/1
```

Returns event information with nested organizer details.

Success Status: `200 OK`

Possible Errors:
- `400` – Invalid event ID
- `404` – Event not found

### Update Event

**PATCH** `/api/v1/events/:id`

Access: Event owner organizer only

Authentication: Required

Request Body:

```json
{
  "title": "Updated Tech Conference",
  "total_seats": 120,
  "price": 600
}
```

Only the fields that need to be updated should be provided.

At least one valid field is required.

Seat adjustment logic:
- When `total_seats` is updated, available seats are recalculated using the confirmed bookings.
- If the new capacity is lower than the number of tickets already sold, the update is rejected.
- If `total_seats` is not updated, available seats remain unchanged.
- Price changes apply to future bookings.

Success Status: `200 OK`

Possible Errors:
- `400` – Validation error or invalid seat capacity
- `401` – Unauthorized
- `403` – Not the event owner
- `404` – Event not found

### Delete Event

**DELETE** `/api/v1/events/:id`

Access: Event owner organizer only

Authentication: Required

Example:

```text
DELETE /api/v1/events/1
```

Deletion rules:
- Events with confirmed bookings cannot be deleted.
- Cancelled bookings are removed through the database cascade relationship.

Success Status: `200 OK`

Success Message: `Event deleted successfully`

Possible Errors:
- `400` – Event has confirmed bookings
- `401` – Unauthorized
- `403` – Not the event owner
- `404` – Event not found

---

## 3. Booking Management APIs

### Create Booking

**POST** `/api/v1/bookings`

Access: Authenticated attendee or organizer

Authentication: Required

Request Headers:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

A raw JWT token in the Authorization header is also accepted.

Request Body:

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

Booking rules:
- The event must exist.
- Users cannot book their own events if they are organizers.
- Past events cannot be booked.
- Requested tickets cannot exceed available seats.
- Total price is calculated automatically.
- Available seats are reduced after successful booking.
- Booking creation uses a database transaction.

Success Status: `201 Created`

Success Message: `Tickets booked successfully`

Possible Errors:
- `400` – Validation error, past event, or insufficient seats
- `401` – Unauthorized
- `403` – Organizer cannot book their own event
- `404` – Event not found

### Get My Bookings

**GET** `/api/v1/bookings`

Access: Authenticated users

Authentication: Required

Returns only the authenticated user's bookings, including nested event information.

Bookings are ordered by newest first.

Success Status: `200 OK`

An empty result returns an empty data array.

Possible Errors:
- `401` – Unauthorized

### Cancel Booking

**PATCH** `/api/v1/bookings/:id/cancel`

Access: Authenticated booking owner

Authentication: Required

Example:

```text
PATCH /api/v1/bookings/1/cancel
```

Cancellation rules:
- Only the booking owner can cancel the booking.
- Already cancelled bookings cannot be cancelled again.
- Bookings cannot be cancelled after the event has started.
- Cancelled tickets are restored to the event's available seats.
- Cancellation uses a database transaction.

Success Status: `200 OK`

Success Message: `Booking cancelled successfully`

Possible Errors:
- `400` – Invalid booking ID or event has already started
- `401` – Unauthorized
- `403` – Not the booking owner
- `404` – Booking not found
- `409` – Booking already cancelled

---

## API Endpoint Summary

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/v1/auth/signup` | Public |
| POST | `/api/v1/auth/login` | Public |
| POST | `/api/v1/events` | Organizer |
| GET | `/api/v1/events` | Public |
| GET | `/api/v1/events/:id` | Public |
| PATCH | `/api/v1/events/:id` | Event owner |
| DELETE | `/api/v1/events/:id` | Event owner |
| POST | `/api/v1/bookings` | Attendee / Organizer |
| GET | `/api/v1/bookings` | Authenticated |
| PATCH | `/api/v1/bookings/:id/cancel` | Booking owner |

## Security & Validation

- Passwords are hashed using bcrypt.
- JWT protects private endpoints.
- Role-based authorization controls access.
- Zod validates incoming request data.
- SQL queries use parameterized values.
- Centralized error handling provides consistent error responses.
- PostgreSQL transactions protect booking-related operations.
- Sensitive environment variables are kept outside version control.

## Deployment

The application is deployed on Render.

**Production API URL:**

https://b8a2-express-postgress-typescript.onrender.com/

**GitHub Repository:**

https://github.com/Whitey1234/B8A2-express-postgress-typescript

## Interview Video

**Interview Video Link:** https://drive.google.com/file/d/1oAvssBRZlYaSIKWO7CYNmcnGroEhUGEJ/view?usp=drive_link

## Author

**Nazmul Hassan Siyam**

- GitHub: [Whitey1234](https://github.com/Whitey1234)
- Project Repository: [EventHive Backend](https://github.com/Whitey1234/B8A2-express-postgress-typescript)

---

*EventHive – Event & Ticket Booking Platform Backend API.*