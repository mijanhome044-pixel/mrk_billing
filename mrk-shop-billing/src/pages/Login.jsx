import React, { useState } from 'react';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../firebase';
import { Container, Card, Form, Button, Alert } from 'react-bootstrap';
import { ShoppingBag } from 'lucide-react';

export default function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleAuth = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (isLogin) await signInWithEmailAndPassword(auth, email, password);
      else await createUserWithEmailAndPassword(auth, email, password);
    } catch (err) { setError(err.message.replace('Firebase: ', '')); }
  };

  const handleReset = async () => {
    if(!email) return alert('Enter email first');
    try { await sendPasswordResetEmail(auth, email); alert('Sent!'); } 
    catch(e) { alert(e.message); }
  };

  return (
    <div className="vh-100 d-flex align-items-center justify-content-center bg-light">
      <Card className="shadow-lg border-0 p-4" style={{ width: '400px' }}>
        <div className="text-center mb-4">
          <div className="bg-primary text-white d-inline-flex p-3 rounded-circle mb-3">
            <ShoppingBag size={32} />
          </div>
          <h4 className="fw-bold">MRK Shop</h4>
          <p className="text-muted">Welcome back!</p>
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        <Form onSubmit={handleAuth}>
          <Form.Group className="mb-3">
            <Form.Label>Email Address</Form.Label>
            <Form.Control type="email" value={email} onChange={e=>setEmail(e.target.value)} required />
          </Form.Group>
          <Form.Group className="mb-4">
            <Form.Label>Password</Form.Label>
            <Form.Control type="password" value={password} onChange={e=>setPassword(e.target.value)} required />
          </Form.Group>
          <Button variant="primary" type="submit" className="w-100 py-2 fw-bold">
            {isLogin ? 'Login' : 'Sign Up'}
          </Button>
        </Form>

        <div className="text-center mt-3">
           {isLogin ? (
             <>
               <Button variant="link" size="sm" onClick={handleReset}>Forgot Password?</Button>
               <div className="text-muted mt-2">New here? <Button variant="link" className="p-0" onClick={()=>setIsLogin(false)}>Create Account</Button></div>
             </>
           ) : (
             <div className="text-muted mt-2">Have account? <Button variant="link" className="p-0" onClick={()=>setIsLogin(true)}>Login</Button></div>
           )}
        </div>
      </Card>
    </div>
  );
}