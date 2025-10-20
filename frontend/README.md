# Brand Marketplace - Frontend

E-commerce marketplace frontend built with Express.js, EJS templating, and advanced architectural patterns.

## 🎨 Features

### Core Functionality
- ✅ **Template Engine Abstraction** - Custom ViewEngine with async rendering
- ✅ **Layout & Partial System** - Reusable components and master layouts  
- ✅ **Area/Region Management** - Dynamic content regions (header, footer, sidebar)
- ✅ **Theme System** - Light/Dark theme switching with session persistence
- ✅ **Shared Templates** - DRY principle, single HTML structure for all themes
- ✅ **Product Catalog** - Product listing with filters and pagination
- ✅ **Product Details** - Detailed product pages with image gallery
- ✅ **Shopping Cart** - LocalStorage-based cart functionality
- ✅ **Responsive Design** - Bootstrap 5.3 with mobile-first approach

### Advanced Architecture
- 🎯 Separation of Concerns (HTML structure vs CSS styling)
- 🎯 CSS Custom Properties for theming
- 🎯 Session-based theme persistence
- 🎯 Component-based partial system
- 🎯 Area pre-rendering for complex layouts

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm start

# Server runs on http://localhost:3001
```

## 📁 Project Structure

```
frontend/
├── app.js                      # Express application entry point
├── config.json                 # Application configuration
├── core/
│   ├── viewEngine.js          # Template engine abstraction
│   └── areaManager.js         # Area/region management
├── themes/
│   ├── shared/                # Universal templates (HTML)
│   │   ├── layout.ejs
│   │   ├── home.ejs
│   │   ├── css/base.css
│   │   ├── js/main.js
│   │   ├── partials/          # Reusable components
│   │   └── products/          # Product pages
│   ├── default/               # Light theme
│   │   ├── css/theme.css      # Light color scheme
│   │   └── js/main.js
│   └── dark/                  # Dark theme
│       ├── css/theme.css      # Dark color scheme
│       └── js/main.js
└── docs/
    ├── ARCHITECTURE.md        # Detailed architecture overview
    └── SHARED_THEME_SYSTEM.md # Theme system documentation
```

## 🎨 Theme System

### Current Themes

**Light Theme (default)**:
- Clean white background
- Blue accent color (#0d6efd)
- Professional appearance

**Dark Theme**:
- GitHub Dark inspired (#0d1117)
- Cyan accent color (#58a6ff)
- Eye-friendly for night use

### Theme Switching

Click the theme switcher button (bottom-right corner) to toggle between light and dark themes. Theme preference is saved in session.

### Creating New Themes

See [SHARED_THEME_SYSTEM.md](./SHARED_THEME_SYSTEM.md) for detailed guide.

**Quick steps**:
1. Create `/themes/{theme-name}/css/theme.css`
2. Define CSS variables (colors, borders, shadows)
3. Add theme to `config.json`
4. Reload application

**Example**:
```css
/* themes/midnight/css/theme.css */
:root {
    --bg-primary: #1a1a2e;
    --text-primary: #eee;
    --brand-color: #0f3460;
}
```

## 🏗️ Architecture

### 1. Template Engine Abstraction

**ViewEngine** class provides:
- Template resolution (shared → theme-specific)
- Async rendering with EJS
- Partial component support
- Theme switching capability

```javascript
const viewEngine = new ViewEngine(themesPath, 'default');
viewEngine.setTheme('dark');
const html = await viewEngine.render('home', data);
```

### 2. Layout & Partial System

**Master Layout** (`layout.ejs`):
```html
<html>
  <head><!-- CSS loading --></head>
  <body>
    <%- headerArea %>    <!-- Dynamic area -->
    <%- body %>          <!-- Page content -->
    <%- footerArea %>    <!-- Dynamic area -->
  </body>
</html>
```

**Partials** (reusable components):
- `navbar.ejs` - Navigation bar
- `footer.ejs` - Footer section
- `categories-widget.ejs` - Category sidebar
- `filters-widget.ejs` - Filter sidebar

### 3. Area/Region Management

**AreaManager** manages dynamic content regions:

```javascript
areaManager.registerArea('header', [
    { id: 'navbar', partial: 'navbar', data: {} }
]);

areaManager.registerArea('sidebar', [
    { id: 'categories', partial: 'categories-widget' },
    { id: 'filters', partial: 'filters-widget' }
]);
```

Areas are pre-rendered and injected into layout as strings.

### 4. Shared Template Strategy

**Key Principle**: Don't duplicate HTML across themes!

❌ **Bad** (duplicated):
```
themes/default/layout.ejs
themes/dark/layout.ejs
```

✅ **Good** (shared):
```
themes/shared/layout.ejs
themes/default/css/theme.css
themes/dark/css/theme.css
```

See [ARCHITECTURE.md](./ARCHITECTURE.md) for detailed flow diagrams.

## 🛠️ Tech Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| **Express** | 5.x | Web framework |
| **EJS** | 3.1.9 | Template engine |
| **Bootstrap** | 5.3 | CSS framework |
| **express-session** | Latest | Session management |

## 📖 API Routes

| Method | Route | Description |
|--------|-------|-------------|
| GET | `/` | Homepage with featured products |
| GET | `/products` | Product catalog with filters |
| GET | `/products/:id` | Product detail page |
| POST | `/theme/switch` | Switch theme (session-based) |

## 🎯 Key Concepts Implemented

### a. Template Engine Abstraction
Custom ViewEngine class wraps EJS and provides:
- Theme-aware template resolution
- Shared template prioritization
- Partial rendering
- Area pre-rendering

### b. Layout & Partial
Master layout wraps all pages with consistent header/footer. Partials are reusable components (navbar, footer, widgets).

### c. Area / Region
Named content regions (header, sidebar, footer) managed by AreaManager. Components can be registered and dynamically rendered.

### d. Theme System
Session-based theme switching with shared HTML templates and theme-specific CSS. Follows CSS custom properties pattern.

## 📝 Configuration

**config.json**:
```json
{
    "siteName": "Brand Marketplace",
    "port": 3001,
    "defaultTheme": "default",
    "availableThemes": ["default", "dark"]
}
```

## 🧪 Testing

Visit these pages to test functionality:

1. **Homepage**: http://localhost:3001/
   - Featured products
   - Hero section
   - Theme switcher

2. **Product Catalog**: http://localhost:3001/products
   - Product grid
   - Sidebar filters
   - Pagination

3. **Product Detail**: http://localhost:3001/products/1
   - Image gallery
   - Product info
   - Tabs (Description, Specs, Reviews)

4. **Theme Switching**:
   - Click moon icon (switch to dark)
   - Click sun icon (switch to light)
   - Verify session persistence (reload page)

## 🔍 Troubleshooting

### Theme not switching
- Check session middleware is enabled
- Verify `/theme/switch` endpoint works
- Clear browser cookies and retry

### Template not found
- Check file exists in `themes/shared/`
- Verify `.ejs` extension
- Check ViewEngine path resolution

### CSS not applying
- Check theme CSS file path
- Verify CSS variables are defined
- Inspect element to see computed styles

## 📚 Documentation

- [ARCHITECTURE.md](./ARCHITECTURE.md) - System architecture overview
- [SHARED_THEME_SYSTEM.md](./SHARED_THEME_SYSTEM.md) - Theme system guide

## 🎓 Learning Resources

**Concepts Covered**:
1. Express.js middleware
2. EJS templating
3. Session management
4. CSS custom properties
5. Component-based architecture
6. Design patterns (Template Method, Strategy)

## 🤝 Contributing

When adding new features:
1. Keep HTML in shared templates
2. Use semantic CSS classes
3. Define CSS variables for colors
4. Test in both light and dark themes
5. Update documentation

## 📜 License

This project is part of an educational assignment.

---

**Made with ❤️ using Express, EJS, and Bootstrap**
