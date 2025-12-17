import React, { useEffect, useState } from 'react';
import { db } from '../firebase';
import { collection, getDocs } from 'firebase/firestore';
import { Row, Col, Card, ProgressBar } from 'react-bootstrap';
import { DollarSign, TrendingUp, Package, Calendar, Activity, CreditCard } from 'lucide-react';

export default function Dashboard() {
  const [stats, setStats] = useState({ 
    investment: 0, totalSales: 0, totalProfit: 0, stockValue: 0, todaySale: 0, todayProfit: 0 
  });

  useEffect(() => {
    const fetchData = async () => {
      // 1. Calculate Inventory & Investment
      const productsSnap = await getDocs(collection(db, "products"));
      let investment = 0;
      let stockVal = 0;
      
      productsSnap.forEach(doc => {
        const d = doc.data();
        const qty = d.quantity || 1; 
        investment += (Number(d.buyPrice) * qty);
        stockVal += (Number(d.sellPrice) * qty);
      });

      // 2. Calculate Sales
      const salesSnap = await getDocs(collection(db, "sales"));
      let tSales = 0, tProfit = 0, todaySales = 0, todayProfit = 0;
      const today = new Date().toISOString().split('T')[0];

      salesSnap.forEach(doc => {
        const d = doc.data();
        tSales += Number(d.finalAmount);
        tProfit += Number(d.totalProfit);
        if(d.date === today) {
          todaySales += Number(d.finalAmount);
          todayProfit += Number(d.totalProfit);
        }
      });

      setStats({ investment, totalSales: tSales, totalProfit: tProfit, stockValue: stockVal, todaySale: todaySales, todayProfit: todayProfit });
    };

    fetchData();
  }, []);

  const StatCard = ({ title, value, icon: Icon, variant, footer }) => (
    <Card className="border-0 shadow-sm h-100 overflow-hidden">
      <Card.Body className="position-relative">
        <div className={`d-flex align-items-center justify-content-between mb-4`}>
          <div>
            <h6 className="text-uppercase fw-bold text-muted mb-1" style={{fontSize: '0.75rem', letterSpacing: '1px'}}>{title}</h6>
            <h3 className={`fw-bold text-${variant}`}>₹{value.toLocaleString()}</h3>
          </div>
          <div className={`bg-${variant}-subtle p-3 rounded-circle text-${variant}`}>
            <Icon size={28} strokeWidth={2.5} />
          </div>
        </div>
        <div className="pt-2 border-top">
          <small className="text-muted fw-medium">{footer}</small>
        </div>
      </Card.Body>
      <div className={`bg-${variant} opacity-25`} style={{height: '4px'}}></div>
    </Card>
  );

  return (
    <div className="d-flex flex-column gap-4">
      {/* Top Row: Key Performance Indicators */}
      <Row className="g-4">
        <Col md={4} lg={4}>
          <StatCard 
            title="Total Revenue" 
            value={stats.totalSales} 
            icon={DollarSign} 
            variant="success" 
            footer="Lifetime income generated"
          />
        </Col>
        <Col md={4} lg={4}>
          <StatCard 
            title="Net Profit" 
            value={stats.totalProfit} 
            icon={TrendingUp} 
            variant="primary" 
            footer="Total earnings after cost"
          />
        </Col>
        <Col md={4} lg={4}>
          <StatCard 
            title="Current Stock Value" 
            value={stats.stockValue} 
            icon={Package} 
            variant="info" 
            footer="Potential sales value in inventory"
          />
        </Col>
      </Row>

      {/* Second Row: Today's Focus & Investment */}
      <Row className="g-4">
        <Col md={6} lg={3}>
          <Card className="border-0 shadow-sm bg-warning-subtle h-100 text-warning-emphasis">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center mb-2">
                <Calendar size={20} />
                <span className="badge bg-warning text-dark">Today</span>
              </div>
              <p className="mb-0 small fw-bold text-uppercase opacity-75">Sales Today</p>
              <h3 className="fw-bold mb-0">₹{stats.todaySale.toLocaleString()}</h3>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={6} lg={3}>
          <Card className="border-0 shadow-sm bg-danger-subtle h-100 text-danger-emphasis">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center mb-2">
                <Activity size={20} />
                <span className="badge bg-danger">Today</span>
              </div>
              <p className="mb-0 small fw-bold text-uppercase opacity-75">Profit Today</p>
              <h3 className="fw-bold mb-0">₹{stats.todayProfit.toLocaleString()}</h3>
            </Card.Body>
          </Card>
        </Col>

        <Col md={12} lg={6}>
          <Card className="border-0 shadow-sm h-100">
            <Card.Body>
              <div className="d-flex align-items-center gap-3 mb-3">
                <div className="bg-secondary-subtle p-2 rounded text-secondary">
                   <CreditCard size={20} />
                </div>
                <div>
                   <h6 className="fw-bold m-0 text-dark">Total Investment</h6>
                   <small className="text-muted">Total cost of goods purchased</small>
                </div>
                <h4 className="ms-auto fw-bold text-secondary">₹{stats.investment.toLocaleString()}</h4>
              </div>
              <p className="mb-1 small text-muted">ROI Calculation</p>
              <ProgressBar now={60} variant="secondary" style={{height: '8px'}} />
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
}