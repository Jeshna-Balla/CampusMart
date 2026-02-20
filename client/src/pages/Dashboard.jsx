import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Button, Badge, Alert } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import axios from '../api/axios';

const Dashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    useEffect(() => {
        if (user) {
            fetchUserItems();
        }
    }, [user]);

    const fetchUserItems = async () => {
        try {
            const response = await axios.get(`/items/user/${user.id}`);
            setItems(response.data.items);
        } catch (err) {
            setError('Failed to load your items');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (itemId) => {
        if (!window.confirm('Are you sure you want to delete this item?')) {
            return;
        }

        try {
            await axios.delete(`/items/${itemId}`);
            setItems(items.filter(item => item._id !== itemId));
            setSuccessMessage('Item deleted successfully');
            setTimeout(() => setSuccessMessage(''), 3000);
        } catch (err) {
            setError('Failed to delete item');
            console.error(err);
        }
    };

    const handleEdit = (itemId) => {
        navigate(`/edit-item/${itemId}`);
    };

    const availableItems = items.filter(item => item.status === 'available');
    const soldItems = items.filter(item => item.status === 'sold');

    return (
        <Container className="py-5">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h1>My Dashboard</h1>
                <Link to="/add-item">
                    <Button variant="primary">+ Add New Item</Button>
                </Link>
            </div>

            {error && <Alert variant="danger">{error}</Alert>}
            {successMessage && <Alert variant="success">{successMessage}</Alert>}

            {/* Statistics */}
            <Row className="mb-4">
                <Col md={4}>
                    <Card className="text-center shadow-sm">
                        <Card.Body>
                            <h3 className="text-primary">{items.length}</h3>
                            <p className="text-muted mb-0">Total Items</p>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={4}>
                    <Card className="text-center shadow-sm">
                        <Card.Body>
                            <h3 className="text-success">{availableItems.length}</h3>
                            <p className="text-muted mb-0">Available</p>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={4}>
                    <Card className="text-center shadow-sm">
                        <Card.Body>
                            <h3 className="text-secondary">{soldItems.length}</h3>
                            <p className="text-muted mb-0">Sold</p>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            {/* Items List */}
            <h3 className="mb-3">My Items</h3>

            {loading ? (
                <div className="text-center py-5">
                    <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                </div>
            ) : items.length === 0 ? (
                <Card className="text-center py-5">
                    <Card.Body>
                        <h4 className="text-muted">You haven't listed any items yet</h4>
                        <p>Start selling by adding your first item!</p>
                        <Link to="/add-item">
                            <Button variant="primary">Add Item</Button>
                        </Link>
                    </Card.Body>
                </Card>
            ) : (
                <Row>
                    {items.map((item) => (
                        <Col key={item._id} md={6} lg={4} className="mb-4">
                            <Card className="h-100 shadow-sm">
                                {item.images && item.images.length > 0 ? (
                                    <Card.Img
                                        variant="top"
                                        src={`http://localhost:5000/uploads/${item.images[0]}`}
                                        alt={item.title}
                                        style={{ height: '200px', objectFit: 'cover' }}
                                    />
                                ) : (
                                    <div
                                        className="bg-secondary d-flex align-items-center justify-content-center"
                                        style={{ height: '200px' }}
                                    >
                                        <span className="text-white">No Image</span>
                                    </div>
                                )}
                                <Card.Body>
                                    <div className="d-flex justify-content-between align-items-start mb-2">
                                        <Card.Title className="mb-0">{item.title}</Card.Title>
                                        <Badge bg={item.status === 'available' ? 'success' : 'secondary'}>
                                            {item.status}
                                        </Badge>
                                    </div>
                                    <Card.Text className="text-muted small">
                                        {item.description.substring(0, 100)}...
                                    </Card.Text>
                                    <div className="d-flex justify-content-between align-items-center mb-3">
                                        <h5 className="text-primary mb-0">₹{item.price}</h5>
                                        <Badge bg="secondary">{item.category}</Badge>
                                    </div>
                                    <div className="d-flex gap-2">
                                        <Button
                                            variant="primary"
                                            size="sm"
                                            onClick={() => handleEdit(item._id)}
                                            className="flex-grow-1"
                                        >
                                            Edit
                                        </Button>
                                        <Button
                                            variant="outline-danger"
                                            size="sm"
                                            onClick={() => handleDelete(item._id)}
                                            className="flex-grow-1"
                                        >
                                            Delete
                                        </Button>
                                    </div>
                                </Card.Body>
                            </Card>
                        </Col>
                    ))}
                </Row>
            )}
        </Container>
    );
};

export default Dashboard;
