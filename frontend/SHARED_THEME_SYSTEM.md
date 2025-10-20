# Shared Theme System Documentation

## Architecture Overview

Frontend menggunakan **Shared Template System** yang memisahkan **struktur HTML** dari **styling CSS**. Ini menghindari duplikasi code dan membuat maintenance lebih mudah.

## Directory Structure

```
frontend/
├── themes/
│   ├── shared/                    # Universal templates (HTML structure)
│   │   ├── layout.ejs            # Main layout template
│   │   ├── home.ejs              # Homepage view
│   │   ├── css/
│   │   │   └── base.css          # Common styles for all themes
│   │   ├── js/
│   │   │   └── main.js           # Common JavaScript functionality
│   │   ├── partials/
│   │   │   ├── navbar.ejs        # Navigation bar
│   │   │   ├── footer.ejs        # Footer section
│   │   │   ├── categories-widget.ejs
│   │   │   └── filters-widget.ejs
│   │   └── products/
│   │       ├── catalog.ejs       # Product listing page
│   │       └── detail.ejs        # Product detail page
│   │
│   ├── default/                   # Light Theme
│   │   ├── css/
│   │   │   └── theme.css         # Light theme colors & styles
│   │   └── js/
│   │       └── main.js           # Light theme specific JS
│   │
│   └── dark/                      # Dark Theme
│       ├── css/
│       │   └── theme.css         # Dark theme colors & styles
│       └── js/
│           └── main.js           # Dark theme specific JS
```

## How It Works

### 1. Template Resolution (ViewEngine)

`ViewEngine` class checks templates in this order:
1. **Shared templates first**: `/themes/shared/{view}.ejs`
2. **Fallback to theme-specific**: `/themes/{currentTheme}/{view}.ejs`

```javascript
// From core/viewEngine.js
const sharedViewPath = path.join(this.sharedPath, `${viewName}.ejs`);
const viewPath = fs.existsSync(sharedViewPath) 
    ? sharedViewPath  // Use shared template
    : path.join(themePath, `${viewName}.ejs`); // Fallback to theme-specific
```

### 2. CSS Loading Strategy

Layout loads CSS in this order:
1. Bootstrap 5.3 (CDN)
2. `shared/css/base.css` - Common styles
3. `{currentTheme}/css/theme.css` - Theme-specific colors

```html
<!-- From themes/shared/layout.ejs -->
<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
<link rel="stylesheet" href="/themes/shared/css/base.css">
<link rel="stylesheet" href="/themes/<%= currentTheme %>/css/theme.css">
```

### 3. CSS Variables System

Each theme defines CSS custom properties:

**Light Theme** (`default/css/theme.css`):
```css
:root {
    --bg-primary: #ffffff;
    --bg-secondary: #f8f9fa;
    --text-primary: #212529;
    --brand-color: #0d6efd;
    --border-color: #dee2e6;
}
```

**Dark Theme** (`dark/css/theme.css`):
```css
:root {
    --bg-primary: #0d1117;
    --bg-secondary: #161b22;
    --text-primary: #c9d1d9;
    --brand-color: #58a6ff;
    --border-color: #30363d;
}
```

Templates use semantic CSS classes that reference these variables:

```html
<!-- Uses CSS variables -->
<div class="card product-card">
    <h5 class="product-title">Product Name</h5>
</div>
```

```css
/* Styled with CSS variables */
.product-card {
    background-color: var(--card-bg);
    border: 1px solid var(--border-color);
}
```

## Theme Switching

### Frontend Implementation

1. User clicks theme switcher button
2. JavaScript sends POST request to `/theme/switch`
3. Server saves theme in session
4. Page reloads with new theme

```javascript
function switchTheme(theme) {
    fetch('/theme/switch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ theme })
    }).then(() => {
        window.location.reload();
    });
}
```

### Backend Implementation

```javascript
app.post('/theme/switch', (req, res) => {
    const { theme } = req.body;
    req.session.theme = theme;
    res.json({ success: true, theme });
});
```

## Benefits of Shared Template System

### ✅ Advantages

1. **No Code Duplication**: Single HTML structure for all themes
2. **Easy Maintenance**: Update one template, affects all themes
3. **Consistent UX**: Same HTML structure ensures uniform behavior
4. **Flexible Styling**: Each theme has complete CSS control
5. **Fast Development**: New themes only need CSS file
6. **Better Performance**: Less code to load and parse

### ❌ Alternative Approach (NOT recommended)

Having separate templates per theme:
```
themes/
├── default/
│   ├── layout.ejs    ❌ Duplicate code
│   ├── home.ejs      ❌ Duplicate code
│   └── partials/...  ❌ Duplicate code
└── dark/
    ├── layout.ejs    ❌ Duplicate code
    ├── home.ejs      ❌ Duplicate code
    └── partials/...  ❌ Duplicate code
```

**Problems**:
- Changes must be made in multiple files
- Inconsistent HTML structure between themes
- Higher maintenance cost
- More potential for bugs

## Creating a New Theme

To create a new theme (e.g., "midnight"):

### Step 1: Create theme directory
```bash
mkdir -p frontend/themes/midnight/css
mkdir -p frontend/themes/midnight/js
```

### Step 2: Create theme.css

```css
/* themes/midnight/css/theme.css */
:root {
    --bg-primary: #1a1a2e;
    --bg-secondary: #16213e;
    --text-primary: #eee;
    --brand-color: #0f3460;
    --border-color: #533483;
}

/* Add theme-specific overrides */
.hero-section {
    background: linear-gradient(135deg, #0f3460 0%, #533483 100%);
}
```

### Step 3: Create main.js (optional)

```javascript
// themes/midnight/js/main.js
console.log('Midnight theme loaded');
```

### Step 4: Register theme in config

```json
{
    "availableThemes": ["default", "dark", "midnight"],
    "defaultTheme": "default"
}
```

### Step 5: Test

```javascript
// In browser console or via theme switcher
switchTheme('midnight');
```

## Semantic CSS Class Naming Convention

Use descriptive, semantic class names in shared templates:

### ✅ Good Examples
```html
<div class="product-card">
<h2 class="section-title">
<button class="filter-toggle">
<span class="category-badge">
```

### ❌ Bad Examples (theme-specific)
```html
<div class="product-card-dark">        ❌ Don't specify theme
<h2 class="section-title-light">       ❌ Don't specify theme  
<button class="btn-dark-theme">        ❌ Don't specify theme
```

## Best Practices

### 1. Keep HTML in Shared Templates
```html
<!-- themes/shared/partials/product-card.ejs -->
<div class="card product-card">
    <img src="<%= product.image %>" class="product-image">
    <h5 class="product-title"><%= product.name %></h5>
    <p class="product-price">$<%= product.price %></p>
</div>
```

### 2. Style with Theme CSS
```css
/* themes/default/css/theme.css - Light Theme */
.product-card {
    background-color: white;
    color: #212529;
}

/* themes/dark/css/theme.css - Dark Theme */
.product-card {
    background-color: #161b22;
    color: #c9d1d9;
}
```

### 3. Use CSS Variables
```css
:root {
    --product-card-bg: #fff;
    --product-card-text: #212529;
}

.product-card {
    background-color: var(--product-card-bg);
    color: var(--product-card-text);
}
```

### 4. Leverage Bootstrap Utility Classes
```html
<!-- These work universally -->
<div class="d-flex justify-content-between align-items-center">
<button class="btn btn-primary">
<div class="row g-3">
```

## Testing Checklist

When adding new templates:

- [ ] Template works in light theme (default)
- [ ] Template works in dark theme
- [ ] No theme-specific classes in HTML
- [ ] CSS variables used for colors
- [ ] Bootstrap utilities used where appropriate
- [ ] JavaScript functionality works in both themes
- [ ] Responsive design tested
- [ ] Theme switcher tested

## Troubleshooting

### Theme not changing
1. Check session is enabled: `app.use(session({...}))`
2. Verify theme in session: `req.session.theme`
3. Check ViewEngine receives correct theme
4. Clear browser cache

### Styles not applying
1. Check CSS file path: `/themes/{theme}/css/theme.css`
2. Verify CSS variables defined
3. Check browser console for 404 errors
4. Inspect element to see which styles are applied

### Template not found
1. Check file exists in `themes/shared/`
2. Verify file extension is `.ejs`
3. Check ViewEngine path resolution
4. Look for typos in template name

## Conclusion

Shared template system adalah **best practice** untuk multi-theme websites karena:

1. **DRY Principle**: Don't Repeat Yourself - satu template untuk semua theme
2. **Separation of Concerns**: HTML structure terpisah dari styling
3. **Maintainability**: Perubahan di satu tempat, berlaku untuk semua theme
4. **Scalability**: Mudah menambahkan theme baru hanya dengan CSS
5. **Performance**: Less code, faster loading

**Jawaban untuk pertanyaan Anda**: 
> "ini emg harus bikin layout dan home berbeda kah?"

**TIDAK!** Anda **tidak perlu** membuat layout.ejs dan home.ejs berbeda untuk setiap theme. Gunakan **shared templates** dengan **theme-specific CSS** seperti yang sudah kita implementasikan. Ini lebih efisien dan maintainable! 🎨✨
