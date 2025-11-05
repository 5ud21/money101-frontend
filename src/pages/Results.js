import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Results.css';

function Results() {
  const navigate = useNavigate();
  const [results, setResults] = useState([]);
  const [statistics, setStatistics] = useState(null);
  const [selectedResult, setSelectedResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  useEffect(() => {
    fetchResults();
    fetchStatistics();
  }, []);

  const fetchResults = async () => {
    try {
      setLoading(true);
      const response = await axios.get('https://money101-backend.vercel.app/api/quiz/results');
      setResults(response.data);
      setLoading(false);
    } catch (err) {
      setError('Failed to load results. Please make sure the server is running.');
      setLoading(false);
    }
  };

  const fetchStatistics = async () => {
    try {
      const response = await axios.get('https://money101-backend.vercel.app/api/quiz/statistics');
      setStatistics(response.data);
    } catch (err) {
      console.error('Failed to load statistics', err);
    }
  };

  const handleViewDetails = async (resultId) => {
    try {
      const response = await axios.get(`https://money101-backend.vercel.app/api/quiz/results/${resultId}`);
      setSelectedResult(response.data);
      setShowDetailModal(true);
    } catch (err) {
      alert('Failed to load result details');
    }
  };

  const handleCloseModal = () => {
    setShowDetailModal(false);
    setSelectedResult(null);
  };

  const handleTakeQuiz = () => {
    navigate('/quiz');
  };

  const getPerformanceColor = (percentage) => {
    if (percentage >= 90) return '#28a745'; // Green
    if (percentage >= 70) return '#17a2b8'; // Blue
    if (percentage >= 50) return '#ffc107'; // Yellow
    return '#dc3545'; // Red
  };

  const getPerformanceLabel = (percentage) => {
    if (percentage >= 90) return 'Excellent';
    if (percentage >= 70) return 'Good';
    if (percentage >= 50) return 'Fair';
    return 'Needs Practice';
  };

  if (loading) {
    return <div className="loading">Loading results...</div>;
  }

  if (error) {
    return (
      <div className="container">
        <div className="error-message">
          <h2>⚠️ {error}</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="results-container">
      <div className="container">
        <h1 className="page-title">Quiz Results 📊</h1>
        <p className="results-subtitle">Track your progress and improvement!</p>

        {/* Statistics Cards */}
        {statistics && statistics.totalAttempts > 0 && (
          <div className="statistics-section">
            <h2 className="section-title">Overall Statistics</h2>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon">📝</div>
                <div className="stat-value">{statistics.totalAttempts}</div>
                <div className="stat-label">Total Attempts</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">📈</div>
                <div className="stat-value">{statistics.averageScore.toFixed(1)}</div>
                <div className="stat-label">Average Score</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">🏆</div>
                <div className="stat-value">{statistics.highestScore}</div>
                <div className="stat-label">Highest Score</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">✓</div>
                <div className="stat-value">{statistics.totalCorrect}</div>
                <div className="stat-label">Total Correct</div>
              </div>
            </div>
          </div>
        )}

        {/* No Results State */}
        {results.length === 0 ? (
          <div className="no-results-card">
            <div className="no-results-icon">📭</div>
            <h2>No Quiz Results Yet</h2>
            <p>Take your first quiz to see your results here!</p>
            <button onClick={handleTakeQuiz} className="btn btn-primary">
              🚀 Take Quiz Now
            </button>
          </div>
        ) : (
          <>
            {/* Results Table */}
            <div className="results-section">
              <h2 className="section-title">Quiz History</h2>
              <div className="table-container">
                <table className="results-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Date & Time</th>
                      <th>Score</th>
                      <th>Percentage</th>
                      <th>Performance</th>
                      <th>Correct/Incorrect</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.map((result, index) => (
                      <tr key={result.id}>
                        <td>{results.length - index}</td>
                        <td className="date-cell">{result.dateFormatted}</td>
                        <td className="score-cell">
                          <strong>{result.score}/{result.totalQuestions}</strong>
                        </td>
                        <td className="percentage-cell">
                          <span
                            className="percentage-badge"
                            style={{
                              backgroundColor: getPerformanceColor(result.percentage),
                              color: 'white'
                            }}
                          >
                            {result.percentage}%
                          </span>
                        </td>
                        <td>
                          <span
                            className="performance-label"
                            style={{ color: getPerformanceColor(result.percentage) }}
                          >
                            {getPerformanceLabel(result.percentage)}
                          </span>
                        </td>
                        <td className="chart-cell">
                          <div className="bar-chart-container">
                            <div className="bar-chart">
                              <div
                                className="bar correct"
                                style={{
                                  width: `${(result.correctAnswers / result.totalQuestions) * 100}%`
                                }}
                                title={`${result.correctAnswers} correct`}
                              >
                                {result.correctAnswers > 0 && (
                                  <span className="bar-label">{result.correctAnswers}</span>
                                )}
                              </div>
                              <div
                                className="bar incorrect"
                                style={{
                                  width: `${(result.incorrectAnswers / result.totalQuestions) * 100}%`
                                }}
                                title={`${result.incorrectAnswers} incorrect`}
                              >
                                {result.incorrectAnswers > 0 && (
                                  <span className="bar-label">{result.incorrectAnswers}</span>
                                )}
                              </div>
                            </div>
                            <div className="bar-legend">
                              <span className="legend-item">
                                <span className="legend-color correct"></span> Correct
                              </span>
                              <span className="legend-item">
                                <span className="legend-color incorrect"></span> Incorrect
                              </span>
                            </div>
                          </div>
                        </td>
                        <td>
                          <button
                            onClick={() => handleViewDetails(result.id)}
                            className="btn-view-details"
                          >
                            👁️ View Details
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Action Button */}
            <div className="results-actions">
              <button onClick={handleTakeQuiz} className="btn btn-primary">
                📝 Take Another Quiz
              </button>
            </div>
          </>
        )}

        {/* Detail Modal */}
        {showDetailModal && selectedResult && (
          <div className="modal-overlay" onClick={handleCloseModal}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>Quiz Result Details</h2>
                <button className="modal-close" onClick={handleCloseModal}>×</button>
              </div>

              <div className="modal-body">
                <div className="result-summary">
                  <div className="summary-item">
                    <span className="summary-label">Score:</span>
                    <span className="summary-value">{selectedResult.score}/{selectedResult.totalQuestions}</span>
                  </div>
                  <div className="summary-item">
                    <span className="summary-label">Percentage:</span>
                    <span className="summary-value">{selectedResult.percentage}%</span>
                  </div>
                  <div className="summary-item">
                    <span className="summary-label">Date:</span>
                    <span className="summary-value">{selectedResult.dateFormatted}</span>
                  </div>
                </div>

                <h3 className="detail-section-title">Answer Breakdown</h3>

                {selectedResult.answers.map((answer, index) => (
                  <div key={index} className={`detail-card ${answer.isCorrect ? 'correct' : 'incorrect'}`}>
                    <div className="detail-header">
                      <span className="question-num">Q{index + 1}</span>
                      <span className={`result-icon ${answer.isCorrect ? 'correct' : 'incorrect'}`}>
                        {answer.isCorrect ? '✓' : '✗'}
                      </span>
                    </div>
                    <p className="detail-question">{answer.question}</p>
                    <div className="detail-answers">
                      <p>
                        <strong>Your Answer:</strong>{' '}
                        <span className={answer.isCorrect ? 'correct-text' : 'incorrect-text'}>
                          {answer.userAnswer}
                        </span>
                      </p>
                      {!answer.isCorrect && (
                        <p>
                          <strong>Correct Answer:</strong>{' '}
                          <span className="correct-text">{answer.correctAnswer}</span>
                        </p>
                      )}
                    </div>
                    <p className="detail-explanation">
                      <strong>Explanation:</strong> {answer.explanation}
                    </p>
                  </div>
                ))}
              </div>

              <div className="modal-footer">
                <button onClick={handleCloseModal} className="btn btn-secondary">
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Results;
