import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const QUESTIONS = [
  {
    id: 1,
    q: 'Which is the best way to reduce standby power usage?',
    choices: ['Unplug devices when not in use', 'Leave devices on sleep mode', 'Keep chargers plugged in', 'Use more lights'],
    answer: 0
  },
  {
    id: 2,
    q: 'What is one effective way to save electricity in lighting?',
    choices: ['Use incandescent bulbs', 'Use LED bulbs', 'Keep all lights on', 'Paint walls dark colors'],
    answer: 1
  },
  {
    id: 3,
    q: 'Which practice saves water and indirectly saves energy?',
    choices: ['Taking longer showers', 'Fixing leaks', 'Washing clothes daily', 'Overfilling kettles'],
    answer: 1
  },
  {
    id: 4,
    q: 'What temperature setting on a fridge helps save energy?',
    choices: ['Very low (0°C)', 'Moderate (3-5°C)', 'High (10°C)', 'Turn off when not used'],
    answer: 1
  },
  {
    id: 5,
    q: 'Which habit reduces phone charger energy waste?',
    choices: ['Keeping charger plugged after phone charged', 'Unplugging charger when not in use', 'Using multiple chargers', 'Charging at night only'],
    answer: 1
  }
];

function ModuleQuiz() {
  const navigate = useNavigate();
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);

  const handleNext = () => {
    if (selected === null) return;
    if (selected === QUESTIONS[current].answer) setScore(s => s + 1);
    const next = current + 1;
    setSelected(null);
    if (next < QUESTIONS.length) setCurrent(next);
  };

  const handleSubmit = () => {
    if (selected === null) return;
    const finalScore = selected === QUESTIONS[current].answer ? score + 1 : score;
    // navigate to home and pass completion state
    navigate('/home', { state: { lessonCompleted: true, score: finalScore } });
  };

  const restart = () => {
    setCurrent(0);
    setSelected(null);
    setScore(0);
    setCompleted(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-2xl font-bold mb-4">Module Quiz — Power Saving Habits</h1>
        {!completed ? (
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-sm text-gray-600 mb-2">Question {current + 1} of {QUESTIONS.length}</div>
            <div className="font-semibold mb-4">{QUESTIONS[current].q}</div>
            <div className="grid gap-3">
              {QUESTIONS[current].choices.map((c, i) => (
                <button key={i} onClick={() => setSelected(i)} className={`text-left p-3 rounded border ${selected === i ? 'bg-blue-600 text-white border-blue-600' : 'bg-white hover:bg-gray-50'}`}>
                  {c}
                </button>
              ))}
            </div>
            <div className="mt-4 flex gap-3">
              {current < QUESTIONS.length - 1 ? (
                <button onClick={handleNext} className="px-4 py-2 bg-blue-600 text-white rounded" disabled={selected === null}>Next</button>
              ) : (
                <button onClick={handleSubmit} className="px-4 py-2 bg-green-600 text-white rounded" disabled={selected === null}>Submit</button>
              )}
              <button onClick={() => navigate(-1)} className="px-4 py-2 border rounded">Back</button>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow p-6 text-center">
            <div className="text-2xl font-bold mb-2">Quiz Completed</div>
            <div className="text-sm text-gray-600 mb-4">You scored {score} of {QUESTIONS.length}</div>
            <div className="flex justify-center gap-3">
              <button onClick={restart} className="px-4 py-2 bg-blue-600 text-white rounded">Retake</button>
              <button onClick={() => navigate('/home')} className="px-4 py-2 border rounded">Done</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ModuleQuiz;
