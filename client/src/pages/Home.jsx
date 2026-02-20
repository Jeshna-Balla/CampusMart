import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Container, Row, Col, Card, Form, Button, Badge, InputGroup } from 'react-bootstrap';
import axios from '../api/axios';

const Home = () => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('All');
    const [error, setError] = useState('');

    const categories = ['All', 'Stationary', 'Electronics', 'Furniture', 'Clothing', 'Sports', 'Other'];

    useEffect(() => {
        fetchItems();
    }, [category, search]);

    const fetchItems = async () => {
        try {
            setLoading(true);
            const params = {};
            if (category !== 'All') params.category = category;
            if (search) params.search = search;

            const response = await axios.get('/items', { params });
            setItems(response.data.items);
            setError('');
        } catch (err) {
            setError('Failed to load items');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        fetchItems();
    };

    return (
        <div>
            {/* Hero Section */}
            <div className="bg-primary text-white py-5">
                <Container>
                    <div className="text-center">
                        <h1 className="display-4 fw-bold mb-3">Welcome to CampusMart</h1>
                        <p className="lead mb-4">
                            Buy and sell student essentials with your campus community
                        </p>
                        <Link to="/add-item">
                            <Button variant="light" size="lg">
                                Start Selling
                            </Button>
                        </Link>
                    </div>
                </Container>
            </div>

            <Container className="py-5">
                {/* Search and Filter */}
                <Row className="mb-4">
                    <Col lg={8}>
                        <Form onSubmit={handleSearchSubmit}>
                            <InputGroup>
                                <Form.Control
                                    type="text"
                                    placeholder="Search items..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                                <Button variant="primary" type="submit">
                                    Search
                                </Button>
                            </InputGroup>
                        </Form>
                    </Col>
                    <Col lg={4} className="mt-3 mt-lg-0">
                        <Form.Select
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                        >
                            {categories.map((cat) => (
                                <option key={cat} value={cat}>
                                    {cat}
                                </option>
                            ))}
                        </Form.Select>
                    </Col>
                </Row>

                {/* Items Grid */}
                {error && <div className="alert alert-danger">{error}</div>}

                {loading ? (
                    <div className="text-center py-5">
                        <div className="spinner-border text-primary" role="status">
                            <span className="visually-hidden">Loading...</span>
                        </div>
                    </div>
                ) : items.length === 0 ? (
                    <div className="text-center py-5">
                        <h4 className="text-muted">No items found</h4>
                        <p>Be the first to list an item!</p>
                    </div>
                ) : (
                    <Row>
                        {items.map((item) => (
                            <Col key={item._id} sm={6} md={4} lg={3} className="mb-4">
                                <Card className="h-100 shadow-sm hover-card">
                                    <Link to={`/item/${item._id}`} className="text-decoration-none text-dark">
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
                                            <Card.Title className="text-truncate">{item.title}</Card.Title>
                                            <Card.Text className="text-muted small text-truncate">
                                                {item.description}
                                            </Card.Text>
                                            <div className="d-flex justify-content-between align-items-center">
                                                <h5 className="text-primary mb-0">₹{item.price}</h5>
                                                <Badge bg="secondary">{item.category}</Badge>
                                            </div>
                                            <div className="mt-2">
                                                <small className="text-muted">
                                                    Condition: <span className="fw-semibold">{item.condition}</span>
                                                </small>
                                            </div>
                                        </Card.Body>
                                    </Link>
                                </Card>
                            </Col>
                        ))}
                    </Row>
                )}
            </Container>
        </div>
    );
};

export default Home;
