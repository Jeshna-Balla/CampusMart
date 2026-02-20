import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Container, Form, Button, Card, Alert } from 'react-bootstrap';
import axios from '../api/axios';

const AddItem = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEdit = !!id;

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        price: '',
        category: 'Stationary',
        condition: 'Good'
    });
    const [images, setImages] = useState([]);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [existingImages, setExistingImages] = useState([]);

    const categories = ['Stationary', 'Electronics', 'Furniture', 'Clothing', 'Sports', 'Other'];
    const conditions = ['New', 'Like New', 'Good', 'Fair', 'Poor'];

    useEffect(() => {
        if (isEdit) {
            fetchItem();
        }
    }, [id]);

    const fetchItem = async () => {
        try {
            const response = await axios.get(`/items/${id}`);
            const item = response.data.item;
            setFormData({
                title: item.title,
                description: item.description,
                price: item.price,
                category: item.category,
                condition: item.condition
            });
            setExistingImages(item.images || []);
        } catch (err) {
            setError('Failed to load item details');
            console.error(err);
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleImageChange = (e) => {
        const files = Array.from(e.target.files);
        setImages(files);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const data = new FormData();
            data.append('title', formData.title);
            data.append('description', formData.description);
            data.append('price', formData.price);
            data.append('category', formData.category);
            data.append('condition', formData.condition);

            images.forEach((image) => {
                data.append('images', image);
            });

            if (isEdit) {
                await axios.put(`/items/${id}`, data, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
            } else {
                await axios.post('/items', data, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
            }

            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to save item');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container className="py-5">
            <div className="row justify-content-center">
                <div className="col-lg-8">
                    <Card className="shadow">
                        <Card.Body className="p-4">
                            <h2 className="mb-4">{isEdit ? 'Edit Item' : 'Add New Item'}</h2>

                            {error && <Alert variant="danger">{error}</Alert>}

                            <Form onSubmit={handleSubmit}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Title</Form.Label>
                                    <Form.Control
                                        type="text"
                                        name="title"
                                        value={formData.title}
                                        onChange={handleChange}
                                        placeholder="Enter item title"
                                        required
                                    />
                                </Form.Group>

                                <Form.Group className="mb-3">
                                    <Form.Label>Description</Form.Label>
                                    <Form.Control
                                        as="textarea"
                                        rows={4}
                                        name="description"
                                        value={formData.description}
                                        onChange={handleChange}
                                        placeholder="Describe your item"
                                        required
                                    />
                                </Form.Group>

                                <Form.Group className="mb-3">
                                    <Form.Label>Price (₹)</Form.Label>
                                    <Form.Control
                                        type="number"
                                        name="price"
                                        value={formData.price}
                                        onChange={handleChange}
                                        placeholder="Enter price"
                                        min="0"
                                        required
                                    />
                                </Form.Group>

                                <div className="row">
                                    <div className="col-md-6">
                                        <Form.Group className="mb-3">
                                            <Form.Label>Category</Form.Label>
                                            <Form.Select
                                                name="category"
                                                value={formData.category}
                                                onChange={handleChange}
                                                required
                                            >
                                                {categories.map((cat) => (
                                                    <option key={cat} value={cat}>
                                                        {cat}
                                                    </option>
                                                ))}
                                            </Form.Select>
                                        </Form.Group>
                                    </div>

                                    <div className="col-md-6">
                                        <Form.Group className="mb-3">
                                            <Form.Label>Condition</Form.Label>
                                            <Form.Select
                                                name="condition"
                                                value={formData.condition}
                                                onChange={handleChange}
                                                required
                                            >
                                                {conditions.map((cond) => (
                                                    <option key={cond} value={cond}>
                                                        {cond}
                                                    </option>
                                                ))}
                                            </Form.Select>
                                        </Form.Group>
                                    </div>
                                </div>

                                <Form.Group className="mb-3">
                                    <Form.Label>Images (Max 5)</Form.Label>
                                    <Form.Control
                                        type="file"
                                        multiple
                                        accept="image/*"
                                        onChange={handleImageChange}
                                    />
                                    <Form.Text className="text-muted">
                                        Upload up to 5 images. Supported formats: JPG, PNG, GIF, WebP
                                    </Form.Text>
                                </Form.Group>

                                {existingImages.length > 0 && (
                                    <div className="mb-3">
                                        <p className="mb-2">Existing Images:</p>
                                        <div className="d-flex gap-2 flex-wrap">
                                            {existingImages.map((image, index) => (
                                                <img
                                                    key={index}
                                                    src={`http://localhost:5000/uploads/${image}`}
                                                    alt={`Existing ${index + 1}`}
                                                    style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: '4px' }}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                )}

                                <div className="d-flex gap-2">
                                    <Button
                                        variant="primary"
                                        type="submit"
                                        disabled={loading}
                                    >
                                        {loading ? 'Saving...' : isEdit ? 'Update Item' : 'Add Item'}
                                    </Button>
                                    <Button
                                        variant="outline-secondary"
                                        onClick={() => navigate('/dashboard')}
                                    >
                                        Cancel
                                    </Button>
                                </div>
                            </Form>
                        </Card.Body>
                    </Card>
                </div>
            </div>
        </Container>
    );
};

export default AddItem;
