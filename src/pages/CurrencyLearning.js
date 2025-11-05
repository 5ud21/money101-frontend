import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './CurrencyLearning.css';

function CurrencyLearning() {
    const [currencies, setCurrencies] = useState([]);
    const [selectedCurrency, setSelectedCurrency] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchCurrencies();
    }, []);

    const fetchCurrencies = async () => {
        try {
            setLoading(true);
            const response = await axios.get('https://money101-backend.vercel.app/api/currencies');
            setCurrencies(response.data);
            if (response.data.length > 0) {
                setSelectedCurrency(response.data[0]);
            }
            setLoading(false);
        } catch (err) {
            setError('Failed to load currencies. Please make sure the server is running.');
            setLoading(false);
        }
    };

    const handleCurrencySelect = (currency) => {
        setSelectedCurrency(currency);
    };

    if (loading) {
        return <div className="loading">Loading currencies...</div>;
    }

    if (error) {
        return (
            <div className="container">
                <div className="error-message">
                    <h2>⚠️ {error}</h2>
                    <p>Please start the backend server by running:</p>
                    <code>cd server && npm install && npm run dev</code>
                </div>
            </div>
        );
    }

    return (
        <div className="currency-learning-container">
            <div className="container">
                <h1 className="page-title">Learn About World Currencies 🌍</h1>

                <div className="currency-selector">
                    <h2>Select a Country:</h2>
                    <div className="country-grid">
                        {currencies.map((currency) => (
                            <button
                                key={currency.id}
                                className={`country-card ${selectedCurrency?.id === currency.id ? 'active' : ''}`}
                                onClick={() => handleCurrencySelect(currency)}
                            >
                                <span className="flag-icon">{currency.flag}</span>
                                <span className="country-name">{currency.country}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {selectedCurrency && (
                    <div className="currency-details">
                        <div className="currency-header">
                            <span className="currency-flag">{selectedCurrency.flag}</span>
                            <div className="currency-info">
                                <h2>{selectedCurrency.country}</h2>
                                <h3>{selectedCurrency.currency}</h3>
                                <div className="currency-code">
                                    <span className="symbol">{selectedCurrency.symbol}</span>
                                    <span className="code">{selectedCurrency.code}</span>
                                </div>
                            </div>
                        </div>

                        <div className="denominations-section">
                            <h3 className="section-title">💰 Coins</h3>
                            <div className="denominations-grid">
                                {selectedCurrency.denominations
                                    .filter(d => d.type === 'coin')
                                    .map((denom, index) => (
                                        <div key={index} className="denomination-card">
                                            <div className="denomination-image">
                                                <img src={denom.image} alt={denom.name} />
                                            </div>
                                            <h4>{denom.name}</h4>
                                            <p className="value">{selectedCurrency.symbol}{denom.value}</p>
                                            <p className="description">{denom.description}</p>
                                        </div>
                                    ))}
                            </div>

                            <h3 className="section-title">💵 Bills / Notes</h3>
                            <div className="denominations-grid bills">
                                {selectedCurrency.denominations
                                    .filter(d => d.type === 'bill')
                                    .map((denom, index) => (
                                        <div key={index} className="denomination-card bill-card">
                                            <div className="denomination-image bill-image">
                                                <img src={denom.image} alt={denom.name} />
                                            </div>
                                            <h4>{denom.name}</h4>
                                            <p className="value">{selectedCurrency.symbol}{denom.value}</p>
                                            <p className="description">{denom.description}</p>
                                        </div>
                                    ))}
                            </div>
                        </div>

                        <div className="fun-facts">
                            <h3>💡 Did You Know?</h3>
                            <div className="fact-card">
                                <p>
                                    The <strong>{selectedCurrency.currency}</strong> ({selectedCurrency.symbol}) is the official
                                    currency of <strong>{selectedCurrency.country}</strong>. Each currency has different
                                    denominations to help people make purchases of various sizes!
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default CurrencyLearning;
