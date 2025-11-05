import React from 'react';
import { Link } from 'react-router-dom';
import './Home.css';

function Home() {
    return (
        <div className="home-container">
            <div className="container">
                <h1 className="page-title">Welcome to Money101! 🎓</h1>
                <p className="home-subtitle">Learn about money, currencies, and how to use them!</p>

                <div className="features-grid">
                    <Link to="/learn-currencies" className="feature-card">
                        <div className="feature-icon">🌍</div>
                        <h3>Learn Currencies</h3>
                        <p>Explore different currencies and denominations from around the world</p>
                    </Link>

                    <Link to="/currency-converter" className="feature-card">
                        <div className="feature-icon">💱</div>
                        <h3>Currency Converter</h3>
                        <p>Convert between different currencies</p>
                    </Link>

                    <Link to="/quiz" className="feature-card">
                        <div className="feature-icon">📝</div>
                        <h3>Take a Quiz</h3>
                        <p>Test your knowledge about money and currencies</p>
                    </Link>

                    <Link to="/results" className="feature-card">
                        <div className="feature-icon">📊</div>
                        <h3>View Results</h3>
                        <p>Check your quiz scores and progress</p>
                    </Link>

                    <Link to="/shopping-sim" className="feature-card">
                        <div className="feature-icon">🛒</div>
                        <h3>Shopping Simulation</h3>
                        <p>Practice using money in a fun shopping game</p>
                    </Link>
                </div>
            </div>
        </div>
    );
}

export default Home;
