# Care Platform Design System

Inspired by modern SaaS applications with clean, professional aesthetics.

## Color Palette

### Primary
- **Indigo 600** (#4F46E5) - Primary actions, active states, primary buttons
- **Indigo 700** (#4338CA) - Hover states for primary buttons
- **Indigo 100** (#E0E7FF) - Light backgrounds, badges
- **Indigo 50** (#EEF2FF) - Very light backgrounds

### Neutral Grays
- **Gray 900** (#111827) - Headings, primary text
- **Gray 700** (#374151) - Body text, secondary text
- **Gray 600** (#4B5563) - Tertiary text, labels
- **Gray 500** (#6B7280) - Muted text, placeholders
- **Gray 400** (#9CA3AF) - Disabled text
- **Gray 300** (#D1D5DB) - Borders, dividers
- **Gray 200** (#E5E7EB) - Light borders
- **Gray 100** (#F3F4F6) - Subtle backgrounds
- **Gray 50** (#F9FAFB) - Page background, alternate rows

### Semantic Colors (Use Sparingly)
- **Green 600** (#16A34A) - Success states, approvals
- **Green 100** (#DCFCE7) - Success backgrounds
- **Red 600** (#DC2626) - Errors, destructive actions
- **Red 100** (#FEE2E2) - Error backgrounds
- **Yellow 600** (#CA8A04) - Warnings
- **Yellow 100** (#FEF9C3) - Warning backgrounds
- **Yellow 50** (#FEFCE8) - Light warning backgrounds

### White
- **White** (#FFFFFF) - Card backgrounds, input backgrounds

## Typography

### Font Families
- **Sans-serif**: System default (Arial, Helvetica, sans-serif)
- Clean, readable, professional

### Sizes
- **3xl** (30px) - Page titles
- **2xl** (24px) - Section headings
- **xl** (20px) - Card titles
- **lg** (18px) - Subsection headings
- **base** (16px) - Body text
- **sm** (14px) - Secondary text, labels
- **xs** (12px) - Captions, metadata

### Weights
- **Bold** (700) - Page titles
- **Semibold** (600) - Section headings, card titles
- **Medium** (500) - Labels, button text
- **Normal** (400) - Body text

## Spacing

### Padding/Margin Scale
- **1** (4px)
- **2** (8px)
- **3** (12px)
- **4** (16px)
- **6** (24px)
- **8** (32px)
- **12** (48px)

### Common Patterns
- **Card padding**: `p-6` (24px)
- **Section spacing**: `space-y-6` (24px between sections)
- **Form field spacing**: `space-y-4` (16px between fields)
- **Button padding**: `px-4 py-2` or `px-6 py-3`

## Components

### Buttons

**Primary Button**
```tsx
className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-medium transition"
```

**Secondary Button**
```tsx
className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-6 py-3 rounded-lg font-medium transition"
```

**Danger Button**
```tsx
className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium transition"
```

**Disabled State**
```tsx
className="bg-gray-200 text-gray-400 px-6 py-3 rounded-lg cursor-not-allowed"
disabled={true}
```

### Cards

**Standard Card**
```tsx
className="bg-white border border-gray-300 rounded-lg overflow-hidden"
```

**Card Header**
```tsx
className="px-6 py-4 bg-gray-50 border-b border-gray-300"
```

**Card Body**
```tsx
className="p-6"
```

### Forms

**Input Field**
```tsx
className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
```

**Label**
```tsx
className="block text-sm font-medium text-gray-900 mb-1"
```

**Textarea**
```tsx
className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
rows={3}
```

### Badges

**Status Badge (Neutral)**
```tsx
className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-700"
```

**Success Badge**
```tsx
className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800"
```

**Warning Badge**
```tsx
className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800"
```

**Error Badge**
```tsx
className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800"
```

**Info/Primary Badge**
```tsx
className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800"
```

### Alert/Banner Components

**Info Banner**
```tsx
<div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
  <div className="flex gap-3">
    <svg className="h-5 w-5 text-indigo-600 flex-shrink-0">...</svg>
    <div>
      <p className="text-sm font-medium text-gray-900">Title</p>
      <p className="text-sm text-gray-700 mt-1">Description</p>
    </div>
  </div>
</div>
```

**Success Banner**
```tsx
<div className="bg-green-50 border border-green-200 rounded-lg p-4">
  <p className="text-sm text-green-700">Message</p>
</div>
```

**Warning Banner**
```tsx
<div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
  <div className="flex gap-3">
    <svg className="h-5 w-5 text-yellow-600 flex-shrink-0">...</svg>
    <div>
      <p className="text-sm font-medium text-gray-900">Title</p>
      <p className="text-sm text-gray-700 mt-1">Description</p>
    </div>
  </div>
</div>
```

**Error Banner**
```tsx
<div className="bg-red-50 border border-red-200 rounded-lg p-4">
  <p className="text-sm text-red-700">Error message</p>
</div>
```

### Layout

**Page Container**
```tsx
<div className="space-y-6">
  {/* Sections with consistent 24px spacing */}
</div>
```

**Page Header**
```tsx
<div>
  <h2 className="text-2xl font-bold text-gray-900">Page Title</h2>
  <p className="text-gray-600 mt-1">Subtitle or description</p>
</div>
```

**Search Results Page Layout** (inspired by job search interfaces)
```tsx
<div className="min-h-screen bg-gray-50">
  {/* Top Navigation Bar */}
  <div className="bg-white border-b border-gray-200">
    <div className="px-6 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Page Title</h1>
          <p className="text-sm text-gray-600 mt-1">Subtitle or description</p>
        </div>
      </div>
    </div>
  </div>

  {/* Search Bar */}
  <div className="bg-white border-b border-gray-200 px-6 py-4">
    <div className="flex items-center gap-4">
      {/* Search controls */}
    </div>
  </div>

  {/* Main Content Area */}
  <div className="flex-1 flex">
    {/* Results Column */}
    <div className="flex-1 px-6 py-6">
      {/* Results content */}
    </div>
  </div>
</div>
```

**Section**
```tsx
<div className="bg-white border border-gray-300 rounded-lg overflow-hidden">
  <div className="px-6 py-4 bg-gray-50 border-b border-gray-300">
    <h3 className="text-lg font-semibold text-gray-900">Section Title</h3>
  </div>
  <div className="p-6">
    {/* Section content */}
  </div>
</div>
```

### Lists

**List Item**
```tsx
<div className="border-b border-gray-200 p-6 hover:bg-gray-50 transition">
  {/* Item content */}
</div>
```

**Last Item** (no bottom border)
```tsx
<div className="p-6 hover:bg-gray-50 transition">
  {/* Item content */}
</div>
```

### Results Cards

**Search Results Card** (inspired by job search interfaces)
```tsx
<Link className="block bg-white border border-gray-300 rounded-lg p-6 hover:bg-gray-50 transition">
  <div className="flex items-start justify-between">
    {/* Left Section - Logo and Basic Info */}
    <div className="flex items-start gap-4 flex-1">
      {/* Logo */}
      <div className="flex-shrink-0">
        <img 
          src={logoUrl} 
          alt={name}
          className="h-12 w-12 rounded-lg object-cover border border-gray-300"
        />
      </div>
      
      {/* Main Info */}
      <div className="flex-1 min-w-0">
        <h3 className="text-lg font-semibold text-gray-900 mb-1">
          {title}
        </h3>
        <p className="text-sm text-gray-600 mb-2">{subtitle}</p>
        
        {/* Metadata with icons */}
        <div className="flex items-center gap-4 text-sm text-gray-500">
          <div className="flex items-center gap-1">
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span>{location}</span>
          </div>
          <div className="flex items-center gap-1">
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>{distance}</span>
          </div>
        </div>
      </div>
    </div>

    {/* Right Section - Actions */}
    <div className="flex items-center gap-3">
      {/* Save/Favorite Button */}
      <button className="p-2 hover:bg-gray-100 rounded-lg transition">
        <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
        </svg>
      </button>

      {/* Action Button */}
      <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition">
        Details
      </button>
    </div>
  </div>
</Link>
```

**Results Card Container**
```tsx
<div className="space-y-3">
  {/* Multiple result cards with 12px spacing */}
</div>
```

## Icons

- Use heroicons (outline for general UI, solid for filled states)
- Size: `h-5 w-5` for inline icons, `h-6 w-6` for larger icons
- Color: Match text color or use semantic colors

## Shadows

Minimize shadow usage. Prefer borders for card definition.

**When needed:**
- **Light shadow**: `shadow-sm` - Subtle elevation
- **Medium shadow**: `shadow` - Standard cards (use sparingly)

## Borders

- **Standard border**: `border border-gray-300`
- **Light border**: `border border-gray-200`
- **Semantic borders**: `border border-red-200`, `border border-green-200`, etc.

## Rounded Corners

- **Buttons**: `rounded-lg` (8px)
- **Cards**: `rounded-lg` (8px)
- **Badges**: `rounded-full`
- **Inputs**: `rounded-lg` (8px)
- **Avatars**: `rounded-full`

## Transitions

Add to interactive elements:
```tsx
className="transition hover:bg-indigo-700"
```

## States

### Hover
- **Buttons**: Darken by one shade
- **Cards**: `hover:bg-gray-50`
- **Links**: `hover:text-indigo-700`

### Focus
- **Inputs**: `focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500`
- **Buttons**: `focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500`

### Disabled
- **Buttons**: `disabled:opacity-50 disabled:cursor-not-allowed`
- **Inputs**: `disabled:bg-gray-100 disabled:text-gray-500`

## Best Practices

### DO ✅
- Use indigo as primary brand color consistently
- Use gray for neutral UI elements
- Use semantic colors (red, green, yellow) only for their meaning
- Keep consistent spacing (multiples of 4px)
- Use font-medium or font-semibold for emphasis
- Use rounded-lg for most UI elements
- Use borders instead of heavy shadows

### DON'T ❌
- Mix multiple primary colors (blue, purple, teal together)
- Use more than 2-3 shades of a color in one view
- Use heavy shadows everywhere
- Mix border-l-4 and border styles
- Use emerald, teal, cyan (stick to green for success)
- Use text smaller than 12px
- Use bold text for body copy

## Example Implementations

### Dashboard Card with Stats
```tsx
<div className="bg-white border border-gray-300 rounded-lg p-6">
  <div className="text-sm font-medium text-gray-600">Total Users</div>
  <div className="mt-2 text-3xl font-bold text-gray-900">1,234</div>
  <p className="text-xs text-gray-500 mt-1">+12% from last month</p>
</div>
```

### Form Section
```tsx
<div className="space-y-4">
  <div>
    <label className="block text-sm font-medium text-gray-900 mb-1">
      Email Address
    </label>
    <input
      type="email"
      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
      placeholder="you@example.com"
    />
  </div>
</div>
```

### Action Bar
```tsx
<div className="flex items-center justify-between">
  <h3 className="text-lg font-semibold text-gray-900">Section Title</h3>
  <button className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium">
    + Add New
  </button>
</div>
```
