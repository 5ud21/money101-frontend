import React from 'react';
import { Link } from 'react-router-dom';

function Navbar() {
    return (
        <nav className="navbar">
            <div className="nav-content">
                <Link to="/" className="nav-logo">
                    💰 Money101
                </Link>
                <ul className="nav-links">
                    <li><Link to="/">Home</Link></li>
                    <li><Link to="/learn-currencies">Learn Currencies</Link></li>
                    <li><Link to="/currency-converter">Currency Converter</Link></li>
                    <li><Link to="/quiz">Quiz</Link></li>
                    <li><Link to="/results">Results</Link></li>
                    <li><Link to="/shopping">Shopping</Link></li>
                </ul>
            </div>
        </nav>
    );
}

export default Navbar;
