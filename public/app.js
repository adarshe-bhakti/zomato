// State
let currentUser = null;
let cart = [];
let foods = [];
let stripe;
let elements;
let card;

// MOCK MODE FLAG
// If true, we simulate payments instead of using Stripe
let isMockMode = false;

// API Base URL
const API_URL = '/api';

// On Load
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    fetchFoods();
    updateUI();
    initStripe();
});

// --- Stripe Initialization --- //
async function initStripe() {
    try {
        const res = await fetch(`${API_URL}/payment/config/stripe-key`);
        if (!res.ok) throw new Error('Network response cannot be fetched');

        const data = await res.json();
        const key = data.publishableKey;

        // Check if key is valid (not placeholder)
        if (key && !key.includes('your_stripe_publishable_key')) {
            stripe = Stripe(key);
            elements = stripe.elements();
            console.log('Stripe initialized successfully');
            isMockMode = false;
        } else {
            console.warn('Stripe key is placeholder or missing. Enabling Mock Mode.');
            isMockMode = true;
        }
    } catch (err) {
        console.error('Failed to init Stripe:', err);
        console.warn('Enabling Mock Mode due to initialization error.');
        isMockMode = true;
    }
}

function setupCardElement() {
    const cardContainer = document.getElementById('card-element');

    // Clear previous content
    cardContainer.innerHTML = '';

    if (isMockMode) {
        cardContainer.innerHTML = `
            <div class="p-4 bg-yellow-50 border border-yellow-200 rounded text-yellow-800 text-sm">
                <strong>Demo Mode Active:</strong><br>
                No valid Stripe keys found. You can proceed to "Pay Now" to simulate a successful transaction.
            </div>
        `;
        return;
    }

    if (!elements) return;

    // Custom Styling for Stripe Element to match Tailwind
    const style = {
        base: {
            color: '#32325d',
            fontFamily: '"Helvetica Neue", Helvetica, sans-serif',
            fontSmoothing: 'antialiased',
            fontSize: '16px',
            '::placeholder': {
                color: '#aab7c4'
            }
        },
        invalid: {
            color: '#fa755a',
            iconColor: '#fa755a'
        }
    };

    // Create and Mount
    if (!card) {
        card = elements.create('card', { style: style });
    }
    card.mount('#card-element');

    card.on('change', function (event) {
        const displayError = document.getElementById('card-errors');
        if (event.error) {
            displayError.textContent = event.error.message;
        } else {
            displayError.textContent = '';
        }
    });
}

// --- Auth Functions --- //

function checkAuth() {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    if (token && user) {
        currentUser = JSON.parse(user);
        updateAuthUI();
    }
}

async function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    try {
        const res = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const data = await res.json();

        if (res.ok) {
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            currentUser = data.user;
            closeModal('login-modal');
            updateAuthUI();
            alert('Logged in successfully!');
        } else {
            alert(data.error);
        }
    } catch (err) {
        console.error(err);
        alert('Login failed. Check console for details.');
    }
}

async function handleSignup(e) {
    e.preventDefault();
    const name = document.getElementById('signup-name').value;
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;

    try {
        const res = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password })
        });
        const data = await res.json();

        if (res.ok) {
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            currentUser = data.user;
            closeModal('signup-modal');
            updateAuthUI();
            alert('Registered successfully!');
        } else {
            alert(data.error);
        }
    } catch (err) {
        console.error(err);
        alert('Signup failed');
    }
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    currentUser = null;
    updateAuthUI();
    document.getElementById('user-dropdown').classList.add('hidden');
    router('home');
}

function updateAuthUI() {
    const authButtons = document.getElementById('auth-buttons');
    const userMenu = document.getElementById('user-menu');
    const userName = document.getElementById('user-name');

    if (currentUser) {
        authButtons.classList.add('hidden');
        userMenu.classList.remove('hidden');
        userName.textContent = currentUser.name;
    } else {
        authButtons.classList.remove('hidden');
        userMenu.classList.add('hidden');
    }
}

function toggleUserMenu() {
    const menu = document.getElementById('user-dropdown');
    menu.classList.toggle('hidden');
}

// --- Data Fetching --- //

async function fetchFoods() {
    try {
        const res = await fetch(`${API_URL}/food`);
        foods = await res.json();

        // Seed if empty (for demo purposes)
        if (foods.length === 0) {
            await seedFoods();
            const res2 = await fetch(`${API_URL}/food`);
            foods = await res2.json();
        }

        renderHome();
    } catch (err) {
        console.error('Failed to fetch foods', err);
    }
}

// Helper to seed data if DB is empty
async function seedFoods() {
    const seedData = [
        { name: 'Margherita Pizza', description: 'Classic delight with 100% Real Mozzarella Cheese', price: 9.99, image: 'https://images.unsplash.com/photo-1574071318500-d0d516424e80?w=500&q=80', category: 'Pizza' },
        { name: 'Veggie Burger', description: 'Juicy burger topped with fresh vegetables and mayo', price: 7.99, image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=500&q=80', category: 'Burger' },
        { name: 'Pasta Alfredo', description: 'Creamy pasta tossed with broccoli and mushrooms', price: 11.49, image: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=500&q=80', category: 'Pasta' },
        { name: 'Sushi Platter', description: 'Assorted fresh sushi rolls and sashimi', price: 18.99, image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=500&q=80', category: 'Sushi' },
        { name: 'Chocolate Cake', description: 'Rich chocolate layer cake', price: 6.50, image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=500&q=80', category: 'Dessert' },
    ];

    for (const food of seedData) {
        await fetch(`${API_URL}/food`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(food)
        });
    }
}

// --- Routing & Rendering --- //

function updateUI() {
    // Initial UI check
    updateAuthUI();
    updateCartUI();
}

function router(route) {
    updateAuthUI();

    if (route === 'home') {
        renderHome();
    } else if (route === 'orders') {
        renderOrders();
    }
}

function renderHome() {
    const app = document.getElementById('app');

    const html = `
        <div class="text-center mb-10">
            <h1 class="text-4xl font-bold text-gray-800 mb-2">Order food online</h1>
            <p class="text-gray-500">Fastest delivery to your doorstep</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            ${foods.map(food => `
                <div class="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition duration-300">
                    <img src="${food.image}" alt="${food.name}" class="w-full h-48 object-cover">
                    <div class="p-6">
                        <div class="flex justify-between items-center mb-2">
                            <h3 class="text-xl font-bold text-gray-800">${food.name}</h3>
                            <span class="bg-green-100 text-green-800 text-xs font-semibold px-2.5 py-0.5 rounded">${food.rating || 4.5} <i class="fas fa-star text-xs"></i></span>
                        </div>
                        <p class="text-gray-600 text-sm mb-4 line-clamp-2">${food.description}</p>
                        <div class="flex justify-between items-center">
                            <span class="text-lg font-bold text-gray-900">$${food.price.toFixed(2)}</span>
                            <button onclick="addToCart('${food._id}')" class="bg-brand-red text-white px-4 py-2 rounded-lg hover:bg-brand-redHover transition">+ Add</button>
                        </div>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
    app.innerHTML = html;
}

async function renderOrders() {
    if (!currentUser) return router('home');

    const app = document.getElementById('app');
    app.innerHTML = '<div class="text-center mt-10"><div class="animate-spin rounded-full h-10 w-10 border-t-2 border-brand-red mx-auto"></div></div>';

    try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_URL}/order`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const orders = await res.json();

        if (orders.length === 0) {
            app.innerHTML = `
                <div class="max-w-4xl mx-auto">
                    <h2 class="text-2xl font-bold mb-6">Your Orders</h2>
                    <p class="text-gray-500">You haven't placed any orders yet.</p>
                </div>
            `;
            return;
        }

        const html = `
            <div class="max-w-4xl mx-auto">
                <h2 class="text-2xl font-bold mb-6">Your Orders</h2>
                <div class="space-y-4">
                    ${orders.map(order => `
                        <div class="bg-white p-6 rounded-lg shadow border border-gray-100">
                            <div class="flex justify-between items-start mb-4">
                                <div>
                                    <span class="text-xs font-bold text-gray-400 uppercase tracking-wide">Order #${order._id.slice(-6)}</span>
                                    <p class="text-sm text-gray-500">${new Date(order.createdAt).toLocaleDateString()}</p>
                                </div>
                                <span class="px-3 py-1 bg-${getStatusColor(order.status)}-100 text-${getStatusColor(order.status)}-800 rounded-full text-xs font-semibold">${order.status}</span>
                            </div>
                            <div class="space-y-2 mb-4">
                                ${order.items.map(item => `
                                    <div class="flex justify-between text-sm">
                                        <span class="text-gray-700">${item.quantity}x ${item.food ? item.food.name : 'Unknown Item'}</span>
                                        <span class="font-medium">$${item.food ? (item.food.price * item.quantity).toFixed(2) : '0.00'}</span>
                                    </div>
                                `).join('')}
                            </div>
                            <div class="border-t pt-4 flex justify-between font-bold">
                                <span>Total</span>
                                <span>$${order.totalAmount.toFixed(2)}</span>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
        app.innerHTML = html;
    } catch (err) {
        console.error(err);
        app.innerHTML = '<p class="text-center text-red-500">Failed to load orders.</p>';
    }
}

function getStatusColor(status) {
    switch (status) {
        case 'Delivered': return 'green';
        case 'Preparing': return 'yellow';
        case 'Cancelled': return 'red';
        default: return 'gray';
    }
}

// --- Cart Functions --- //

function addToCart(foodId) {
    const food = foods.find(f => f._id === foodId);
    if (!food) return;

    const existingItem = cart.find(item => item._id === foodId);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...food, quantity: 1 });
    }

    updateCartUI();
    toggleCart(true); // Open drawer
}

function removeFromCart(foodId) {
    cart = cart.filter(item => item._id !== foodId);
    updateCartUI();
}

function updateQuantity(foodId, change) {
    const item = cart.find(item => item._id === foodId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(foodId);
        } else {
            updateCartUI();
        }
    }
}

function updateCartUI() {
    const cartCount = document.getElementById('cart-count');
    const cartItems = document.getElementById('cart-items');
    const cartTotal = document.getElementById('cart-total');

    // Update Count
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;

    // Update Items
    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="text-center text-gray-500 mt-10">Your cart is empty.</p>';
        cartTotal.textContent = '$0.00';
    } else {
        cartItems.innerHTML = cart.map(item => `
            <div class="flex items-center justify-between">
                <div class="flex items-center space-x-3">
                    <img src="${item.image}" class="w-12 h-12 rounded object-cover">
                    <div>
                        <h4 class="text-sm font-bold text-gray-800">${item.name}</h4>
                        <p class="text-xs text-gray-500">$${item.price.toFixed(2)}</p>
                    </div>
                </div>
                <div class="flex items-center space-x-2">
                    <button onclick="updateQuantity('${item._id}', -1)" class="w-6 h-6 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center hover:bg-gray-300">-</button>
                    <span class="text-sm font-medium w-4 text-center">${item.quantity}</span>
                    <button onclick="updateQuantity('${item._id}', 1)" class="w-6 h-6 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center hover:bg-gray-300">+</button>
                </div>
            </div>
        `).join('');

        // Update Total
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        cartTotal.textContent = `$${total.toFixed(2)}`;
    }
}

function toggleCart(forceOpen = false) {
    const drawer = document.getElementById('cart-drawer');
    if (forceOpen) {
        drawer.classList.remove('translate-x-full');
    } else {
        drawer.classList.toggle('translate-x-full');
    }
}

// --- Payment & Checkout --- //

function checkout() {
    if (!currentUser) {
        alert('Please login to checkout');
        openModal('login-modal');
        return;
    }
    if (cart.length === 0) return;

    // Close cart and open payment modal
    toggleCart(false);

    const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    document.getElementById('payment-total').textContent = `$${totalAmount.toFixed(2)}`;
    openModal('payment-modal');

    // Initialize/Mount Stripe card element (or Mock UI) now that modal is visible
    setupCardElement();
}

async function handlePayment() {
    const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const submitBtn = document.getElementById('submit-payment');
    const loadingSpinner = document.getElementById('payment-loading');

    // UI Loading
    submitBtn.disabled = true;
    loadingSpinner.classList.remove('hidden');

    // MOCK MODE Handling
    if (isMockMode) {
        console.log('Mock Mode Payment Processing...');
        setTimeout(() => {
            createOrder(totalAmount); // Simulate success
            submitBtn.disabled = false;
            loadingSpinner.classList.add('hidden');
        }, 1500); // 1.5s delay for realism
        return;
    }

    // REAL STRIPE Handling
    if (!stripe || !elements) {
        alert('Stripe not initialized. Check console for details.');
        submitBtn.disabled = false;
        loadingSpinner.classList.add('hidden');
        return;
    }

    const billingDetails = {
        name: currentUser.name,
        email: currentUser.email,
        address: {
            line1: currentUser.address
        }
    };

    try {
        // 1. Create Payment Intent
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_URL}/payment/create-payment-intent`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ amount: totalAmount })
        });

        const data = await res.json();
        if (data.error) {
            throw new Error(data.error);
        }

        const clientSecret = data.clientSecret;

        // 2. Confirm Card Payment via Stripe
        const result = await stripe.confirmCardPayment(clientSecret, {
            payment_method: {
                card: card,
                billing_details: billingDetails
            }
        });

        if (result.error) {
            const displayError = document.getElementById('card-errors');
            displayError.textContent = result.error.message;
            submitBtn.disabled = false;
            loadingSpinner.classList.add('hidden');
        } else {
            if (result.paymentIntent.status === 'succeeded') {
                createOrder(totalAmount);
            }
        }
    } catch (err) {
        console.error('Payment Error:', err);
        alert('Payment Failed: ' + err.message);
        submitBtn.disabled = false;
        loadingSpinner.classList.add('hidden');
    }
}

async function createOrder(totalAmount) {
    const items = cart.map(item => ({ food: item._id, quantity: item.quantity }));
    const token = localStorage.getItem('token');

    try {
        const res = await fetch(`${API_URL}/order`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ items, totalAmount })
        });

        if (res.ok) {
            alert('Order placed successfully!');
            cart = [];
            updateCartUI();
            closeModal('payment-modal');
            router('orders');
        } else {
            alert('Payment successful but failed to create order record.');
        }
    } catch (err) {
        console.error(err);
        alert('Order creation error');
    } finally {
        // Reset UI if not already reset
        const submitBtn = document.getElementById('submit-payment');
        const loadingSpinner = document.getElementById('payment-loading');
        if (submitBtn) submitBtn.disabled = false;
        if (loadingSpinner) loadingSpinner.classList.add('hidden');
    }
}

// --- Utils --- //

function openModal(id) {
    document.getElementById(id).classList.remove('hidden');
    document.getElementById(id).classList.add('flex');
}

function closeModal(id) {
    document.getElementById(id).classList.add('hidden');
    document.getElementById(id).classList.remove('flex');
}

function switchModal(from, to) {
    closeModal(from);
    openModal(to);
}
