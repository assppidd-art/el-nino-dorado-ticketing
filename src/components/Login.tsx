import { useState } from 'react';
import { Star, Lock, Mail, ArrowLeft, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
// 👇 1. IMPORTAMOS CLOUDFLARE TURNSTILE
import Turnstile from 'react-turnstile';

interface LoginProps {
  onBack: () => void;
}

export default function Login({ onBack }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  
  // 👇 2. ESTADO PARA GUARDAR EL TOKEN DEL CAPTCHA
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validamos que el CAPTCHA se haya completado
    if (!captchaToken) {
      setError('Por favor, completa la verificación de seguridad (CAPTCHA).');
      return;
    }

    setLoading(true);

    // Limpiamos los datos para evitar errores por espacios en blanco
    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password: cleanPassword,
      options: {
        // 👇 3. LE PASAMOS EL TOKEN A SUPABASE
        captchaToken: captchaToken,
      },
    });

    if (signInError) {
      console.error('Error de login:', signInError);
      // Si el error es por el CAPTCHA, mostramos un mensaje específico
      if (signInError.message.includes('captcha')) {
         setError('Verificación de seguridad fallida o expirada. Intenta de nuevo.');
         // Reseteamos el token para que se vuelva a validar
         setCaptchaToken(null); 
      } else {
         setError('Correo o contraseña incorrectos. Verifica tus credenciales.');
      }
      setLoading(false);
      return;
    }

    setLoading(false);
    // No manual navigation needed — onAuthStateChange fires SIGNED_IN,
    // which updates the session in App.tsx and triggers the derived redirect to /admin.
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-night-sky px-6 pt-20">
      <div className="relative z-10 w-full max-w-md">
        <button
          onClick={onBack}
          className="mb-6 inline-flex items-center gap-2 font-body text-sm text-midnight-200 transition-colors hover:text-gold-200"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver al inicio
        </button>

        <div className="rounded-3xl glass-card p-8 animate-slide-down">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gold-500/15">
              <Lock className="h-8 w-8 text-gold-300" />
            </div>
            <h2 className="font-display text-2xl font-bold text-gold-200">
              Panel de Administración
            </h2>
            <p className="mt-2 font-body text-sm text-midnight-200">
              Inicia sesión para gestionar las reservas.
            </p>
          </div>

          {error && (
            <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 animate-fade-in">
              <AlertCircle className="h-5 w-5 flex-shrink-0 text-red-400 mt-0.5" />
              <p className="font-body text-sm text-red-300">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 flex items-center gap-1.5 font-body text-sm font-medium text-midnight-100">
                <Mail className="h-4 w-4 text-gold-300/70" />
                Correo electrónico
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@elninodorado.com"
                className="w-full rounded-xl border border-midnight-600/50 bg-midnight-800/50 px-4 py-3 font-body text-sm text-midnight-50 placeholder:text-midnight-400 transition-all focus:border-gold-400/60 focus:outline-none focus:ring-2 focus:ring-gold-400/20"
              />
            </div>

            <div>
              <label className="mb-2 flex items-center gap-1.5 font-body text-sm font-medium text-midnight-100">
                <Lock className="h-4 w-4 text-gold-300/70" />
                Contraseña
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-midnight-600/50 bg-midnight-800/50 px-4 py-3 pr-11 font-body text-sm text-midnight-50 placeholder:text-midnight-400 transition-all focus:border-gold-400/60 focus:outline-none focus:ring-2 focus:ring-gold-400/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-midnight-400 transition-colors hover:text-gold-300"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            {/* 👇 4. WIDGET DEL CAPTCHA DE CLOUDFLARE */}
            <div className="flex justify-center my-4">
              <Turnstile
                sitekey="0x4AAAAAAAGX3d-jZiTKVcjMz" // ⚠️ REEMPLAZA ESTO CON TU SITE KEY REAL
                onVerify={(token) => setCaptchaToken(token)}
                onExpire={() => setCaptchaToken(null)}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl gold-gradient px-6 py-3.5 font-display text-base font-bold text-midnight-900 shadow-lg shadow-gold-500/30 transition-all hover:scale-[1.02] hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100"
            >
              {loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
            </button>
          </form>
        </div>

        <div className="mt-6 flex items-center justify-center gap-2">
          <Star className="h-4 w-4 fill-gold-400/50 text-gold-400/50" />
          <span className="font-body text-xs text-midnight-400">
            El Niño Dorado · Teatrex El Bosque
          </span>
          <Star className="h-4 w-4 fill-gold-400/50 text-gold-400/50" />
        </div>
      </div>
    </div>
  );
}