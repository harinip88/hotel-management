import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import AdminRestaurant from './AdminRestaurant';

const confirmCustom = (message, confirmCallback) => {
  toast((t) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
      <p style={{ margin: 0, fontWeight: 'bold', color: '#1A2E44', fontSize: '1rem' }}>{message}</p>
      <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
        <button 
          onClick={() => toast.dismiss(t.id)} 
          style={{ background: '#f1f2f6', color: '#1A2E44', border: 'none', padding: '8px 15px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}
        >
          Cancel
        </button>
        <button 
          onClick={() => { toast.dismiss(t.id); confirmCallback(); }} 
          style={{ background: '#e74c3c', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}
        >
          Confirm
        </button>
      </div>
    </div>
  ), { duration: Infinity, position: 'top-center' });
};

function Admin() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('users');
  
  // Data States
  const [users, setUsers] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [tables, setTables] = useState([]);
  const [menu, setMenu] = useState([]);
  const [kitchenStats, setKitchenStats] = useState(null);
  const [kitchenOrders, setKitchenOrders] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  
  // Form States
  const [newRoom, setNewRoom] = useState({ roomId: '', type: 'single', price: 2500, image360: '' });
  const [newTable, setNewTable] = useState({ tableNumber: '', title: '', capacity: '2', description: '', imageUrl: '' });
  const [newFood, setNewFood] = useState({ category: 'Starters', name: '', price: '', desc: '', image: '' });
  const [passwordUpdate, setPasswordUpdate] = useState({ userId: '', newPassword: '' });

  useEffect(() => {
    if (localStorage.getItem('userRole') !== 'admin') { 
      navigate('/admin-login');
      return;
    }

    const link1 = document.createElement('link'); link1.rel = 'stylesheet'; link1.href = '/css/rooms-style.css';
    const link2 = document.createElement('link'); link2.rel = 'stylesheet'; link2.href = '/css/admin-style.css';
    document.head.append(link1, link2);
    document.body.classList.add('admin-body');

    fetchData();

    return () => {
      document.head.removeChild(link1);
      document.head.removeChild(link2);
      document.body.classList.remove('admin-body');
    }
  }, [navigate]);

  const fetchData = async () => {
    try {
      const uRes = await fetch('/api/admin/users');
      const uData = await uRes.json();
      setUsers(uData.users || []);

      const rRes = await fetch('/api/admin/rooms');
      const rData = await rRes.json();
      setRooms(rData.rooms || []);

      const tRes = await fetch('/api/admin/tables');
      const tData = await tRes.json();
      setTables(tData.tables || []);

      const mRes = await fetch('/api/admin/menu');
      const mData = await mRes.json();
      setMenu(mData.items || []);

      const kRes = await fetch('/api/admin/financials/kitchen');
      const kData = await kRes.json();
      if (kData.success) {
        setKitchenStats(kData.stats);
        setKitchenOrders(kData.recentOrders || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('userRole');
    navigate('/admin-login');
  };

  const deleteUser = (id) => {
    confirmCustom('Delete this user?', async () => {
      await fetch(`/api/admin/users/${id}`, { method: 'DELETE' });
      toast.success('User deleted');
      fetchData();
    });
  };
  const updatePassword = async (e) => {
    e.preventDefault();
    if (!passwordUpdate.newPassword) return;
    await fetch(`/api/admin/users/${passwordUpdate.userId}/password`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ newPassword: passwordUpdate.newPassword })
    });
    toast.success('Password updated successfully');
    setPasswordUpdate({ userId: '', newPassword: '' });
  };

  const addRoom = async (e) => {
    e.preventDefault();
    await fetch('/api/admin/rooms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newRoom)
    });
    toast.success('Room added');
    setNewRoom({ roomId: '', type: 'single', price: 2500, image360: '' });
    fetchData();
  };
  const toggleRoomStatus = async (id) => {
    await fetch(`/api/admin/rooms/${id}/toggle-status`, { method: 'PUT' });
    fetchData();
  };
  const deleteRoom = (id) => {
    confirmCustom('Delete room?', async () => {
      await fetch(`/api/admin/rooms/${id}`, { method: 'DELETE' });
      toast.success('Room deleted');
      fetchData();
    });
  };

  const addTable = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/admin/tables', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newTable)
    });
    const data = await res.json();
    if (!data.success) {
      toast.error(data.message);
    } else {
      toast.success('Table added');
    }
    setNewTable({ tableNumber: '', title: '', capacity: '2', description: '', imageUrl: '', price: '' });
    fetchData();
  };
  const toggleTableStatus = async (id) => {
    await fetch(`/api/admin/tables/${id}/toggle-status`, { method: 'PUT' });
    fetchData();
  };
  const deleteTable = (id) => {
    confirmCustom('Delete table?', async () => {
      await fetch(`/api/admin/tables/${id}`, { method: 'DELETE' });
      toast.success('Table deleted');
      fetchData();
    });
  };

  const addFood = async (e) => {
    e.preventDefault();
    await fetch('/api/admin/menu', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
         ...newFood,
         image: newFood.image || `https://placehold.co/300x180/1A2E44/ffffff?text=${encodeURIComponent(newFood.name || "Food")}`
      })
    });
    toast.success('Food item added');
    setNewFood({ category: 'Starters', name: '', price: '', desc: '', image: '' });
    fetchData();
  };
  const toggleMenuAvailability = async (id) => {
    await fetch(`/api/admin/menu/${id}/toggle-availability`, { method: 'PUT' });
    fetchData();
  };
  const deleteFood = (id) => {
    confirmCustom('Delete food item?', async () => {
      await fetch(`/api/admin/menu/${id}`, { method: 'DELETE' });
      toast.success('Food item deleted');
      fetchData();
    });
  };

  const adminPanelStyle = {
    background: 'white',
    borderRadius: '20px',
    padding: '30px',
    marginBottom: '20px',
    boxShadow: '0 5px 20px rgba(0,0,0,0.05)',
    border: '1px solid #eee',
    overflow: 'visible' // prevents cut off dropdowns
  };

  const adminTabsStyle = {
    margin: '30px 8% 20px',
    display: 'flex',
    gap: '15px',
    flexWrap: 'nowrap',
    overflowX: 'auto',
    background: 'white',
    padding: '10px',
    borderRadius: '16px',
    boxShadow: '0 4px 15px rgba(0,0,0,0.05)',
    border: '1px solid #eee',
    WebkitOverflowScrolling: 'touch',
  };

  const navBtnStyle = (isActive) => ({
    flex: '1',
    minWidth: '150px',
    padding: '12px 20px',
    borderRadius: '12px',
    border: 'none',
    background: isActive ? '#1A2E44' : 'transparent',
    color: isActive ? 'white' : '#1A2E44',
    fontWeight: 'bold',
    fontSize: '0.95rem',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    textAlign: 'center',
    boxShadow: isActive ? '0 4px 12px rgba(26,46,68,0.2)' : 'none',
  });

  return (
    <>
      <style>{`
        .admin-nav-btn:hover {
          background: #f0f4f8;
          transform: translateY(-2px);
        }
        .admin-nav-btn.active:hover {
          background: #122132;
        }
        
        /* Modal Styles */
        .admin-modal-overlay {
          position: fixed; top: 0; left: 0; width: 100%; height: 100%;
          background: rgba(0,0,0,0.6);
          display: flex; justify-content: center; align-items: center;
          z-index: 1000; padding: 20px; backdrop-filter: blur(4px);
        }
        .admin-modal-content {
          background: white; border-radius: 20px; width: 100%; max-width: 600px;
          max-height: 90vh; overflow-y: auto; padding: 30px;
          box-shadow: 0 20px 40px rgba(0,0,0,0.2);
          position: relative;
        }
        .admin-modal-close {
          position: absolute; top: 20px; right: 20px;
          background: #f1f2f6; border: none; width: 32px; height: 32px;
          border-radius: 50%; display: flex; align-items: center; justify-content: center;
          cursor: pointer; font-size: 1.2rem; transition: background 0.2s;
        }
        .admin-modal-close:hover { background: #e0e2e8; }
        .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-top: 20px; }
        .info-group { background: #f8f9fa; padding: 15px; border-radius: 12px; }
        .info-label { font-size: 0.75rem; text-transform: uppercase; color: #888; font-weight: bold; margin-bottom: 5px; }
        .info-value { font-size: 1rem; color: #1A2E44; font-weight: 500; }
        .info-group.full { grid-column: 1 / -1; }
      `}</style>

      <nav className="rooms-nav">
          <img src="/image/logooo.png" alt="Nisri Suites" className="mini-logo" />
          <div className="nav-right">
              <span className="staff-badge">Administrator Portal</span>
              <span className="back-link" onClick={handleLogout} style={{cursor: 'pointer'}}>Logout</span>
          </div>
      </nav>

      <section style={adminTabsStyle}>
          <button className={`admin-nav-btn ${activeTab==='users'?'active':''}`} style={navBtnStyle(activeTab==='users')} onClick={()=>setActiveTab('users')}>Users Control</button>
          <button className={`admin-nav-btn ${activeTab==='rooms'?'active':''}`} style={navBtnStyle(activeTab==='rooms')} onClick={()=>setActiveTab('rooms')}>Rooms Config</button>
          <button className={`admin-nav-btn ${activeTab==='tables'?'active':''}`} style={navBtnStyle(activeTab==='tables')} onClick={()=>setActiveTab('tables')}>Tables Setup</button>
          <button className={`admin-nav-btn ${activeTab==='menu'?'active':''}`} style={navBtnStyle(activeTab==='menu')} onClick={()=>setActiveTab('menu')}>Menu Items</button>
          <button className={`admin-nav-btn ${activeTab==='kitchen'?'active':''}`} style={navBtnStyle(activeTab==='kitchen')} onClick={()=>{ setActiveTab('kitchen'); fetchData(); }}>🍽️ Kitchen Stats</button>
      </section>

      {/* --- USERS TAB --- */}
      {activeTab === 'users' && (
        <main style={{margin: '0 8%'}}>
          <div style={adminPanelStyle}>
            <h2>User Management</h2>
            <form onSubmit={updatePassword} style={{display: 'flex', gap:'10px', marginTop:'15px', flexWrap: 'wrap'}}>
              <select value={passwordUpdate.userId} onChange={e=>setPasswordUpdate({...passwordUpdate, userId: e.target.value})} required style={{padding: '8px', flex: 1, minWidth: '200px'}}>
                <option value="">Select User to update password...</option>
                {users.map(u => <option key={u._id} value={u._id}>{u.identifier} ({u.role})</option>)}
              </select>
              <input type="password" placeholder="New Password" value={passwordUpdate.newPassword} onChange={e=>setPasswordUpdate({...passwordUpdate, newPassword:e.target.value})} required style={{padding: '8px', flex: 1, minWidth: '200px'}} />
              <button type="submit" className="reserve-btn" style={{margin:0, flexShrink: 0}}>Update Password</button>
            </form>
            
            <table style={{width: '100%', marginTop: '20px', textAlign: 'left', borderCollapse: 'collapse'}}>
              <thead>
                <tr style={{borderBottom: '2px solid #ccc'}}>
                  <th style={{paddingBottom: '10px'}}>Identifier</th>
                  <th style={{paddingBottom: '10px'}}>Role</th>
                  <th style={{paddingBottom: '10px'}}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u._id} style={{borderBottom: '1px solid #eee'}}>
                    <td style={{padding: '10px 0'}}>{u.identifier}</td>
                    <td>
                      <span style={{
                        background: u.role === 'admin' ? '#C5A059' : u.role === 'kitchen' ? '#e67e22' : '#ecf0f1',
                        color: u.role === 'customer' ? '#1A2E44' : 'white',
                        padding: '4px 10px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: 'bold', textTransform: 'capitalize'
                      }}>
                        {u.role}
                      </span>
                    </td>
                    <td>
                      <button onClick={()=>setSelectedUser(u)} style={{background:'#1A2E44', color:'white', border:'none', padding:'6px 14px', borderRadius:'6px', cursor: 'pointer', marginRight: '8px', fontSize: '0.85rem'}}>View Profile</button>
                      <button onClick={()=>deleteUser(u._id)} style={{background:'#e74c3c', color:'white', border:'none', padding:'6px 14px', borderRadius:'6px', cursor: 'pointer', fontSize: '0.85rem'}}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </main>
      )}

      {/* --- ROOMS TAB --- */}
      {activeTab === 'rooms' && (
        <main style={{margin: '0 8%'}}>
          <div style={adminPanelStyle}>
            <h2>Rooms Configuration</h2>
            <form onSubmit={addRoom} style={{display: 'flex', gap:'10px', marginTop:'15px', alignItems: 'center', flexWrap: 'wrap'}}>
              <input type="number" placeholder="Room ID" value={newRoom.roomId} onChange={e=>setNewRoom({...newRoom, roomId: e.target.value})} required style={{padding: '8px', flex: 1, minWidth: '100px'}} />
              <select value={newRoom.type} onChange={e=>setNewRoom({...newRoom, type: e.target.value})} style={{padding: '8px', flex: 1, minWidth: '100px'}}>
                <option value="single">Single</option>
                <option value="double">Double</option>
              </select>
              <input type="number" placeholder="Price (₹)" value={newRoom.price} onChange={e=>setNewRoom({...newRoom, price: e.target.value})} required style={{padding: '8px', flex: 1, minWidth: '100px'}} />
              <input type="url" placeholder="Momento360 Link (Optional)" value={newRoom.image360} onChange={e=>setNewRoom({...newRoom, image360: e.target.value})} style={{padding: '8px', flex: 2, minWidth: '200px'}} />
              <button type="submit" className="reserve-btn" style={{margin:0, flexShrink: 0}}>+ Add Room</button>
            </form>

            <div className="room-grid" style={{marginTop: '20px'}}>
              {rooms.map(room => (                  <div key={room._id} className={`room-card ${room.isAvailable ? 'available' : 'booked'}`} style={{pointerEvents: 'auto', opacity: 1}}>
                  <div className="room-content" style={{padding: '15px'}}>
                      <div className="suite-badge" style={{position:'static', marginBottom:'10px'}}>{room.category} #{room.roomNumber}</div>
                      <p>Price: ₹{room.price}</p>
                      
                      <div className={`status-indicator ${room.isAvailable ? 'free' : 'occupied'}`}>
                          {room.isAvailable ? 'Available' : 'Booked'}
                      </div>
                      {room.image && (
                         <div style={{marginTop: '10px', fontSize: '0.85rem'}}>
                            <a href={room.image} target="_blank" rel="noopener noreferrer" style={{color: '#C5A059'}}>View 360° Link</a>
                         </div>
                      )}
                      <div style={{display:'flex', gap:'10px', marginTop:'15px'}}>
                         <button className="btn-manage" onClick={() => { toggleRoomStatus(room._id); toast.success('Status toggled'); }} style={{background: '#1A2E44', color:'white'}}>Toggle Status</button>
                         <button className="btn-manage" onClick={() => deleteRoom(room._id)} style={{background: '#e74c3c', color:'white'}}>Delete</button>
                      </div>
                  </div>     </div>
              ))}
            </div>
          </div>
        </main>
      )}

      {/* --- TABLES TAB --- */}
      {activeTab === 'tables' && (
        <main style={{margin: '0 8%'}}>
          <div style={adminPanelStyle}>
            <h2>Tables Configuration</h2>
            <form onSubmit={addTable} style={{display: 'flex', gap:'10px', marginTop:'15px', alignItems: 'center', flexWrap: 'wrap'}}>
              <input type="number" placeholder="Table Number" value={newTable.tableNumber} onChange={e=>setNewTable({...newTable, tableNumber: e.target.value})} required style={{padding: '8px', flex: 1, minWidth: '80px'}} />
              <input type="text" placeholder="Title" value={newTable.title} onChange={e=>setNewTable({...newTable, title: e.target.value})} required style={{padding: '8px', flex: 2, minWidth: '150px'}} />
              <input type="number" placeholder="No. of People" value={newTable.capacity} onChange={e=>setNewTable({...newTable, capacity: e.target.value})} required style={{padding: '8px', flex: 1, minWidth: '100px'}} />
              <input type="url" placeholder="Image URL (Momento360 or direct)" value={newTable.imageUrl} onChange={e=>setNewTable({...newTable, imageUrl: e.target.value})} style={{padding: '8px', flex: 2, minWidth: '200px'}} />
               <input type="number" placeholder="Price Booking Fee" value={newTable.price} onChange={e=>setNewTable({...newTable, price: e.target.value})} style={{padding: '8px', flex: 1, minWidth: '100px'}} />
               <textarea placeholder="Description" value={newTable.description} onChange={e=>setNewTable({...newTable, description: e.target.value})} style={{padding: '8px', flex: '1 1 100%', minWidth: '200px'}} rows="2"></textarea>
               <button type="submit" className="reserve-btn" style={{margin:0, flexShrink: 0}}>+ Add Table</button>
            </form>

            <div className="room-grid" style={{marginTop: '20px'}}>
              {tables.map(table => (
                 <div key={table._id} className={`room-card ${table.isBooked ? 'booked' : 'available'}`} style={{pointerEvents: 'auto', opacity: 1}}>
                 <div className="room-content" style={{padding: '15px'}}>
                     <div className="suite-badge" style={{position:'static', marginBottom:'10px'}}>{table.category === 'large' ? 'Large' : 'Single'} • #{table.tableNumber}</div>
                     <h3>{table.title}</h3>
                     <p>Capacity: {table.capacity} people</p>
                     <p style={{marginTop: '4px', fontWeight: 'bold', color: '#1A2E44'}}>₹{table.price || 500} / person</p>
                     <p style={{marginTop: '5px', fontSize: '0.85rem', color: '#666'}}>{table.description}</p>
                     
                     <p style={{color: table.isBooked ? '#e74c3c' : '#27ae60', fontWeight:'bold', marginTop: '10px'}}>
                          {table.isBooked ? 'Currently Occupied' : 'Available'}
                     </p>
                     {table.imageUrl && (
                        <div style={{marginTop: '10px', fontSize: '0.85rem'}}>
                           <a href={table.imageUrl} target="_blank" rel="noopener noreferrer" style={{color: '#C5A059'}}>View Image Link</a>
                        </div>
                     )}
                     <div style={{display:'flex', gap:'10px', marginTop:'15px'}}>
                        <button className="btn-manage" onClick={() => toggleTableStatus(table._id)} style={{background: '#1A2E44', color:'white'}}>Toggle State</button>
                        <button className="btn-manage" onClick={() => deleteTable(table._id)} style={{background: '#e74c3c', color:'white'}}>Delete</button>
                     </div>
                 </div>
             </div>
              ))}
            </div>
          </div>
        </main>
      )}

      {/* --- MENU TAB --- */}
      {activeTab === 'menu' && (
        <main style={{margin: '0 8%'}}>
          <div style={adminPanelStyle}>
            <h2>Menu Configuration</h2>
            <form onSubmit={addFood} style={{display: 'flex', gap:'10px', flexWrap: 'wrap', marginTop:'15px'}}>
              <select value={newFood.category} onChange={e=>setNewFood({...newFood, category: e.target.value})} style={{padding: '8px', flex: 1, minWidth: '150px'}}>
                <option value="Starters">Starters</option>
                <option value="Main Course">Main Course</option>
                <option value="Breads &amp; Rice">Breads &amp; Rice</option>
                <option value="Desserts">Desserts</option>
              </select>
              <input type="text" placeholder="Item Name" value={newFood.name} onChange={e=>setNewFood({...newFood, name: e.target.value})} required style={{padding: '8px', flex: 1, minWidth: '150px'}} />
              <input type="number" placeholder="Price (₹)" value={newFood.price} onChange={e=>setNewFood({...newFood, price: e.target.value})} required style={{padding: '8px', flex: 1, minWidth: '100px'}} />
              <input type="text" placeholder="Description" value={newFood.desc} onChange={e=>setNewFood({...newFood, desc: e.target.value})} required style={{padding: '8px', flex: 2, minWidth: '200px'}} />
              <input type="url" placeholder="Image URL (Optional)" value={newFood.image} onChange={e=>setNewFood({...newFood, image: e.target.value})} style={{padding: '8px', flex: 2, minWidth: '200px'}} />
              <button type="submit" className="reserve-btn" style={{margin:0, flexShrink: 0}}>+ Add Food</button>
            </form>

            <table style={{width: '100%', marginTop: '20px', textAlign: 'left', borderCollapse: 'collapse'}}>
              <thead>
                <tr style={{borderBottom: '2px solid #ccc'}}>
                  <th style={{paddingBottom: '10px'}}>Name</th>
                  <th style={{paddingBottom: '10px'}}>Category</th>
                  <th style={{paddingBottom: '10px'}}>Price</th>
                  <th style={{paddingBottom: '10px'}}>Status</th>
                  <th style={{paddingBottom: '10px'}}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {menu.map(item => (
                  <tr key={item._id} style={{borderBottom: '1px solid #eee', opacity: item.isAvailable !== false ? 1 : 0.5}}>
                    <td style={{padding: '10px 0'}}>{item.name}</td>
                    <td>{item.category}</td>
                    <td>₹{item.price}</td>
                    <td>{item.isAvailable !== false ? 'Available' : 'Out of Stock'}</td>
                    <td>
                      <button onClick={()=>toggleMenuAvailability(item._id)} style={{background:'#1A2E44', color:'white', border:'none', padding:'5px 10px', borderRadius:'5px', marginRight:'5px', cursor: 'pointer'}}>Toggle</button>
                      <button onClick={()=>deleteFood(item._id)} style={{background:'#e74c3c', color:'white', border:'none', padding:'5px 10px', borderRadius:'5px', cursor: 'pointer'}}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </main>
      )}
      {/* --- KITCHEN STATS TAB --- */}
      {activeTab === 'kitchen' && kitchenStats && (
        <main style={{margin: '0 8%'}}>
          {/* Summary Cards */}
          <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px'}}>
            {[
              { label: 'Total Orders', value: kitchenStats.totalOrders, color: '#1A2E44', icon: '📋' },
              { label: 'Completed', value: kitchenStats.completedOrders, color: '#27ae60', icon: '✅' },
              { label: 'Pending', value: kitchenStats.pendingOrders, color: '#e67e22', icon: '⏳' },
              { label: 'Cancelled / Failed', value: kitchenStats.cancelledOrders, color: '#e74c3c', icon: '❌' },
              { label: 'Food Revenue', value: `₹${kitchenStats.totalRevenue.toLocaleString('en-IN')}`, color: '#C5A059', icon: '💰' },
            ].map(card => (
              <div key={card.label} style={{...adminPanelStyle, textAlign:'center', padding: '24px 16px'}}>
                <div style={{fontSize: '2rem', marginBottom: '8px'}}>{card.icon}</div>
                <div style={{fontSize: '2rem', fontWeight: 'bold', color: card.color}}>{card.value}</div>
                <div style={{fontSize: '0.8rem', color: '#888', textTransform: 'uppercase', letterSpacing: '1px', marginTop: '4px'}}>{card.label}</div>
              </div>
            ))}
          </div>

          {/* Recent Completed Orders Table */}
          <div style={adminPanelStyle}>
            <h2>Recent Completed Orders</h2>
            {kitchenOrders.length === 0 ? (
              <p style={{color: '#999', textAlign: 'center', padding: '30px'}}>No completed orders yet.</p>
            ) : (
              <table style={{width:'100%', marginTop:'16px', textAlign:'left', borderCollapse:'collapse'}}>
                <thead>
                  <tr style={{borderBottom:'2px solid #eee'}}>
                    <th style={{paddingBottom:'10px'}}>Order ID</th>
                    <th style={{paddingBottom:'10px'}}>Booking</th>
                    <th style={{paddingBottom:'10px'}}>Items</th>
                    <th style={{paddingBottom:'10px'}}>Total</th>
                    <th style={{paddingBottom:'10px'}}>Time</th>
                  </tr>
                </thead>
                <tbody>
                  {kitchenOrders.map(o => (
                    <tr key={o._id} style={{borderBottom:'1px solid #f5f5f5'}}>
                      <td style={{padding:'10px 0', fontFamily:'monospace', fontSize:'0.85rem'}}>{o.orderId}</td>
                      <td style={{padding:'10px 0'}}>{o.bookingId}</td>
                      <td style={{padding:'10px 0', fontSize:'0.85rem', color:'#555'}}>
                        {o.items.map(i => `${i.name} ×${i.quantity}`).join(', ')}
                      </td>
                      <td style={{padding:'10px 0', fontWeight:'bold', color:'#C5A059'}}>₹{o.totalPrice}</td>
                      <td style={{padding:'10px 0', fontSize:'0.8rem', color:'#888'}}>{new Date(o.createdAt).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </main>
      )}
      {activeTab === 'kitchen' && !kitchenStats && (
        <p style={{textAlign:'center', padding:'40px', color:'#999'}}>Loading kitchen statistics…</p>
      )}

      {/* --- USER PROFILE MODAL --- */}
      {selectedUser && (
        <div className="admin-modal-overlay" onClick={(e) => { if(e.target === e.currentTarget) setSelectedUser(null) }}>
          <div className="admin-modal-content">
            <button className="admin-modal-close" onClick={() => setSelectedUser(null)}>×</button>
            <h2 style={{marginTop: 0, borderBottom: '2px solid #eee', paddingBottom: '15px'}}>Profile: {selectedUser.identifier}</h2>
            
            <div className="info-grid">
              <div className="info-group">
                <div className="info-label">First Name</div>
                <div className="info-value">{selectedUser.firstName || '—'}</div>
              </div>
              <div className="info-group">
                <div className="info-label">Last Name</div>
                <div className="info-value">{selectedUser.lastName || '—'}</div>
              </div>
              <div className="info-group">
                <div className="info-label">Email Address</div>
                <div className="info-value">{selectedUser.email || '—'}</div>
              </div>
              <div className="info-group">
                <div className="info-label">Phone Number</div>
                <div className="info-value">{selectedUser.phone || '—'}</div>
              </div>
              <div className="info-group full">
                <div className="info-label">Address</div>
                <div className="info-value" style={{whiteSpace: 'pre-wrap'}}>{selectedUser.address || '—'}</div>
              </div>
            </div>

            {selectedUser.idCardImage && (
              <div style={{marginTop: '25px', borderTop: '2px solid #eee', paddingTop: '20px'}}>
                <div className="info-label" style={{marginBottom: '10px'}}>ID Card / Passport</div>
                <img src={selectedUser.idCardImage} alt="ID Card" style={{width: '100%', borderRadius: '12px', border: '1px solid #ccc'}} />
              </div>
            )}
            
            {!selectedUser.idCardImage && (
              <p style={{textAlign: 'center', color: '#888', fontStyle: 'italic', marginTop: '20px'}}>No ID card provided.</p>
            )}
            
            <div style={{marginTop: '30px', textAlign: 'center'}}>
              <button 
                onClick={() => setSelectedUser(null)}
                style={{background: '#1A2E44', color: 'white', border: 'none', padding: '12px 30px', borderRadius: '10px', cursor: 'pointer', fontWeight: 'bold'}}
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}

    </>
  );
}

export default Admin;
