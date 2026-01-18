import React, { useState, useEffect } from 'react';
import { Calendar, BookOpen, Target, TrendingUp, Flame, ChevronRight, Check, Circle, Clock } from 'lucide-react';

const SUBJECTS = {
  os: {
    name: "Operating Systems",
    color: "from-blue-500 to-cyan-500",
    topics: ["OS Introduction & Structure", "OS Services & System Calls", "Process & PCB", "CPU Scheduling Algorithms", "Threads & Multithreading", "Deadlocks", "Paging", "Segmentation", "Virtual Memory", "Page Replacement", "File Systems", "Disk Scheduling", "Linux Commands", "fork() & exec()", "Scheduling Programs", "Memory Allocation Programs"]
  },
  algebra: {
    name: "Abstract Algebra",
    color: "from-purple-500 to-pink-500",
    topics: ["Modular Arithmetic", "Group Definition", "Group Properties", "Order of Group", "Subgroups", "Subgroup Tests", "Cyclic Groups", "Permutations", "Alternating Group", "Cosets", "Lagrange Theorem", "Normal Subgroups", "Homomorphisms", "Rings", "Integral Domains", "Fields", "Ideals", "Factor Rings"]
  },
  stats: {
    name: "Statistical Inference",
    color: "from-green-500 to-emerald-500",
    topics: ["Estimation Theory", "Unbiased Estimators", "Maximum Likelihood Estimation", "Interval Estimation", "Confidence Intervals", "Hypothesis Testing", "Type I & II Errors", "Neyman-Pearson Lemma", "UMP Tests", "Practical Lab Problems"]
  },
  dav: {
    name: "Data Analysis & Visualization",
    color: "from-orange-500 to-red-500",
    topics: ["Numpy", "Pandas", "Data Cleaning", "Missing Values", "Data Visualization", "Matplotlib", "Seaborn", "Groupby", "Pivot Tables", "Projects"]
  },
  evs: {
    name: "Environmental Science",
    color: "from-teal-500 to-green-500",
    topics: ["Climate Change", "Global Warming", "Ozone Depletion", "International Treaties", "SDGs", "Biodiversity", "Conservation", "IUCN", "Environmental Laws", "Human Communities", "Environmental Movements", "Environmental Ethics"]
  },
  vedic: {
    name: "Vedic Mathematics",
    color: "from-amber-500 to-yellow-500",
    topics: ["Sutras", "Fast Addition", "Subtraction", "Multiplication", "Division", "Squares", "Cubes", "Algebra Tricks", "Geometry"]
  },
  speaking: {
    name: "Public Speaking",
    color: "from-indigo-500 to-blue-500",
    topics: ["Communication Basics", "Listening Skills", "Speech Writing", "Delivery", "Fear Handling", "Persuasion", "Leadership", "Body Language", "Group Discussion", "Mock Speech"]
  },
  ds: {
    name: "Data Science Course",
    color: "from-violet-500 to-purple-500",
    topics: ["Python Refresher", "Conda Environment", "Numpy", "Pandas", "Data Visualization", "SQL", "Probability", "Distributions & CLT", "Machine Learning", "Scikit-learn", "Deep Learning", "Neural Networks", "LLMs", "RAG AI Project", "Git", "Google Colab", "AI Tools", "Capstone Projects"]
  }
};

const generateStudyPlan = () => {
  const plan = [];
  const coreSubjects = ['os', 'algebra', 'stats', 'dav'];
  const lightSubjects = ['evs', 'vedic', 'speaking'];
  
  let coreIndex = 0;
  let lightIndex = 0;
  let dsTopicIndex = 0;
  
  const subjectTopicIndices = {};
  Object.keys(SUBJECTS).forEach(key => {
    subjectTopicIndices[key] = 0;
  });
  
  for (let day = 1; day <= 90; day++) {
    const coreSubject = coreSubjects[coreIndex % coreSubjects.length];
    const lightSubject = lightSubjects[lightIndex % lightSubjects.length];
    
    const coreTopic = SUBJECTS[coreSubject].topics[subjectTopicIndices[coreSubject] % SUBJECTS[coreSubject].topics.length];
    const dsTopic = SUBJECTS.ds.topics[dsTopicIndex % SUBJECTS.ds.topics.length];
    const lightTopic = SUBJECTS[lightSubject].topics[subjectTopicIndices[lightSubject] % SUBJECTS[lightSubject].topics.length];
    
    plan.push({
      day,
      subjects: [
        { id: coreSubject, topic: coreTopic },
        { id: 'ds', topic: dsTopic },
        { id: lightSubject, topic: lightTopic }
      ]
    });
    
    subjectTopicIndices[coreSubject]++;
    subjectTopicIndices[lightSubject]++;
    dsTopicIndex++;
    
    coreIndex++;
    lightIndex++;
  }
  
  return plan;
};

const AcademicDashboard = () => {
  const [currentView, setCurrentView] = useState('dashboard');
  const [topicStatus, setTopicStatus] = useState(() => {
    const saved = localStorage.getItem('topicStatus');
    return saved ? JSON.parse(saved) : {};
  });
  const [studyPlan] = useState(() => {
    const saved = localStorage.getItem('studyPlan');
    return saved ? JSON.parse(saved) : generateStudyPlan();
  });
  const [currentDay, setCurrentDay] = useState(() => {
    const saved = localStorage.getItem('currentDay');
    return saved ? parseInt(saved) : 1;
  });
  const [streak, setStreak] = useState(() => {
    const saved = localStorage.getItem('streak');
    return saved ? JSON.parse(saved) : { count: 0, lastStudied: null };
  });
  const [todayStudied, setTodayStudied] = useState(false);

  useEffect(() => {
    localStorage.setItem('topicStatus', JSON.stringify(topicStatus));
  }, [topicStatus]);

  useEffect(() => {
    localStorage.setItem('studyPlan', JSON.stringify(studyPlan));
  }, [studyPlan]);

  useEffect(() => {
    localStorage.setItem('currentDay', currentDay.toString());
  }, [currentDay]);

  useEffect(() => {
    localStorage.setItem('streak', JSON.stringify(streak));
  }, [streak]);

  const toggleTopic = (subjectId, topic) => {
    const key = `${subjectId}-${topic}`;
    setTopicStatus(prev => ({
      ...prev,
      [key]: prev[key] === 'completed' ? 'not-started' : 'completed'
    }));
  };

  const markTodayStudied = () => {
    const today = new Date().toDateString();
    if (streak.lastStudied === today) return;
    
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    const newCount = streak.lastStudied === yesterday ? streak.count + 1 : 1;
    
    setStreak({ count: newCount, lastStudied: today });
    setTodayStudied(true);
  };

  const getSubjectProgress = (subjectId) => {
    const topics = SUBJECTS[subjectId].topics;
    const completed = topics.filter(topic => 
      topicStatus[`${subjectId}-${topic}`] === 'completed'
    ).length;
    return Math.round((completed / topics.length) * 100);
  };

  const getTotalProgress = () => {
    let total = 0;
    let completed = 0;
    Object.keys(SUBJECTS).forEach(subjectId => {
      const topics = SUBJECTS[subjectId].topics;
      total += topics.length;
      completed += topics.filter(topic => 
        topicStatus[`${subjectId}-${topic}`] === 'completed'
      ).length;
    });
    return Math.round((completed / total) * 100);
  };

  const todaysPlan = studyPlan[currentDay - 1];

  const ProgressRing = ({ progress, size = 120 }) => {
    const radius = (size - 20) / 2;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (progress / 100) * circumference;
    
    return (
      <svg width={size} height={size} className="transform -rotate-90">
        <circle cx={size/2} cy={size/2} r={radius} stroke="#1f2937" strokeWidth="10" fill="none" />
        <circle cx={size/2} cy={size/2} r={radius} stroke="url(#gradient)" strokeWidth="10" fill="none"
          strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round" />
        <defs>
          <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8b5cf6" />
            <stop offset="100%" stopColor="#ec4899" />
          </linearGradient>
        </defs>
      </svg>
    );
  };

  const DashboardView = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-purple-900/50 to-pink-900/50 rounded-xl p-6 border border-purple-500/20">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-200">Overall Progress</h3>
            <Target className="text-purple-400" size={24} />
          </div>
          <div className="flex items-center justify-center">
            <div className="relative">
              <ProgressRing progress={getTotalProgress()} />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-3xl font-bold text-white">{getTotalProgress()}%</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-900/50 to-red-900/50 rounded-xl p-6 border border-orange-500/20">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-200">Study Streak</h3>
            <Flame className="text-orange-400" size={24} />
          </div>
          <div className="text-center">
            <div className="text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-red-400">
              {streak.count}
            </div>
            <p className="text-gray-400 mt-2">days in a row</p>
            {!todayStudied && (
              <button onClick={markTodayStudied} className="mt-4 px-4 py-2 bg-orange-500 hover:bg-orange-600 rounded-lg text-white text-sm font-medium transition">
                Mark Today Complete
              </button>
            )}
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-900/50 to-cyan-900/50 rounded-xl p-6 border border-blue-500/20">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-200">Days Remaining</h3>
            <Calendar className="text-blue-400" size={24} />
          </div>
          <div className="text-center">
            <div className="text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">
              {90 - currentDay + 1}
            </div>
            <p className="text-gray-400 mt-2">of 90 days</p>
            <div className="mt-4 w-full bg-gray-700 rounded-full h-2">
              <div className="bg-gradient-to-r from-blue-500 to-cyan-500 h-2 rounded-full transition-all" 
                style={{ width: `${(currentDay / 90) * 100}%` }} />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
        <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
          <BookOpen className="text-purple-400" size={28} />
          Today's Study Plan - Day {currentDay}
        </h2>
        <div className="grid gap-4">
          {todaysPlan?.subjects.map((item, idx) => {
            const subject = SUBJECTS[item.id];
            const isCompleted = topicStatus[`${item.id}-${item.topic}`] === 'completed';
            return (
              <div key={idx} className={`bg-gradient-to-r ${subject.color} bg-opacity-10 rounded-lg p-4 border border-gray-700 hover:border-gray-600 transition cursor-pointer`}
                onClick={() => toggleTopic(item.id, item.topic)}>
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${isCompleted ? 'bg-green-500 border-green-500' : 'border-gray-500'}`}>
                        {isCompleted && <Check size={16} className="text-white" />}
                      </div>
                      <div>
                        <p className="text-sm text-gray-400">{subject.name}</p>
                        <p className="text-lg font-semibold text-white">{item.topic}</p>
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="text-gray-500" size={20} />
                </div>
              </div>
            );
          })}
        </div>
        <div className="flex gap-4 mt-6">
          <button onClick={() => setCurrentDay(Math.max(1, currentDay - 1))} 
            className="flex-1 px-4 py-3 bg-gray-700 hover:bg-gray-600 rounded-lg text-white font-medium transition">
            Previous Day
          </button>
          <button onClick={() => setCurrentDay(Math.min(90, currentDay + 1))} 
            className="flex-1 px-4 py-3 bg-purple-600 hover:bg-purple-700 rounded-lg text-white font-medium transition">
            Next Day
          </button>
        </div>
      </div>

      <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
        <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
          <TrendingUp className="text-green-400" size={28} />
          Subject Progress
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Object.entries(SUBJECTS).map(([id, subject]) => {
            const progress = getSubjectProgress(id);
            return (
              <div key={id} className="bg-gray-900/50 rounded-lg p-4 border border-gray-700">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-white">{subject.name}</h3>
                  <span className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r" 
                    style={{ backgroundImage: `linear-gradient(to right, var(--tw-gradient-stops))` }}
                    className={`bg-gradient-to-r ${subject.color} bg-clip-text text-transparent`}>
                    {progress}%
                  </span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div className={`bg-gradient-to-r ${subject.color} h-2 rounded-full transition-all`} 
                    style={{ width: `${progress}%` }} />
                </div>
                <p className="text-xs text-gray-400 mt-2">
                  {subject.topics.filter(t => topicStatus[`${id}-${t}`] === 'completed').length} / {subject.topics.length} topics
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  const TopicsView = () => (
    <div className="space-y-6">
      {Object.entries(SUBJECTS).map(([id, subject]) => (
        <div key={id} className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r" 
              className={`bg-gradient-to-r ${subject.color} bg-clip-text text-transparent`}>
              {subject.name}
            </h2>
            <span className="text-xl font-bold text-white">{getSubjectProgress(id)}%</span>
          </div>
          <div className="grid gap-2">
            {subject.topics.map((topic, idx) => {
              const isCompleted = topicStatus[`${id}-${topic}`] === 'completed';
              return (
                <div key={idx} className="flex items-center gap-3 p-3 bg-gray-900/50 rounded-lg hover:bg-gray-900 transition cursor-pointer"
                  onClick={() => toggleTopic(id, topic)}>
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${isCompleted ? 'bg-green-500 border-green-500' : 'border-gray-500'}`}>
                    {isCompleted && <Check size={14} className="text-white" />}
                  </div>
                  <span className={`text-sm ${isCompleted ? 'text-gray-400 line-through' : 'text-gray-200'}`}>
                    {topic}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );

  const PlannerView = () => (
    <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
      <h2 className="text-2xl font-bold text-white mb-6">90-Day Study Planner</h2>
      <div className="space-y-3 max-h-[600px] overflow-y-auto">
        {studyPlan.map((dayPlan) => {
          const isToday = dayPlan.day === currentDay;
          return (
            <div key={dayPlan.day} className={`p-4 rounded-lg border transition ${isToday ? 'bg-purple-900/30 border-purple-500' : 'bg-gray-900/50 border-gray-700'}`}>
              <div className="flex items-center gap-4">
                <div className={`text-lg font-bold px-3 py-1 rounded ${isToday ? 'bg-purple-600 text-white' : 'bg-gray-700 text-gray-300'}`}>
                  Day {dayPlan.day}
                </div>
                <div className="flex-1 grid gap-2">
                  {dayPlan.subjects.map((item, idx) => {
                    const subject = SUBJECTS[item.id];
                    const isCompleted = topicStatus[`${item.id}-${item.topic}`] === 'completed';
                    return (
                      <div key={idx} className="flex items-center gap-2">
                        <Circle size={8} className={`${isCompleted ? 'text-green-500 fill-green-500' : 'text-gray-500'}`} />
                        <span className="text-sm text-gray-400">{subject.name}:</span>
                        <span className={`text-sm font-medium ${isCompleted ? 'text-green-400' : 'text-white'}`}>{item.topic}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <div className="flex">
        <div className="w-64 bg-gray-900 border-r border-gray-800 min-h-screen p-6 flex flex-col">
          <div className="mb-8">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              Study Command
            </h1>
            <p className="text-xs text-gray-500 mt-1">Academic OS</p>
          </div>
          
          <nav className="space-y-2 flex-1">
            <button onClick={() => setCurrentView('dashboard')} 
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${currentView === 'dashboard' ? 'bg-purple-600 text-white' : 'text-gray-400 hover:bg-gray-800'}`}>
              <Target size={20} />
              <span>Dashboard</span>
            </button>
            <button onClick={() => setCurrentView('topics')} 
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${currentView === 'topics' ? 'bg-purple-600 text-white' : 'text-gray-400 hover:bg-gray-800'}`}>
              <BookOpen size={20} />
              <span>All Topics</span>
            </button>
            <button onClick={() => setCurrentView('planner')} 
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${currentView === 'planner' ? 'bg-purple-600 text-white' : 'text-gray-400 hover:bg-gray-800'}`}>
              <Calendar size={20} />
              <span>90-Day Plan</span>
            </button>
          </nav>

          <div className="mt-auto pt-6 border-t border-gray-800">
            <div className="text-xs text-gray-500 text-center">
              Exam in {90 - currentDay + 1} days
            </div>
          </div>
        </div>

        <div className="flex-1 p-8 overflow-y-auto max-h-screen">
          {currentView === 'dashboard' && <DashboardView />}
          {currentView === 'topics' && <TopicsView />}
          {currentView === 'planner' && <PlannerView />}
        </div>
      </div>
    </div>
  );
};

export default AcademicDashboard;