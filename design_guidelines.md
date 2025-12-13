# Design Guidelines: Umrah/Hajj Travel Booking Mobile App

## Architecture Decisions

### Authentication
**Auth Required** - The app involves user accounts, bookings, document storage, and backend synchronization.

**Implementation:**
- Apple Sign-In (iOS required)
- Google Sign-In (cross-platform)
- Email/Phone authentication
- Login/signup screens with privacy policy and terms links
- Account screen with logout (confirmation alert) and delete account (nested under Settings > Account > Delete with double confirmation)

### Navigation
**Tab Navigation (5 tabs)** - The app has distinct feature areas with a core action:

1. **Explore** (Home/Search) - Package discovery
2. **Bookings** - User's reservations
3. **Book** (Center FAB) - Core action: Quick search/new booking
4. **Messages** - In-app chat support
5. **Profile** - User account and settings

**Additional Stack Navigation:**
- Authentication stack (login, signup)
- Booking wizard (modal stack, 6 steps)
- Package details (push navigation)
- Settings (push from Profile)

### Right-to-Left (RTL) Support
- Auto-detect device locale on launch
- Language selector in Settings with immediate UI flip
- All layouts must support RTL mirroring for Arabic
- Text alignment follows language direction
- Navigation gestures respect RTL (swipe right to go forward in Arabic)

## Screen Specifications

### 1. Explore (Search/Home) Screen
**Purpose:** Discover and search travel packages

**Layout:**
- Custom transparent header with app logo (center) and language selector (right button)
- Scrollable main content with top inset: headerHeight + Spacing.xl
- Bottom inset: tabBarHeight + Spacing.xl

**Components:**
- Hero search card (elevated, rounded) with:
  - Departure city dropdown (Tunisia/Morocco/France airports)
  - Destination dropdown (Mecca, Medina, other)
  - Date range picker
  - Package type chips (Umrah, Hajj, Tour)
  - Search button (primary action)
- Featured packages horizontal scroll
- Package cards grid with:
  - Image (16:9 aspect ratio)
  - Badge (Umrah/Hajj/Tour) overlaid top-right
  - Title, price (in selected currency), dates
  - Star rating (mock data)

### 2. Package Details Screen
**Purpose:** View comprehensive package information

**Layout:**
- Default navigation header with back button (left), share icon (right)
- Scrollable content with top inset: Spacing.xl, bottom inset: 80px (floating CTA)
- Floating "Book Now" button with shadow (shadowOffset: {width: 0, height: 2}, shadowOpacity: 0.10, shadowRadius: 2)

**Components:**
- Photo gallery carousel (full-width, page indicators)
- Package title and price (large, prominent)
- Tab selector: Overview | Itinerary | Reviews
- Included/Excluded checklist with icons
- Hotel/flight details cards
- Reviews list (mock avatars, ratings, text)
- Cancellation policy expandable section

### 3. Booking Wizard (Modal Stack)
**Purpose:** Complete multi-step reservation process

**Step Screens (6 total):**

**Step 1: Package & Dates**
- Scrollable form, top inset: headerHeight + Spacing.xl
- Header: "Step 1 of 6" subtitle, close button (left), progress bar
- Date picker, departure city selector
- Flight options cards (if multiple airlines)
- Submit button below form

**Step 2: Travelers**
- List of traveler forms (name, passport, DOB, nationality)
- Add traveler button (secondary style)
- Room sharing toggle per traveler
- Submit button below form

**Step 3: Extras**
- Checkbox list: Visa processing, Insurance, Private transfer, Guided tours
- Each with price indicator
- Submit button below form

**Step 4: Room/Seat Assignment** (if applicable)
- Visual seat/room selector (mock diagram)
- Submit button below form

**Step 5: Summary**
- Scrollable list of all selections
- Price breakdown (line items)
- Promo code input with apply button
- Total price (large, bold)
- Submit button: "Proceed to Payment"

**Step 6: Payment** (Mock)
- Payment method selector (cards, wallet, bank transfer)
- Card input fields (if card selected)
- Secure payment badge
- Submit button: "Complete Booking"

### 4. Confirmation Screen (Modal)
**Purpose:** Booking success feedback

**Layout:**
- Non-transparent header with close button
- Scrollable content with safe insets

**Components:**
- Success icon/animation (large, centered)
- Booking reference number (large, copyable)
- QR code (e-voucher mock)
- Download itinerary button (PDF mock)
- View booking details button
- Done button (primary)

### 5. Bookings Screen
**Purpose:** Manage user's reservations

**Layout:**
- Default header with "Bookings" title, filter icon (right)
- Scrollable list with top inset: Spacing.xl, bottom inset: tabBarHeight + Spacing.xl

**Components:**
- Tab selector: Upcoming | Past | Cancelled
- Booking cards with:
  - Package type badge
  - Destination, dates
  - Traveler count
  - Status indicator (Confirmed/Pending/Cancelled)
  - Tap to view details

### 6. Messages Screen
**Purpose:** In-app support chat

**Layout:**
- Default header with "Support" title
- Chat list view with top inset: Spacing.xl, bottom inset: tabBarHeight + Spacing.xl

**Components:**
- Chat conversation items (support agent avatar, last message, timestamp)
- Floating new message button (bottom-right with shadow)

### 7. Profile Screen
**Purpose:** User account management

**Layout:**
- Custom transparent header
- Scrollable content with top inset: headerHeight + Spacing.xl, bottom inset: tabBarHeight + Spacing.xl

**Components:**
- User avatar (circular, large) with edit button
- Name and email display
- Settings list:
  - Personal Info (push navigation)
  - Documents (push to list: passport, visa metadata)
  - Language & Region
  - Currency
  - Prayer Times (toggle + settings)
  - Notifications
  - Help & FAQ
  - About
  - Log Out (red text)

### 8. Prayer Times Screen (Optional Feature)
**Purpose:** Display Islamic prayer times

**Layout:**
- Default header with "Prayer Times" title
- Scrollable content with safe insets

**Components:**
- Current prayer indicator (highlighted card)
- Prayer times list (Fajr, Dhuhr, Asr, Maghrib, Isha) with countdown to next
- Location selector (auto-detect or manual)
- Notification preferences toggle

## Design System

### Color Palette
**Primary:** Deep teal (#00796B) - evokes trust, spirituality, travel
**Secondary:** Gold/amber (#FFA726) - premium, warmth
**Accent:** Rich purple (#7B1FA2) - Hajj/Umrah association
**Background:** Off-white (#F5F5F5) for main screens, white for cards
**Text:** Dark gray (#212121) primary, medium gray (#757575) secondary
**Error:** Red (#D32F2F)
**Success:** Green (#388E3C)

### Typography
**Primary Font:** System default (San Francisco iOS, Roboto Android)
**Headings:** Bold, 24-28pt for screen titles, 18-20pt for card titles
**Body:** Regular, 16pt for primary text, 14pt for secondary
**Captions:** Regular, 12pt for metadata, labels
**Right-to-Left:** Use native system fonts for Arabic (ensure proper RTL rendering)

### Touchable Feedback
- Cards: subtle scale (0.98) + opacity (0.7) on press
- Buttons: opacity (0.8) on press
- List items: background color change to light gray on press
- Floating buttons: scale (0.95) + shadow reduction on press

### Spacing Scale
- xs: 4px
- sm: 8px
- md: 16px
- lg: 24px
- xl: 32px

## Visual Design

### Icons
- Use **Feather** icons from @expo/vector-icons for all UI elements
- Navigation tab icons: 24px
- Header actions: 24px
- Card/list icons: 20px
- No emojis; use appropriate icons (plane for flights, bed for hotels, etc.)

### Assets Required
1. **App Logo** - Horizontal lockup for header, square for icon
2. **Package Category Icons** - Umrah badge, Hajj badge, Tour badge (distinct, recognizable)
3. **Placeholder Package Images** - 4-6 generic travel/religious site photos (Mecca, Medina, travel scenes)
4. **Empty State Illustrations** - No bookings, no search results, no messages (simple, minimalist)
5. **Payment Method Icons** - Card, wallet, bank (generic)
6. **Default User Avatar** - Single elegant avatar with Islamic geometric pattern

### Shadows & Elevation
- Cards: shadowOffset {width: 0, height: 1}, shadowOpacity: 0.08, shadowRadius: 2
- **Floating buttons (FAB, CTA):** shadowOffset {width: 0, height: 2}, shadowOpacity: 0.10, shadowRadius: 2
- Modals: shadowOffset {width: 0, height: 4}, shadowOpacity: 0.15, shadowRadius: 8

### Accessibility
- Minimum touch target: 44x44pt (iOS), 48x48dp (Android)
- Color contrast ratio: 4.5:1 for text, 3:1 for UI components
- Support dynamic type scaling (120% minimum)
- All interactive elements have accessible labels
- Screen reader optimization for Arabic RTL navigation

### Multi-Currency Display
- Currency symbol before amount (e.g., €1,250 or DT 3,500)
- Thousand separators based on locale
- Currency selector in Profile shows all supported currencies
- Real-time conversion rate disclaimer (mock)