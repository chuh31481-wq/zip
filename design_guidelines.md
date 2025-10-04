# Manus-X Design Guidelines

## Design Approach: Linear + Vercel Dashboard System

**Selected Approach:** Design System (Linear UI + Vercel Developer Aesthetics)  
**Rationale:** As a productivity-focused AI automation platform, Manus-X demands clarity, efficiency, and professional credibility. Linear's exceptional spatial design and Vercel's developer-centric aesthetics create an interface that feels both powerful and approachable.

**Core Design Principles:**
- Functional clarity: Every pixel serves user productivity
- Progressive complexity: Advanced features revealed contextually
- Real-time confidence: Live updates feel instant and trustworthy
- Information density: Pack insight without overwhelming

---

## Color Palette

### Dark Mode (Primary)
**Backgrounds:**
- Base: 222 20% 11%
- Elevated: 222 20% 14%
- Cards/Modals: 222 20% 18%
- Hover States: 222 20% 22%

**Brand:**
- Primary: 250 85% 60% (vibrant purple-blue)
- Primary Hover: 250 85% 65%
- Primary Subtle: 250 50% 25% (backgrounds)

**Semantics:**
- Success: 142 76% 36% (agent completion)
- Warning: 38 92% 50% (API warnings)
- Error: 0 84% 60% (failures)
- Info: 199 89% 48% (progress states)
- Accent: 280 65% 60% (tool highlights)

**Text Hierarchy:**
- Primary: 0 0% 98%
- Secondary: 0 0% 70%
- Tertiary: 0 0% 50%
- Disabled: 0 0% 35%

**Borders:**
- Subtle: 222 20% 25%
- Default: 222 20% 30%
- Strong: 222 20% 40%

### Light Mode (Conditional)
- Backgrounds: 0 0% 100%, 0 0% 98%, 0 0% 95%
- Text inverted with WCAG AAA contrast
- Borders: 222 15% 85%, 222 15% 75%

---

## Typography

**Font Stack:** Inter (all UI) + JetBrains Mono (code/logs)

**Hierarchy:**
- H1: 2.5rem, font-semibold, tracking-tight, leading-tight
- H2: 2rem, font-semibold, tracking-tight
- H3: 1.5rem, font-medium
- H4: 1.25rem, font-medium
- Body Large: 1.125rem, font-normal
- Body: 1rem, font-normal
- Small: 0.875rem, font-normal
- XSmall: 0.75rem, font-medium (labels, badges)
- Code: 0.875rem JetBrains Mono, tracking-tight

---

## Layout System

**Spacing Primitives:** 2, 4, 6, 8, 12, 16, 24, 32
- Inline elements: 2, 4
- Related components: 6, 8
- Section breaks: 12, 16, 24
- Page sections: 32

**Grid Architecture:**
- Sidebar: 280px fixed (desktop), slide-over (mobile)
- Main: max-w-7xl, px-6 lg:px-12
- Cards: p-6 standard, p-8 hero sections
- Dashboard columns: 2-4 responsive grid

---

## Core Components

### Navigation System
**Top Bar (64px fixed):**
- Logo + product name left
- Client switcher (multi-tenant dropdown) center-left
- Search command palette (⌘K)
- Notifications bell + user avatar right
- Dark surface with bottom border

**Sidebar:**
- Collapsible with icon-only mode
- Sections: Dashboard, Automation, Tools, Settings
- Active state: primary background + left accent bar
- Hover: subtle background lift

### Dashboard Hero Section
**Automation Command Center:**
- Large prompt textarea (min-h-32) with gradient border on focus
- Floating label: "Describe what you want to automate..."
- Token counter bottom-right (tertiary text)
- Primary button: "Automate" (w-full mobile, w-auto desktop)
- Recent suggestions chips below (dismissible)

**Real-time Progress Panel:**
- Expandable accordion (triggered on automation start)
- Step list with status indicators: spinner (active), check (done), X (failed)
- Live log stream: monospace, syntax-highlighted JSON/responses
- Smooth height transitions, auto-scroll to latest

### Data Displays
**Stat Cards Grid (2-4 columns):**
- Large metric number (3rem, primary text)
- Label (small, secondary text)
- Trend indicator: arrow + percentage (success/error colors)
- Sparkline chart (optional, 40px height)

**Task History Table:**
- Sticky header with sort controls
- Columns: Status badge, Task name, Tools used (chips), Time (relative), Actions
- Expandable rows: full execution log on click
- Pagination: load more pattern

**Tool Library Grid (3 columns desktop, 1 mobile):**
- Tool icon/avatar 48px, colored background
- Name + description (2 lines truncated)
- Metadata: usage count, visibility badge
- Quick actions: Edit, Clone, Delete (icon buttons)

### Form Inputs
**Text Fields:**
- Background: elevated surface color
- Border: subtle, primary on focus with glow effect
- Labels: small caps, tertiary text, floating animation
- Helper text: small, tertiary, below input
- Error state: error color border + message

**API Key Cards:**
- Service logo 32px + name
- Masked key display: "sk-...xY2Z"
- Visibility toggle (eye icon)
- Status badge: "Connected" (success) / "Add Key" (tertiary)
- Test connection button (secondary)

### Overlays
**Modals:**
- Backdrop: blur-md with 40% dark overlay
- Container: max-w-2xl, tertiary background, rounded-xl
- Header with close (X) top-right
- Footer actions: Cancel (secondary) + Primary right-aligned

**Toasts:**
- Bottom-right stack
- Icon + message + action (optional)
- Auto-dismiss 5s
- Slide-in entrance, fade-out exit

---

## Animations

**Interaction Timing:**
- Micro-interactions: 150ms ease-in-out
- Panel expansions: 250ms ease-out
- Page transitions: 300ms ease-in-out with stagger (50ms)

**Motion Patterns:**
- Button press: scale(0.98) on active
- Success: brief scale-up pulse (1.05x)
- Loading: indeterminate progress bars, spinning icons
- Focus states: glow animation (0.2s)

**Prohibited:** Parallax, continuous animations, decorative motion

---

## Images & Media

**Dashboard Context:**
- Empty states: Minimal line-art illustrations (no photos)
  - "No tasks": Simple agent workflow diagram
  - "Connect APIs": Integration nodes graphic
- User avatars: 40px circles, colored backgrounds with initials
- Service logos: 24-32px, grayscale with brand color on hover
- Tool icons: 48px, gradient backgrounds

**Marketing/Landing (if applicable):**
- Hero: Full-width abstract tech visualization or dashboard screenshot
  - Gradient overlay (dark bottom) for CTA readability
  - Suggested: 3D isometric AI agent network illustration
- Feature showcases: Annotated product screenshots with zoom highlights
- No generic stock photos - all imagery custom or product-focused

---

## Key Screen Specifications

**Login/Signup:**
- Centered card (max-w-md)
- Logo + tagline top
- Form with social auth options
- "Continue with" buttons (outline variant)

**Main Dashboard:**
- Stat cards row (4 columns)
- Hero prompt box (full-width, centered)
- Recent tasks table below
- Sidebar with quick tool access

**API Management:**
- Service cards grid (2-3 columns)
- Connection status prominent
- Bulk actions: "Test All" button

**Agent Execution View:**
- Full-width progress panel (always visible)
- Execution plan visualization: flowchart-style nodes
- Live log terminal with copy button
- Export results button (download JSON/CSV)

**Tool Builder:**
- Split view: form left (60%), preview right (40%)
- Code editor with syntax highlighting
- Test runner with sample inputs

---

## Multi-Tenant Patterns

**Client Switcher:**
- Dropdown in top bar
- Client logo + name
- Search filter for 10+ clients
- "Add Client" action at bottom

**Permission Indicators:**
- Role badges: Admin, Member, Viewer
- Disabled states for restricted actions
- Tooltip explanations on hover

---

## Responsive Breakpoints

- Mobile: < 768px (stacked layouts, drawer nav)
- Tablet: 768-1024px (2-column grids)
- Desktop: > 1024px (full multi-column, sidebar visible)