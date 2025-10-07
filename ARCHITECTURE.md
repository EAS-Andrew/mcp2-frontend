# Frontend Architecture

## Dashboard Structure

Each user role has its own dashboard directory with a consistent structure:

```
app/dashboard/
  ├── <role>/
  │   ├── layout.tsx           # Role-specific sidebar layout
  │   ├── page.tsx            # Main dashboard page
  │   ├── components/         # Role-specific components
  │   └── [feature]/          # Sub-pages (future)
  │       └── page.tsx
```

### Current Dashboards

**Admin Dashboard** (`/dashboard/admin`)
- **Layout**: Left sidebar with expanding user menu
- **Nav Items**:
  - Dashboard (overview, approvals with inline docs)
  - Area Coordinators (manage coordinators)
  - Settings (platform settings)
- **Components**:
  - `components/PendingUserCard.tsx` - User approval with document review
  - `components/CreateCoordinatorForm.tsx` - Create coordinator form

**Area Coordinator Dashboard** (`/dashboard/area-coordinator`)
- **Layout**: Left sidebar with expanding user menu
- **Nav Items**:
  - Dashboard (overview/stats)
  - Provider Approvals (approve CARE_PROVIDER)
  - Risk Assessments (for CARE_COORDINATOR)
- **Components**: TBD

**Care Coordinator Dashboard** (`/dashboard/care-coordinator`)
- **Layout**: Left sidebar with expanding user menu
- **Nav Items**:
  - Dashboard (overview)
  - Care Receivers (manage recipients)
  - Schedule (calendar view)
  - Find Providers (browse/search)
- **Components**: TBD

**Care Provider Dashboard** (`/dashboard/care-provider`)
- **Layout**: Left sidebar with expanding user menu
- **Nav Items**:
  - Dashboard (assignments, stats)
  - My Schedule (calendar)
  - Availability (manage availability)
  - Earnings (financial tracking)
- **Components**: TBD

**Company Owner Dashboard** (`/dashboard/company-owner`)
- **Layout**: Left sidebar with expanding user menu
- **Nav Items**:
  - Dashboard (company overview)
  - Staff Management (invite, manage staff)
  - Company Settings (profile, billing)
- **Components**: TBD

## Layout Features

### Sidebar Layout (all dashboards)

**Structure:**
```tsx
<div className="min-h-screen bg-gray-50 flex">
  {/* Sidebar */}
  <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
    {/* Logo */}
    <div className="h-16 flex items-center px-6 border-b border-gray-200">
      <Link href="/dashboard" className="text-lg font-bold text-gray-900">
        Care Platform
      </Link>
    </div>

    {/* Navigation */}
    <nav className="flex-1 p-4 space-y-1">
      {/* Nav items */}
    </nav>

    {/* User Menu at Bottom */}
    <div className="border-t border-gray-200">
      {/* Expanding user menu */}
    </div>
  </aside>

  {/* Main Content */}
  <main className="flex-1 overflow-auto">
    <div className="max-w-7xl mx-auto px-8 py-8">
      {children}
    </div>
  </main>
</div>
```

**Features:**
- **Persistent sidebar** (256px wide)
- **Active state highlighting** - Indigo background for current page
- **User avatar** with initials
- **Expanding user menu** with:
  - Profile Settings
  - Sign Out
- **Smooth transitions** on all interactions

## Shared Components

### Global Components (`/components`)
- `StatusBanner.tsx` - Approval/assessment status banners
- `DocumentUpload.tsx` - Document upload interface
- `DashboardLayout.tsx` - ⚠️ DEPRECATED (replaced by role-specific layouts)

### Role-Specific Components
Each dashboard can have its own `components/` directory for role-specific UI elements.

Example:
```
/dashboard/admin/components/
  ├── PendingUserCard.tsx
  └── CreateCoordinatorForm.tsx
```

## Routing

### Authentication Flow
1. `/` - Home page (unauthenticated)
2. `/login` - Sign in
3. `/register` - Sign up
4. `/select-role` - Role selection (first-time users)
5. `/dashboard` - Router (redirects to role-specific dashboard)

### Role-Specific Routes
Each role has isolated routes under `/dashboard/<role>/`:

- `/dashboard/admin/*`
- `/dashboard/area-coordinator/*`
- `/dashboard/care-coordinator/*`
- `/dashboard/care-provider/*`
- `/dashboard/company-owner/*`

## Navigation Patterns

### Active State
```tsx
const isActive = pathname === item.href;
className={`... ${isActive ? 'bg-indigo-50 text-indigo-700 border border-indigo-200' : 'text-gray-700 hover:bg-gray-100'}`}
```

### User Menu (Bottom of Sidebar)
```tsx
const [userMenuOpen, setUserMenuOpen] = useState(false);

<button onClick={() => setUserMenuOpen(!userMenuOpen)}>
  {/* User avatar + info */}
  <svg className={`transition-transform ${userMenuOpen ? 'rotate-180' : ''}`}>
    {/* Chevron icon */}
  </svg>
</button>

{userMenuOpen && (
  <div className="px-4 pb-4 space-y-1">
    {/* Menu items */}
  </div>
)}
```

## Best Practices

### DO ✅
- Keep role-specific components in `<role>/components/`
- Use the sidebar layout for all dashboards (consistency)
- Place shared components in `/components`
- Follow the design system (see DESIGN_SYSTEM.md)

### DON'T ❌
- Mix role-specific components in global `/components`
- Create multiple layout patterns (stick to sidebar)
- Use the deprecated `DashboardLayout.tsx`

## Future Expansion

To add a new page to a dashboard:

1. Create the page file:
   ```
   /dashboard/<role>/<feature>/page.tsx
   ```

2. Add nav item to `layout.tsx`:
   ```tsx
   { href: '/dashboard/<role>/<feature>', label: 'Feature', icon: '...' }
   ```

3. Implement the page using design system components

## Migration Notes

- ✅ All dashboards now use role-specific layouts
- ✅ Admin components moved to `/dashboard/admin/components/`
- ✅ Old `DashboardLayout.tsx` kept for backward compatibility (not used)
- ✅ All layouts follow consistent pattern with sidebar + user menu

