import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './ShoppingSim.css';

const ShoppingSim = () => {
    // State management
    const [products, setProducts] = useState([]);
    const [budgetOptions, setBudgetOptions] = useState({});
    const [selectedCurrency, setSelectedCurrency] = useState('USD');
    const [selectedBudget, setSelectedBudget] = useState(0);
    const [cart, setCart] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [purchaseResult, setPurchaseResult] = useState(null);
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [showErrorModal, setShowErrorModal] = useState(false);

    // Currency symbols
    const currencySymbols = {
        USD: '$',
        EUR: '€',
        GBP: '£',
        INR: '₹',
        JPY: '¥'
    };

    // Fetch products and budget options on component mount
    useEffect(() => {
        fetchInitialData();
    }, []);

    const fetchInitialData = async () => {
        try {
            setLoading(true);
            const [productsRes, budgetsRes] = await Promise.all([
                axios.get('https://money101-backend.vercel.app/api/shopping/products'),
                axios.get('https://money101-backend.vercel.app/api/shopping/budgets')
            ]);

            if (productsRes.data.success) {
                setProducts(productsRes.data.products);
            }

            if (budgetsRes.data.success) {
                setBudgetOptions(budgetsRes.data.budgetOptions);
                // Set default budget to first option in USD
                setSelectedBudget(budgetsRes.data.budgetOptions.USD[0]);
            }

            setLoading(false);
        } catch (err) {
            console.error('Error fetching data:', err);
            setError('Failed to load shopping data. Please try again.');
            setLoading(false);
        }
    };

    // Handle currency change
    const handleCurrencyChange = (currency) => {
        setSelectedCurrency(currency);
        // Reset cart when currency changes
        setCart([]);
        setPurchaseResult(null);
        // Set default budget for new currency
        if (budgetOptions[currency]) {
            setSelectedBudget(budgetOptions[currency][0]);
        }
    };

    // Handle budget change
    const handleBudgetChange = (budget) => {
        setSelectedBudget(parseFloat(budget));
        setPurchaseResult(null);
    };

    // Add product to cart
    const addToCart = (product) => {
        const existingItem = cart.find(item => item.productId === product.id);

        if (existingItem) {
            // Increment quantity
            setCart(cart.map(item =>
                item.productId === product.id
                    ? { ...item, quantity: item.quantity + 1 }
                    : item
            ));
        } else {
            // Add new item
            setCart([...cart, { productId: product.id, quantity: 1, product: product }]);
        }
        setPurchaseResult(null);
    };

    // Remove product from cart
    const removeFromCart = (productId) => {
        const existingItem = cart.find(item => item.productId === productId);

        if (existingItem && existingItem.quantity > 1) {
            // Decrement quantity
            setCart(cart.map(item =>
                item.productId === productId
                    ? { ...item, quantity: item.quantity - 1 }
                    : item
            ));
        } else {
            // Remove item completely
            setCart(cart.filter(item => item.productId !== productId));
        }
        setPurchaseResult(null);
    };

    // Clear entire cart
    const clearCart = () => {
        setCart([]);
        setPurchaseResult(null);
    };

    // Calculate cart total
    const calculateTotal = () => {
        return cart.reduce((total, item) => {
            const price = item.product.prices[selectedCurrency];
            return total + (price * item.quantity);
        }, 0);
    };

    // Validate and complete purchase
    const handlePurchase = async () => {
        if (cart.length === 0) {
            alert('Your cart is empty! Add some products first.');
            return;
        }

        try {
            const cartData = cart.map(item => ({
                productId: item.productId,
                quantity: item.quantity
            }));

            const response = await axios.post('https://money101-backend.vercel.app/api/shopping/validate-purchase', {
                cart: cartData,
                currency: selectedCurrency,
                budget: selectedBudget
            });

            if (response.data.success) {
                setPurchaseResult(response.data.validation);

                if (response.data.validation.canPurchase) {
                    setShowSuccessModal(true);
                    // Clear cart after successful purchase
                    setTimeout(() => {
                        setCart([]);
                    }, 2000);
                } else {
                    setShowErrorModal(true);
                }
            }
        } catch (err) {
            console.error('Error validating purchase:', err);
            alert('Failed to validate purchase. Please try again.');
        }
    };

    // Close modals
    const closeModals = () => {
        setShowSuccessModal(false);
        setShowErrorModal(false);
    };

    // Format currency
    const formatCurrency = (amount) => {
        const symbol = currencySymbols[selectedCurrency];
        return `${symbol}${amount.toFixed(2)}`;
    };

    // Loading state
    if (loading) {
        return (
            <div className="shopping-sim-container">
                <div className="loading">
                    <div className="spinner"></div>
                    <p>Loading shopping simulation...</p>
                </div>
            </div>
        );
    }

    // Error state
    if (error) {
        return (
            <div className="shopping-sim-container">
                <div className="error-message">
                    <span className="error-icon">⚠️</span>
                    <p>{error}</p>
                    <button onClick={fetchInitialData} className="retry-btn">
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    const cartTotal = calculateTotal();
    const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    const remaining = selectedBudget - cartTotal;

    return (
        <div className="shopping-sim-container">
            {/* Header */}
            <div className="shopping-header">
                <h1>🛒 Shopping Simulation</h1>
                <p className="shopping-subtitle">
                    Learn to manage your budget by shopping wisely!
                </p>
            </div>

            {/* Controls Section */}
            <div className="shopping-controls">
                <div className="control-group">
                    <label htmlFor="currency-select">
                        <span className="control-icon">💱</span>
                        Select Currency:
                    </label>
                    <select
                        id="currency-select"
                        value={selectedCurrency}
                        onChange={(e) => handleCurrencyChange(e.target.value)}
                        className="currency-select"
                    >
                        <option value="USD">USD - US Dollar ($)</option>
                        <option value="EUR">EUR - Euro (€)</option>
                        <option value="GBP">GBP - British Pound (£)</option>
                        <option value="INR">INR - Indian Rupee (₹)</option>
                        <option value="JPY">JPY - Japanese Yen (¥)</option>
                    </select>
                </div>

                <div className="control-group">
                    <label htmlFor="budget-select">
                        <span className="control-icon">💰</span>
                        Your Budget:
                    </label>
                    <select
                        id="budget-select"
                        value={selectedBudget}
                        onChange={(e) => handleBudgetChange(e.target.value)}
                        className="budget-select"
                    >
                        {budgetOptions[selectedCurrency]?.map((budget, index) => (
                            <option key={index} value={budget}>
                                {formatCurrency(budget)}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Budget Display */}
            <div className="budget-display">
                <div className="budget-card">
                    <span className="budget-label">Total Budget</span>
                    <span className="budget-amount">{formatCurrency(selectedBudget)}</span>
                </div>
                <div className="budget-card spent">
                    <span className="budget-label">Cart Total</span>
                    <span className="budget-amount">{formatCurrency(cartTotal)}</span>
                </div>
                <div className={`budget-card ${remaining < 0 ? 'over-budget' : 'remaining'}`}>
                    <span className="budget-label">Remaining</span>
                    <span className="budget-amount">{formatCurrency(remaining)}</span>
                </div>
            </div>

            {/* Budget Progress Bar */}
            <div className="budget-progress-container">
                <div className="budget-progress-bar">
                    <div
                        className={`budget-progress-fill ${cartTotal > selectedBudget ? 'over-budget' : ''}`}
                        style={{ width: `${Math.min((cartTotal / selectedBudget) * 100, 100)}%` }}
                    ></div>
                </div>
                <p className="budget-progress-text">
                    {cartTotal > selectedBudget
                        ? '⚠️ Over Budget!'
                        : `${((cartTotal / selectedBudget) * 100).toFixed(1)}% of budget used`}
                </p>
            </div>

            <div className="shopping-content">
                {/* Products Section */}
                <div className="products-section">
                    <div className="section-header">
                        <h2>🏪 Available Products</h2>
                        <span className="product-count">{products.length} items</span>
                    </div>

                    <div className="products-grid">
                        {products.map((product) => {
                            const inCart = cart.find(item => item.productId === product.id);
                            const quantity = inCart ? inCart.quantity : 0;

                            return (
                                <div key={product.id} className="product-card">
                                    <div className="product-image">{product.image}</div>
                                    <div className="product-info">
                                        <h3 className="product-name">{product.name}</h3>
                                        <p className="product-category">{product.category}</p>
                                        <p className="product-description">{product.description}</p>
                                        <div className="product-price">
                                            {formatCurrency(product.prices[selectedCurrency])}
                                        </div>
                                    </div>
                                    <div className="product-actions">
                                        {quantity > 0 ? (
                                            <div className="quantity-controls">
                                                <button
                                                    onClick={() => removeFromCart(product.id)}
                                                    className="quantity-btn decrease"
                                                >
                                                    −
                                                </button>
                                                <span className="quantity-display">{quantity}</span>
                                                <button
                                                    onClick={() => addToCart(product)}
                                                    className="quantity-btn increase"
                                                >
                                                    +
                                                </button>
                                            </div>
                                        ) : (
                                            <button
                                                onClick={() => addToCart(product)}
                                                className="add-to-cart-btn"
                                            >
                                                <span className="btn-icon">🛒</span>
                                                Add to Cart
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Cart Section */}
                <div className="cart-section">
                    <div className="cart-sticky">
                        <div className="section-header">
                            <h2>🛒 Shopping Cart</h2>
                            <span className="cart-count">{cartItemCount} items</span>
                        </div>

                        {cart.length === 0 ? (
                            <div className="empty-cart">
                                <span className="empty-icon">🛒</span>
                                <p>Your cart is empty</p>
                                <p className="empty-hint">Add products to get started!</p>
                            </div>
                        ) : (
                            <>
                                <div className="cart-items">
                                    {cart.map((item) => (
                                        <div key={item.productId} className="cart-item">
                                            <div className="cart-item-image">{item.product.image}</div>
                                            <div className="cart-item-info">
                                                <h4>{item.product.name}</h4>
                                                <p className="cart-item-price">
                                                    {formatCurrency(item.product.prices[selectedCurrency])} × {item.quantity}
                                                </p>
                                            </div>
                                            <div className="cart-item-total">
                                                {formatCurrency(item.product.prices[selectedCurrency] * item.quantity)}
                                            </div>
                                            <button
                                                onClick={() => removeFromCart(item.productId)}
                                                className="remove-item-btn"
                                                title="Remove one"
                                            >
                                                ×
                                            </button>
                                        </div>
                                    ))}
                                </div>

                                <div className="cart-summary">
                                    <div className="summary-row">
                                        <span>Subtotal:</span>
                                        <span className="summary-amount">{formatCurrency(cartTotal)}</span>
                                    </div>
                                    <div className="summary-row total">
                                        <span>Total:</span>
                                        <span className="summary-amount">{formatCurrency(cartTotal)}</span>
                                    </div>
                                </div>

                                <div className="cart-actions">
                                    <button onClick={clearCart} className="clear-cart-btn">
                                        Clear Cart
                                    </button>
                                    <button
                                        onClick={handlePurchase}
                                        className={`purchase-btn ${cartTotal > selectedBudget ? 'disabled' : ''}`}
                                    >
                                        {cartTotal > selectedBudget ? '⚠️ Over Budget' : '✓ Purchase'}
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* Success Modal */}
            {showSuccessModal && purchaseResult && purchaseResult.canPurchase && (
                <div className="modal-overlay" onClick={closeModals}>
                    <div className="modal-content success" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-icon success-icon">✓</div>
                        <h2>Purchase Successful!</h2>
                        <p className="modal-message">
                            Congratulations! You stayed within your budget.
                        </p>
                        <div className="purchase-details">
                            <div className="detail-row">
                                <span>Items Purchased:</span>
                                <span className="detail-value">{purchaseResult.itemCount}</span>
                            </div>
                            <div className="detail-row">
                                <span>Total Cost:</span>
                                <span className="detail-value">{formatCurrency(purchaseResult.totalCost)}</span>
                            </div>
                            <div className="detail-row">
                                <span>Budget:</span>
                                <span className="detail-value">{formatCurrency(purchaseResult.budget)}</span>
                            </div>
                            <div className="detail-row highlight">
                                <span>Money Saved:</span>
                                <span className="detail-value success-text">
                                    {formatCurrency(purchaseResult.remaining)}
                                </span>
                            </div>
                        </div>
                        <button onClick={closeModals} className="modal-close-btn">
                            Continue Shopping
                        </button>
                    </div>
                </div>
            )}

            {/* Error Modal */}
            {showErrorModal && purchaseResult && !purchaseResult.canPurchase && (
                <div className="modal-overlay" onClick={closeModals}>
                    <div className="modal-content error" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-icon error-icon">✗</div>
                        <h2>Budget Exceeded!</h2>
                        <p className="modal-message">
                            Your cart total is more than your budget. Remove some items to proceed.
                        </p>
                        <div className="purchase-details">
                            <div className="detail-row">
                                <span>Total Cost:</span>
                                <span className="detail-value">{formatCurrency(purchaseResult.totalCost)}</span>
                            </div>
                            <div className="detail-row">
                                <span>Your Budget:</span>
                                <span className="detail-value">{formatCurrency(purchaseResult.budget)}</span>
                            </div>
                            <div className="detail-row highlight">
                                <span>Over Budget By:</span>
                                <span className="detail-value error-text">
                                    {formatCurrency(Math.abs(purchaseResult.remaining))}
                                </span>
                            </div>
                        </div>
                        <p className="modal-hint">
                            💡 Tip: Remove items or choose a higher budget to complete your purchase.
                        </p>
                        <button onClick={closeModals} className="modal-close-btn">
                            Adjust Cart
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ShoppingSim;
