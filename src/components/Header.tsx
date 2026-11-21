import { Star, Shield, Ticket } from 'lucide-react';

interface HeaderProps {
  // Agregamos 'mi-reserva' a los tipos permitidos
  onNavigate: (page: 'home' | 'admin' | 'mi-reserva') => void;
  currentPage: 'home' | 'admin' | 'mi-reserva';
}

export default function Header({ onNavigate, currentPage }: HeaderProps) {
  return (
    <header className="fixed top-0 left-0 right-0 z-40 glass">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex h-16 items-center justify-between">
          <button
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2 transition-transform hover:scale-105"
          >
            <Star className="h-7 w-7 fill-gold-400 text-gold-400 animate-twinkle" />
            <span className="font-display text-xl font-bold text-gold-300">
              El Niño Dorado
            </span>
          </button>

          <nav className="flex items-center gap-2">
            <button
              onClick={() => onNavigate('home')}
              className={`px-3 sm:px-4 py-2 rounded-xl font-body text-sm font-semibold transition-all ${
                currentPage === 'home'
                  ? 'bg-gold-500/20 text-gold-200'
                  : 'text-midnight-100 hover:text-gold-200 hover:bg-white/5'
              }`}
            >
              Inicio
            </button>
            
            {/* NUEVO BOTÓN: MI RESERVA */}
            <button
              onClick={() => onNavigate('mi-reserva')}
              className={`flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl font-body text-sm font-semibold transition-all ${
                currentPage === 'mi-reserva'
                  ? 'bg-gold-500/20 text-gold-200'
                  : 'text-midnight-100 hover:text-gold-200 hover:bg-white/5'
              }`}
            >
              <Ticket className="h-4 w-4" />
              <span className="hidden sm:inline">Mi Reserva</span>
            </button>

            <button
              onClick={() => onNavigate('admin')}
              className={`flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl font-body text-sm font-semibold transition-all ${
                currentPage === 'admin'
                  ? 'bg-gold-500/20 text-gold-200'
                  : 'text-midnight-100 hover:text-gold-200 hover:bg-white/5'
              }`}
            >
              <Shield className="h-4 w-4" />
              <span className="hidden sm:inline">Admin</span>
            </button>
          </nav>
        </div>
      </div>
    </header>
  );
}