// src/pages/kirana/Cart.jsx
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { getNextTier } from '../../utils/pricingHelper.js';
import * as ordersApi from '../../api/orders.js';
import * as khataApi  from '../../api/khata.js';
import CountdownTimer from '../../components/CountdownTimer';

export default function Cart() {
  const navigate = useNavigate();
  const { cartItems, updateQty, removeItem, clearCart, total } = useCart();
  const [placing,     setPlacing]     = useState(false);
  const [error,       setError]       = useState('');
  const [paymentMode, setPaymentMode] = useState('PAID'); // 'PAID' | 'KHATA'
  const [khataResult, setKhataResult] = useState(null);  // last khata response
  const [gateway,     setGateway]     = useState('RAZORPAY'); // 'PAYTM' | 'RAZORPAY'
  const [paymentProcessing, setPaymentProcessing] = useState(false);

  // useMemo — per-item next-tier info, recomputes only when cartItems changes
  const itemsWithTierInfo = useMemo(() =>
    cartItems.map(item => ({ ...item, nextTier: item.priceTiers ? getNextTier(item.priceTiers, item.qty) : null })),
    [cartItems]
  );

  const handlePlaceOrder = async () => {
    setPlacing(true); setError(''); setKhataResult(null);
    try {
      if (paymentMode === 'KHATA') {
        // Pay Later — goes through Khata controller
        const res = await khataApi.placeKhataOrder({
          items: cartItems.map(item => ({ product: item.productId, quantity: item.qty })),
        });
        setKhataResult(res);
        clearCart();
        navigate('/shop/order-confirm', { state: { orders: [res.order], khata: res.khata, paymentMode: 'KHATA' } });
      } else {
        // Pay Now — goes through payment gateway
        setPaymentProcessing(true);
        const res = await ordersApi.placeOrder({
          items: cartItems.map(item => ({ product: item.productId, quantity: item.qty })),
          paymentGateway: gateway,
        });
        setPaymentProcessing(false);
        clearCart();
        navigate('/shop/order-confirm', {
          state: {
            orders: res.orders,
            paymentResults: res.paymentResults,
            paymentMode: 'PAID',
            paymentGateway: gateway,
          }
        });
      }
    } catch (err) {
      setPaymentProcessing(false);
      setError(err.message);
    } finally {
      setPlacing(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="page-container">
        <div className="empty-state" style={{ padding: '80px 20px' }}>
          <div className="empty-icon" style={{ fontSize: 72 }}>🛒</div>
          <h3 style={{ fontSize: 22 }}>Your cart is empty</h3>
          <p style={{ marginBottom: 24 }}>Browse wholesale products and add them to your cart</p>
          <button className="btn btn-primary btn-lg" onClick={() => navigate('/shop/browse')}>Browse Products</button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h2 className="page-title">My Cart</h2>
          <p className="page-subtitle">
            {cartItems.length} item types ·{' '}
            <code style={{ fontSize: 12, background: 'var(--surface-3)', padding: '1px 6px', borderRadius: 4 }}>
              useMemo
            </code>{' '}
            total recalculates only on cart change
          </p>
        </div>
        <button className="btn btn-outline btn-sm" onClick={() => navigate('/shop/browse')}>+ Add More</button>
      </div>

      {/* Dispatch notice */}
      <div style={{ background: 'linear-gradient(135deg, var(--orange-soft), var(--yellow-soft))',
        border: '1.5px solid var(--orange)', borderRadius: 'var(--radius-lg)', padding: '16px 20px',
        marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <span style={{ fontSize: 24 }}>🚚</span>
          <div>
            <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--orange-dark)' }}>Order now to catch next dispatch!</div>
            <div style={{ fontSize: 13, color: 'var(--text-2)' }}>Orders batch every 6 hours — next window closes in:</div>
          </div>
        </div>
        <CountdownTimer targetHour={18} />
      </div>

      {error && (
        <div style={{ padding: '12px 16px', borderRadius: 'var(--radius)', background: 'var(--red-soft)',
          border: '1px solid var(--red)', color: 'var(--red)', marginBottom: 20, fontWeight: 500 }}>
          ⚠️ {error}
        </div>
      )}

      {/* Payment Processing Overlay */}
      {paymentProcessing && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 9999,
          background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <div style={{
            background: 'var(--surface-1)', borderRadius: 'var(--radius-lg)',
            padding: '48px 56px', textAlign: 'center', maxWidth: 400,
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
            animation: 'fadeUp 0.3s ease',
          }}>
            <div style={{
              width: 72, height: 72, borderRadius: '50%', margin: '0 auto 20px',
              background: gateway === 'PAYTM'
                ? 'linear-gradient(135deg, #00BAF2, #0078D4)'
                : 'linear-gradient(135deg, #3395FF, #2962FF)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 36, animation: 'pulse 1.5s infinite',
            }}>
              {gateway === 'PAYTM' ? '₿' : '⚡'}
            </div>
            <div style={{ fontFamily: 'Sora', fontWeight: 800, fontSize: 20, marginBottom: 8 }}>
              Processing Payment
            </div>
            <div style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 16 }}>
              via {gateway === 'PAYTM' ? 'Paytm' : 'Razorpay'} Gateway
            </div>
            <div style={{
              width: '100%', height: 4, background: 'var(--surface-3)',
              borderRadius: 2, overflow: 'hidden',
            }}>
              <div style={{
                width: '60%', height: '100%',
                background: gateway === 'PAYTM'
                  ? 'linear-gradient(90deg, #00BAF2, #0078D4)'
                  : 'linear-gradient(90deg, #3395FF, #2962FF)',
                borderRadius: 2,
                animation: 'shimmer 1.5s infinite',
              }} />
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 12 }}>
              Validating → Initiating → Confirming...
            </div>
          </div>
        </div>
      )}

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Items */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {itemsWithTierInfo.map(item => (
            <div key={item.productId} className="card" style={{ padding: '18px 20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: 140 }}>
                  <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>{item.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>₹{item.price}/unit · MOQ: {item.moq}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontFamily: 'Sora', fontWeight: 800, fontSize: 18 }}>₹{(item.price * item.qty).toLocaleString()}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{item.qty} × ₹{item.price}</div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 14 }}>
                <button className="btn btn-outline btn-icon"
                  onClick={() => updateQty(item.productId, Math.max(item.moq, item.qty - item.moq), item.priceTiers)}>−</button>
                <input className="form-input" type="number" value={item.qty}
                  onChange={e => { const v = parseInt(e.target.value); if (!isNaN(v) && v >= item.moq) updateQty(item.productId, v, item.priceTiers); }}
                  min={item.moq} style={{ textAlign: 'center', width: 80, fontFamily: 'Sora', fontWeight: 700 }} />
                <button className="btn btn-outline btn-icon"
                  onClick={() => updateQty(item.productId, item.qty + item.moq, item.priceTiers)}>+</button>
                <button onClick={() => removeItem(item.productId)}
                  style={{ marginLeft: 'auto', background: 'none', border: 'none', color: 'var(--red)', cursor: 'pointer', fontSize: 20 }}>
                  🗑️
                </button>
              </div>

              {item.nextTier && (
                <div style={{ marginTop: 12, padding: '8px 12px', background: 'var(--orange-soft)',
                  borderRadius: 'var(--radius-sm)', fontSize: 12, color: 'var(--orange-dark)',
                  display: 'flex', alignItems: 'center', gap: 6 }}>
                  🔓 Add {item.nextTier.minQty - item.qty} more for ₹{item.nextTier.price}/unit
                  <button onClick={() => updateQty(item.productId, item.nextTier.minQty, item.priceTiers)} style={{
                    marginLeft: 'auto', background: 'var(--orange)', color: 'white', border: 'none',
                    borderRadius: 4, padding: '2px 8px', fontSize: 11, fontWeight: 700, cursor: 'pointer' }}>
                    Unlock
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Summary */}
        <div>
          <div className="card" style={{ padding: 24, position: 'sticky', top: 80 }}>
            <h3 style={{ fontFamily: 'Sora', fontWeight: 700, fontSize: 18, marginBottom: 20 }}>Order Summary</h3>
            {cartItems.map(item => (
              <div key={item.productId} style={{ display: 'flex', justifyContent: 'space-between',
                marginBottom: 10, fontSize: 13, color: 'var(--text-2)' }}>
                <span>{item.name} ×{item.qty}</span>
                <span style={{ fontWeight: 600 }}>₹{(item.price * item.qty).toLocaleString()}</span>
              </div>
            ))}
            <div style={{ borderTop: '1.5px solid var(--border)', paddingTop: 14, marginTop: 8,
              display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 700 }}>Total</span>
              <span style={{ fontFamily: 'Sora', fontWeight: 800, fontSize: 22, color: 'var(--primary-btn)' }}>
                ₹{total.toLocaleString()}
              </span>
            </div>
            <div style={{ background: 'var(--green-soft)', borderRadius: 'var(--radius)', padding: '10px 14px',
              marginTop: 14, marginBottom: 20, fontSize: 13, color: 'var(--green)', fontWeight: 600,
              display: 'flex', gap: 8, alignItems: 'center' }}>
              🎉 Tier savings applied on all items!
            </div>
            {/* Payment Mode Toggle */}
            <div style={{ marginBottom: 18 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)',
                textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 10,
                fontFamily: 'Sora' }}>Payment Mode</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <button
                  onClick={() => setPaymentMode('PAID')}
                  style={{
                    padding: '10px 8px', borderRadius: 'var(--radius)',
                    border: paymentMode === 'PAID' ? '2px solid var(--green)' : '1.5px solid var(--border)',
                    background: paymentMode === 'PAID' ? 'var(--green-soft)' : 'var(--surface-3)',
                    color: paymentMode === 'PAID' ? 'var(--green)' : 'var(--text-2)',
                    fontWeight: 700, fontSize: 13, cursor: 'pointer', transition: 'all 0.2s',
                  }}
                >💳 Pay Now</button>
                <button
                  onClick={() => setPaymentMode('KHATA')}
                  style={{
                    padding: '10px 8px', borderRadius: 'var(--radius)',
                    border: paymentMode === 'KHATA' ? '2px solid var(--primary-btn)' : '1.5px solid var(--border)',
                    background: paymentMode === 'KHATA' ? 'var(--primary-soft)' : 'var(--surface-3)',
                    color: paymentMode === 'KHATA' ? 'var(--primary-btn)' : 'var(--text-2)',
                    fontWeight: 700, fontSize: 13, cursor: 'pointer', transition: 'all 0.2s',
                  }}
                >📒 Pay on Khata</button>
              </div>
              {paymentMode === 'KHATA' && (
                <div style={{ marginTop: 10, padding: '10px 12px',
                  background: 'var(--primary-soft)', borderRadius: 'var(--radius-sm)',
                  fontSize: 12, color: 'var(--primary-btn)', fontWeight: 500 }}>
                  📒 This order will be added to your Khata (credit ledger).
                  You can settle it later from the <strong>My Khata</strong> page.
                </div>
              )}
            </div>

            {/* Payment Gateway Selection — shown only for Pay Now */}
            {paymentMode === 'PAID' && (
              <div style={{ marginBottom: 18 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)',
                  textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 10,
                  fontFamily: 'Sora' }}>Payment Gateway</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  {/* Razorpay Option */}
                  <button
                    onClick={() => setGateway('RAZORPAY')}
                    style={{
                      padding: '14px 10px', borderRadius: 'var(--radius)',
                      border: gateway === 'RAZORPAY' ? '2px solid #2962FF' : '1.5px solid var(--border)',
                      background: gateway === 'RAZORPAY'
                        ? 'linear-gradient(135deg, #E8F0FE, #D2E3FC)'
                        : 'var(--surface-3)',
                      cursor: 'pointer', transition: 'all 0.2s',
                      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
                    }}
                  >
                    <span style={{ fontSize: 22 }}>⚡</span>
                    <span style={{
                      fontWeight: 800, fontSize: 13,
                      color: gateway === 'RAZORPAY' ? '#2962FF' : 'var(--text-2)',
                      fontFamily: 'Sora',
                    }}>Razorpay</span>
                    <span style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 500 }}>
                      90% success · 1 attempt
                    </span>
                    {gateway === 'RAZORPAY' && (
                      <span style={{
                        fontSize: 10, fontWeight: 700, color: 'white',
                        background: '#2962FF', padding: '2px 8px', borderRadius: 'var(--radius-full)',
                        marginTop: 2,
                      }}>SELECTED</span>
                    )}
                  </button>
                  {/* Paytm Option */}
                  <button
                    onClick={() => setGateway('PAYTM')}
                    style={{
                      padding: '14px 10px', borderRadius: 'var(--radius)',
                      border: gateway === 'PAYTM' ? '2px solid #00BAF2' : '1.5px solid var(--border)',
                      background: gateway === 'PAYTM'
                        ? 'linear-gradient(135deg, #E0F7FA, #B2EBF2)'
                        : 'var(--surface-3)',
                      cursor: 'pointer', transition: 'all 0.2s',
                      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
                    }}
                  >
                    <span style={{ fontSize: 22 }}>₿</span>
                    <span style={{
                      fontWeight: 800, fontSize: 13,
                      color: gateway === 'PAYTM' ? '#00838F' : 'var(--text-2)',
                      fontFamily: 'Sora',
                    }}>Paytm</span>
                    <span style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 500 }}>
                      80% success · 3 retries
                    </span>
                    {gateway === 'PAYTM' && (
                      <span style={{
                        fontSize: 10, fontWeight: 700, color: 'white',
                        background: '#00BAF2', padding: '2px 8px', borderRadius: 'var(--radius-full)',
                        marginTop: 2,
                      }}>SELECTED</span>
                    )}
                  </button>
                </div>
                <div style={{ marginTop: 10, padding: '10px 12px',
                  background: gateway === 'RAZORPAY' ? '#E8F0FE' : '#E0F7FA',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: 12, fontWeight: 500,
                  color: gateway === 'RAZORPAY' ? '#1A237E' : '#006064',
                  display: 'flex', alignItems: 'center', gap: 8,
                }}>
                  <span style={{ fontSize: 16 }}>{gateway === 'RAZORPAY' ? '⚡' : '₿'}</span>
                  {gateway === 'RAZORPAY'
                    ? 'Razorpay: Higher success rate (90%), single-attempt processing'
                    : 'Paytm: 80% success rate with up to 3 automatic retries (INR only)'}
                </div>
              </div>
            )}

            <button className="btn btn-primary btn-lg" style={{
              width: '100%',
              background: paymentMode === 'KHATA'
                ? 'linear-gradient(135deg, var(--primary-btn), #7C3AED)'
                : gateway === 'RAZORPAY'
                  ? 'linear-gradient(135deg, #3395FF, #2962FF)'
                  : 'linear-gradient(135deg, #00BAF2, #0078D4)',
              }}
              onClick={handlePlaceOrder} disabled={placing}>
              {placing
                ? '⏳ Processing Payment...'
                : paymentMode === 'KHATA'
                  ? '📒 Add to Khata →'
                  : `💳 Pay ₹${total.toLocaleString()} via ${gateway === 'PAYTM' ? 'Paytm' : 'Razorpay'} →`}
            </button>
            <button className="btn btn-outline" style={{ width: '100%', marginTop: 10 }}
              onClick={() => navigate('/shop/browse')}>Continue Shopping</button>
          </div>
        </div>
      </div>
    </div>
  );
}
