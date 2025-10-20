// Cart functionality for dark theme
let cart = JSON.parse(localStorage.getItem('cart')) || [];

function updateCartCount() {
    const badges = document.querySelectorAll('.badge.bg-danger, .badge.rounded-pill.bg-danger');
    badges.forEach(badge => {
        badge.textContent = cart.length;
    });
}

function addToCart(productId) {
    const existing = cart.find(item => item.id === productId);
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ id: productId, quantity: 1 });
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    
    // Show toast notification
    showToast('Product added to cart!');
}

function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'position-fixed bottom-0 end-0 p-3';
    toast.style.zIndex = '11';
    toast.innerHTML = `
        <div class="toast show bg-success text-white" role="alert">
            <div class="toast-body">
                <i class="bi bi-check-circle me-2"></i>${message}
            </div>
        </div>
    `;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.remove();
    }, 3000);
}

// Event delegation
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

// Smooth scroll
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});
