import { useState, useEffect } from 'react';
import type { Session } from '@supabase/supabase-js';
import { Loader2 } from 'lucide-react';
import StarField from '@/components/StarField';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import SocialSection from '@/components/SocialSection';
import WhatsAppButton from '@/components/WhatsAppButton';
import TicketForm from '@/components/TicketForm';
import AdminPanel from '@/components/AdminPanel';
import Login from '@/components/Login';
import Scanner from '@/components/Scanner';
import MiReserva from '@/components/MiReserva';
import FAQ from '@/components/FAQ';
import AboutSection from '@/components/AboutSection';
import HowToBuy from "@/components/HowToBuy"
import ChatBot from "@/components/ChatBot"

import { supabase } from '@/lib/supabaseClient';

type Page = 'home' | 'tickets' | 'admin' | 'login' | 'scanner' | 'mi-reserva';

function App() {
  const [page, setPage] = useState<Page>('home');
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthReady(true);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  // 🛡️ LÓGICA DE SEGURIDAD: Cerrar sesión por inactividad (20 minutos)
  useEffect(() => {
    if (!session) return;

    let timeoutId: ReturnType<typeof setTimeout>;

    const resetTimer = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        supabase.auth.signOut();
        alert('Por razones de seguridad, tu sesión se ha cerrado automáticamente tras 20 minutos de inactividad.');
      }, 1200000); 
    };

    const activityEvents = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'];

    resetTimer();

    activityEvents.forEach(event => {
      window.addEventListener(event, resetTimer);
    });

    return () => {
      clearTimeout(timeoutId);
      activityEvents.forEach(event => {
        window.removeEventListener(event, resetTimer);
      });
    };
  }, [session]);

  // Redirecciones automáticas por sesión
  useEffect(() => {
    if (!authReady) return;
    if (session && page === 'login') {
      setPage('admin');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    if (!session && (page === 'admin' || page === 'scanner')) {
      setPage('login');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [authReady, session, page]);

  const navigate = (p: 'home' | 'admin' | 'mi-reserva') => {
    if (p === 'admin' && !session) {
      setPage('login');
    } else {
      setPage(p);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToTickets = () => {
    setPage('tickets');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-midnight-950 flex items-center justify-center">
        <StarField />
        <div className="relative z-10 flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 text-gold-300 animate-spin" />
          <p className="font-body text-sm text-midnight-200">Cargando...</p>
        </div>
      </div>
    );
  }

  const currentHeaderPage = (page === 'admin' || page === 'mi-reserva') ? page : 'home';

  return (
    <div className="min-h-screen bg-midnight-950">
      <StarField />
      
      {page !== 'scanner' && (
        <>
          <Header onNavigate={navigate} currentPage={currentHeaderPage} />
          {/* El botón de WhatsApp solo se muestra si NO estamos en el admin ni en el escáner */}
          {page !== 'admin' && page !== 'scanner' && <WhatsAppButton />}
        </>
      )}

      {page === 'home' && (
        <>
          <Hero onBuyClick={scrollToTickets} />
          <HowToBuy /> 
          <AboutSection />
          <FAQ />
          <SocialSection />
        </>
      )}

      {page === 'tickets' && <TicketForm onBack={() => navigate('home')} />}

      {page === 'login' && <Login onBack={() => navigate('home')} />}

      {page === 'mi-reserva' && <MiReserva onBack={() => navigate('home')} />}

      {page === 'admin' && session && (
        <AdminPanel 
          onLogout={handleLogout} 
          onNavigateToScanner={() => setPage('scanner')} 
        />
      )}

      {page === 'scanner' && session && (
        <Scanner onBack={() => setPage('admin')} />
      )}

      {/* 👇 El ChatBot SOLO se muestra si NO estamos en admin, scanner o login */}
      {page !== 'admin' && page !== 'scanner' && page !== 'login' && (
        <ChatBot />
      )}
      
    </div>
  );
}

export default App;