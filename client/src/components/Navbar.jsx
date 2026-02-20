import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Navbar as BSNavbar, Container, Nav, Button } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
    const { user, logout, isAuthenticated } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <BSNavbar bg="primary" variant="dark" expand="lg" className="shadow-sm">
            <Container>
                <BSNavbar.Brand as={Link} to="/" className="fw-bold fs-4">
                    🎓 CampusMart
                </BSNavbar.Brand>
                <BSNavbar.Toggle aria-controls="basic-navbar-nav" />
                <BSNavbar.Collapse id="basic-navbar-nav">
                    <Nav className="ms-auto align-items-lg-center">
                        <Nav.Link as={Link} to="/">
                            Home
                        </Nav.Link>
                        {isAuthenticated ? (
                            <>
                                <Nav.Link as={Link} to="/dashboard">
                                    My Items
                                </Nav.Link>
                                <Nav.Link as={Link} to="/add-item">
                                    Sell Item
                                </Nav.Link>
                                <Nav.Link as={Link} to="/cart">
                                    🛒 Cart
                                </Nav.Link>
                                <Nav.Link as={Link} to="/orders">
                                    Orders
                                </Nav.Link>
                                <Nav.Link as={Link} to="/profile">
                                    Profile
                                </Nav.Link>
                                <Button
                                    variant="outline-light"
                                    size="sm"
                                    onClick={handleLogout}
                                    className="ms-lg-2 mt-2 mt-lg-0"
                                >
                                    Logout
                                </Button>
                            </>
                        ) : (
                            <>
                                <Nav.Link as={Link} to="/login">
                                    Login
                                </Nav.Link>
                                <Button
                                    as={Link}
                                    to="/signup"
                                    variant="light"
                                    size="sm"
                                    className="ms-lg-2 mt-2 mt-lg-0"
                                >
                                    Sign Up
                                </Button>
                            </>
                        )}
                    </Nav>
                </BSNavbar.Collapse>
            </Container>
        </BSNavbar>
    );
};

export default Navbar;
