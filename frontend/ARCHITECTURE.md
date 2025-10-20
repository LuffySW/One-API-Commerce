# Frontend Architecture Overview

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Express Application                      │
│                        (app.js)                             │
└─────────────────┬───────────────────────────────────────────┘
                  │
        ┌─────────┴─────────┐
        │                   │
   ┌────▼────┐         ┌────▼────────┐
   │ Session │         │ Static Files│
   │ Manager │         │   Serving   │
   └────┬────┘         └─────────────┘
        │
        │ theme preference
        │
   ┌────▼──────────────────────────────────────────┐
   │          ViewEngine (core/viewEngine.js)      │
   │  Template Resolution & Rendering Engine       │
   └────┬─────────────────────────────────────┬────┘
        │                                     │
        │ resolves templates                  │ pre-renders areas
        │                                     │
   ┌────▼────────────┐              ┌────────▼──────────┐
   │ Template Files  │              │   AreaManager     │
   │                 │              │ (Region System)   │
   │ /themes/shared/ │              └────────┬──────────┘
   │   layout.ejs    │                       │
   │   home.ejs      │              ┌────────▼──────────┐
   │   partials/     │              │  Registered Areas │
   │   products/     │              │  - header         │
   └─────────────────┘              │  - footer         │
                                    │  - sidebar        │
                                    └───────────────────┘
```

## 🎨 Theme System Flow

```
User Request
    │
    ▼
┌─────────────────┐
│ Session Check   │ ──► Theme = req.session.theme || 'default'
└────────┬────────┘
         │
         ▼
┌──────────────────────────────────────────────────────┐
│            ViewEngine Initialization                 │
│  new ViewEngine(themesPath, currentTheme)            │
└────────┬─────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────┐
│         Template Resolution Strategy                │
│                                                     │
│  1. Check: /themes/shared/{view}.ejs               │
│     ✅ EXISTS → Use shared template                │
│     ❌ NOT FOUND → Check theme-specific             │
│                                                     │
│  2. Check: /themes/{currentTheme}/{view}.ejs       │
│     ✅ EXISTS → Use theme template                 │
│     ❌ NOT FOUND → Error                           │
└────────┬────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────┐
│              CSS Loading Order                      │
│                                                     │
│  1. Bootstrap 5.3 (CDN)                            │
│  2. /themes/shared/css/base.css                    │
│  3. /themes/{currentTheme}/css/theme.css           │
└────────┬────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────┐
│           Rendered HTML Output                      │
│  HTML Structure (Shared) + Theme Styles (Dynamic)   │
└─────────────────────────────────────────────────────┘
```

## 📦 Component Structure

### 1. Template Engine Abstraction

**File**: `core/viewEngine.js`

**Purpose**: Abstract layer untuk rendering templates dengan dukungan multi-theme

**Key Methods**:
```javascript
setTheme(themeName)           // Switch active theme
render(viewName, data)        // Render view with layout
renderPartial(partialName)    // Render partial component
```

**Features**:
- ✅ Shared template prioritization
- ✅ Theme-specific fallback
- ✅ Area pre-rendering
- ✅ Session-based theme storage

### 2. Area Management System

**File**: `core/areaManager.js`

**Purpose**: Dynamic content region management (header, footer, sidebar)

**Key Methods**:
```javascript
registerArea(name, components)    // Define area with components
renderArea(name, viewEngine)      // Render all components in area
addComponentToArea(area, comp)    // Dynamically add component
```

**Registered Areas**:
```
┌────────────────────────────────────┐
│          HEADER AREA               │
│  Components: [navbar]              │
└────────────────────────────────────┘

┌──────────────┬─────────────────────┐
│   SIDEBAR    │    MAIN CONTENT     │
│              │                     │
│ Components:  │  <%- body %>        │
│ - categories │                     │
│ - filters    │                     │
└──────────────┴─────────────────────┘

┌────────────────────────────────────┐
│          FOOTER AREA               │
│  Components: [footer-info]         │
└────────────────────────────────────┘
```

### 3. Theme Structure

```
themes/
│
├── shared/                      # 🌐 Universal Templates
│   ├── layout.ejs              # Base HTML structure
│   ├── home.ejs                # Homepage view
│   ├── css/
│   │   └── base.css            # Common styles (scrollbar, animations)
│   ├── js/
│   │   └── main.js             # Common functionality (cart, tooltips)
│   ├── partials/
│   │   ├── navbar.ejs          # Navigation bar
│   │   ├── footer.ejs          # Footer section
│   │   ├── categories-widget.ejs
│   │   └── filters-widget.ejs
│   └── products/
│       ├── catalog.ejs         # Product listing
│       └── detail.ejs          # Product detail
│
├── default/                     # ☀️ Light Theme
│   ├── css/
│   │   └── theme.css           # Light colors (white, blue, etc.)
│   └── js/
│       └── main.js             # Light theme behaviors
│
└── dark/                        # 🌙 Dark Theme
    ├── css/
    │   └── theme.css           # Dark colors (#0d1117, #58a6ff)
    └── js/
        └── main.js             # Dark theme behaviors (glow effects)
```

## 🔄 Theme Switching Flow

```
┌──────────────┐
│ User clicks  │
│ theme button │
└──────┬───────┘
       │
       ▼
┌─────────────────────────────────┐
│ JavaScript: switchTheme(theme)  │
└──────┬──────────────────────────┘
       │
       ▼
┌─────────────────────────────────┐
│ POST /theme/switch              │
│ Body: { theme: 'dark' }         │
└──────┬──────────────────────────┘
       │
       ▼
┌─────────────────────────────────┐
│ Server validates theme          │
│ validThemes = ['default','dark']│
└──────┬──────────────────────────┘
       │
       ▼
┌─────────────────────────────────┐
│ req.session.theme = 'dark'      │
│ Save to session storage         │
└──────┬──────────────────────────┘
       │
       ▼
┌─────────────────────────────────┐
│ Response: { success: true }     │
└──────┬──────────────────────────┘
       │
       ▼
┌─────────────────────────────────┐
│ window.location.reload()        │
│ Page reloads with new theme     │
└─────────────────────────────────┘
```

## 🎯 Request Lifecycle

```
HTTP GET /
    │
    ▼
┌─────────────────────────────────┐
│ Middleware: Set theme from      │
│ session or use default          │
│ req.session.theme || 'default'  │
└────────┬────────────────────────┘
         │
         ▼
┌─────────────────────────────────┐
│ Initialize ViewEngine with      │
│ currentTheme                    │
│ Store in res.locals             │
└────────┬────────────────────────┘
         │
         ▼
┌─────────────────────────────────┐
│ Route Handler: GET /            │
│ Prepare data (products, etc.)   │
└────────┬────────────────────────┘
         │
         ▼
┌─────────────────────────────────┐
│ viewEngine.render('home', {...})│
│ Template: /themes/shared/home   │
└────────┬────────────────────────┘
         │
         ▼
┌─────────────────────────────────┐
│ Pre-render areas:               │
│ - headerArea (navbar)           │
│ - footerArea (footer)           │
│ - sidebarArea (widgets)         │
└────────┬────────────────────────┘
         │
         ▼
┌─────────────────────────────────┐
│ Render view with layout:        │
│ layout.ejs wraps home.ejs       │
└────────┬────────────────────────┘
         │
         ▼
┌─────────────────────────────────┐
│ Load CSS in order:              │
│ 1. Bootstrap CDN                │
│ 2. base.css (shared)            │
│ 3. theme.css (dark or default)  │
└────────┬────────────────────────┘
         │
         ▼
┌─────────────────────────────────┐
│ Send HTML to client             │
└─────────────────────────────────┘
```

## 📊 File Dependencies Graph

```
app.js
  │
  ├─► core/viewEngine.js
  │     │
  │     ├─► themes/shared/layout.ejs
  │     ├─► themes/shared/home.ejs
  │     └─► themes/shared/partials/*.ejs
  │
  ├─► core/areaManager.js
  │     │
  │     └─► Manages component rendering
  │
  ├─► themes/shared/css/base.css
  │
  └─► themes/{theme}/css/theme.css
        │
        └─► CSS Variables:
              --bg-primary
              --text-primary
              --brand-color
              --border-color
```

## 🚀 Key Features Implemented

### ✅ Template Engine Abstraction
- Single engine handles all template operations
- Async rendering support
- Partial component system
- Theme-aware rendering

### ✅ Layout & Partial System
- Master layout wraps all pages
- Reusable partials (navbar, footer, widgets)
- Dynamic content injection (`<%- body %>`)
- Area pre-rendering for complex components

### ✅ Area/Region Management
- Named regions (header, footer, sidebar)
- Component-based architecture
- Dynamic area rendering
- Flexible component registration

### ✅ Theme System
- Session-based theme persistence
- Shared template strategy (DRY)
- CSS-only theme switching
- Easy theme creation (just add CSS)

## 🔧 Configuration

**File**: `config.json`

```json
{
    "siteName": "Brand Marketplace",
    "port": 3001,
    "defaultTheme": "default",
    "availableThemes": ["default", "dark"]
}
```

## 📝 Summary

| Component | Purpose | Location |
|-----------|---------|----------|
| **ViewEngine** | Template rendering | `core/viewEngine.js` |
| **AreaManager** | Region management | `core/areaManager.js` |
| **Shared Templates** | HTML structure | `themes/shared/*.ejs` |
| **Theme CSS** | Styling | `themes/{theme}/css/theme.css` |
| **Base CSS** | Common styles | `themes/shared/css/base.css` |
| **Main JS** | Common functionality | `themes/shared/js/main.js` |

**Architecture Benefits**:
1. **Maintainable**: Single source of truth for HTML
2. **Scalable**: Easy to add new themes
3. **Performant**: Minimal code duplication
4. **Flexible**: CSS-only theme switching
5. **Developer-friendly**: Clear separation of concerns

---

**Question**: "ini emg harus bikin layout dan home berbeda kah?"

**Answer**: **TIDAK!** Dengan shared template system, Anda **cukup membuat satu layout.ejs dan home.ejs** di `/themes/shared/`, kemudian setiap theme hanya perlu file `theme.css` untuk styling yang berbeda. Ini lebih efisien dan mengikuti DRY principle! 🎨✨
