# EdgeNet CRM Dashboard

A modern, full-featured internal CRM dashboard built with Next.js, React, and Tailwind CSS. Manage clients, contacts, and track upcoming birthdays.

## Features

✨ **Core Features:**
- 🔐 **Authentication** - Secure login with JWT tokens
- 👥 **Client Management** - Create, read, update, and delete clients
- 📇 **Contact Management** - Manage multiple contacts per client
- 🎂 **Birthday Tracking** - View upcoming birthdays in the next 30 days
- 📊 **Analytics Dashboard** - Visualize client and contact data
- 🔒 **Role-Based Access Control** - Different permissions for Admin, Account Manager, and Staff roles

## Design

- **Modern Blue Theme** - Professional blue color scheme matching EdgeNet branding
- **Responsive Layout** - Works seamlessly on desktop, tablet, and mobile devices
- **Clean UI** - Minimalist design with intuitive navigation
- **Dark Mode Ready** - Full light/dark theme support

## Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript
- **Styling**: Tailwind CSS, shadcn/ui components
- **Charts**: Recharts for data visualization
- **Icons**: Lucide React
- **Notifications**: Sonner toast notifications
- **HTTP Client**: Fetch API with custom APIClient

## Getting Started

### Prerequisites

- Node.js 18+ or pnpm

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd crm-dashboard
```

2. **Install dependencies**
```bash
pnpm install
```

3. **Set up environment variables**

Create a `.env.local` file in the project root:

```env
# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

4. **Start the development server**
```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
├── app/
│   ├── layout.tsx              # Root layout with auth provider
│   ├── page.tsx                # Home/redirect page
│   ├── login/
│   │   └── page.tsx            # Login page
│   ├── dashboard/
│   │   ├── layout.tsx          # Dashboard layout with sidebar
│   │   ├── page.tsx            # Main dashboard with birthday widget
│   │   ├── clients/
│   │   │   └── page.tsx        # Clients management page
│   │   ├── contacts/
│   │   │   └── page.tsx        # Contacts management page
│   │   └── analytics/
│   │       └── page.tsx        # Analytics & reports page
│   └── globals.css             # Global styles with blue theme
│
├── components/
│   ├── dashboard/
│   │   ├── sidebar.tsx         # Navigation sidebar
│   │   └── header.tsx          # Page header
│   ├── clients/
│   │   └── client-form-modal.tsx   # Client creation/edit form
│   ├── contacts/
│   │   └── contact-form-modal.tsx  # Contact creation/edit form
│   ├── common/
│   │   └── delete-confirm-dialog.tsx # Delete confirmation dialog
│   └── ui/                     # shadcn/ui components
│
├── lib/
│   ├── api-client.ts           # API client with all endpoints
│   ├── auth-context.tsx        # Authentication context & hooks
│   └── utils.ts                # Utility functions
│
└── public/                      # Static assets
```

## Key Components

### Authentication (`lib/auth-context.tsx`)
- Manages user login/logout
- Stores JWT tokens in localStorage
- Provides `useAuth()` hook for components
- Handles protected routes

### API Client (`lib/api-client.ts`)
Handles all API communication:
- Authentication endpoints
- Client CRUD operations
- Contact management
- Activity logging
- Birthday tracking

### Dashboard Features

#### Main Dashboard (`app/dashboard/page.tsx`)
- **Stats Cards**: Total clients, contacts, and upcoming birthdays
- **Upcoming Birthdays Widget**: Shows next 30 days of birthdays with:
  - Contact name and job title
  - Client association
  - Days until birthday
  - Birthday date formatted

#### Clients Management (`app/dashboard/clients/page.tsx`)
- List all clients with search functionality
- Create/edit/delete clients
- Assign account managers
- View contact count per client
- Role-based permissions

#### Contacts Management (`app/dashboard/contacts/page.tsx`)
- List all contacts with advanced search
- Create/edit/delete contacts
- Manage contact details (name, title, email, phone)
- **Birthday tracking** with date picker
- Associate contacts with clients
- Quick email/phone links

#### Analytics Dashboard (`app/dashboard/analytics/page.tsx`)
- Contacts distribution by client (bar chart)
- Top clients list
- Detailed client statistics
- Visual representation of data with Recharts

## API Endpoints Integration

The app integrates with these NestJS backend endpoints:

```
Authentication:
POST /api/auth/login

Users:
GET /api/users
GET /api/users/:id
PATCH /api/users/:id
DELETE /api/users/:id

Clients:
POST /api/clients
GET /api/clients?page=1&limit=20&search=acme
GET /api/clients/:id
PATCH /api/clients/:id
DELETE /api/clients/:id

Contacts:
POST /api/contacts
GET /api/clients/:clientId/contacts
GET /api/contacts/:id
PATCH /api/contacts/:id
DELETE /api/contacts/:id

Activity Logs:
GET /api/activity-logs
```

## Authentication & Authorization

### Roles
- **ADMIN**: Full access to all features
- **ACCOUNT_MANAGER**: Manage assigned clients and contacts
- **STAFF**: Read-only access

### Protected Routes
All dashboard routes require authentication. Unauthenticated users are redirected to `/login`.

### Login Credentials
Use a backend-seeded or imported user account. The frontend does not create demo users on its own.

## Birthday Tracking

The dashboard features a smart birthday tracking system:

- **Upcoming Birthdays Widget**: Shows all birthdays in the next 30 days
- **Smart Date Calculation**: Handles birthdays for the current and next year
- **Contact Details**: Display contact name, job title, and client information
- **Visual Indicators**: Days remaining and "Today!" badge for immediate birthdays
- **Add Birthday**: Optional birthday field when creating/editing contacts

## Theme Colors

The app uses a professional blue color scheme:

- **Primary Blue**: `oklch(0.517 0.211 259.773)` - Main brand color
- **Secondary Blue**: `oklch(0.72 0.096 258.549)` - Accent color
- **Neutrals**: White, grays, and dark backgrounds

All colors automatically adjust in dark mode for optimal contrast and readability.

## Development Guidelines

### Adding New Features

1. **Create API method** in `lib/api-client.ts`
2. **Build component** using shadcn/ui components
3. **Use `useAuth()`** for accessing user info and permissions
4. **Implement error handling** with Sonner toast notifications
5. **Follow the blue theme** in styling

### Running Tests

```bash
pnpm test
```

### Building for Production

```bash
pnpm build
pnpm start
```

## Environment Variables

### Required
- `NEXT_PUBLIC_API_URL` - Backend API base URL (default: http://localhost:3001/api)

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)

## Performance

- **Client-side caching** with API client
- **Optimized re-renders** with React hooks
- **Code splitting** with Next.js dynamic imports
- **Image optimization** with Next.js Image component

## Accessibility

- Semantic HTML elements
- ARIA labels and roles
- Keyboard navigation support
- High contrast color scheme
- Screen reader friendly

## Security

- **JWT Authentication** - Secure token-based auth
- **Protected Routes** - Authentication checks on all dashboard pages
- **Secure Storage** - Tokens stored with appropriate security headers
- **CSRF Protection** - Implemented via API headers
- **Input Validation** - All forms validate user input

## License

Proprietary - EdgeNet Consulting

## Support

For issues or questions, contact the development team.

---

**Built with ❤️ by the EdgeNet Development Team**
