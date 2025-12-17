import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { Row, Col, Card, Form, Table, Badge } from 'react-bootstrap';
import { Filter, CalendarRange, ArrowUpRight } from 'lucide-react';

export default function History() {
  const [sales, setSales] = useState([]);
  const [filter, setFilter] = useState('today');
  const [filteredSales, setFilteredSales] = useState([]);

  useEffect(() => {
    const fetchSales = async () => {
      try {
        const q = query(collection(db, "sales"), orderBy("timestamp", "desc"));
        const snap = await getDocs(q);
        setSales(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      } catch (error) { console.error(error); }
    };
    fetchSales();
  }, []);

  useEffect(() => {
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    const result = sales.filter(sale => {
      if (filter === 'today') return sale.date === todayStr;
      if (filter === 'week') {
        const d = new Date(); d.setDate(now.getDate() - 7);
        return new Date(sale.date) >= d;
      }
      if (filter === 'month') return new Date(sale.date).getMonth() === now.getMonth();
      return true;
    });
    setFilteredSales(result);
  }, [sales, filter]);

  const totalRevenue = filteredSales.reduce((acc, curr) => acc + Number(curr.finalAmount || 0), 0);
  const totalProfit = filteredSales.reduce((acc, curr) => acc + Number(curr.totalProfit || 0), 0);

  return (
    <div className="d-flex flex-column gap-4">
      {/* Header & Filter */}
      <Card className="border-0 shadow-sm bg-primary text-white">
        <Card.Body className="d-flex flex-wrap align-items-center justify-content-between p-4">
          <div>
            <h4 className="fw-bold mb-1 d-flex align-items-center gap-2">
              <CalendarRange /> Sales History
            </h4>
            <p className="mb-0 opacity-75">Review your past transactions and performance</p>
          </div>
          <div className="bg-white bg-opacity-25 p-2 rounded d-flex align-items-center gap-2 mt-3 mt-md-0">
             <Filter size={18} />
             <Form.Select 
                size="sm" 
                value={filter} 
                onChange={e => setFilter(e.target.value)}
                className="bg-transparent border-0 text-white fw-bold shadow-none"
                style={{width: 'auto', cursor: 'pointer'}}
             >
                <option value="today" className="text-dark">Today</option>
                <option value="week" className="text-dark">Last 7 Days</option>
                <option value="month" className="text-dark">This Month</option>
                <option value="all" className="text-dark">All Time</option>
             </Form.Select>
          </div>
        </Card.Body>
      </Card>

      {/* Summary Stats for Filtered View */}
      <Row className="g-3">
        <Col md={6}>
           <Card className="border-0 shadow-sm border-start border-4 border-success">
             <Card.Body className="d-flex justify-content-between align-items-center">
                <div>
                  <small className="text-uppercase text-muted fw-bold">Revenue ({filter})</small>
                  <h3 className="fw-bold text-success mb-0">₹{totalRevenue.toLocaleString()}</h3>
                </div>
                <div className="bg-success-subtle text-success p-2 rounded">
                  <ArrowUpRight size={24} />
                </div>
             </Card.Body>
           </Card>
        </Col>
        <Col md={6}>
           <Card className="border-0 shadow-sm border-start border-4 border-primary">
             <Card.Body className="d-flex justify-content-between align-items-center">
                <div>
                  <small className="text-uppercase text-muted fw-bold">Profit ({filter})</small>
                  <h3 className="fw-bold text-primary mb-0">₹{totalProfit.toLocaleString()}</h3>
                </div>
                <div className="bg-primary-subtle text-primary p-2 rounded">
                  <ArrowUpRight size={24} />
                </div>
             </Card.Body>
           </Card>
        </Col>
      </Row>

      {/* Table */}
      <Card className="border-0 shadow-sm overflow-hidden">
        <Table hover responsive className="m-0 align-middle">
          <thead className="bg-light">
            <tr>
              <th className="py-3 px-4 text-muted small text-uppercase">Date</th>
              <th className="py-3 px-4 text-muted small text-uppercase">Customer</th>
              <th className="py-3 px-4 text-muted small text-uppercase text-center">Items</th>
              <th className="py-3 px-4 text-muted small text-uppercase text-end">Amount</th>
              <th className="py-3 px-4 text-muted small text-uppercase text-end">Profit</th>
            </tr>
          </thead>
          <tbody>
            {filteredSales.map(sale => (
              <tr key={sale.id}>
                <td className="px-4 text-muted fw-medium" style={{fontSize: '0.9rem'}}>{sale.date}</td>
                <td className="px-4">
                  <div className="fw-bold text-dark">{sale.customer?.name || 'Walk-in'}</div>
                  <div className="small text-muted">{sale.customer?.mobile}</div>
                </td>
                <td className="px-4 text-center">
                  <Badge bg="secondary" className="fw-normal px-3 py-2 rounded-pill">
                    {sale.items?.length} Items
                  </Badge>
                </td>
                <td className="px-4 text-end fw-bold text-dark">₹{sale.finalAmount}</td>
                <td className="px-4 text-end fw-bold text-success">+₹{sale.totalProfit}</td>
              </tr>
            ))}
            {filteredSales.length === 0 && (
              <tr><td colSpan="5" className="text-center py-5 text-muted">No sales found for this period.</td></tr>
            )}
          </tbody>
        </Table>
      </Card>
    </div>
  );
}