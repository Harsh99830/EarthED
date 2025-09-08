import React from "react";
import { useEffect, useState, useRef } from "react";
import { db } from "../firebase";
import { ref, get, set } from "firebase/database";
import TaskCard from "../components/TaskCard";
import ProgressCard from "../components/ProgressCard";
import StartButton from "../components/StartButton";
import Navbar from "../components/Navbar";
import TaskPointsBox from "../components/TaskPointsBox";
import StartedModal from "../components/StartedModal";
import { useUser } from "@clerk/clerk-react";
import { useNavigate } from "react-router-dom";
import { startRecording, stopAndUpload } from "../utils/mediaUtils";
import TaskStartButton from "../components/TaskStartButton";

export default function Dashboard() {
  const { user, isLoaded, isSignedIn } = useUser();
  const [task, setTask] = useState(null);
  const [userData, setUserData] = useState(null);
  const [startedTask, setStartedTask] = useState(null);
  const [showStartedModal, setShowStartedModal] = useState(false);
  const [showProgress, setShowProgress] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [buttonLoading, setButtonLoading] = useState(false);
  const [taskExists, setTaskExists] = useState(true);

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  const userId = user?.id;
  const navigate = useNavigate();

  useEffect(() => {
    if (isLoaded && !isSignedIn) navigate("/");
  }, [isLoaded, isSignedIn, navigate]);

  useEffect(() => {
    if (!userId || !user) return;

    const fetchData = async () => {
      setIsLoading(true);
      console.log('Fetching user data for:', userId);

      const userRef = ref(db, `users/${userId}`);
      const userSnap = await get(userRef);
      console.log('User data from Firebase:', userSnap.val());

      const clerkName = user.fullName || user.firstName || "Anonymous";
      const clerkEmail = user.primaryEmailAddress?.emailAddress || "no-email@example.com";

      if (userSnap.exists()) {
        let data = userSnap.val();
        const updates = {};
        
        // Initialize name and email if missing
        if (!data.name || !data.email) {
          updates.name = clerkName;
          updates.email = clerkEmail;
        }
        
        // Initialize currentTask if missing
        if (!data.currentTask) {
          updates.currentTask = 'task1'; // Default first task
          console.log('Setting default currentTask to task1');
        }
        
        // Apply any updates if needed
        if (Object.keys(updates).length > 0) {
          await set(userRef, { ...data, ...updates });
          data = { ...data, ...updates }; // Update local data with changes
        }

        setUserData({ ...data, name: clerkName, email: clerkEmail });

        const taskId = data.currentTask;
        console.log('Current task ID:', taskId);
        if (!taskId) {
          console.error('No currentTask found in user data');
          setTaskExists(false);
          return;
        }
        
        const taskRef = ref(db, `tasks/${taskId}`);
        const taskSnap = await get(taskRef);
        const taskData = taskSnap.val();
        console.log('Task data from Firebase:', taskData);

        if (taskSnap.exists() && taskData) {
          const fullTaskData = { id: taskId, ...taskData };
          console.log('Setting task data:', fullTaskData);
          setTask(fullTaskData);
          setTaskExists(true);
        } else {
          console.error(`Task ${taskId} not found in database`);
          setTask(null);
          setTaskExists(false);
          
          // Try to set the first available task if current one doesn't exist
          const tasksRef = ref(db, 'tasks');
          const tasksSnap = await get(tasksRef);
          if (tasksSnap.exists() && tasksSnap.val()) {
            const tasks = tasksSnap.val();
            const firstTaskId = Object.keys(tasks)[0];
            if (firstTaskId) {
              console.log(`Setting currentTask to first available task: ${firstTaskId}`);
              await set(ref(db, `users/${userId}/currentTask`), firstTaskId);
              // The effect will re-run with the new taskId
              return;
            }
          }
        }

        const startedRef = ref(db, `users/${userId}/startedTasks`);
        const startedSnap = await get(startedRef);
        if (startedSnap.exists()) {
          const started = startedSnap.val();
          const firstId = Object.keys(started)[0];
          setStartedTask(started[firstId]);
        }
      } else {
        const newUser = {
          name: clerkName,
          email: clerkEmail,
          currentTask: "task1",
          tasksCompleted: 0,
          xp: 0,
          level: 1,
        };
        await set(userRef, newUser);
        setUserData(newUser);
      }

      setIsLoading(false);
    };

    fetchData();
  }, [userId, user]);

  const handleStartTask = async () => {
    if (startedTask || !task || !taskExists) return;
    setButtonLoading(true);

    try {
      await startRecording(mediaRecorderRef, audioChunksRef);

      const newStartedTask = {
        id: task.id,
        name: task.title,
        startedAt: new Date().toISOString(),
      };

      const startedRef = ref(db, `users/${userId}/startedTasks/${task.id}`);
      await set(startedRef, newStartedTask);

      setStartedTask(newStartedTask);
    } catch (err) {
      console.error("Mic access denied:", err);
      alert("Microphone access is required to record.");
    }

    setButtonLoading(false);
  };

  const handleStartTaskWithModal = async () => {
    setShowStartedModal(true);
  };

  const handleDoneTask = async () => {
    if (!startedTask || !mediaRecorderRef.current) return;
    await stopAndUpload(mediaRecorderRef, audioChunksRef, navigate, userId, task.id);
  };

  const toggleProgress = () => {
    setShowProgress(!showProgress);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p>Loading your tasks...</p>
          <p className="text-sm text-gray-500 mt-2">If this takes too long, please check your internet connection.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar onProgressClick={toggleProgress} showProgress={showProgress} />
      <div className="max-w-4xl mx-auto py-8 px-4">
        {showProgress && userData && (
          <div className="mb-8">
            <ProgressCard stats={userData} startedTask={startedTask} />
          </div>
        )}

        <div className="flex flex-col justify-center items-center mt-8 rounded-lg" style={{ animation: "fadeIn 1s ease-in-out" }}>
          {userData?.currentTask && taskExists && task ? (
            <div className="w-100vw">
              <div className="flex flex-col md:flex-row gap-6">
                <TaskCard task={task} />
                <TaskPointsBox points={task.points} />
              </div>
              <div className="mt-6 text-center">
                <TaskStartButton onClick={handleStartTaskWithModal} />
              </div>
            </div>
          ) : userData && userData.tasksCompleted > 0 ? (
            <div className="text-center bg-white rounded-xl shadow-md p-8 border border-gray-100">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-3">All Tasks Completed!</h2>
              <p className="text-gray-600">You've done a great job completing all your tasks.</p>
            </div>
          ) : (
            <div className="text-center bg-white rounded-xl shadow-md p-8 border border-gray-100">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Welcome!</h2>
              <p className="text-gray-600">Loading your first task...</p>
            </div>
          )}
        </div>
      </div>

      {showStartedModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
          <StartedModal onClose={() => setShowStartedModal(false)} />
        </div>
      )}
    </div>
  );
}
