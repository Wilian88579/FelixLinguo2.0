import React, { useState, useEffect } from 'react';
import { User, AppState, EnglishLevel, Lesson, Achievement } from './types';
import { RegisterForm } from './components/RegisterForm';
import { LoginForm } from './components/LoginForm';
import { LevelSelection } from './components/LevelSelection';
import { Dashboard } from './components/Dashboard';
import { LessonView } from './components/LessonView';
import { AdminPanel } from './components/AdminPanel';
import { GraduationView } from './components/GraduationView';
import { generateLesson } from './services/geminiService';
import { INITIAL_ACHIEVEMENTS, LEVEL_THRESHOLDS } from './constants';
import { 
  authenticateUser, 
  registerNewUser, 
  saveUserToDatabase, 
  getSavedSession, 
  saveSession, 
  clearSession,
  initializeUserDatabase 
} from './services/userManager';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(AppState.LOGIN);
  const [user, setUser] = useState<User | null>(null);
  const [currentLesson, setCurrentLesson] = useState<Lesson | null>(null);
  const [achievements, setAchievements] = useState<Achievement[]>(INITIAL_ACHIEVEMENTS);
  const [loading, setLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [prevLevel, setPrevLevel] = useState(1);

  // Inicializa o banco de dados e recupera a sessão ativa ao carregar o app
  useEffect(() => {
    initializeUserDatabase();
    const sessionUser = getSavedSession();
    if (sessionUser) {
      setUser(sessionUser);
      setPrevLevel(sessionUser.levelNumber || 1);
      setState(AppState.DASHBOARD);
    } else {
      setState(AppState.LOGIN);
    }
  }, []);

  /**
   * Processa a autenticação do usuário.
   * Consulta o arquivo de gestão de usuário e senha (services/userManager.ts).
   * Se os dados estiverem corretos, libera o acesso ao dashboard.
   * Se incorretos ou não encontrados, retorna e exibe "USUÁRIO NÃO ENCONTRARO!".
   */
  const handleLogin = (email: string, pass: string) => {
    const authResult = authenticateUser(email, pass);

    if (authResult.success && authResult.user) {
      setUser(authResult.user);
      setPrevLevel(authResult.user.levelNumber || 1);
      saveSession(authResult.user);
      setLoginError(null);
      setState(AppState.DASHBOARD);
      return { success: true };
    } else {
      const err = authResult.error || 'USUÁRIO NÃO ENCONTRARO!';
      setLoginError(err);
      return { success: false, error: err };
    }
  };

  /**
   * Registra um novo usuário no arquivo de gestão.
   */
  const handleRegister = (data: { 
    firstName: string; 
    lastName: string; 
    email: string; 
    phone: string; 
    password?: string 
  }) => {
    const result = registerNewUser(data);

    if (!result.success || !result.user) {
      alert(result.error || 'Erro ao registrar usuário.');
      return;
    }

    setUser(result.user);
    saveSession(result.user);
    setLoginError(null);
    setState(AppState.LEVEL_SELECTION);
  };

  const handleLevelSelect = (level: EnglishLevel) => {
    if (!user) return;
    
    const startLevel = LEVEL_THRESHOLDS.find(t => t.title === level)?.level || 1;
    const startXP = LEVEL_THRESHOLDS.find(t => t.title === level)?.minXP || 0;

    const updatedUser: User = { 
      ...user, 
      level, 
      levelNumber: startLevel,
      points: startXP
    };
    
    setUser(updatedUser);
    saveSession(updatedUser);
    saveUserToDatabase(updatedUser);
    startNewLesson(level);
  };

  const startNewLesson = async (level: EnglishLevel) => {
    setLoading(true);
    try {
      const lesson = await generateLesson(level);
      setCurrentLesson(lesson);
      setState(AppState.LESSON);
    } catch (error) {
      console.error("Failed to generate lesson:", error);
      alert("Erro ao carregar aula. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const handleFinishLesson = (correctAnswers: number) => {
    if (!user) return;

    const gemsEarned = correctAnswers * 5;
    const pointsEarned = correctAnswers * 15; 
    const newTotalPoints = user.points + pointsEarned;
    
    let newLevelNumber = user.levelNumber;
    let newTitle = user.level;

    for (const threshold of LEVEL_THRESHOLDS) {
      if (newTotalPoints >= threshold.minXP) {
        newLevelNumber = threshold.level;
        newTitle = threshold.title;
      }
    }

    const leveledUp = newLevelNumber > user.levelNumber;

    const updatedUser: User = {
      ...user,
      gems: user.gems + gemsEarned,
      points: newTotalPoints,
      completedLessons: user.completedLessons + 1,
      levelNumber: newLevelNumber,
      level: newTitle
    };

    const updatedAchievements = achievements.map(ach => {
      if (ach.id === '1' && updatedUser.completedLessons >= 1) return { ...ach, unlocked: true };
      if (ach.id === '2' && updatedUser.gems >= 100) return { ...ach, unlocked: true };
      if (ach.id === '3' && updatedUser.completedLessons >= 5) return { ...ach, unlocked: true };
      if (ach.id === '4' && updatedUser.points >= 1000) return { ...ach, unlocked: true };
      return ach;
    });

    setUser(updatedUser);
    setAchievements(updatedAchievements);
    saveSession(updatedUser);
    saveUserToDatabase(updatedUser);

    if (leveledUp) {
      setState(AppState.GRADUATION);
    } else {
      setState(AppState.DASHBOARD);
    }
  };

  const handleLogout = () => {
    clearSession();
    setUser(null);
    setLoginError(null);
    setState(AppState.LOGIN);
  };

  const isAdminUser = user?.isAdmin || user?.email.toLowerCase() === 'whrfreitas@gmail.com';

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
      {user && (state === AppState.DASHBOARD || state === AppState.LESSON || state === AppState.ADMIN || state === AppState.GRADUATION) && (
        <nav className="fixed top-0 left-0 right-0 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 z-50">
          <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
            <div className="flex items-center space-x-2 cursor-pointer" onClick={() => setState(AppState.DASHBOARD)}>
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center font-black text-white text-xl shadow-lg shadow-blue-900/40">F</div>
              <span className="text-xl font-extrabold text-white tracking-tight">FelixLinguo</span>
            </div>
            
            <div className="flex items-center space-x-4 sm:space-x-6">
              <div className="hidden md:flex items-center bg-slate-800 px-3 py-1 rounded-full border border-slate-700">
                <span className="text-xs font-bold text-slate-400 mr-2 uppercase tracking-widest">Nível {user.levelNumber}</span>
                <span className="text-sm font-black text-blue-400">{user.level}</span>
              </div>

              {isAdminUser && state !== AppState.LESSON && state !== AppState.GRADUATION && (
                <button 
                  onClick={() => setState(state === AppState.ADMIN ? AppState.DASHBOARD : AppState.ADMIN)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all border ${
                    state === AppState.ADMIN 
                      ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-900/40' 
                      : 'bg-slate-800 border-slate-700 text-blue-400 hover:text-white hover:border-slate-600'
                  }`}
                  title="Painel de Gestão e Administração"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                  <span className="hidden sm:inline">Gestão de Usuários</span>
                </button>
              )}
              
              <div className="flex items-center space-x-1">
                <span className="text-lg">💎</span>
                <span className="font-bold text-blue-400 text-sm sm:text-base">{user.gems}</span>
              </div>

              <button 
                onClick={handleLogout}
                className="p-2 text-slate-400 hover:text-red-400 transition-colors"
                title="Sair da conta"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </button>
            </div>
          </div>
        </nav>
      )}

      <main className={`w-full flex items-center justify-center ${state !== AppState.REGISTER && state !== AppState.LOGIN && state !== AppState.LEVEL_SELECTION ? 'pt-24 pb-8' : ''}`}>
        {loading && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[100] flex flex-col items-center justify-center space-y-4 animate-fadeIn">
            <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-blue-400 font-black text-xl animate-pulse uppercase tracking-[0.2em]">Sincronizando com Gemini...</p>
          </div>
        )}

        {state === AppState.LOGIN && (
          <LoginForm 
            onLogin={handleLogin} 
            onToggleRegister={() => {
              setLoginError(null);
              setState(AppState.REGISTER);
            }} 
            loginError={loginError}
            onClearError={() => setLoginError(null)}
          />
        )}
        
        {state === AppState.REGISTER && (
          <RegisterForm 
            onRegister={handleRegister} 
            onToggleLogin={() => {
              setLoginError(null);
              setState(AppState.LOGIN);
            }} 
          />
        )}
        
        {state === AppState.LEVEL_SELECTION && <LevelSelection onSelect={handleLevelSelect} />}
        {state === AppState.ADMIN && <AdminPanel />}
        {state === AppState.GRADUATION && user && <GraduationView user={user} onContinue={() => setState(AppState.DASHBOARD)} />}
        {state === AppState.DASHBOARD && user && (
          <Dashboard 
            user={user} 
            achievements={achievements} 
            onStartLesson={() => startNewLesson(user.level)} 
          />
        )}
        {state === AppState.LESSON && currentLesson && (
          <LessonView lesson={currentLesson} onFinish={handleFinishLesson} />
        )}
      </main>

      <div className="fixed top-0 left-0 w-full h-full pointer-events-none -z-10 overflow-hidden">
        <div className="absolute top-[10%] left-[5%] w-64 h-64 bg-blue-600/5 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-[10%] right-[5%] w-80 h-80 bg-indigo-600/5 blur-[120px] rounded-full"></div>
      </div>
    </div>
  );
};

export default App;
