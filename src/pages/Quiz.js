import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Quiz.css';

function Quiz() {
    const navigate = useNavigate();
    const [questions, setQuestions] = useState([]);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [userAnswers, setUserAnswers] = useState({});
    const [selectedAnswer, setSelectedAnswer] = useState(null);
    const [showExplanation, setShowExplanation] = useState(false);
    const [quizResult, setQuizResult] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [quizStarted, setQuizStarted] = useState(false);

    useEffect(() => {
        fetchQuestions();
    }, []);

    const fetchQuestions = async () => {
        try {
            setLoading(true);
            const response = await axios.get('https://money101-backend.vercel.app/api/quiz/questions');
            setQuestions(response.data);
            setLoading(false);
        } catch (err) {
            setError('Failed to load quiz questions. Please make sure the server is running.');
            setLoading(false);
        }
    };

    const startQuiz = () => {
        setQuizStarted(true);
        setCurrentQuestionIndex(0);
        setUserAnswers({});
        setSelectedAnswer(null);
        setShowExplanation(false);
        setQuizResult(null);
    };

    const handleAnswerSelect = (answer) => {
        if (!showExplanation) {
            setSelectedAnswer(answer);
        }
    };

    const handleSubmitAnswer = () => {
        if (!selectedAnswer) {
            alert('Please select an answer!');
            return;
        }

        const currentQuestion = questions[currentQuestionIndex];
        const newAnswers = {
            ...userAnswers,
            [currentQuestion.id]: selectedAnswer
        };
        setUserAnswers(newAnswers);
        setShowExplanation(true);
    };

    const handleNextQuestion = () => {
        if (currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex(currentQuestionIndex + 1);
            setSelectedAnswer(null);
            setShowExplanation(false);
        } else {
            submitQuiz();
        }
    };

    const submitQuiz = async () => {
        try {
            setLoading(true);

            // Format answers for submission
            const answersArray = Object.entries(userAnswers).map(([questionId, userAnswer]) => ({
                questionId: parseInt(questionId),
                userAnswer
            }));

            const response = await axios.post('https://money101-backend.vercel.app/api/quiz/submit', {
                answers: answersArray
            });

            setQuizResult(response.data);
            setLoading(false);
        } catch (err) {
            setError('Failed to submit quiz. Please try again.');
            setLoading(false);
        }
    };

    const handleViewResults = () => {
        navigate('/results');
    };

    const handleRetakeQuiz = () => {
        setQuizStarted(false);
        setCurrentQuestionIndex(0);
        setUserAnswers({});
        setSelectedAnswer(null);
        setShowExplanation(false);
        setQuizResult(null);
    };

    if (loading) {
        return <div className="loading">Loading quiz...</div>;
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

    // Quiz Complete Screen
    if (quizResult) {
        const isPerfect = quizResult.correctAnswers === quizResult.totalQuestions;
        const isGood = quizResult.percentage >= 70;
        const isFair = quizResult.percentage >= 50;

        return (
            <div className="quiz-container">
                <div className="container">
                    <h1 className="page-title">Quiz Complete! 🎉</h1>

                    <div className="result-summary-card">
                        <div className="result-icon">
                            {isPerfect ? '🏆' : isGood ? '🌟' : isFair ? '👍' : '💪'}
                        </div>

                        <h2>
                            {isPerfect ? 'Perfect Score!' : isGood ? 'Great Job!' : isFair ? 'Good Effort!' : 'Keep Practicing!'}
                        </h2>

                        <div className="score-display">
                            <div className="score-big">
                                {quizResult.correctAnswers} / {quizResult.totalQuestions}
                            </div>
                            <div className="percentage">
                                {quizResult.percentage}%
                            </div>
                        </div>

                        <div className="score-breakdown">
                            <div className="score-item correct">
                                <span className="icon">✓</span>
                                <span className="label">Correct</span>
                                <span className="value">{quizResult.correctAnswers}</span>
                            </div>
                            <div className="score-item incorrect">
                                <span className="icon">✗</span>
                                <span className="label">Incorrect</span>
                                <span className="value">{quizResult.incorrectAnswers}</span>
                            </div>
                        </div>

                        <div className="result-actions">
                            <button onClick={handleViewResults} className="btn btn-primary">
                                📊 View All Results
                            </button>
                            <button onClick={handleRetakeQuiz} className="btn btn-secondary">
                                🔄 Retake Quiz
                            </button>
                        </div>
                    </div>

                    {/* Review Answers */}
                    <div className="review-section">
                        <h3>Review Your Answers</h3>
                        {quizResult.detailedResults.map((result, index) => (
                            <div key={index} className={`review-card ${result.isCorrect ? 'correct' : 'incorrect'}`}>
                                <div className="review-header">
                                    <span className="question-number">Question {index + 1}</span>
                                    <span className={`result-badge ${result.isCorrect ? 'correct' : 'incorrect'}`}>
                                        {result.isCorrect ? '✓ Correct' : '✗ Incorrect'}
                                    </span>
                                </div>
                                <p className="review-question">{result.question}</p>
                                <div className="review-answers">
                                    <p><strong>Your Answer:</strong> <span className={result.isCorrect ? 'correct-text' : 'incorrect-text'}>{result.userAnswer}</span></p>
                                    {!result.isCorrect && (
                                        <p><strong>Correct Answer:</strong> <span className="correct-text">{result.correctAnswer}</span></p>
                                    )}
                                </div>
                                <p className="explanation">{result.explanation}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    // Quiz Start Screen
    if (!quizStarted) {
        return (
            <div className="quiz-container">
                <div className="container">
                    <h1 className="page-title">Money & Currency Quiz 📝</h1>
                    <p className="quiz-subtitle">Test your knowledge about money!</p>

                    <div className="quiz-intro-card">
                        <div className="intro-content">
                            <h2>Ready to Test Your Skills?</h2>
                            <p>This quiz will test your knowledge about:</p>
                            <ul className="quiz-topics">
                                <li>🪙 Coin identification</li>
                                <li>💵 Bill/note identification</li>
                                <li>🛒 Shopping problems</li>
                                <li>🧮 Money calculations</li>
                                <li>💱 Currency conversions</li>
                                <li>💰 Making change</li>
                            </ul>

                            <div className="quiz-info">
                                <div className="info-item">
                                    <span className="info-icon">📋</span>
                                    <span className="info-text">{questions.length} Questions</span>
                                </div>
                                <div className="info-item">
                                    <span className="info-icon">⏱️</span>
                                    <span className="info-text">No Time Limit</span>
                                </div>
                                <div className="info-item">
                                    <span className="info-icon">🎯</span>
                                    <span className="info-text">Multiple Choice</span>
                                </div>
                            </div>

                            <button onClick={startQuiz} className="btn btn-primary start-btn">
                                🚀 Start Quiz
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Quiz Questions Screen
    const currentQuestion = questions[currentQuestionIndex];
    const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

    return (
        <div className="quiz-container">
            <div className="container">
                {/* Progress Bar */}
                <div className="quiz-progress">
                    <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${progress}%` }}></div>
                    </div>
                    <p className="progress-text">
                        Question {currentQuestionIndex + 1} of {questions.length}
                    </p>
                </div>

                {/* Question Card */}
                <div className="question-card">
                    <div className="question-header">
                        <span className="question-type">{currentQuestion.type}</span>
                        <span className="question-number">Q{currentQuestionIndex + 1}</span>
                    </div>

                    <h2 className="question-text">{currentQuestion.question}</h2>

                    {/* Image if exists */}
                    {currentQuestion.image && (
                        <div className="question-image">
                            <img src={currentQuestion.image} alt="Question" />
                        </div>
                    )}

                    {/* Answer Options */}
                    <div className="answer-options">
                        {currentQuestion.options.map((option, index) => (
                            <button
                                key={index}
                                className={`answer-option ${selectedAnswer === option ? 'selected' : ''} ${showExplanation ? 'disabled' : ''}`}
                                onClick={() => handleAnswerSelect(option)}
                                disabled={showExplanation}
                            >
                                <span className="option-letter">{String.fromCharCode(65 + index)}</span>
                                <span className="option-text">{option}</span>
                            </button>
                        ))}
                    </div>

                    {/* Action Buttons */}
                    <div className="quiz-actions">
                        {!showExplanation ? (
                            <button
                                onClick={handleSubmitAnswer}
                                className="btn btn-primary"
                                disabled={!selectedAnswer}
                            >
                                Submit Answer
                            </button>
                        ) : (
                            <button onClick={handleNextQuestion} className="btn btn-primary">
                                {currentQuestionIndex < questions.length - 1 ? 'Next Question →' : 'Finish Quiz'}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Quiz;
