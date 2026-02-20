import React from 'react';
import { Container } from 'react-bootstrap';

const Footer = () => {
    return (
        <footer className="bg-dark text-white py-4 mt-5">
            <Container>
                <div className="row">
                    <div className="col-md-6">
                        <h5>🎓 CampusMart</h5>
                        <p className="text-muted">
                            Your trusted marketplace for buying and selling student essentials.
                        </p>
                    </div>
                    <div className="col-md-6 text-md-end">
                        <p className="mb-0 text-muted">
                            © {new Date().getFullYear()} CampusMart. All rights reserved.
                        </p>
                    </div>
                </div>
            </Container>
        </footer>
    );
};

export default Footer;
