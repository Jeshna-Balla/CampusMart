import React, { useState, useEffect } from 'react';
import { Container, Tabs, Tab, Card, Row, Col, Badge } from 'react-bootstrap';
import axios from '../api/axios';

const Orders = () => {
    const [activeTab, setActiveTab] = useState('purchases');
    const [purchases, setPurchases] = useState([]);
    const [sales, setSales] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const [purchasesRes, salesRes] = await Promise.all([
                axios.get('/orders/buyer'),
                axios.get('/orders/seller')
            ]);

            setPurchases(purchasesRes.data.orders);
            setSales(salesRes.data.orders);
        } catch (err) {
            console.error('Error fetching orders:', err);
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const OrderCard = ({ order, type }) => (
        <Card className="mb-3 shadow-sm">
            <Card.Body>
                <Row>
                    <Col md={2}>
                        {order.item?.images && order.item.images.length > 0 ? (
                            <img
                                src={`http://localhost:5000/uploads/${order.item.images[0]}`}
                                alt={order.item.title}
                                style={{ width: '100%', height: '100px', objectFit: 'cover', borderRadius: '8px' }}
                            />
                        ) : (
                            <div
                                className="bg-secondary d-flex align-items-center justify-content-center"
                                style={{ width: '100%', height: '100px', borderRadius: '8px' }}
                            >
                                <span className="text-white small">No Image</span>
                            </div>
                        )}
                    </Col>
                    <Col md={7}>
                        <h5>{order.item?.title}</h5>
                        <p className="text-muted mb-1">
                            {type === 'purchase' ? (
                                <>
                                    <strong>Seller:</strong> {order.seller?.name} ({order.seller?.college})
                                </>
                            ) : (
                                <>
                                    <strong>Buyer:</strong> {order.buyer?.name} ({order.buyer?.college})
                                </>
                            )}
                        </p>
                        <p className="text-muted mb-1">
                            <strong>Contact:</strong> {type === 'purchase' ? order.seller?.email : order.buyer?.email}
                            {type === 'purchase' && order.seller?.phone && ` • ${order.seller.phone}`}
                            {type === 'sale' && order.buyer?.phone && ` • ${order.buyer.phone}`}
                        </p>
                        <p className="text-muted mb-0 small">
                            <strong>Order Date:</strong> {formatDate(order.createdAt)}
                        </p>
                    </Col>
                    <Col md={3} className="text-end">
                        <h4 className="text-success mb-2">₹{order.price}</h4>
                        <Badge bg="success">Completed</Badge>
                        <p className="mt-2 mb-0 small text-muted">
                            {order.item?.category}
                        </p>
                    </Col>
                </Row>
            </Card.Body>
        </Card>
    );

    if (loading) {
        return (
            <Container className="py-5 text-center">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </Container>
        );
    }

    return (
        <Container className="py-5">
            <h1 className="mb-4">📦 My Orders</h1>

            <Tabs
                activeKey={activeTab}
                onSelect={(k) => setActiveTab(k)}
                className="mb-4"
            >
                <Tab eventKey="purchases" title={`My Purchases (${purchases.length})`}>
                    <div className="mt-4">
                        {purchases.length === 0 ? (
                            <Card className="text-center py-5">
                                <Card.Body>
                                    <h4 className="text-muted">No purchases yet</h4>
                                    <p>Items you buy will appear here</p>
                                </Card.Body>
                            </Card>
                        ) : (
                            purchases.map((order) => (
                                <OrderCard key={order._id} order={order} type="purchase" />
                            ))
                        )}
                    </div>
                </Tab>

                <Tab eventKey="sales" title={`My Sales (${sales.length})`}>
                    <div className="mt-4">
                        {sales.length === 0 ? (
                            <Card className="text-center py-5">
                                <Card.Body>
                                    <h4 className="text-muted">No sales yet</h4>
                                    <p>Items you sell will appear here</p>
                                </Card.Body>
                            </Card>
                        ) : (
                            sales.map((order) => (
                                <OrderCard key={order._id} order={order} type="sale" />
                            ))
                        )}
                    </div>
                </Tab>
            </Tabs>
        </Container>
    );
};

export default Orders;
