import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { useUser } from '@clerk/clerk-react';
import { motion } from 'framer-motion';
import { ref, get } from 'firebase/database';
import { db } from '../firebase';

function ProgressCircle({ percent = 0, size = 120, stroke = 10 }) {
    const radius = (size - stroke) / 2;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (percent / 100) * circumference;
    return (
        <svg width={size} height={size} className="block mx-auto">
            <defs>
                <linearGradient id="grad" x1="0%" x2="100%">
                    <stop offset="0%" stopColor="#22c55e" />
                    <stop offset="100%" stopColor="#06b6d4" />
                </linearGradient>
            </defs>
            <circle
                stroke="#e6f0ef"
                fill="transparent"
                strokeWidth={stroke}
                r={radius}
                cx={size / 2}
                cy={size / 2}
            />
            <circle
                stroke="url(#grad)"
                fill="transparent"
                strokeWidth={stroke}
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                r={radius}
                cx={size / 2}
                cy={size / 2}
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
            />
            <text x="50%" y="50%" dominantBaseline="middle" textAnchor="middle" className="text-sm font-semibold fill-current" style={{ fill: '#0f172a' }}>
                {Math.round(percent)}%
            </text>
        </svg>
    );
}

function PublicSpeaking() {
    const navigate = useNavigate();
    const location = useLocation();
    const { isLoaded, isSignedIn, user } = useUser();
    const [userData, setUserData] = useState({
        level: 'Eco-Learner',
        xp: 500,
        tasksCompleted: 0,
        presentationSkill: 20,
        voiceModulation: 15,
        audienceEngagement: 10,
        streak: 5,
        xpToNextLevel: 1000
    });
    const [isLoading, setIsLoading] = useState(true);

    // Quiz state
    const questions = useMemo(() => [
        {
            id: 1,
            q: 'What is the best way to open a speech?',
            choices: ['Start with an apology', 'Use a story or hook', 'Read your bio', 'Ask for time'],
            answerIndex: 1
        },
        {
            id: 2,
            q: 'Which helps with audience engagement?',
            choices: ['Monotone voice', 'Too many facts', 'Eye contact & questions', 'Standing still'],
            answerIndex: 2
        }
    ], []);
    const [currentQ, setCurrentQ] = useState(0);
    const [selectedIdx, setSelectedIdx] = useState(null);
    const [score, setScore] = useState(0);
    const [quizCompleted, setQuizCompleted] = useState(false);
    const [lessonResult, setLessonResult] = useState(null);

    useEffect(() => {
        if (isLoaded && !isSignedIn) navigate('/');
    }, [isLoaded, isSignedIn, navigate]);

    useEffect(() => {
        // check if navigated from quiz with completion
        if (location && location.state && location.state.lessonCompleted) {
            setLessonResult({ score: location.state.score });
            // show popup briefly
            setTimeout(() => {
                setLessonResult(null);
            }, 5000);
        }
    }, [location]);

    useEffect(() => {
        if (isLoaded && isSignedIn && user) {
            const userRef = ref(db, 'users/' + user.id);
            get(userRef).then((snapshot) => {
                if (snapshot.exists()) setUserData(snapshot.val());
            }).catch((err) => console.error(err)).finally(() => setIsLoading(false));
        }
    }, [isLoaded, isSignedIn, user]);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-slate-50">
                <div className="flex flex-col items-center space-y-4">
                    <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                    <div className="text-slate-600 text-base">Loading your dashboard...</div>
                </div>
            </div>
        );
    }

    const progressPercentage = (userData.xp / userData.xpToNextLevel) * 100;

    const selectChoice = (idx) => {
        if (selectedIdx !== null) return; // prevent changing after submit
        setSelectedIdx(idx);
    };

    const submitAnswer = () => {
        if (selectedIdx === null) return;
        const q = questions[currentQ];
        if (selectedIdx === q.answerIndex) setScore((s) => s + 1);
        // move next or finish
        const next = currentQ + 1;
        setSelectedIdx(null);
        if (next < questions.length) setCurrentQ(next);
        else setQuizCompleted(true);
    };

    const restartQuiz = () => {
        setCurrentQ(0);
        setSelectedIdx(null);
        setScore(0);
        setQuizCompleted(false);
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="sticky top-0 z-50 bg-white shadow-sm">
                <div className="w-full h-20 bg-white shadow-md flex items-center justify-between px-6">
                    <div className="flex items-center h-full">
                        <Sidebar />
                    </div>
                    <Link to="/home" className="text-xl font-semibold text-gray-800 ml-6 flex items-center h-full select-none">EarthED</Link>
                    <div className="flex items-center gap-4">
                        <div className="flex items-center bg-orange-50 px-4 py-2 rounded-full border border-orange-200">
                            <span className="text-2xl mr-2">🔥</span>
                            <div className="text-center">
                                <div className="text-xl font-bold text-orange-600">{userData.streak || 0}</div>
                                <div className="text-xs text-orange-500">Day Streak</div>
                            </div>
                        </div>
                        <div className="bg-blue-100 px-4 py-2 rounded-full border border-blue-200">
                            <div className="text-center">
                                <div className="text-sm font-semibold text-blue-700">Your Progress</div>
                                <div className="text-xs text-blue-600">{userData.xp || 0} XP • {userData.level}</div>
                            </div>
                        </div>
                        <div className="transform scale-110">
                            <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold">{user?.firstName?.charAt(0) || 'U'}</div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto p-6">
                {/* Lesson completed toast */}
                {lessonResult && (
                    <div className="fixed right-6 top-24 z-50">
                        <div className="bg-green-600 text-white px-4 py-3 rounded shadow-lg">
                            <div className="font-semibold">Lesson completed</div>
                            <div className="text-sm">You scored {lessonResult.score} on the quiz. Great job!</div>
                        </div>
                    </div>
                )}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Post of the Day spans full width */}
                    <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }} className="bg-white rounded-lg shadow p-6 lg:col-span-3">
                        <h2 className="text-2xl font-bold text-gray-800 mb-4">Post of the Day</h2>
                        <div className="flex flex-col lg:flex-row gap-4">
                            <img src="https://picsum.photos/800/300?random=2" alt="Public Speaking" className="w-full lg:w-1/2 h-48 object-cover rounded" />
                            <div className="flex-1">
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="bg-blue-50 rounded-full p-3">🎤</div>
                                    <h3 className="text-lg font-semibold">Mastering the Art of Storytelling in Speeches</h3>
                                </div>
                                <p className="text-sm text-gray-600 mb-4">Short tips on how to structure a memorable opening, build momentum, and close with impact.</p>
                                <div className="flex items-center gap-3">
                                    <Link to="/post-of-the-day/storytelling-in-speeches" className="text-sm inline-flex items-center px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700">Read full article</Link>
                                    <button className="text-sm px-4 py-2 border rounded hover:bg-gray-50">Save</button>
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    {/* Left column - module + quiz */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Inline results panel */}
                        {lessonResult && (
                            <div className="bg-white rounded-lg shadow p-4 mb-4">
                                <div className="text-sm text-gray-600">Latest Lesson Result</div>
                                <div className="text-lg font-semibold">Score: {lessonResult.score} / 5</div>
                            </div>
                        )}
                        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.05 }} className="bg-gradient-to-r from-blue-600 to-teal-500 rounded-2xl p-6 text-white relative overflow-hidden">
                            <h3 className="text-xl font-bold mb-2">Current Module — Green Habits</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <h4 className="text-left font-semibold">Lessons</h4>
                                    <ul className="mt-3 space-y-2">
                                        <li className="flex items-center justify-between"><span>Lesson 1: Power Saving Habits</span></li>
                                        <li className="flex items-center justify-between"><span>Lesson 2: Water Warrior</span></li>
                                        <li className="flex items-center justify-between"><span>Lesson 3: Eco-Hero Diary</span></li>
                                    </ul>
                                </div>
                                <div>
                                    <h4 className="text-left font-semibold">Tasks</h4>
                                    <ul className="mt-3 space-y-2">
                                        <li className="flex items-center justify-between"><span>Task 1: Power Saving</span></li>
                                        <li className="flex items-center justify-between"><span>Task 2: Track Water Use</span></li>
                                        <li className="flex items-center justify-between"><span>Task 3: Journal</span></li>
                                    </ul>
                                </div>
                            </div>
                            <div className="absolute right-6 bottom-6 opacity-20 text-6xl">🌿</div>
                        </motion.div>

                        {/* Quick quiz */}
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5, delay: 0.1 }} className="bg-white rounded-lg shadow p-6">
                            <h3 className="text-lg font-bold mb-3">Quick Quiz — Practice your skills</h3>
                            {!quizCompleted ? (
                                <div>
                                    <div className="mb-3 text-sm text-gray-600">Question {currentQ + 1} of {questions.length}</div>
                                    <div className="mb-4 font-semibold">{questions[currentQ].q}</div>
                                    <div className="grid gap-3">
                                        {questions[currentQ].choices.map((c, i) => {
                                            const isSelected = selectedIdx === i;
                                            return (
                                                <button key={i} onClick={() => selectChoice(i)} className={`text-left p-3 rounded border ${isSelected ? 'bg-blue-600 text-white border-blue-600' : 'bg-white hover:bg-gray-50'}`}>
                                                    {c}
                                                </button>
                                            );
                                        })}
                                    </div>
                                    <div className="mt-4 flex gap-3">
                                        <button onClick={submitAnswer} className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-50" disabled={selectedIdx === null}>Submit</button>
                                        <button onClick={restartQuiz} className="px-4 py-2 border rounded">Restart</button>
                                    </div>
                                </div>
                            ) : (
                                <div className="text-center">
                                    <div className="text-2xl font-bold mb-2">Quiz Completed</div>
                                    <div className="text-sm text-gray-600 mb-4">You scored {score} of {questions.length}</div>
                                    <div className="flex justify-center gap-3">
                                        <button onClick={restartQuiz} className="px-4 py-2 bg-blue-600 text-white rounded">Try again</button>
                                        <button className="px-4 py-2 border rounded">Explore lessons</button>
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    </div>

                    {/* Right column - progress + stats aligned with module and quiz */}
                    <aside className="lg:col-span-1 space-y-6">
                        <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="bg-white rounded-lg shadow p-5 text-center">
                            <h4 className="text-sm text-gray-500">Level Progress</h4>
                            <div className="py-4">
                                <ProgressCircle percent={Math.min(progressPercentage, 100)} />
                            </div>
                            <div className="text-sm text-gray-700">{userData.xp} XP • Level: <span className="font-semibold">{userData.level}</span></div>
                            <div className="mt-3">
                                <button className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600">Claim rewards</button>
                            </div>
                        </motion.div>

                        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.08 }} className="bg-white rounded-lg shadow p-4 text-center">
                            <h4 className="text-sm text-gray-500">Next Steps</h4>
                            <div className="mt-3 flex flex-col gap-2">
                                <Link to="/module" className="px-3 py-2 bg-blue-600 text-white rounded inline-block text-center">Continue Module</Link>
                                <button className="px-3 py-2 border rounded">View Leaderboard</button>
                            </div>
                        </motion.div>
                    </aside>
                </div>
            </div>
        </div>
    );
}

export default PublicSpeaking;