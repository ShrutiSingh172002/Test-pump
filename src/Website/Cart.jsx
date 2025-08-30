import React from 'react';
import './Cart.css';
import { FaArrowLeft, FaTrash, FaPlus, FaMinus, FaShoppingCart, FaDownload } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import Navbar from "./Navbar";
import { useCart } from '../contexts/CartContext';

const Cart = () => {
  const navigate = useNavigate();
  const { items, removeFromCart, updateQuantity, clearCart, getCartTotal, getCartItemCount } = useCart();

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN').format(price);
  };

  const handleQuantityChange = (itemId, newQuantity) => {
    if (newQuantity >= 1 && newQuantity <= 100) {
      updateQuantity(itemId, newQuantity);
    }
  };

  const handleProceedToCheckout = () => {
    if (items.length > 0) {
      navigate('/pump-quote', { 
        state: { 
          selectedParts: items,
          customerInfo: {
            refNo: generateRefNumber(),
            date: new Date().toLocaleDateString('en-GB'),
            customerName: '',
            customerAddress: '',
            deliveryLocation: 'Mumbai, Maharashtra',
            deliveryWeeks: '2-3 weeks'
          }
        } 
      });
    }
  };

  const generateRefNumber = () => {
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `SS/PS/${year}${month}${day}/${random}`;
  };

  if (items.length === 0) {
    return (
      <div className="cart-container">
        <Navbar />
        
        <div className="cart-header">
          <div className="back-arrows" onClick={() => navigate("/pump-spares")}>
            <FaArrowLeft />
            <span>Back to Pump Spares</span>
          </div>
          <h1>Shopping Cart</h1>
        </div>

        <div className="empty-cart">
          <div className="empty-cart-icon">
            <FaShoppingCart />
          </div>
          <h2>Your cart is empty</h2>
          <p>Add some pump spares to get started!</p>
          <button 
            className="continue-shopping-btn"
            onClick={() => navigate("/pump-spares")}
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="cart-container">
        <Navbar />
        
        <div className="cart-header">
          <div className="back-arrows" onClick={() => navigate("/pump-spares")}>
            <FaArrowLeft />
            <span>Back to Pump Spares</span>
          </div>
          <h1>Shopping Cart</h1>
          <p>{getCartItemCount()} items in your cart</p>
        </div>

        <div className="cart-content">
          <div className="cart-items">
            {items.map((item) => (
              <div key={item.id} className="cart-item">
                <div className="item-details">
                  <div className="item-info">
                    <h3>{item.partName}</h3>
                    <p className="item-specs">
                      <strong>Pump:</strong> {item.pumpMake} {item.model} {item.size}<br/>
                      <strong>Part No:</strong> {item.partNo}<br/>
                      <strong>MOC:</strong> {item.moc}
                    </p>
                  </div>
                  <div className="item-price">
                    <span className="price">₹{formatPrice(item.unitPrice)}</span>
                    <span className="price-label">per unit</span>
                  </div>
                </div>
                
                <div className="item-actions">
                  <div className="quantity-controls">
                    <button 
                      className="quantity-btn"
                      onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                    >
                      <FaMinus />
                    </button>
                    <span className="quantity">{item.quantity}</span>
                    <button 
                      className="quantity-btn"
                      onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                      disabled={item.quantity >= 100}
                    >
                      <FaPlus />
                    </button>
                  </div>
                  
                  <div className="item-total">
                    <span className="total-price">₹{formatPrice(item.unitPrice * item.quantity)}</span>
                  </div>
                  
                  <button 
                    className="remove-btn"
                    onClick={() => removeFromCart(item.id)}
                    title="Remove item"
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="cart-summary">
            <div className="summary-card">
              <h3>Order Summary</h3>
              <div className="summary-row">
                <span>Items ({getCartItemCount()}):</span>
                <span>₹{formatPrice(getCartTotal())}</span>
              </div>
              <div className="summary-row total">
                <span>Total:</span>
                <span>₹{formatPrice(getCartTotal())}</span>
              </div>
              
              <div className="cart-actions">
                <button 
                  className="continue-shopping-btn"
                  onClick={() => navigate('/pump-spares')}
                >
                  Continue Shopping
                </button>
                <button 
                  className="clear-cart-btn"
                  onClick={clearCart}
                >
                  Clear Cart
                </button>
                <button 
                  className="checkout-btn"
                  onClick={handleProceedToCheckout}
                >
                  Proceed to Checkout
                </button>
              </div>
              
              <div className="cart-note">
                <p>💡 <strong>Tip:</strong> You can continue shopping and add more items to your cart before proceeding to checkout.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Cart;
