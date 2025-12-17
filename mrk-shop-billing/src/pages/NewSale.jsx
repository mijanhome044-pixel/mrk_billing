import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, getDocs, addDoc } from 'firebase/firestore';
import { Row, Col, Card, Form, Table, Button, ListGroup } from 'react-bootstrap';
import { Search, Printer, Trash2 } from 'lucide-react';

export default function NewSale() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState("");
  const [customer, setCustomer] = useState({ name: "", mobile: "", address: "" });
  const [invoiceId, setInvoiceId] = useState(null);

  useEffect(() => {
    const f = async () => {
      const snap = await getDocs(collection(db, "products"));
      setProducts(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    };
    f();
  }, []);

  const filtered = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || p.code.includes(search));
  const addToCart = (p) => setCart([...cart, { ...p, qty: 1 }]);
  const remove = (idx) => setCart(cart.filter((_, i) => i !== idx));

  const total = cart.reduce((acc, item) => acc + (Number(item.sellPrice) * item.qty), 0);
  const profit = total - cart.reduce((acc, item) => acc + (Number(item.buyPrice) * item.qty), 0);

  const checkout = async () => {
    if(cart.length === 0) return;
    const sale = { customer, items: cart, finalAmount: total, totalProfit: profit, date: new Date().toISOString().split('T')[0], timestamp: new Date() };
    const ref = await addDoc(collection(db, "sales"), sale);
    setInvoiceId(ref.id);
    setTimeout(() => window.print(), 500);
  };

  return (
    <Row className="h-100 g-4">
      <Col md={5} className="d-flex flex-column h-100 no-print">
        <Form.Group className="mb-3 position-relative">
          <Search className="position-absolute text-muted" style={{ left: '10px', top: '10px' }} size={18}/>
          <Form.Control placeholder="Search Product..." className="ps-5" value={search} onChange={e=>setSearch(e.target.value)} autoFocus />
        </Form.Group>
        <Card className="flex-grow-1 border-0 shadow-sm overflow-auto">
          <ListGroup variant="flush">
            {filtered.map(p => (
              <ListGroup.Item action key={p.id} onClick={() => addToCart(p)} className="d-flex justify-content-between align-items-center p-3">
                <div>
                  <div className="fw-bold">{p.name}</div>
                  <div className="text-muted small">{p.code} | {p.category}</div>
                </div>
                <div className="text-primary fw-bold">₹{p.sellPrice}</div>
              </ListGroup.Item>
            ))}
          </ListGroup>
        </Card>
      </Col>

      <Col md={7} className="invoice-container">
        <Card className="h-100 border-0 shadow-sm">
          <Card.Body className="d-flex flex-column">
            <div className="text-center border-bottom pb-3 mb-3">
              <h2 className="fw-bold m-0 text-uppercase">MRK Shop</h2>
              <p className="text-muted m-0">Berhampore, West Bengal</p>
              <small className="text-muted">Invoice: {invoiceId || 'New'}</small>
            </div>
            
            <Row className="mb-4">
              <Col><Form.Control size="sm" placeholder="Customer Name" className="mb-1 border-0 border-bottom rounded-0" onChange={e=>setCustomer({...customer, name: e.target.value})} /></Col>
              <Col><Form.Control size="sm" placeholder="Mobile" className="mb-1 border-0 border-bottom rounded-0" onChange={e=>setCustomer({...customer, mobile: e.target.value})} /></Col>
            </Row>

            <Table size="sm" className="mb-auto">
              <thead><tr><th>Item</th><th className="text-center">Qty</th><th className="text-end">Price</th><th className="text-end">Total</th><th></th></tr></thead>
              <tbody>
                {cart.map((item, idx) => (
                  <tr key={idx}>
                    <td>{item.name}</td>
                    <td className="text-center">{item.qty}</td>
                    <td className="text-end">{item.sellPrice}</td>
                    <td className="text-end fw-bold">{item.sellPrice * item.qty}</td>
                    <td className="text-center no-print"><Trash2 size={14} className="text-danger cursor-pointer" onClick={() => remove(idx)} /></td>
                  </tr>
                ))}
              </tbody>
            </Table>

            <div className="border-top pt-3">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h4 className="fw-bold m-0">Total Due:</h4>
                <h3 className="fw-bold text-primary m-0">₹{total.toLocaleString()}</h3>
              </div>
              <Button variant="primary" size="lg" className="w-100 no-print" onClick={checkout}>
                <Printer size={20} className="me-2"/> Print Invoice
              </Button>
            </div>
          </Card.Body>
        </Card>
      </Col>
    </Row>
  );
}