import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

function Kitchen() {
  const navigate = useNavigate();
  const [globalOrders, setGlobalOrders] = useState([]);
  const [printOrder, setPrintOrder] = useState(null);

  useEffect(() => {
    if (localStorage.getItem('userRole') !== 'kitchen') {
      navigate('/kitchen-login');
      return;
    }

    const link1 = document.createElement('link'); link1.rel = 'stylesheet'; link1.href = '/css/rooms-style.css';
    const link2 = document.createElement('link'); link2.rel = 'stylesheet'; link2.href = '/css/admin-style.css';
    const link3 = document.createElement('link'); link3.rel = 'stylesheet'; link3.href = '/css/kitchen.css';
    document.head.append(link1, link2, link3);
    document.body.classList.add('admin-body');

    const fetchOrders = async () => {
      try {
        const response = await fetch('/api/admin/restaurant/orders');
        if(response.ok) {
          const data = await response.json();
          setGlobalOrders(data.orders || []);
        }
      } catch(err) {
        console.error(err);
      }
    };
    fetchOrders();
    const interval = setInterval(fetchOrders, 5000);

    return () => {
      document.head.removeChild(link1);
      document.head.removeChild(link2);
      document.head.removeChild(link3);
      document.body.classList.remove('admin-body');
      clearInterval(interval);
    }
  }, [navigate]);

  const [processingIds, setProcessingIds] = useState(new Set());

  const removeOrder = async (orderId) => {
    if (processingIds.has(orderId)) return; // prevent double-click
    setProcessingIds(prev => new Set(prev).add(orderId));
    try {
      const res = await fetch(`/api/restaurant/orders/${orderId}/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setGlobalOrders(prev => prev.filter(o => o.orderId !== orderId));
        toast.success('Order marked as complete!');
      } else {
        toast.error(data.message || 'Failed to complete order');
      }
    } catch(err) {
      console.error(err);
      toast.error('Network error — please try again');
    } finally {
      setProcessingIds(prev => { const s = new Set(prev); s.delete(orderId); return s; });
    }
  };

  const handlePrint = (orderId) => {
    const order = globalOrders.find(o => o.orderId === orderId);
    if(order) {
      setPrintOrder(order);
      setTimeout(() => {
        window.print();
        setPrintOrder(null);
      }, 100);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('userRole');
    navigate('/kitchen-login');
  };

  return (
    <>
      <style>{`
        @media print {
            body * { visibility: hidden; }
            #print-section, #print-section * { visibility: visible; }
            #print-section {
                position: absolute;
                left: 0;
                top: 0;
                width: 100%;
                padding: 20px;
                color: black !important;
            }
        }
        ${!printOrder ? '#print-section { display: none; }' : ''}
      `}</style>

      <nav className="rooms-nav">
          <img src="/image/logooo.png" alt="Nisri Suites" className="mini-logo" />
          <div className="nav-right">
              <span className="staff-badge">Kitchen Team</span>
              <span className="back-link" onClick={handleLogout} style={{cursor: 'pointer'}}>Logout</span>
          </div>
      </nav>

      <header className="filter-section">
          <h1 className="filter-label">Live Kitchen Orders</h1>
          <p style={{textAlign: 'center', color: '#888', textTransform: 'uppercase', fontSize: '0.7rem', letterSpacing: '2px'}}>Table &amp; Order Management</p>
      </header>

      <main className="room-grid" id="orders-grid">
        {globalOrders.length === 0 ? (
          <p style={{textAlign:'center', gridColumn: '1/-1', color: '#999', padding: '50px'}}>No active orders</p>
        ) : (
          globalOrders.map((order) => {
            const total = order.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            return (
              <article key={order.orderId} className="order-card pending">
                  <div className="suite-badge">Order: {order.bookingId}</div>
                  <div className="order-content" style={{padding: '20px'}}>
                      <small>Order Time: {new Date(order.createdAt).toLocaleTimeString()}</small>
                      <div className="order-items">
                          {order.items.map((item, idx) => (
                              <div key={idx} className="item-row" style={{display: 'flex', justifyContent: 'space-between', margin: '5px 0'}}>
                                  <span>{item.name} x {item.quantity}</span>
                                  <span>₹{item.price * item.quantity}</span>
                              </div>
                          ))}
                          <div className="order-total" style={{borderTop: '1px dashed #ddd', marginTop: '10px', paddingTop: '10px', fontWeight: 'bold'}}>
                              <span>Grand Total</span>
                              <span style={{color: '#C5A059', marginLeft: 'auto', display: 'block', textAlign: 'right', float: 'right'}}>₹{total}</span>
                          </div>
                      </div>
                      <div style={{display: 'flex', gap: '10px', marginTop: '45px'}}>
                          <button
                            className="btn-manage btn-complete"
                            onClick={() => removeOrder(order.orderId)}
                            disabled={processingIds.has(order.orderId)}
                            style={{flex: 1, background: processingIds.has(order.orderId) ? '#95a5a6' : '#27ae60', color: 'white', border: 'none', borderRadius: '8px', padding: '10px', cursor: processingIds.has(order.orderId) ? 'not-allowed' : 'pointer', transition: 'background 0.2s'}}
                          >
                            {processingIds.has(order.orderId) ? 'Processing…' : 'Complete'}
                          </button>
                          <button className="btn-manage" onClick={() => handlePrint(order.orderId)} style={{flex: 1, background: '#1A2E44', color: 'white', border: 'none', borderRadius: '8px', padding: '10px', cursor: 'pointer'}}>Print Bill</button>
                      </div>
                  </div>
              </article>
            );
          })
        )}
      </main>

      {printOrder && (
        <div id="print-section">
          <div style={{textAlign: 'center', fontFamily: "'Lato', sans-serif", border: '1px solid #eee', padding: '30px', width: '300px', margin: 'auto'}}>
              <h2 style={{fontFamily: "'Playfair Display'", marginBottom: '5px'}}>NISRI BITES</h2>
              <hr/>
              <p><strong>Order Ref: {printOrder.bookingId}</strong></p>
              <p style={{fontSize: '0.7rem'}}>Time: {new Date(printOrder.createdAt).toLocaleTimeString()}</p>
              <hr/>
              <div style={{textAlign: 'left', fontSize: '0.9rem'}}>
                  {printOrder.items.map((item, idx) => (
                      <div key={idx} style={{display: 'flex', justifyContent: 'space-between', marginBottom: '5px'}}>
                          <span>{item.name} x {item.quantity}</span>
                          <span>₹{item.price * item.quantity}</span>
                      </div>
                  ))}
              </div>
              <hr/>
              <h3 style={{display: 'flex', justifyContent: 'space-between'}}>
                  <span>Total:</span>
                  <span>₹{printOrder.items.reduce((sum, item) => sum + (item.price * item.quantity), 0)}</span>
              </h3>
          </div>
        </div>
      )}
    </>
  );
}

export default Kitchen;
