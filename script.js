// ===========================================
// ONE SIMPLE DATABASE FOR ENTIRE APP
// ===========================================

let appData = {
    users: [],
    stores: [],
    offers: [],
    currentUser: null,
    currentManager: null
};

// Load saved data
function loadData() {
    const saved = localStorage.getItem('localOffersData');
    if (saved) {
        appData = JSON.parse(saved);
    } else {
        // Create sample data for first-time users
        createSampleData();
    }
}

// Save all data
function saveData() {
    localStorage.setItem('localOffersData', JSON.stringify(appData));
}

// Create sample stores
function createSampleData() {
    appData.stores = [
        {
            code: "123AA",
            name: "Fresh Mart Supermarket",
            district: "Kozhikode",
            locality: "localityK",
            category: "supermarket",
            password: "store123"
        },
        {
            code: "456AA", 
            name: "Fashion Hub",
            district: "Kannur",
            locality: "localityD",
            category: "fashion",
            password: "store456"
        }
    ];
    saveData();
}

// ===========================================
// PAGE NAVIGATION
// ===========================================

function goToHome() {
    window.location.href = 'index.html';
}

function goToLogin() {
    window.location.href = 'login.html';
}

function goToManager() {
    window.location.href = 'manager.html';
}

// ===========================================
// USER FUNCTIONS
// ===========================================

// Switch tabs on login page
function switchTab(tabName) {
    document.querySelectorAll('.auth-form').forEach(form => {
        form.classList.remove('active');
    });
    document.getElementById(tabName + '-form').classList.add('active');
    
    // Update buttons without using 'event'
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.textContent.includes(tabName === 'login' ? 'Login' : 'Sign Up')) {
            btn.classList.add('active');
        }
    });
}

// User login
function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    const user = appData.users.find(u => u.email === email && u.password === password);
    
    if (user) {
        appData.currentUser = user;
        saveData();
        showMessage('Login successful!', 'success');
        setTimeout(goToHome, 1000);
    } else {
        showMessage('Invalid email or password!', 'error');
    }
}

// User signup
function handleSignup(e) {
    e.preventDefault();
    const name = document.getElementById('signup-name').value;
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;
    const confirmPassword = document.getElementById('signup-confirm').value;

    if (password !== confirmPassword) {
        showMessage('Passwords do not match!', 'error');
        return;
    }

    if (appData.users.find(u => u.email === email)) {
        showMessage('Email already exists!', 'error');
        return;
    }

    const newUser = { id: Date.now(), name, email, password };
    appData.users.push(newUser);
    appData.currentUser = newUser;
    saveData();
    
    showMessage('Account created successfully!', 'success');
    setTimeout(goToHome, 1000);
}

// User logout
function logout() {
    appData.currentUser = null;
    saveData();
    goToHome();
}

// ===========================================
// STORE MANAGER FUNCTIONS
// ===========================================

// Store manager login
function handleManagerLogin(e) {
    e.preventDefault();
    const code = document.getElementById('store-code').value;
    const name = document.getElementById('store-name').value;
    const password = document.getElementById('manager-password').value;

    if (code.length !== 5 || !code.endsWith('AA')) {
        showMessage('Store code must be 5 characters ending with AA!', 'error');
        return;
    }

    const store = appData.stores.find(s => 
        s.code === code && s.name === name && s.password === password
    );

    if (store) {
        appData.currentManager = store;
        saveData();
        showManagerDashboard(store);
    } else {
        showMessage('Invalid store credentials!', 'error');
    }
}

// Show manager dashboard
function showManagerDashboard(store) {
    document.getElementById('manager-login').style.display = 'none';
    document.getElementById('manager-dashboard').style.display = 'block';
    
    document.getElementById('current-store-name').textContent = store.name;
    document.getElementById('current-store-code').textContent = store.code;
    document.getElementById('current-store-location').textContent = 
        getLocalityName(store.locality) + ', ' + getDistrictName(store.district);
    
    loadStoreOffers(store.code);
}

// Add new offer
function handleAddOffer(e) {
    e.preventDefault();
    const productName = document.getElementById('product-name').value;
    const price = document.getElementById('product-price').value;
    const discount = document.getElementById('product-discount').value;
    const validDate = document.getElementById('valid-date').value;

    const newOffer = {
        id: Date.now(),
        storeCode: appData.currentManager.code,
        productName: productName,
        price: parseFloat(price),
        discount: parseInt(discount),
        validDate: validDate,
        createdAt: new Date().toISOString()
    };

    appData.offers.push(newOffer);
    saveData();
    
    showMessage('Offer added successfully!', 'success');
    document.getElementById('add-offer-form').reset();
    loadStoreOffers(appData.currentManager.code);
}

// Load store's offers
function loadStoreOffers(storeCode) {
    const storeOffers = appData.offers.filter(offer => offer.storeCode === storeCode);
    const offersList = document.getElementById('offers-list');
    
    if (storeOffers.length === 0) {
        offersList.innerHTML = '<p>No offers yet. Add your first offer above!</p>';
        return;
    }

    offersList.innerHTML = storeOffers.map(offer => `
        <div class="offer-card">
            <div class="offer-info">
                <h4>${offer.productName}</h4>
                <p>Price: $${offer.price} | Discount: ${offer.discount}%</p>
                <p>Valid until: ${new Date(offer.validDate).toLocaleDateString()}</p>
            </div>
            <div class="offer-actions">
                <button onclick="editOffer(${offer.id})">Edit</button>
                <button onclick="deleteOffer(${offer.id})" class="delete-btn">Delete</button>
            </div>
        </div>
    `).join('');
}

// Delete offer
function deleteOffer(offerId) {
    if (confirm('Are you sure you want to delete this offer?')) {
        appData.offers = appData.offers.filter(offer => offer.id !== offerId);
        saveData();
        loadStoreOffers(appData.currentManager.code);
    }
}

// Edit offer
function editOffer(offerId) {
    const offer = appData.offers.find(o => o.id === offerId);
    if (offer) {
        document.getElementById('product-name').value = offer.productName;
        document.getElementById('product-price').value = offer.price;
        document.getElementById('product-discount').value = offer.discount;
        document.getElementById('valid-date').value = offer.validDate;
        
        // Remove old offer
        appData.offers = appData.offers.filter(o => o.id !== offerId);
        saveData();
        loadStoreOffers(appData.currentManager.code);
    }
}

// Store manager logout
function managerLogout() {
    appData.currentManager = null;
    saveData();
    goToHome();
}

// ===========================================
// FIND STORES FUNCTIONS
// ===========================================

// Show supermarkets or fashion stores
function showCategory(category) {
    const district = document.getElementById('district').value;
    const locality = document.getElementById('locality').value;
    
    if (!district || !locality) {
        alert('Please select both district and locality first!');
        return;
    }

    // Update active button
    document.querySelectorAll('.cat-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Activate correct button
    if (category === 'supermarket') {
        document.querySelectorAll('.cat-btn')[0].classList.add('active');
    } else {
        document.querySelectorAll('.cat-btn')[1].classList.add('active');
    }

    displayStores(district, locality, category);
}

// Display stores to user
function displayStores(district, locality, category) {
    const storesInArea = appData.stores.filter(store => 
        store.district === district && 
        store.locality === locality &&
        store.category === category
    );

    const container = document.getElementById('stores-container');
    
    if (storesInArea.length === 0) {
        container.innerHTML = '<div class="no-stores"><h3>No ' + category + ' stores found in ' + getLocalityName(locality) + '</h3><p>Try selecting a different area or category.</p></div>';
        return;
    }

    let html = '<div class="stores-grid">';
    
    storesInArea.forEach(store => {
        // IMPORTANT: Use the SAME appData.offers here!
        const storeOffers = appData.offers.filter(offer => offer.storeCode === store.code);
        
        let offersHtml = '';
        if (storeOffers.length > 0) {
            offersHtml = '<div class="offers-list"><h4>Current Offers:</h4>';
            storeOffers.forEach(offer => {
                offersHtml += '<div class="offer-item"><strong>' + offer.productName + '</strong><p>💰 Price: $' + offer.price + '</p><p>🎯 Discount: ' + offer.discount + '% off</p><p>📅 Valid until: ' + new Date(offer.validDate).toLocaleDateString() + '</p></div>';
            });
            offersHtml += '</div>';
        } else {
            offersHtml = '<p class="no-offers">No current offers. Check back later!</p>';
        }
        
        html += '<div class="store-card"><h3>' + store.name + '</h3><p class="store-location">📍 ' + getLocalityName(locality) + ', ' + getDistrictName(district) + '</p>' + offersHtml + '</div>';
    });
    
    html += '</div>';
    container.innerHTML = html;
}

// ===========================================
// HELPER FUNCTIONS
// ===========================================

// Show messages
function showMessage(message, type) {
    const messageDiv = document.getElementById('auth-message') || document.getElementById('manager-message');
    if (messageDiv) {
        messageDiv.textContent = message;
        messageDiv.className = 'message ' + type;
        setTimeout(() => {
            messageDiv.textContent = '';
            messageDiv.className = 'message';
        }, 3000);
    }
}

// Get district display name
function getDistrictName(district) {
    const districts = {
        'Kasaragod': 'Kasaragod',
        'Kannur': 'Kannur', 
        'Wayanad': 'Wayanad',
        'Kozhikode': 'Kozhikode'
    };
    return districts[district] || district;
}

// Get locality display name
function getLocalityName(locality) {
    const localities = {
        'localityA': 'Kanhangad',
        'localityB': 'Uppala',
        'localityC': 'Nileshwar',
        'localityD': 'Thalassery',
        'localityE': 'Payyanur',
        'localityF': 'Irittty',
        'localityG': 'Kalpetta',
        'localityH': 'Meppadi',
        'localityI': 'S.Bathery',
        'localityJ': 'Vadakara',
        'localityK': 'Payyoli',
        'localityL': 'WestHill'
    };
    return localities[locality] || locality;
}

// ===========================================
// INITIALIZE APP
// ===========================================

function initializePage() {
    // Load data first!
    loadData();
    
    // Setup district/locality dropdowns
    const districtSelect = document.getElementById('district');
    const localitySelect = document.getElementById('locality');
    
    if (districtSelect && localitySelect) {
        districtSelect.addEventListener('change', function() {
            const localities = {
                'Kasaragod': ['localityA', 'localityB', 'localityC'],
                'Kannur': ['localityD', 'localityE', 'localityF'],
                'Wayanad': ['localityG', 'localityH', 'localityI'],
                'Kozhikode': ['localityJ', 'localityK', 'localityL']
            };
            
            localitySelect.innerHTML = '<option value="">Select Locality</option>';
            
            if (this.value && localities[this.value]) {
                localities[this.value].forEach(locality => {
                    const option = document.createElement('option');
                    option.value = locality;
                    option.textContent = getLocalityName(locality);
                    localitySelect.appendChild(option);
                });
            }
        });
    }

    // Setup form handlers
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');
    const managerLoginForm = document.getElementById('manager-login-form');
    const addOfferForm = document.getElementById('add-offer-form');

    if (loginForm) loginForm.addEventListener('submit', handleLogin);
    if (signupForm) signupForm.addEventListener('submit', handleSignup);
    if (managerLoginForm) managerLoginForm.addEventListener('submit', handleManagerLogin);
    if (addOfferForm) addOfferForm.addEventListener('submit', handleAddOffer);

    // Show user greeting if logged in
    if (appData.currentUser) {
        const greeting = document.getElementById('user-greeting');
        const loginBtn = document.getElementById('login-btn');
        const logoutBtn = document.getElementById('logout-btn');
        
        if (greeting) greeting.textContent = 'Welcome, ' + appData.currentUser.name + '! ';
        if (loginBtn) loginBtn.style.display = 'none';
        if (logoutBtn) logoutBtn.style.display = 'inline-block';
    }

    // Show manager dashboard if already logged in
    if (appData.currentManager && window.location.href.includes('manager.html')) {
        showManagerDashboard(appData.currentManager);
    }
}

// Start the app when page loads
document.addEventListener('DOMContentLoaded', initializePage);