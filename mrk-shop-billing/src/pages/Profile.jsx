import React, { useState } from 'react';
import { auth } from '../firebase';
import { updatePassword, updateProfile } from 'firebase/auth';
import { Container, Card, Form, Button, Row, Col, Alert } from 'react-bootstrap';
import { User, Lock, Mail, Save, ShieldCheck } from 'lucide-react';

export default function Profile() {
  const user = auth.currentUser;
  const [newPassword, setNewPassword] = useState('');
  const [name, setName] = useState(user?.displayName || '');
  const [message, setMessage] = useState({ type: '', text: '' });

  const handleUpdate = async () => {
    setMessage({ type: '', text: '' });
    try {
      if (name !== user.displayName) await updateProfile(user, { displayName: name });
      if (newPassword) await updatePassword(user, newPassword);
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
      setNewPassword('');
    } catch (error) {
      setMessage({ type: 'danger', text: error.message });
    }
  };

  return (
    <Container className="d-flex justify-content-center pt-4">
      <Card className="border-0 shadow-sm w-100 overflow-hidden" style={{ maxWidth: '600px' }}>
        
        {/* Colorful Header */}
        <div className="bg-primary p-5 text-center text-white position-relative">
          <div className="bg-white text-primary rounded-circle d-flex align-items-center justify-content-center mx-auto shadow fw-bold position-relative z-1" 
               style={{ width: '80px', height: '80px', fontSize: '2rem', marginBottom: '-60px' }}>
            {user?.email?.[0].toUpperCase() || 'U'}
          </div>
          <h4 className="fw-bold mt-2">Account Settings</h4>
          <p className="opacity-75 small">Manage your profile and security</p>
        </div>

        <Card.Body className="px-4 px-md-5 pt-5 pb-4 mt-3">
          {message.text && <Alert variant={message.type} className="mb-4">{message.text}</Alert>}

          <Form>
            <h6 className="text-primary fw-bold mb-3 d-flex align-items-center gap-2">
              <User size={18}/> Personal Details
            </h6>
            
            <Form.Group className="mb-3">
              <Form.Label className="small fw-bold text-muted">Shop / User Name</Form.Label>
              <Form.Control 
                type="text" 
                value={name} 
                onChange={(e) => setName(e.target.value)} 
                className="py-2"
              />
            </Form.Group>

            <Form.Group className="mb-4">
              <Form.Label className="small fw-bold text-muted">Email Address (Read Only)</Form.Label>
              <div className="input-group">
                <span className="input-group-text bg-light border-end-0"><Mail size={16} className="text-muted"/></span>
                <Form.Control 
                  type="email" 
                  value={user?.email} 
                  disabled 
                  className="bg-light text-muted border-start-0"
                />
              </div>
            </Form.Group>

            <hr className="my-4 text-muted opacity-25" />

            <h6 className="text-danger fw-bold mb-3 d-flex align-items-center gap-2">
              <ShieldCheck size={18}/> Security
            </h6>

            <Form.Group className="mb-4">
              <Form.Label className="small fw-bold text-muted">New Password</Form.Label>
              <div className="input-group">
                <span className="input-group-text bg-white"><Lock size={16} className="text-muted"/></span>
                <Form.Control 
                  type="password" 
                  placeholder="Enter new password to change"
                  value={newPassword} 
                  onChange={(e) => setNewPassword(e.target.value)} 
                  className="py-2 border-start-0"
                />
              </div>
              <Form.Text className="text-muted small">
                Leave blank if you don't want to change it.
              </Form.Text>
            </Form.Group>

            <Button 
              variant="primary" 
              className="w-100 py-2 fw-bold d-flex align-items-center justify-content-center gap-2 shadow-sm"
              onClick={handleUpdate}
            >
              <Save size={18} /> Save Changes
            </Button>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
}