import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import CurrencyLearning from './pages/CurrencyLearning';
import CurrencyConverter from './pages/CurrencyConverter';
import Quiz from './pages/Quiz';
import Results from './pages/Results';
import ShoppingSim from './pages/ShoppingSim';

function App() {
    return (
        <Router>
            <div className="App">
                <Navbar />
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/learn-currencies" element={<CurrencyLearning />} />
                    <Route path="/currency-converter" element={<CurrencyConverter />} />
                    <Route path="/quiz" element={<Quiz />} />
                    <Route path="/results" element={<Results />} />
                    <Route path="/shopping-sim" element={<ShoppingSim />} />
                    {/* Additional routes will be added later */}
                </Routes>
            </div>
        </Router>
    );
}

export default App;
