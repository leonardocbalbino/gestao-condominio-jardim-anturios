import React from 'react';
import { Helmet } from 'react-helmet';
import { motion, AnimatePresence } from 'framer-motion';
import LoginPage from '@/components/LoginPage';
import AdminDashboard from '@/components/AdminDashboard';
import ResidentPortal from '@/components/ResidentPortal';
import { Users, Shield } from 'lucide-react';
import Logo from '@/components/Logo';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import WelcomeScreen from '@/components/WelcomeScreen';
function App() {
  const {
    user,
    session,
    signOut
  } = useAuth();
  const [userType, setUserType] = React.useState(null);
  React.useEffect(() => {
    if (user && session) {
      setUserType('admin');
    } else {
      setUserType(null);
    }
  }, [user, session]);
  const handleSetUserType = type => {
    setUserType(type);
  };
  const handleLogout = async () => {
    await signOut();
    setUserType(null);
  };
  const renderContent = () => {
    if (userType === 'admin' && user) {
      return <AdminDashboard onLogout={handleLogout} />;
    }
    if (userType === 'resident') {
      return <ResidentPortal onBack={() => setUserType(null)} />;
    }
    if (userType === 'admin' && !user) {
      return <LoginPage onBack={() => setUserType(null)} />;
    }
    return <WelcomeScreen onSelectRole={handleSetUserType} />;
  };
  return <div className="flex flex-col min-h-screen">
      <Helmet>
        <title>Sistema de Gestão de Condomínio</title>
        <meta name="description" content="Plataforma completa para gestão e comunicação entre síndico e moradores do condomínio" />
        <meta property="og:title" content="Sistema de Gestão de Condomínio" />
        <meta property="og:description" content="Plataforma completa para gestão e comunicação entre síndico e moradores do condomínio" />
      </Helmet>
      
      <main className="flex-grow">
        <AnimatePresence mode="wait">
          {renderContent()}
        </AnimatePresence>
      </main>

      <footer className="w-full py-4 text-center text-sm text-gray-600 bg-white/50 backdrop-blur-lg border-t border-white/30 mt-8">
        Desenvolvido por{' '}
        <a href="http://icoddevelopers.com.br/" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline font-semibold">
          iCod Developers
        </a>{' '}
      </footer>
    </div>;
}
export default App;