import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from './firebase';
import { LayoutDashboard, ShoppingCart, History, Package, User, LogOut } from 'lucide-react';
import { Container, Row, Col, Nav, Navbar, Button, Spinner } from 'react-bootstrap';

// Import Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import NewSale from './pages/NewSale';
import SalesHistory from './pages/History';
import Profile from './pages/Profile';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  if (loading) return <div className="d-flex justify-content-center align-items-center vh-100"><Spinner animation="border" variant="primary" /></div>;

  return (
    <BrowserRouter>
      {user ? <AuthenticatedLayout user={user} /> : <Routes><Route path="*" element={<Login />} /></Routes>}
    </BrowserRouter>
  );
}

const AuthenticatedLayout = ({ user }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const handleLogout = () => signOut(auth).then(() => navigate('/'));

  const NavItem = ({ to, icon: Icon, label }) => {
    const isActive = location.pathname === to;
    return (
      <Nav.Link as={Link} to={to} className={`d-flex align-items-center gap-3 px-3 py-2 rounded mb-1 ${isActive ? 'bg-primary text-white shadow-sm' : 'text-secondary hover-bg-light'}`}>
        <Icon size={18} /> <span className="fw-medium">{label}</span>
      </Nav.Link>
    );
  };

  return (
    <div className="d-flex vh-100 overflow-hidden bg-light">
      {/* Sidebar */}
      <div className="bg-white border-end d-flex flex-col shadow-sm no-print" style={{ width: '260px', minWidth: '260px' }}>
        <div className="p-4 border-bottom">
          <h4 className="fw-bold text-primary m-0">MRK Shop</h4>
          <small className="text-muted">Billing System</small>
        </div>
        <Nav className="flex-column flex-grow-1 p-3">
          <small className="text-uppercase text-muted fw-bold mb-2 px-3" style={{ fontSize: '0.75rem' }}>Menu</small>
          <NavItem to="/" icon={LayoutDashboard} label="Dashboard" />
          <NavItem to="/sale" icon={ShoppingCart} label="New Sale" />
          <NavItem to="/inventory" icon={Package} label="Inventory" />
          <NavItem to="/history" icon={History} label="Sales History" />
          
          <small className="text-uppercase text-muted fw-bold mb-2 px-3 mt-4" style={{ fontSize: '0.75rem' }}>Account</small>
          <NavItem to="/profile" icon={User} label="Profile" />
        </Nav>
        <div className="p-3 border-top">
          <Button variant="outline-danger" className="w-100 d-flex align-items-center justify-content-center gap-2" onClick={handleLogout}>
            <LogOut size={18} /> Logout
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-grow-1 d-flex flex-column h-100 overflow-hidden">
        <Navbar bg="white" className="border-bottom px-4 py-3 justify-content-between no-print">
          <h5 className="m-0 text-capitalize fw-bold text-dark">
            {location.pathname === '/' ? 'Overview' : location.pathname.replace('/', '').replace('-', ' ')}
          </h5>
          <div className="d-flex align-items-center gap-3">
            <div className="text-end d-none d-md-block">
              <div className="fw-bold text-dark" style={{ fontSize: '0.9rem' }}>{user.displayName || 'Admin'}</div>
              <div className="text-muted" style={{ fontSize: '0.75rem' }}>{user.email}</div>
            </div>
            <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center fw-bold" style={{ width: '35px', height: '35px' }}>
              {user.email[0].toUpperCase()}
            </div>
          </div>
        </Navbar>
        <div className="flex-grow-1 overflow-auto p-4">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/inventory" element={<Inventory />} />
            <Route path="/sale" element={<NewSale />} />
            <Route path="/history" element={<SalesHistory />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </div>
      </div>
    </div>
  );
};

export default App;