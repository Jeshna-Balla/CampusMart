import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Card, Button, Alert, Row, Col, ListGroup } from 'react-bootstrap';
import axios from '../api/axios';

const Cart = () => {
    const navigate = useNavigate();
    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const [placing, setPlacing] = useState(false);

    useEffect(() => {
        fetchCart();
    }, []);

    const fetchCart = async () => {
        try {
            const response = await axios.get('/cart');
            setCart(response.data.cart);
        } catch (err) {
            setError('Failed to load cart');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const removeFromCart = async (itemId) => {
        try {
            await axios.delete(`/cart/${itemId}`);
            setSuccessMessage('Item removed from cart');
            fetchCart();
            setTimeout(() => setSuccessMessage(''), 3000);
        } catch (err) {
            setError('Failed to remove item');
            console.error(err);
        }
    };

    const placeOrder = async () => {
        if (!cart || cart.items.length === 0) {
            setError('Cart is empty');
            return;
        }

        setPlacing(true);
        try {
            const response = await axios.post('/orders');
            setSuccessMessage(response.data.message);
            setTimeout(() => {
                navigate('/orders');
            }, 2000);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to place order');
            console.error(err);
        } finally {
            setPlacing(false);
        }
    };

    const calculateTotal = () => {
        if (!cart || !cart.items) return 0;
        return cart.items.reduce((total, cartItem) => {
            return total + (cartItem.item?.price || 0);
        }, 0);
    };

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
            <h1 className="mb-4">🛒 My Cart</h1>

            {error && <Alert variant="danger">{error}</Alert>}
            {successMessage && <Alert variant="success">{successMessage}</Alert>}

            {!cart || cart.items.length === 0 ? (
                <Card className="text-center py-5">
                    <Card.Body>
                        <h4 className="text-muted">Your cart is empty</h4>
                        <p>Browse items and add them to your cart!</p>
                        <Button variant="primary" onClick={() => navigate('/')}>
                            Browse Items
                        </Button>
                    </Card.Body>
                </Card>
            ) : (
                <Row>
                    <Col lg={8}>
                        <ListGroup>
                            {cart.items.map((cartItem) => (
                                <ListGroup.Item key={cartItem.item._id} className="mb-2">
                                    <Row className="align-items-center">
                                        <Col md={2}>
                                            {cartItem.item.images && cartItem.item.images.length > 0 ? (
                                                <img
                                                    src={`http://localhost:5000/uploads/${cartItem.item.images[0]}`}
                                                    alt={cartItem.item.title}
                                                    style={{ width: '100%', height: '80px', objectFit: 'cover', borderRadius: '8px' }}
                                                />
                                            ) : (
                                                <div
                                                    className="bg-secondary d-flex align-items-center justify-content-center"
                                                    style={{ width: '100%', height: '80px', borderRadius: '8px' }}
                                                >
                                                    <span className="text-white small">No Image</span>
                                                </div>
                                            )}
                                        </Col>
                                        <Col md={5}>
                                            <h5 className="mb-1">{cartItem.item.title}</h5>
                                            <p className="mb-1 text-muted small">
                                                Seller: {cartItem.item.seller?.name}
                                            </p>
                                            <p className="mb-0 text-muted small">
                                                {cartItem.item.category} • {cartItem.item.condition}
                                            </p>
                                        </Col>
                                        <Col md={3}>
                                            <h5 className="text-primary mb-0">₹{cartItem.item.price}</h5>
                                        </Col>
                                        <Col md={2}>
                                            <Button
                                                variant="outline-danger"
                                                size="sm"
                                                onClick={() => removeFromCart(cartItem.item._id)}
                                            >
                                                Remove
                                            </Button>
                                        </Col>
                                    </Row>
                                </ListGroup.Item>
                            ))}
                        </ListGroup>
                    </Col>

                    <Col lg={4}>
                        <Card className="shadow-sm sticky-top" style={{ top: '20px' }}>
                            <Card.Body>
                                <h4 className="mb-4">Order Summary</h4>

                                <div className="d-flex justify-content-between mb-2">
                                    <span>Items ({cart.items.length}):</span>
                                    <span>₹{calculateTotal()}</span>
                                </div>

                                <hr />

                                <div className="d-flex justify-content-between mb-4">
                                    <strong>Total:</strong>
                                    <strong className="text-primary fs-4">₹{calculateTotal()}</strong>
                                </div>

                                <Button
                                    variant="success"
                                    size="lg"
                                    className="w-100"
                                    onClick={placeOrder}
                                    disabled={placing}
                                >
                                    {placing ? 'Placing Order...' : 'Place Order'}
                                </Button>

                                <div className="mt-3 text-center">
                                    <small className="text-muted">
                                        Items will be marked as sold after order placement
                                    </small>
                                </div>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>
            )}
        </Container>
    );
};

export default Cart;
