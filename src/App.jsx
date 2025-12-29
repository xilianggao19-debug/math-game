import React, { useState, useEffect } from 'react';
import { Star, Trophy, RefreshCcw, CheckCircle, XCircle } from 'lucide-react';
import confetti from 'canvas-confetti';

// --- 游戏逻辑配置 ---
const GAME_CONFIG = {
  timeLimit: 60, // 游戏时长60秒
};

// --- 数学题目生成器 ---
const generateProblem = (grade) => {
  let num1, num2, operator, answer;
  const operators = grade === 1 ? ['+', '-'] : ['+', '-', '×'];

  operator = operators[Math.floor(Math.random() * operators.length)];

  if (grade === 1) {
    // 一年级：20以内加减法
    if (operator === '+') {
      num1 = Math.floor(Math.random() * 11); // 0-10
      num2 = Math.floor(Math.random() * (21 - num1)); 
    } else {
      num1 = Math.floor(Math.random() * 21); // 0-20
      num2 = Math.floor(Math.random() * (num1 + 1));
    }
  } else {
    // 二年级：100以内加减，表内乘法
    if (operator === '×') {
      num1 = Math.floor(Math.random() * 9) + 1; // 1-9
      num2 = Math.floor(Math.random() * 9) + 1;
    } else if (operator === '+') {
      num1 = Math.floor(Math.random() * 51); 
      num2 = Math.floor(Math.random() * 50);
    } else {
      num1 = Math.floor(Math.random() * 100) + 1;
      num2 = Math.floor(Math.random() * num1);
    }
  }

  // 计算正确答案
  if (operator === '+') answer = num1 + num2;
  else if (operator === '-') answer = num1 - num2;
  else if (operator === '×') answer = num1 * num2;

  // 生成混淆选项
  let options = new Set([answer]);
  while (options.size < 4) {
    let fake;
    if (Math.random() > 0.5) fake = answer + Math.floor(Math.random() * 5) + 1;
    else fake = answer - Math.floor(Math.random() * 5) - 1;
    if (fake >= 0) options.add(fake);
  }

  return {
    text: `${num1} ${operator} ${num2} = ?`,
    answer: answer,
    options: Array.from(options).sort(() => Math.random() - 0.5)
  };
};

function App() {
  const [gameState, setGameState] = useState('menu'); 
  const [grade, setGrade] = useState(1);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_CONFIG.timeLimit);
  const [problem, setProblem] = useState(null);
  const [streak, setStreak] = useState(0); 
  const [feedback, setFeedback] = useState(null); 

  useEffect(() => {
    let timer;
    if (gameState === 'playing' && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    } else if (timeLeft === 0) {
      endGame();
    }
    return () => clearInterval(timer);
  }, [gameState, timeLeft]);

  const startGame = (selectedGrade) => {
    setGrade(selectedGrade);
    setScore(0);
    setStreak(0);
    setTimeLeft(GAME_CONFIG.timeLimit);
    setGameState('playing');
    setProblem(generateProblem(selectedGrade));
  };

  const handleAnswer = (option) => {
    if (option === problem.answer) {
      setScore(score + 10 + (streak * 2)); 
      setStreak(streak + 1);
      setFeedback('correct');
      
      if (streak > 2) {
        confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
      }

      setTimeout(() => {
        setFeedback(null);
        setProblem(generateProblem(grade));
      }, 500); 
    } else {
      setStreak(0);
      setFeedback('wrong');
      setTimeout(() => setFeedback(null), 800);
    }
  };

  const endGame = () => {
    setGameState('finished');
    if (score > 50) confetti(); 
  };

  if (gameState === 'menu') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 text-center">
        <h1 className="text-5xl font-bold text-blue-600 mb-8 animate-bounce">
          数学探险岛 🏝️
        </h1>
        <div className="bg-white p-8 rounded-3xl shadow-xl border-b-8 border-blue-200 max-w-md w-full">
          <p className="text-xl text-gray-600 mb-6">请选择你的年级：</p>
          <div className="space-y-4">
            <button 
              onClick={() => startGame(1)}
              className="w-full bg-green-400 hover:bg-green-500 text-white text-2xl font-bold py-4 rounded-2xl shadow-md transition transform hover:scale-105"
            >
              一年级 (基础篇)
            </button>
            <button 
              onClick={() => startGame(2)}
              className="w-full bg-orange-400 hover:bg-orange-500 text-white text-2xl font-bold py-4 rounded-2xl shadow-md transition transform hover:scale-105"
            >
              二年级 (进阶篇)
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (gameState === 'finished') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <div className="bg-white p-10 rounded-3xl shadow-2xl text-center max-w-md w-full border-4 border-yellow-300">
          <Trophy className="w-24 h-24 text-yellow-400 mx-auto mb-4" />
          <h2 className="text-3xl font-bold text-gray-800 mb-2">时间到！</h2>
          <p className="text-gray-500">本次探险得分</p>
          <div className="text-6xl font-black text-blue-600 my-4">{score}</div>
          <button 
            onClick={() => setGameState('menu')}
            className="flex items-center justify-center gap-2 w-full bg-blue-500 text-white text-xl font-bold py-3 rounded-xl mt-6 hover:bg-blue-600"
          >
            <RefreshCcw /> 再玩一次
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center pt-10 px-4 max-w-xl mx-auto">
      <div className="w-full flex justify-between items-center mb-8 bg-white p-4 rounded-2xl shadow-sm">
        <div className="flex items-center gap-2 text-yellow-500 font-bold text-xl">
          <Star className="fill-current" /> {score}
        </div>
        <div className={`text-2xl font-bold ${timeLeft < 10 ? 'text-red-500 animate-pulse' : 'text-gray-700'}`}>
          ⏰ {timeLeft}s
        </div>
      </div>

      <div className={`relative w-full bg-white rounded-3xl shadow-xl p-8 mb-6 text-center border-b-8 border-gray-100 transition-colors duration-300 ${feedback === 'wrong' ? 'bg-red-50 border-red-200' : ''}`}>
        
        {feedback === 'correct' && (
          <div className="absolute inset-0 flex items-center justify-center bg-green-100/80 rounded-3xl z-10">
            <CheckCircle className="w-24 h-24 text-green-500 animate-bounce" />
          </div>
        )}
        {feedback === 'wrong' && (
          <div className="absolute inset-0 flex items-center justify-center bg-red-100/80 rounded-3xl z-10">
            <XCircle className="w-24 h-24 text-red-500 animate-pulse" />
          </div>
        )}

        <h2 className="text-gray-400 text-lg mb-2">第 {grade} 年级挑战</h2>
        <div className="text-6xl font-black text-slate-700 py-8">
          {problem ? problem.text : '...'}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 w-full">
        {problem && problem.options.map((option, index) => (
          <button
            key={index}
            onClick={() => handleAnswer(option)}
            className="bg-blue-100 hover:bg-blue-200 text-blue-800 text-3xl font-bold py-6 rounded-2xl shadow-sm border-b-4 border-blue-200 active:border-b-0 active:translate-y-1 transition-all"
          >
            {option}
          </button>
        ))}
      </div>
      
      {streak > 1 && (
        <div className="mt-6 text-orange-500 font-bold text-xl animate-bounce">
          🔥 {streak} 连对！奖励翻倍！
        </div>
      )}
    </div>
  );
}

export default App;