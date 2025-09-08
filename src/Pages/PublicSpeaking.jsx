import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import { useUser } from '@clerk/clerk-react';
import { motion } from 'framer-motion';
import { getDatabase, ref, get } from 'firebase/database';
import { db } from '../firebase';

function PublicSpeaking() {
    const navigate = useNavigate();
    const { isLoaded, isSignedIn, user } = useUser();
    const [userData, setUserData] = useState({
        level: 'Eco-Learner',
        xp: 500,
        tasksCompleted: 0,
        presentationSkill: 0,
        voiceModulation: 0,
        audienceEngagement: 0,
        streak: 5,
        xpToNextLevel: 1000
    });
    const [isLoading, setIsLoading] = useState(true);
    const [selectedAnswer, setSelectedAnswer] = useState(null);

    useEffect(() => {
        if (isLoaded && !isSignedIn) {
            navigate('/');
        }
    }, [isLoaded, isSignedIn, navigate]);

    useEffect(() => {
        if (isLoaded && isSignedIn) {
            const userRef = ref(db, 'users/' + user.id);

            get(userRef).then((snapshot) => {
                if (snapshot.exists()) {
                    setUserData(snapshot.val());
                } else {
                    console.log('No data available');
                }
            }).catch((error) => {
                console.error(error);
            }).finally(() => {
                setIsLoading(false);
            });
        }
    }, [isLoaded, isSignedIn, user]);

    const handleAnswerClick = (answer) => {
        setSelectedAnswer(answer);
    };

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

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Enhanced Navbar with Streak */}
            <div className="sticky top-0 z-50 bg-white shadow-sm">
                <div className="w-full h-20 bg-white shadow-md flex items-center justify-between px-6">
                    {/* Sidebar */}
                    <div className="flex items-center h-full">
                        <Sidebar />
                    </div>

                    {/* Logo */}
                    <Link to="/home" className="text-xl font-semibold text-gray-800 ml-16 flex items-center h-full select-none">
                        EarthED 
                    </Link>

                    {/* Streak Display */}
                    <div className="flex items-center gap-4">
                        <div className="flex items-center bg-orange-50 px-4 py-2 rounded-full border border-orange-200">
                            <span className="text-2xl mr-2">🔥</span>
                            <div className="text-center">
                                <div className="text-xl font-bold text-orange-600">{userData.streak || 5}</div>
                                <div className="text-xs text-orange-500">Day Streak</div>
                            </div>
                        </div>

                        {/* Your Progress Button */}
                        <div className="bg-blue-100 px-4 py-2 rounded-full border border-blue-200">
                            <div className="text-center">
                                <div className="text-sm font-semibold text-blue-700">Your Progress</div>
                                <div className="text-xs text-blue-600">{userData.xp || 500} XP • Level {userData.level || 'Beginner'}</div>
                            </div>
                        </div>

                        {/* User Button */}
                        <div className="transform scale-110">
                            <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold">
                                {user?.firstName?.charAt(0) || 'U'}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="max-w-7xl mx-auto p-5">
                {/* Post of the Day */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="bg-white rounded-lg shadow-md border-t border-blue-100 p-6 mb-8"
                >
                    <h1 className='text-2xl font-bold text-gray-800 mb-7 text-left'>Post of the Day</h1>
                    {/* Image at the top according to the post (Public Speaking themed) */}
                    <img
                        src="https://picsum.photos/800/300?random=1"
                        alt="Public Speaking Post of the Day"
                        className="w-full h-48 object-cover rounded-lg mb-4"
                    />
                    <div className="flex items-center mb-4">
                        <div className="bg-blue-50 rounded-full p-3">
                            <span className="text-2xl">🎤</span>
                        </div>
                        <h3 className="text-xl font-semibold text-slate-800 ml-4">Mastering the Art of Storytelling in Speeches</h3>
                    </div>
                   
                    <div className="flex items-center justify-between">
                        
                        <Link
                            to="/post-of-the-day/storytelling-in-speeches"
                            className="inline-flex items-center text-blue-600 hover:text-blue-700 font-medium"
                        >
                            Read More
                            <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                            </svg>
                        </Link>
                    </div>
                </motion.div>

                {/* Daily Learning and Progress Section */}
                <div className="flex flex-col gap-6">
                    {/* Daily Learning */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.1 }}
                        className="w-full"
                    >
                        <div className="grid grid-cols-1 mt-10 gap-5 mb-10">
                           {/* Go to Module */}
<div 
    className="relative overflow-hidden rounded-3xl p-8 cursor-pointer transform transition-all duration-300 hover:scale-[1.01] hover:shadow-lg bg-blue-600 border-t border-blue-100"
    style={{
        minHeight: '300px',
        display: 'flex',
        flexDirection: 'column',
    }}
>
    {/* Header */}
    <div className="mb-6">
        <p className="text-lg text-blue-100 font-medium">Current Module</p>
        <div className="flex items-center">
            <div className="bg-white rounded-full p-3">
                <span className="text-2xl">📚</span>
            </div>
            <div className="ml-4">
                <h3 className="text-2xl font-bold text-white">Green Habits</h3>
            </div>
        </div>
    </div>
    
    {/* Content */}
    <div className="flex-1 flex flex-col justify-center">
        <div className="relative">
            {/* Decorative shapes */}
            <div 
                className="absolute opacity-30 rounded-full transform -rotate-12"
                style={{
                    bottom: '30px',
                    left: '30px',
                    width: '150px',
                    height: '100px',
                    backgroundColor: 'rgba(255, 255, 255, 0.3)',
                    borderRadius: '50px'
                }}
            ></div>
            <div 
                className="absolute opacity-20 rounded-full transform rotate-12"
                style={{
                    top: '30px',
                    right: '30px',
                    width: '180px',
                    height: '120px',
                    backgroundColor: 'rgba(255, 255, 255, 0.3)',
                    borderRadius: '50px'
                }}
            ></div>
            <div className="relative flex w-full py-8">
                {/* Left side - Lessons */}
                <div className="w-1/2 pr-8 text-left">
                    <h2 className="text-xl font-bold text-white mb-4">
                        Lesson 1: <span className="text-xl font-bold text-yellow-300">Power Saving Habits</span>
                    </h2>
                    <h2 className="text-xl font-bold text-white mb-4">
                        Lesson 2: <span className="text-xl font-bold text-yellow-300">Water Warrior</span>
                    </h2>
                    <h2 className="text-xl font-bold text-white mb-4">
                        Lesson 3: <span className="text-xl font-bold text-yellow-300">Eco-Hero Diary</span>
                    </h2>
                </div>
                
                {/* Vertical Line */}
                <div className="absolute left-1/2 top-1/2 w-0.5 h-4/6 bg-white/40 transform -translate-x-1/2 -translate-y-1/2"></div>
                
                {/* Right side - Tasks */}
                <div className="w-1/2 pl-8 text-left">
                    <h2 className="text-xl font-bold text-white mb-4">
                        Task 1: <span className="text-xl font-bold text-yellow-300">Power Saving Habits</span>
                    </h2>
                    <h2 className="text-xl font-bold text-white mb-4">
                        Task 2: <span className="text-xl font-bold text-yellow-300">Water Warrior</span>
                    </h2>
                    <h2 className="text-xl font-bold text-white mb-4">
                        Task 3: <span className="text-xl font-bold text-yellow-300">Eco-Hero Diary</span>
                    </h2>
                </div>
            </div>
        </div>
    </div>

    {/* Bottom content */}
    <div className="absolute bottom-0 left-0 right-0 text-center">
        <div className="w-32 h-2 bg-white/40 rounded-full mx-auto mt-4"></div>
    </div>
    
    {/* Blue right arrow button (now white for contrast) */}
    <button className="absolute bottom-4 right-4 bg-white hover:bg-gray-100 text-blue-600 rounded-full p-3 shadow-lg transition-colors duration-200">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
        </svg>
    </button>
</div>


                            {/* Mini Task of the Day */}
                            {/* <div 
                                className="relative overflow-hidden rounded-3xl p-6 text-center cursor-pointer transform transition-all duration-300 hover:scale-105 hover:shadow-lg"
                                style={{
                                    background: 'linear-gradient(135deg, #e6f7e1 0%, #d4f4dd 100%)'
                                }}
                            >
                                <h3 className="text-xl font-semibold text-gray-800 mb-5">Mini Task of the Day</h3>
                                <div className="w-15 h-15 bg-green-600 rounded-xl mx-auto mb-5 flex items-center justify-center text-white text-2xl">
                                    📋
                                </div>
                            </div> */}
                        </div>
                    </motion.div>

                  
                </div>
            </div>
        </div>
    );
}

export default PublicSpeaking;