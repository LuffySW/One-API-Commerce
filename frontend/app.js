import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import ViewEngine from './core/viewEngine.js';
import AreaManager from './core/areaManager.js';
import fs from 'fs';
import session from 'express-session';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const configPath = path.join(__dirname, 'config.json');
const config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));

const app = express();

// Session middleware
app.use(session({
    secret: 'brand-marketplace-secret',
    resave: false,
    saveUninitialized: true,
    cookie: { maxAge: 24 * 60 * 60 * 1000 } // 24 hours
}));

const areaManager = new AreaManager();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));
app.use('/themes', express.static('themes'));

// Register areas
areaManager.registerArea('header', [
    { id: 'navbar', partial: 'navbar', data: {} }
]);

areaManager.registerArea('footer', [
    { id: 'footer-info', partial: 'footer', data: {} }
]);

areaManager.registerArea('sidebar', [
    { id: 'categories', partial: 'categories-widget', data: {} },
    { id: 'filters', partial: 'filters-widget', data: {} }
]);

// Make helpers available to all routes
app.use((req, res, next) => {
    // Get theme from session or use default
    const currentTheme = req.session.theme || config.defaultTheme;
    const viewEngine = new ViewEngine(path.join(__dirname, 'themes'), currentTheme);
    
    res.locals.viewEngine = viewEngine;
    res.locals.areaManager = areaManager;
    res.locals.config = config;
    res.locals.currentTheme = currentTheme;
    next();
});

// Routes
app.get('/', async (req, res) => {
    try {
        const viewEngine = res.locals.viewEngine;
        const html = await viewEngine.render('home', {
            title: 'Home - Brand Marketplace',
            user: req.session?.user || null,
            areaManager,
            config,
            currentTheme: req.session.theme || config.defaultTheme,
            featuredProducts: [
                { id: 1, name: 'Premium Sneakers', price: 129.99, image: 'https://via.placeholder.com/300x300?text=Sneakers', brand: 'Nike' },
                { id: 2, name: 'Designer T-Shirt', price: 49.99, image: 'https://via.placeholder.com/300x300?text=T-Shirt', brand: 'Adidas' },
                { id: 3, name: 'Smart Watch', price: 299.99, image: 'https://via.placeholder.com/300x300?text=Watch', brand: 'Apple' },
                { id: 4, name: 'Leather Bag', price: 199.99, image: 'https://via.placeholder.com/300x300?text=Bag', brand: 'Gucci' },
            ]
        });
        res.send(html);
    } catch (error) {
        console.error(error);
        res.status(500).send(error.message);
    }
});

app.get('/products', async (req, res) => {
    try {
        const viewEngine = res.locals.viewEngine;
        const { category, brand, minPrice, maxPrice, page = 1 } = req.query;
        
        const products = [
            { id: 1, name: 'Premium Sneakers', price: 129.99, image: 'https://via.placeholder.com/300x300?text=Sneakers', brand: 'Nike', category: 'Shoes' },
            { id: 2, name: 'Designer T-Shirt', price: 49.99, image: 'https://via.placeholder.com/300x300?text=T-Shirt', brand: 'Adidas', category: 'Clothing' },
            { id: 3, name: 'Smart Watch', price: 299.99, image: 'https://via.placeholder.com/300x300?text=Watch', brand: 'Apple', category: 'Electronics' },
            { id: 4, name: 'Leather Bag', price: 199.99, image: 'https://via.placeholder.com/300x300?text=Bag', brand: 'Gucci', category: 'Accessories' },
            { id: 5, name: 'Running Shoes', price: 89.99, image: 'https://via.placeholder.com/300x300?text=Running', brand: 'Nike', category: 'Shoes' },
            { id: 6, name: 'Casual Jacket', price: 159.99, image: 'https://via.placeholder.com/300x300?text=Jacket', brand: 'Adidas', category: 'Clothing' },
            { id: 7, name: 'Wireless Earbuds', price: 179.99, image: 'https://via.placeholder.com/300x300?text=Earbuds', brand: 'Apple', category: 'Electronics' },
            { id: 8, name: 'Sunglasses', price: 249.99, image: 'https://via.placeholder.com/300x300?text=Sunglasses', brand: 'Gucci', category: 'Accessories' },
        ];

        const html = await viewEngine.render('products/catalog', {
            title: 'Products - Brand Marketplace',
            products,
            areaManager,
            config,
            currentTheme: req.session.theme || config.defaultTheme,
            filters: { category, brand, minPrice, maxPrice },
            pagination: { currentPage: parseInt(page), totalPages: 3, hasNextPage: page < 3 }
        });
        res.send(html);
    } catch (error) {
        console.error(error);
        res.status(500).send(error.message);
    }
});

app.get('/products/:id', async (req, res) => {
    try {
        const viewEngine = res.locals.viewEngine;
        const product = {
            id: req.params.id,
            name: 'Premium Sneakers',
            price: 129.99,
            description: 'High-quality premium sneakers with superior comfort and style. Perfect for daily wear and sports activities.',
            images: [
                'https://via.placeholder.com/600x600?text=Sneakers+Main',
                'https://via.placeholder.com/600x600?text=Sneakers+Side',
                'https://via.placeholder.com/600x600?text=Sneakers+Back'
            ],
            brand: 'Nike',
            category: 'Shoes',
            stock: 15,
            rating: 4.5,
            reviews: []
        };

        const html = await viewEngine.render('products/detail', {
            title: `${product.name} - Brand Marketplace`,
            product,
            areaManager,
            config,
            currentTheme: req.session.theme || config.defaultTheme
        });
        res.send(html);
    } catch (error) {
        console.error(error);
        res.status(500).send(error.message);
    }
});

// Theme switching endpoint
app.post('/theme/switch', (req, res) => {
    const { theme } = req.body;
    
    // Validate theme
    const validThemes = ['default', 'dark'];
    if (!validThemes.includes(theme)) {
        return res.status(400).json({ success: false, error: 'Invalid theme' });
    }
    
    // Save to session
    req.session.theme = theme;
    res.json({ success: true, theme });
});

const PORT = config.port || 3001;
app.listen(PORT, () => {
    console.log(`Frontend server running on http://localhost:${PORT}`);
});