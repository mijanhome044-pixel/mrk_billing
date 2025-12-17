import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, addDoc, getDocs, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { Card, Form, Button, Table, Row, Col } from 'react-bootstrap';
import { Edit2, Trash2, Plus, Save } from 'lucide-react';

export default function Inventory() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({ code: '', name: '', category: '', buyPrice: '', sellPrice: '' });
  const [isEditing, setIsEditing] = useState(null);

  const fetchProducts = async () => {
    const snap = await getDocs(collection(db, "products"));
    setProducts(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  };
  useEffect(() => { fetchProducts(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if(isEditing) { await updateDoc(doc(db, "products", isEditing), form); setIsEditing(null); }
    else { await addDoc(collection(db, "products"), { ...form, date: new Date() }); }
    setForm({ code: '', name: '', category: '', buyPrice: '', sellPrice: '' });
    fetchProducts();
  };

  const handleDelete = async (id) => {
    if(window.confirm("Delete?")) { await deleteDoc(doc(db, "products", id)); fetchProducts(); }
  };

  return (
    <div className="d-flex flex-column gap-4">
      <Card className="border-0 shadow-sm">
        <Card.Header className="bg-white fw-bold py-3">{isEditing ? 'Edit Product' : 'Add New Product'}</Card.Header>
        <Card.Body>
          <Form onSubmit={handleSubmit}>
            <Row className="g-3 align-items-end">
              <Col md={2}><Form.Label>Code</Form.Label><Form.Control value={form.code} onChange={e=>setForm({...form, code: e.target.value})} required /></Col>
              <Col md={4}><Form.Label>Name</Form.Label><Form.Control value={form.name} onChange={e=>setForm({...form, name: e.target.value})} required /></Col>
              <Col md={2}><Form.Label>Category</Form.Label><Form.Control value={form.category} onChange={e=>setForm({...form, category: e.target.value})} /></Col>
              <Col md={2}><Form.Label>Buy Price</Form.Label><Form.Control type="number" value={form.buyPrice} onChange={e=>setForm({...form, buyPrice: e.target.value})} required /></Col>
              <Col md={2}>
                <Form.Label>Sell Price</Form.Label>
                <div className="d-flex gap-2">
                  <Form.Control type="number" value={form.sellPrice} onChange={e=>setForm({...form, sellPrice: e.target.value})} required />
                  <Button variant="primary" type="submit"><Save size={18}/></Button>
                </div>
              </Col>
            </Row>
          </Form>
        </Card.Body>
      </Card>

      <Card className="border-0 shadow-sm">
        <Table hover responsive className="m-0 align-middle">
          <thead className="bg-light">
            <tr><th>Code</th><th>Name</th><th>Category</th><th className="text-end">Buy</th><th className="text-end">Sell</th><th className="text-center">Action</th></tr>
          </thead>
          <tbody>
            {products.map(p => (
              <tr key={p.id}>
                <td><span className="badge bg-light text-dark border">{p.code}</span></td>
                <td className="fw-medium">{p.name}</td>
                <td className="text-muted small">{p.category}</td>
                <td className="text-end text-muted">{p.buyPrice}</td>
                <td className="text-end fw-bold">{p.sellPrice}</td>
                <td className="text-center">
                  <Button variant="link" className="p-1 text-primary" onClick={() => { setForm(p); setIsEditing(p.id); }}><Edit2 size={16}/></Button>
                  <Button variant="link" className="p-1 text-danger" onClick={() => handleDelete(p.id)}><Trash2 size={16}/></Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card>
    </div>
  );
}