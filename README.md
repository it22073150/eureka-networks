# Eureka Networks - Service Tracking System

A comprehensive full-stack service ticket management system built with the MERN stack (MongoDB, Express.js, React, Node.js). This application enables efficient ticket management, agent assignment, customer feedback collection, and detailed analytics.

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [User Roles](#user-roles)
- [Environment Variables](#environment-variables)
- [Key Features by Role](#key-features-by-role)

## ✨ Features

### Core Functionality
- **Multi-role Authentication** (Admin, Agent, Client)
- **Real-time Ticket Management** with polling
- **Automated Ticket Assignment** based on agent workload and specialization
- **File Upload Support** for ticket attachments
- **Customer Feedback System** with ratings and comments
- **Comprehensive Analytics Dashboard**
- **Responsive Design** for all device sizes

### Technical Features
- JWT-based authentication
- Real-time data synchronization with RTK Query polling
- Optimistic UI updates
- File upload with validation
- Advanced filtering and search
- Chart visualizations with Chart.js

## 🛠 Tech Stack

### Frontend
- **React 19** - UI framework
- **Redux Toolkit** - State management
- **RTK Query** - Data fetching and caching
- **React Router DOM** - Navigation
- **Tailwind CSS** - Styling
- **Chart.js** - Data visualization
- **React Hot Toast** - Notifications

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM (Object Data Model)
- **JWT** - Authentication
- **Multer** - File uploads
- **bcryptjs** - Password hashing

## 📁 Project Structure

```
eureka-networks/
├── backend/
│   ├── config/
│   │   └── db.js                 # Database configuration
│   ├── controllers/
│   │   ├── AnalyticsController.js
│   │   ├── FeedbackController.js
│   │   ├── TicketController.js
│   │   ├── UploadController.js
│   │   └── UserController.js
│   ├── middleware/
│   │   ├── auth.js               # Authentication & authorization
│   │   └── upload.js             # File upload configuration
│   ├── models/
│   │   ├── Comment.js
│   │   ├── Feedback.js
│   │   ├── Ticket.js
│   │   └── User.js
│   ├── routes/
│   │   ├── AnalyticsRoutes.js
│   │   ├── FeedbackRoutes.js
│   │   ├── TicketRoutes.js
│   │   ├── UploadRoutes.js
│   │   └── UserRoutes.js
│   ├── uploads/                  # Uploaded files directory
│   ├── .env                      # Environment variables
│   ├── package.json
│   └── server.js                 # Entry point
│
└── frontend/
    ├── public/
    │   └── logo.svg
    ├── src/
    │   ├── components/
    │   │   ├── common/
    │   │   │   ├── AdminHeader.jsx
    │   │   │   ├── AgentHeader.jsx
    │   │   │   ├── Button.jsx
    │   │   │   ├── ClientHeader.jsx
    │   │   │   ├── FileUpload.jsx
    │   │   │   ├── Header.jsx
    │   │   │   └── Input.jsx
    │   │   └── routes/
    │   │       └── ProtectedRoute.jsx
    │   ├── hooks/
    │   │   └── usePolling.js
    │   ├── pages/
    │   │   ├── admin/
    │   │   │   ├── AdminAgents.jsx
    │   │   │   ├── AdminAnalytics.jsx
    │   │   │   ├── AdminDashboard.jsx
    │   │   │   ├── AdminFeedback.jsx
    │   │   │   ├── AdminTickets.jsx
    │   │   │   └── TicketDetails.jsx
    │   │   ├── agent/
    │   │   │   ├── AgentDashboard.jsx
    │   │   │   ├── AgentTicketDetails.jsx
    │   │   │   └── MyTickets.jsx
    │   │   ├── auth/
    │   │   │   ├── LoginPage.jsx
    │   │   │   └── RegisterPage.jsx
    │   │   ├── client/
    │   │   │   ├── ClientDashboard.jsx
    │   │   │   ├── NewServiceRequest.jsx
    │   │   │   ├── Reports.jsx
    │   │   │   ├── SubmitFeedback.jsx
    │   │   │   ├── TicketCompleted.jsx
    │   │   │   ├── Tickets.jsx
    │   │   │   └── TicketStatus.jsx
    │   │   └── UnauthorizedPage.jsx
    │   ├── redux/
    │   │   ├── features/
    │   │   │   ├── analyticsSlice.js
    │   │   │   ├── authSlice.js
    │   │   │   ├── feedbackSlice.js
    │   │   │   ├── notificationSlice.js
    │   │   │   ├── ticketSlice.js
    │   │   │   ├── uploadSlice.js
    │   │   │   └── userSlice.js
    │   │   └── store.js
    │   ├── App.jsx
    │   ├── index.css
    │   └── main.jsx
    ├── .gitignore
    ├── eslint.config.js
    ├── index.html
    ├── package.json
    ├── README.md
    └── vite.config.js
```

## 📋 Prerequisites

Before running this application, make sure you have:

- **Node.js** (v18 or higher)
- **npm** or **yarn**
- **MongoDB** (local installation or MongoDB Atlas account)
- **Git** (for cloning the repository)

## 🚀 Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd eureka-networks
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create .env file
touch .env
```

Add the following to your `.env` file:

```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/eureka-networks
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRE=30d
PORT=5000
```

### 3. Frontend Setup

```bash
# Navigate to frontend directory (from root)
cd ../frontend

# Install dependencies
npm install
```

### 4. Create Uploads Directory

```bash
# In backend directory
cd ../backend
mkdir uploads
```

## 🏃‍♂️ Running the Application

### Development Mode

#### Terminal 1 - Backend Server

```bash
cd backend
npm run dev
```

Server will start on `http://localhost:5000`

#### Terminal 2 - Frontend Development Server

```bash
cd frontend
npm run dev
```

Frontend will start on `http://localhost:5173` (or another port if 5173 is busy)

### Production Mode

#### Build Frontend

```bash
cd frontend
npm run build
```

#### Start Backend Server

```bash
cd backend
npm start
```

## 📡 API Documentation

### Base URL

```
http://localhost:5000/api
```

---

## 🔐 Authentication Endpoints

### Register User

```http
POST /api/users/register
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "firstname": "John",
  "lastname": "Doe",
  "role": "client|agent|admin",
  "specialization": "network-issue", // Required for agents
  "availability": "available", // For agents (available|busy|offline)
  "contactNumber": "0712345678", // Optional
  "address": "123 Main St" // Optional
}
```

**Response:**
```json
{
  "token": "jwt_token_here",
  "user": {
    "_id": "user_id",
    "email": "user@example.com",
    "firstname": "John",
    "lastname": "Doe",
    "role": "client"
  }
}
```

### Login User

```http
POST /api/users/login
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "token": "jwt_token_here",
  "user": {
    "_id": "user_id",
    "email": "user@example.com",
    "firstname": "John",
    "lastname": "Doe",
    "role": "client"
  }
}
```

---

## 🎫 Ticket Endpoints

All ticket endpoints require authentication. Include JWT token in Authorization header:

```
Authorization: Bearer <token>
```

### Create Ticket

```http
POST /api/tickets
```

**Request Body:**
```json
{
  "subject": "Internet connectivity issue",
  "category": "network-issue",
  "description": "Unable to connect to the internet",
  "priority": "high",
  "attachments": [
    {
      "filename": "screenshot.png",
      "url": "http://localhost:5000/uploads/1234567890-screenshot.png",
      "uploadedAt": "2024-01-15T10:30:00.000Z"
    }
  ]
}
```

**Response:**
```json
{
  "ticket": {
    "_id": "ticket_id",
    "ticketNumber": "TKT-001234",
    "subject": "Internet connectivity issue",
    "status": "open",
    "priority": "high",
    "createdBy": { /* user object */ },
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
}
```

### Get All Tickets

```http
GET /api/tickets?status=open&priority=high&category=network-issue&sortBy=createdAt&order=desc
```

**Query Parameters:**
- `status`: open|in-progress|resolved|closed
- `priority`: low|medium|high|urgent
- `category`: network-issue|equipment-maintenance|software-bug|access-request|other
- `sortBy`: createdAt|updatedAt|priority
- `order`: asc|desc

**Response:**
```json
{
  "tickets": [
    {
      "_id": "ticket_id",
      "ticketNumber": "TKT-001234",
      "subject": "Issue subject",
      "status": "open",
      "priority": "high",
      "category": "network-issue",
      "createdBy": { /* user object */ },
      "assignedTo": { /* agent object */ },
      "comments": [/* array of comments */],
      "attachments": [/* array of files */]
    }
  ]
}
```

### Get Ticket By ID

```http
GET /api/tickets/:id
```

**Response:**
```json
{
  "ticket": {
    "_id": "ticket_id",
    "ticketNumber": "TKT-001234",
    "subject": "Issue subject",
    "description": "Detailed description",
    "status": "in-progress",
    "priority": "high",
    "category": "network-issue",
    "createdBy": { /* user object */ },
    "assignedTo": { /* agent object */ },
    "comments": [
      {
        "_id": "comment_id",
        "content": "Comment text",
        "author": { /* user object */ },
        "isInternal": false,
        "createdAt": "2024-01-15T10:30:00.000Z"
      }
    ],
    "attachments": [/* files */],
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T11:00:00.000Z"
  }
}
```

### Update Ticket

```http
PUT /api/tickets/:id
```

**Request Body:**
```json
{
  "subject": "Updated subject",
  "description": "Updated description",
  "priority": "urgent"
}
```

### Update Ticket Status

```http
PATCH /api/tickets/:id/status
```

**Request Body:**
```json
{
  "status": "in-progress|resolved|closed"
}
```

**Roles:** Admin, Agent

### Assign Ticket (Manual)

```http
POST /api/tickets/assign
```

**Request Body:**
```json
{
  "ticketId": "ticket_id",
  "agentId": "agent_id"
}
```

**Roles:** Admin only

### Auto-Assign Ticket

```http
POST /api/tickets/auto-assign
```

**Request Body:**
```json
{
  "ticketId": "ticket_id"
}
```

**Roles:** Admin only

**Auto-assignment algorithm:**
1. Filters available agents by specialization matching ticket category
2. Selects agent with lowest current workload
3. Assigns ticket and returns updated ticket

### Add Comment to Ticket

```http
POST /api/tickets/:id/comments
```

**Request Body:**
```json
{
  "content": "Comment text",
  "isInternal": false
}
```

**Response:**
```json
{
  "ticket": { /* updated ticket with new comment */ }
}
```

### Get Ticket Statistics

```http
GET /api/tickets/stats
```

**Response:**
```json
{
  "totalTickets": 150,
  "openTickets": 25,
  "inProgressTickets": 40,
  "resolvedTickets": 60,
  "closedTickets": 25,
  "byPriority": {
    "low": 30,
    "medium": 50,
    "high": 50,
    "urgent": 20
  },
  "byCategory": {
    "network-issue": 60,
    "equipment-maintenance": 40,
    "software-bug": 30,
    "access-request": 15,
    "other": 5
  }
}
```

**Roles:** Admin only

### Get Agent Workload

```http
GET /api/tickets/agent-workload
```

**Response:**
```json
{
  "agents": [
    {
      "agent": { /* agent user object */ },
      "openTickets": 5,
      "inProgressTickets": 3,
      "totalActive": 8,
      "resolvedToday": 2
    }
  ]
}
```

**Roles:** Admin only

### Delete Ticket

```http
DELETE /api/tickets/:id
```

**Roles:** Admin only

---

## 📤 File Upload Endpoints

### Upload Files

```http
POST /api/upload
Content-Type: multipart/form-data
```

**Form Data:**
- `files`: Multiple files (max 5 files)

**Supported file types:**
- Images: PNG, JPEG, JPG, GIF
- Documents: PDF

**File size limit:** 10MB per file

**Response:**
```json
{
  "files": [
    {
      "filename": "1234567890-document.pdf",
      "url": "http://localhost:5000/uploads/1234567890-document.pdf",
      "uploadedAt": "2024-01-15T10:30:00.000Z"
    }
  ]
}
```

---

## 💬 Feedback Endpoints

### Submit Feedback

```http
POST /api/feedback
```

**Request Body:**
```json
{
  "ticketId": "ticket_id",
  "rating": 5,
  "feedbackType": "compliment|suggestion|complaint|other",
  "comments": "Excellent service!",
  "contactEmail": "user@example.com", // Optional
  "contactPhone": "0712345678" // Optional
}
```

**Roles:** Client only (for their own tickets)

**Response:**
```json
{
  "feedback": {
    "_id": "feedback_id",
    "ticket": "ticket_id",
    "rating": 5,
    "feedbackType": "compliment",
    "comments": "Excellent service!",
    "submittedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

### Get Feedback by Ticket

```http
GET /api/feedback/ticket/:ticketId
```

**Response:**
```json
{
  "feedback": {
    "_id": "feedback_id",
    "ticket": { /* ticket object */ },
    "rating": 5,
    "feedbackType": "compliment",
    "comments": "Excellent service!",
    "contactEmail": "user@example.com",
    "submittedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

### Get All Feedback

```http
GET /api/feedback?rating=5&feedbackType=compliment
```

**Query Parameters:**
- `rating`: 1-5
- `feedbackType`: compliment|suggestion|complaint|other

**Roles:** Admin only

**Response:**
```json
{
  "feedback": [
    {
      "_id": "feedback_id",
      "ticket": { /* ticket object */ },
      "rating": 5,
      "feedbackType": "compliment",
      "comments": "Great service!",
      "submittedAt": "2024-01-15T10:30:00.000Z"
    }
  ]
}
```

### Get Feedback Statistics

```http
GET /api/feedback/stats
```

**Roles:** Admin only

**Response:**
```json
{
  "totalFeedback": 100,
  "averageRating": 4.5,
  "ratingDistribution": {
    "1": 5,
    "2": 10,
    "3": 15,
    "4": 30,
    "5": 40
  },
  "feedbackTypeDistribution": {
    "compliment": 50,
    "suggestion": 20,
    "complaint": 20,
    "other": 10
  }
}
```

---

## 👥 User Management Endpoints

### Get Current User

```http
GET /api/users/me
```

**Response:**
```json
{
  "user": {
    "_id": "user_id",
    "email": "user@example.com",
    "firstname": "John",
    "lastname": "Doe",
    "role": "client"
  }
}
```

### Get All Users

```http
GET /api/users?role=agent&availability=available&sortBy=createdAt&order=desc
```

**Query Parameters:**
- `role`: client|agent|admin
- `availability`: available|busy|offline (for agents)
- `sortBy`: createdAt|email|lastname
- `order`: asc|desc

**Roles:** Admin only

### Get Users by Role

```http
GET /api/users/role/:role
```

**Example:** `/api/users/role/agent`

**Roles:** Admin only

### Get User by ID

```http
GET /api/users/:id
```

### Update User

```http
PUT /api/users/:id
```

**Request Body:**
```json
{
  "firstname": "Jane",
  "lastname": "Smith",
  "contactNumber": "0723456789",
  "address": "456 Oak St"
}
```

### Update Agent Availability

```http
PATCH /api/users/:id/availability
```

**Request Body:**
```json
{
  "availability": "available|busy|offline"
}
```

### Get User Statistics

```http
GET /api/users/stats
```

**Roles:** Admin only

**Response:**
```json
{
  "totalUsers": 500,
  "clients": 450,
  "agents": 45,
  "admins": 5,
  "availableAgents": 30,
  "busyAgents": 10,
  "offlineAgents": 5
}
```

### Search Users

```http
GET /api/users/search?query=john&role=client
```

**Query Parameters:**
- `query`: Search term (searches name and email)
- `role`: Optional role filter

**Roles:** Admin only

### Delete User

```http
DELETE /api/users/:id
```

**Roles:** Admin only

---

## 📊 Analytics Endpoints

### Get Analytics Overview

```http
GET /api/analytics/overview?timeRange=3months
```

**Query Parameters:**
- `timeRange`: 1month|3months|6months|1year

**Roles:** Admin only

**Response:**
```json
{
  "ticketStats": {
    "total": 500,
    "open": 50,
    "inProgress": 100,
    "resolved": 250,
    "closed": 100
  },
  "ticketVolumeByMonth": [
    { "month": "Jan", "count": 45 },
    { "month": "Feb", "count": 52 }
  ],
  "resolutionTimeByCategory": [
    {
      "_id": "network-issue",
      "avgTime": 24.5,
      "count": 150
    }
  ],
  "ticketsByPriority": {
    "low": 100,
    "medium": 200,
    "high": 150,
    "urgent": 50
  },
  "averageResolutionTime": 48.5,
  "customerSatisfaction": {
    "averageRating": 4.5,
    "totalFeedback": 200
  }
}
```

### Get Agent Performance

```http
GET /api/analytics/agent-performance
```

**Roles:** Admin only

**Response:**
```json
{
  "agents": [
    {
      "agent": { /* agent object */ },
      "totalTickets": 50,
      "resolvedTickets": 45,
      "averageResolutionTime": 36.5,
      "satisfactionRating": 4.7,
      "activeTickets": 5
    }
  ]
}
```

### Get Customer Satisfaction

```http
GET /api/analytics/customer-satisfaction
```

**Roles:** Admin only

**Response:**
```json
{
  "overallRating": 4.5,
  "totalFeedback": 200,
  "ratingTrend": [
    { "month": "Jan", "rating": 4.3 },
    { "month": "Feb", "rating": 4.5 }
  ],
  "feedbackByType": {
    "compliment": 100,
    "suggestion": 50,
    "complaint": 30,
    "other": 20
  }
}
```

---

## 👤 User Roles

### 1. Client

**Permissions:**
- Create service tickets
- View own tickets
- Add comments to own tickets
- Submit feedback for closed tickets
- View own reports and analytics

**Dashboard Features:**
- Ticket overview
- Quick actions (submit new ticket)
- Recent ticket activity
- Personal statistics

### 2. Agent

**Permissions:**
- View assigned tickets
- Update ticket status (in-progress, resolved)
- Add comments (public and internal)
- View all tickets (read-only for unassigned)

**Dashboard Features:**
- Assigned ticket overview
- Workload statistics
- Quick ticket actions
- Performance metrics

### 3. Admin

**Permissions:**
- Full access to all features
- User management
- Manual/automatic ticket assignment
- View all analytics and reports
- Delete tickets and users
- Access feedback management

**Dashboard Features:**
- System-wide statistics
- Agent workload management
- Comprehensive analytics
- Feedback overview
- User management

---

## 🔒 Authentication Flow

1. **Registration:**
   - User submits registration form
   - Backend hashes password with bcryptjs
   - User record created in MongoDB
   - JWT token generated and returned
   - Token stored in localStorage and Redux store

2. **Login:**
   - User submits credentials
   - Backend validates password
   - JWT token generated and returned
   - Token stored in localStorage and Redux store
   - User redirected based on role

3. **Protected Routes:**
   - Frontend: `ProtectedRoute` component checks authentication
   - Backend: `protect` middleware validates JWT
   - `authorize` middleware checks user role

4. **Token Management:**
   - Token included in all API requests via Authorization header
   - Token expires after 30 days (configurable)
   - Logout clears token from localStorage and Redux

---

## 🌟 Key Features by Role

### Client Features

#### Dashboard
- Welcome message with user's first name
- Quick action button to submit new ticket
- Overview of all tickets with status counts
- Recent ticket activity with status indicators

#### Submit New Ticket
- File upload support (images and PDFs)
- Category and priority selection
- Real-time form validation

#### View Tickets
- Filterable ticket list (status, category, date)
- Search functionality
- Status badges and priority indicators
- Click to view detailed ticket information

#### Ticket Details
- Real-time status updates with progress bar
- Communication log with comments
- File attachments
- Add new comments

#### Submit Feedback
- Rating system (1-5 stars)
- Feedback type categorization
- Detailed comments
- Optional contact information

#### Reports
- Personal ticket statistics
- Ticket trend charts
- Category distribution
- Average resolution time

### Agent Features

#### Dashboard
- Assigned ticket count by status
- Recent assigned tickets
- Quick access to ticket details
- Workload overview

#### My Tickets
- List of all assigned tickets
- Filter by status and priority
- Bulk status updates
- Quick actions (view, update status)

#### Ticket Management
- Update ticket status
- Add public and internal comments
- View complete ticket history
- Access client information

### Admin Features

#### Dashboard
- System-wide ticket statistics
- Agent availability overview
- Recent ticket activity
- Quick navigation to management pages

#### Ticket Management
- View all tickets in the system
- Manual ticket assignment
- Auto-assignment based on workload
- Advanced filtering and search

#### Agent Management
- View all agents and workload
- Assign/reassign tickets
- Monitor agent performance
- Update agent availability

#### Feedback Management
- View all customer feedback
- Filter by rating and type
- Feedback statistics and trends
- Link to associated tickets

#### Analytics
- Comprehensive charts and graphs
- Ticket volume trends
- Resolution time analysis
- Customer satisfaction metrics
- Agent performance comparison

---

## 🔄 Real-time Features

The application uses RTK Query polling for real-time updates:

### Polling Intervals

- **Ticket List:** 5 seconds
- **Single Ticket:** 3 seconds
- **Ticket Statistics:** 10 seconds
- **Agent Workload:** 10 seconds
- **User Statistics:** 30 seconds

### Optimistic Updates

The app implements optimistic updates for:
- Adding comments (instant display before server confirmation)
- Updating ticket status (immediate UI feedback)

---

## 🎨 UI Components

### Common Components

#### Button
- Variants: primary, secondary, danger
- Sizes: sm, md, lg
- Loading states

#### Input
- Text, email, password types
- Error handling and validation
- Labels and placeholders

#### FileUpload
- Drag and drop support
- File type validation
- Size limit enforcement
- Preview thumbnails
- Progress indicators

### Headers

- **AdminHeader:** Navigation for admin dashboard
- **AgentHeader:** Navigation for agent dashboard  
- **ClientHeader:** Navigation for client dashboard
- Profile dropdown with logout
- Responsive mobile menu

---

## 📝 Environment Variables

### Backend (.env)

```env
# Database
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/eureka-networks

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRE=30d

# Server
PORT=5000
```

### Frontend

The frontend uses hardcoded API base URL in Redux slices. For production, update:

```javascript
baseUrl: 'http://localhost:5000/api'
```

to your production API URL.

---

## 🧪 Testing the Application

### Test Users

Create test users for each role:

```javascript
// Admin
{
  "email": "admin@test.com",
  "password": "admin123",
  "firstname": "Admin",
  "lastname": "User",
  "role": "admin"
}

// Agent
{
  "email": "agent@test.com",
  "password": "agent123",
  "firstname": "Agent",
  "lastname": "Smith",
  "role": "agent",
  "specialization": "network-issue",
  "availability": "available"
}

// Client
{
  "email": "client@test.com",
  "password": "client123",
  "firstname": "John",
  "lastname": "Doe",
  "role": "client"
}
```

### Testing Workflow

1. **Register/Login as Client**
   - Submit a new service ticket
   - Upload files
   - View ticket status

2. **Login as Admin**
   - View all tickets
   - Assign ticket to agent
   - View analytics dashboard

3. **Login as Agent**
   - View assigned tickets
   - Update ticket status
   - Add comments

4. **Back to Client**
   - View updated ticket status
   - Add comment
   - Submit feedback (when ticket is closed)

---

## 🐛 Troubleshooting

### Common Issues

**Cannot connect to MongoDB:**
- Check MongoDB URI in `.env`
- Ensure MongoDB cluster/server is running
- Check network connectivity
- Verify credentials

**File uploads not working:**
- Ensure `uploads` directory exists in backend
- Check file permissions
- Verify file size and type restrictions

**JWT authentication errors:**
- Clear localStorage and re-login
- Check JWT_SECRET is set in backend `.env`
- Verify token expiration settings

**Port already in use:**
```bash
# Kill process on port 5000 (backend)
npx kill-port 5000

# Kill process on port 5173 (frontend)
npx kill-port 5173
```

**CORS errors:**
- Verify backend CORS configuration
- Check API base URL in frontend Redux slices
- Ensure credentials are included in requests

---

## 📦 Deployment

### Backend Deployment (Heroku/Railway/Render)

1. Set environment variables
2. Ensure `package.json` has start script
3. Deploy code
4. Verify uploads directory is created

### Frontend Deployment (Vercel/Netlify)

1. Update API base URLs in Redux slices
2. Build project: `npm run build`
3. Deploy `dist` folder
4. Configure environment variables if needed

---

## 📄 License

This project is licensed under the ISC License.

---

## 👨‍💻 Author

Eureka Networks Development Team

