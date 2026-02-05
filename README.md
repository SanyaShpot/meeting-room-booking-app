# Meeting Room Booking App

A modern web application for booking and managing meeting rooms. Built with Next.js 16 and Firebase.

## Features

- **User Authentication** - Register, login, and secure session management
- **Room Management** - Create, edit, and delete meeting rooms
- **Booking System** - Schedule meetings with conflict detection
- **Member Roles** - Admin and User roles with permission controls
- **Participants** - Join/leave meetings, view participant lists
- **Real-time Updates** - Toast notifications for all actions

## Tech Stack

| Category | Technology |
|----------|------------|
| **Framework** | Next.js 16 (App Router) |
| **Language** | TypeScript |
| **Styling** | Tailwind CSS 4 |
| **Backend** | Firebase (Auth + Firestore) |
| **Forms** | React Hook Form |
| **Icons** | Lucide React |
| **Notifications** | React Toastify |
| **Date Handling** | date-fns |

## Project Structure

```
app/                    # Next.js pages (App Router)
├── login/              # Authentication pages
├── register/
├── rooms/              # Room list and detail pages
│   └── [roomId]/       # Dynamic room page
components/
├── auth/               # Auth components (LoginForm, ProtectedRoute)
├── bookings/           # Booking components (BookingCard, BookingForm)
├── rooms/              # Room components (RoomCard, MembersPanel)
├── ui/                 # Reusable UI (Button, Modal, Card, Input)
├── layout/             # Layout components (Navbar)
contexts/               # React Context (AuthContext)
hooks/                  # Custom hooks (useClickOutside, useRoomWithBookings)
services/               # Firebase API services (auth, rooms, bookings)
types/                  # TypeScript interfaces
lib/                    # Firebase configuration
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Firebase project with Auth and Firestore enabled

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd meeting-room-booking-app
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env.local` file with your Firebase config:
```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000)

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |

## License

MIT
