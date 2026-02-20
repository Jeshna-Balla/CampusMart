import React from 'react';
import { Container, Card, Row, Col } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';

const Profile = () => {
    const { user } = useAuth();

    if (!user) {
        return null;
    }

    return (
        <Container className="py-5">
            <div className="row justify-content-center">
                <div className="col-lg-8">
                    <Card className="shadow">
                        <Card.Body className="p-4">
                            <h2 className="mb-4">My Profile</h2>

                            <Row className="mb-3">
                                <Col sm={4}>
                                    <strong>Name:</strong>
                                </Col>
                                <Col sm={8}>{user.name}</Col>
                            </Row>

                            <Row className="mb-3">
                                <Col sm={4}>
                                    <strong>Email:</strong>
                                </Col>
                                <Col sm={8}>{user.email}</Col>
                            </Row>

                            <Row className="mb-3">
                                <Col sm={4}>
                                    <strong>Phone:</strong>
                                </Col>
                                <Col sm={8}>{user.phone}</Col>
                            </Row>

                            <Row className="mb-3">
                                <Col sm={4}>
                                    <strong>College:</strong>
                                </Col>
                                <Col sm={8}>{user.college}</Col>
                            </Row>

                            <Row className="mb-3">
                                <Col sm={4}>
                                    <strong>User ID:</strong>
                                </Col>
                                <Col sm={8}>
                                    <code>{user.id}</code>
                                </Col>
                            </Row>
                        </Card.Body>
                    </Card>
                </div>
            </div>
        </Container>
    );
};

export default Profile;
