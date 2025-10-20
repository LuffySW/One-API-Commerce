// Cart functionality
let cart = JSON.parse(localStorage.getItem('cart')) || [];

function updateCartCount() {
    const badge = document.querySelector('.badge.bg-danger');
    if (badge) {
        badge.textContent = cart.length;
    }
}

function addToCart(productId) {
    // Check if product already in cart
    const existing = cart.find(item => item.id === productId);
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ id: productId, quantity: 1 });
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    
    // Show success message
    alert('Product added to cart!');
}

// Event delegation for add to cart buttons
document.addEventListener('DOMContentLoaded', () => {
    updateCartCount();
    
    document.addEventListener('click', (e) => {
        if (e.target.closest('.add-to-cart')) {
            e.preventDefault();
            const btn = e.target.closest('.add-to-cart');
            const productId = btn.dataset.id;
            addToCart(productId);
        }
    });
});

// Price range filter
const priceRange = document.getElementById('priceRange');
if (priceRange) {
    priceRange.addEventListener('input', (e) => {
        console.log('Price range:', e.target.value);
    });
}
