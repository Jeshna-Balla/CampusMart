import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Badge, Button, Alert } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import axios from '../api/axios';

const ItemDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user, isAuthenticated } = useAuth();
    const [item, setItem] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [currentImage, setCurrentImage] = useState(0);
    const [addingToCart, setAddingToCart] = useState(false);
    const [cartMessage, setCartMessage] = useState('');

    useEffect(() => {
        fetchItem();
    }, [id]);

    const fetchItem = async () => {
        try {
            const response = await axios.get(`/items/${id}`);
            setItem(response.data.item);
        } catch (err) {
            setError('Failed to load item details');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const addToCart = async () => {
        if (!isAuthenticated) {
            navigate('/login');
            return;
        }

        setAddingToCart(true);
        setError('');
        setCartMessage('');

        try {
            await axios.post('/cart', { itemId: id });
            setCartMessage('✅ Item added to cart!');
            setTimeout(() => setCartMessage(''), 3000);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to add to cart');
        } finally {
            setAddingToCart(false);
        }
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

    if (error && !item) {
        return (
            <Container className="py-5">
                <div className="alert alert-danger">{error || 'Item not found'}</div>
                <Link to="/">
                    <Button variant="primary">Back to Home</Button>
                </Link>
            </Container>
        );
    }

    const isOwnItem = user && item && item.seller?._id === user.id;
    const isSold = item && item.status === 'sold';

    return (
        <Container className="py-5">
            <Row>
                <Col lg={6} className="mb-4">
                    {/* Main Image */}
                    <Card className="mb-3">
                        {item.images && item.images.length > 0 ? (
                            <Card.Img
                                variant="top"
                                src={`http://localhost:5000/uploads/${item.images[currentImage]}`}
                                alt={item.title}
                                style={{ height: '400px', objectFit: 'cover' }}
                            />
                        ) : (
                            <div
                                className="bg-secondary d-flex align-items-center justify-content-center"
                                style={{ height: '400px' }}
                            >
                                <span className="text-white fs-3">No Image Available</span>
                            </div>
                        )}
                    </Card>

                    {/* Thumbnail Images */}
                    {item.images && item.images.length > 1 && (
                        <div className="d-flex gap-2">
                            {item.images.map((image, index) => (
                                <div
                                    key={index}
                                    onClick={() => setCurrentImage(index)}
                                    style={{
                                        cursor: 'pointer',
                                        border: currentImage === index ? '2px solid #0d6efd' : 'none',
                                        borderRadius: '4px'
                                    }}
                                >
                                    <img
                                        src={`http://localhost:5000/uploads/${image}`}
                                        alt={`${item.title} ${index + 1}`}
                                        style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '4px' }}
                                    />
                                </div>
                            ))}
                        </div>
                    )}
                </Col>

                <Col lg={6}>
                    <h1 className="mb-3">{item.title}</h1>

                    <div className="mb-3">
                        <Badge bg="secondary" className="me-2">{item.category}</Badge>
                        <Badge bg="info" className="me-2">{item.condition}</Badge>
                        {isSold && <Badge bg="danger">SOLD</Badge>}
                    </div>

                    <h2 className="text-primary mb-4">₹{item.price}</h2>

                    {cartMessage && <Alert variant="success">{cartMessage}</Alert>}
                    {error && <Alert variant="danger">{error}</Alert>}

                    {/* Add to Cart / Buy Button */}
                    {!isOwnItem && !isSold && (
                        <div className="mb-4">
                            <Button
                                variant="success"
                                size="lg"
                                className="w-100"
                                onClick={addToCart}
                                disabled={addingToCart}
                            >
                                {addingToCart ? 'Adding to Cart...' : '🛒 Add to Cart'}
                            </Button>
                            <p className="text-muted small mt-2 text-center">
                                Click to add this item to your cart
                            </p>
                        </div>
                    )}

                    {isOwnItem && (
                        <Alert variant="info">
                            This is your item. You cannot buy your own items.
                        </Alert>
                    )}

                    {isSold && (
                        <Alert variant="warning">
                            This item has been sold and is no longer available.
                        </Alert>
                    )}

                    <Card className="mb-4">
                        <Card.Body>
                            <h5>Description</h5>
                            <p className="mb-0">{item.description}</p>
                        </Card.Body>
                    </Card>

                    {/* Seller Information */}
                    <Card>
                        <Card.Body>
                            <h5 className="mb-3">Seller Information</h5>
                            <p className="mb-2">
                                <strong>Name:</strong> {item.seller?.name}
                            </p>
                            <p className="mb-2">
                                <strong>College:</strong> {item.seller?.college}
                            </p>
                            <p className="mb-2">
                                <strong>Email:</strong>{' '}
                                <a href={`mailto:${item.seller?.email}`}>{item.seller?.email}</a>
                            </p>
                            <p className="mb-0">
                                <strong>Phone:</strong>{' '}
                                <a href={`tel:${item.seller?.phone}`}>{item.seller?.phone}</a>
                            </p>

                            <div className="mt-3">
                                <Button
                                    variant="outline-success"
                                    href={`mailto:${item.seller?.email}?subject=Interest in ${item.title}`}
                                    className="w-100"
                                >
                                    📧 Contact Seller
                                </Button>
                            </div>
                        </Card.Body>
                    </Card>

                    <div className="mt-3">
                        <Link to="/">
                            <Button variant="outline-primary">← Back to Listings</Button>
                        </Link>
                    </div>
                </Col>
            </Row>
        </Container>
    );
};

export default ItemDetail;
