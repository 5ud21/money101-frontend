import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './CurrencyConverter.css';

function CurrencyConverter() {
    const [currencies, setCurrencies] = useState({});
    const [amount, setAmount] = useState('100');
    const [fromCurrency, setFromCurrency] = useState('USD');
    const [toCurrency, setToCurrency] = useState('EUR');
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchCurrencies();
    }, []);

    const fetchCurrencies = async () => {
        try {
            const response = await axios.get('https://money101-backend.vercel.app/api/converter/currencies');
            setCurrencies(response.data);
        } catch (err) {
            setError('Failed to load currencies. Please make sure the server is running.');
        }
    };

    const handleConvert = async (e) => {
        e.preventDefault();

        if (!amount || amount <= 0) {
            alert('Please enter a valid amount!');
            return;
        }

        try {
            setLoading(true);
            setError(null);

            const response = await axios.post('https://money101-backend.vercel.app/api/converter/convert', {
                amount: parseFloat(amount),
                fromCurrency,
                toCurrency
            });

            setResult(response.data);
            setLoading(false);
        } catch (err) {
            setError('Failed to convert currency. Please try again.');
            setLoading(false);
        }
    };

    const handleSwapCurrencies = () => {
        setFromCurrency(toCurrency);
        setToCurrency(fromCurrency);
        setResult(null);
    };

    const handleAmountChange = (e) => {
        const value = e.target.value;
        if (value === '' || /^\d*\.?\d*$/.test(value)) {
            setAmount(value);
            setResult(null);
        }
    };

    return (
        <div className="converter-container">
            <div className="container">
                <h1 className="page-title">Currency Converter 💱</h1>
                <p className="converter-subtitle">Convert money between different currencies!</p>

                {error && (
                    <div className="error-banner">
                        <p>⚠️ {error}</p>
                    </div>
                )}

                <div className="converter-card">
                    <form onSubmit={handleConvert}>
                        <div className="converter-form">
                            {/* Amount Input */}
                            <div className="form-group">
                                <label htmlFor="amount">Amount</label>
                                <input
                                    type="text"
                                    id="amount"
                                    className="amount-input"
                                    value={amount}
                                    onChange={handleAmountChange}
                                    placeholder="Enter amount"
                                />
                            </div>

                            {/* From Currency */}
                            <div className="currency-selection">
                                <div className="form-group">
                                    <label htmlFor="fromCurrency">From</label>
                                    <select
                                        id="fromCurrency"
                                        value={fromCurrency}
                                        onChange={(e) => {
                                            setFromCurrency(e.target.value);
                                            setResult(null);
                                        }}
                                        className="currency-select"
                                    >
                                        {Object.keys(currencies).map((code) => (
                                            <option key={code} value={code}>
                                                {currencies[code].flag} {code} - {currencies[code].name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Swap Button */}
                                <button
                                    type="button"
                                    className="swap-button"
                                    onClick={handleSwapCurrencies}
                                    title="Swap currencies"
                                >
                                    ⇄
                                </button>

                                {/* To Currency */}
                                <div className="form-group">
                                    <label htmlFor="toCurrency">To</label>
                                    <select
                                        id="toCurrency"
                                        value={toCurrency}
                                        onChange={(e) => {
                                            setToCurrency(e.target.value);
                                            setResult(null);
                                        }}
                                        className="currency-select"
                                    >
                                        {Object.keys(currencies).map((code) => (
                                            <option key={code} value={code}>
                                                {currencies[code].flag} {code} - {currencies[code].name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* Convert Button */}
                            <button type="submit" className="btn btn-primary convert-btn" disabled={loading}>
                                {loading ? 'Converting...' : '🔄 Convert'}
                            </button>
                        </div>
                    </form>

                    {/* Result Display */}
                    {result && (
                        <div className="result-section">
                            <div className="result-card">
                                <div className="result-header">
                                    <h3>Conversion Result</h3>
                                </div>

                                <div className="result-display">
                                    <div className="currency-amount from">
                                        <span className="flag">{result.fromCurrencyInfo.flag}</span>
                                        <span className="value">
                                            {result.fromCurrencyInfo.symbol}{result.originalAmount.toFixed(2)}
                                        </span>
                                        <span className="code">{result.fromCurrency}</span>
                                    </div>

                                    <div className="equals-sign">
                                        <span>=</span>
                                    </div>

                                    <div className="currency-amount to">
                                        <span className="flag">{result.toCurrencyInfo.flag}</span>
                                        <span className="value">
                                            {result.toCurrencyInfo.symbol}{result.convertedAmount.toFixed(2)}
                                        </span>
                                        <span className="code">{result.toCurrency}</span>
                                    </div>
                                </div>

                                <div className="exchange-rate-info">
                                    <p>
                                        📊 Exchange Rate: <strong>1 {result.fromCurrency}</strong> =
                                        <strong> {result.exchangeRate} {result.toCurrency}</strong>
                                    </p>
                                </div>
                            </div>

                            <div className="fun-tip">
                                <h4>💡 Fun Tip!</h4>
                                <p>
                                    Exchange rates change every day! The value of money in different countries
                                    goes up and down based on many factors. That's why the same amount can buy
                                    different things in different countries!
                                </p>
                            </div>
                        </div>
                    )}
                </div>

                {/* Quick Examples */}
                <div className="examples-section">
                    <h3>🎯 Quick Examples to Try:</h3>
                    <div className="examples-grid">
                        <button
                            className="example-card"
                            onClick={() => {
                                setAmount('100');
                                setFromCurrency('USD');
                                setToCurrency('EUR');
                                setResult(null);
                            }}
                        >
                            <span className="example-icon">🇺🇸 → 🇪🇺</span>
                            <span className="example-text">$100 to Euros</span>
                        </button>

                        <button
                            className="example-card"
                            onClick={() => {
                                setAmount('50');
                                setFromCurrency('GBP');
                                setToCurrency('INR');
                                setResult(null);
                            }}
                        >
                            <span className="example-icon">🇬🇧 → 🇮🇳</span>
                            <span className="example-text">£50 to Rupees</span>
                        </button>

                        <button
                            className="example-card"
                            onClick={() => {
                                setAmount('1000');
                                setFromCurrency('JPY');
                                setToCurrency('USD');
                                setResult(null);
                            }}
                        >
                            <span className="example-icon">🇯🇵 → 🇺🇸</span>
                            <span className="example-text">¥1000 to Dollars</span>
                        </button>

                        <button
                            className="example-card"
                            onClick={() => {
                                setAmount('500');
                                setFromCurrency('INR');
                                setToCurrency('GBP');
                                setResult(null);
                            }}
                        >
                            <span className="example-icon">🇮🇳 → 🇬🇧</span>
                            <span className="example-text">₹500 to Pounds</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default CurrencyConverter;
