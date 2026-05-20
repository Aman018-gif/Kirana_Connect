// src/pages/kirana/OrderConfirm.jsx
import { useLocation, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import CountdownTimer from '../../components/CountdownTimer';
import * as ordersApi from '../../api/orders.js';

export default function OrderConfirm() {
  const { state } = useLocation();
  const navigate  = useNavigate();
  const orders    = state?.orders || [];
  const paymentMode = state?.paymentMode || 'PAID';
  
  const [localOrders, setLocalOrders] = useState(orders);
  const [retrying, setRetrying] = useState(null);
  const [error, setError] = useState(null);

  const totalAmount = localOrders.reduce((s, o) => s + (o.totalAmount || 0), 0);
  const totalItems  = localOrders.reduce((s, o) => s + (o.items?.length || 0), 0);

  const handleRetry = async (orderId, gateway) => {
    setRetrying(orderId);
    setError(null);
    try {
      const res = await ordersApi.retryPayment(orderId, gateway);
      setLocalOrders(prev => prev.map(o => o._id === orderId ? res.order : o));
    } catch (err) {
      setError(err.message);
    } finally {
      setRetrying(null);
    }
  };

  return (
    <div className="page-container" style={{ maxWidth: 560, margin: '40px auto' }}>
      <div className="card" style={{ padding: '40px 36px', textAlign: 'center' }}>
        <div style={{ width: 88, height: 88, background: 'linear-gradient(135deg, var(--green), #34D399)',
          borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 44, margin: '0 auto 24px', boxShadow: '0 8px 32px rgba(5,150,105,0.3)',
          animation: 'fadeUp 0.5s ease' }}>✅</div>

        <h2 style={{ fontFamily: 'Sora', fontWeight: 800, fontSize: 26, marginBottom: 8 }}>Order Placed!</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: 15, marginBottom: 28 }}>
          Your bulk order has been placed and will be processed in the next dispatch window.
        </p>

        {error && (
          <div style={{ padding: '12px 16px', borderRadius: 'var(--radius)', background: 'var(--red-soft)',
            border: '1px solid var(--red)', color: 'var(--red)', marginBottom: 20, fontWeight: 500, textAlign: 'left' }}>
            ⚠️ {error}
          </div>
        )}

        {localOrders.map(order => {
          const isFailed = paymentMode === 'PAID' && order.paymentStatus === 'FAILED';
          const isSuccess = paymentMode === 'PAID' && order.paymentStatus === 'SUCCESS';
          
          return (
            <div key={order._id} style={{ background: 'var(--surface-3)', border: `1.5px solid ${isFailed ? 'var(--red)' : 'var(--border)'}`,
              borderRadius: 'var(--radius-lg)', padding: 20, marginBottom: 16, textAlign: 'left' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
                <div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase',
                    letterSpacing: '0.5px', fontFamily: 'Sora', marginBottom: 6 }}>Order ID</div>
                  <div style={{ fontFamily: 'Sora', fontWeight: 800, fontSize: 20, color: 'var(--primary-btn)',
                    letterSpacing: '2px' }}>
                    #{order._id?.slice(-8).toUpperCase()}
                  </div>
                </div>
                
                {paymentMode === 'PAID' && (
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 4 }}>
                      {order.paymentGateway}
                    </div>
                    {isSuccess ? (
                      <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--green)', background: 'var(--green-soft)', padding: '4px 8px', borderRadius: 4 }}>
                        ✅ PAID
                      </span>
                    ) : isFailed ? (
                      <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--red)', background: 'var(--red-soft)', padding: '4px 8px', borderRadius: 4 }}>
                        ❌ FAILED
                      </span>
                    ) : (
                      <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--orange-dark)', background: 'var(--orange-soft)', padding: '4px 8px', borderRadius: 4 }}>
                        ⏳ PENDING
                      </span>
                    )}
                  </div>
                )}
                {paymentMode === 'KHATA' && (
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#7C3AED', background: '#7C3AED22', padding: '4px 8px', borderRadius: 4 }}>
                    📒 KHATA
                  </span>
                )}
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 14, color: 'var(--text-2)' }}>
                <span>{order.items?.length} items</span>
                <span style={{ fontWeight: 700, color: 'var(--green)', fontFamily: 'Sora' }}>
                  ₹{order.totalAmount?.toLocaleString()}
                </span>
              </div>
              
              {isFailed && (
                <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'flex-end' }}>
                  <button 
                    className="btn btn-primary btn-sm" 
                    style={{ background: 'var(--red)' }}
                    onClick={() => handleRetry(order._id, order.paymentGateway)}
                    disabled={retrying === order._id}
                  >
                    {retrying === order._id ? '⏳ Retrying...' : '↻ Retry Payment'}
                  </button>
                </div>
              )}
            </div>
          );
        })}

        <div style={{ background: 'linear-gradient(135deg, var(--orange-soft), var(--yellow-soft))',
          border: '1px solid var(--orange)', borderRadius: 'var(--radius-lg)', padding: '18px 20px', marginBottom: 28 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--orange-dark)', marginBottom: 10 }}>
            🕐 Dispatch countdown:
          </div>
          <CountdownTimer targetHour={18} />
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>
            Status: PENDING → BATCHED → DISPATCHED
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button className="btn btn-outline btn-lg" onClick={() => navigate('/shop/orders')}>📋 View Orders</button>
          <button className="btn btn-primary btn-lg" onClick={() => navigate('/shop/browse')}>🛍️ Shop More</button>
        </div>
      </div>
    </div>
  );
}
