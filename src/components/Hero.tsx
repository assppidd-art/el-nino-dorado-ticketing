import { useState, useEffect } from 'react';
import { Calendar, Clock, MapPin, Sparkles, Ticket, Star, Loader2, ShieldCheck } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import { type ZoneRow, PREVENTA_PRICE, TAQUILLA_NOTE } from '@/types';
import Countdown from '@/components/Countdown';

interface HeroProps { onBuyClick: () => void; }

export default function Hero({ onBuyClick }: HeroProps) {
  const [zones, setZones] = useState<ZoneRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchZones() {
      const { data, error: fetchError } = await supabase
        .from('zones')
        .select('*')
        .order('name');

      if (fetchError) {
        setError('No se pudo cargar la disponibilidad.');
        setLoading(false);
        return;
      }
      setZones(data || []);
      setLoading(false);
    }
    fetchZones();
  }, []);

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-night-sky pt-16">
      <div className="absolute inset-0 opacity-30 bg-cover bg-center" style={{ backgroundImage: 'url(https://images.pexels.com/photos/4135374/pexels-photo-4135374.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2)' }} aria-hidden="true" />
      <div className="absolute inset-0 bg-gradient-to-b from-midnight-950/60 via-midnight-950/70 to-midnight-950" aria-hidden="true" />

      <div className="relative z-10 mx-auto max-w-4xl px-6 py-20 text-center">
        <div className="mb-6 flex justify-center animate-fade-in">
          <span className="inline-flex items-center gap-2 rounded-full glass px-5 py-2 font-body text-sm text-gold-200"><Sparkles className="h-4 w-4 animate-twinkle" /> Obra de Teatro Infantil</span>
        </div>
        <h1 className="font-display text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-extrabold leading-tight animate-fade-in-up"><span className="text-shimmer">El Niño Dorado</span></h1>
        <p className="mx-auto mt-6 max-w-2xl font-body text-lg sm:text-xl text-midnight-100 leading-relaxed animate-fade-in-up" style={{ animationDelay: '0.15s' }}>Una aventura mágica bajo las estrellas, donde la imaginación cobra vida y cada niño descubre el brillo que lleva dentro.</p>

        <div className="mt-10 animate-fade-in-up flex flex-col items-center gap-4" style={{ animationDelay: '0.3s' }}>
          <button onClick={onBuyClick} className="group inline-flex items-center gap-3 rounded-2xl gold-gradient px-8 py-4 sm:px-12 sm:py-5 font-display text-lg sm:text-xl font-bold text-midnight-900 shadow-xl shadow-gold-500/30 transition-all hover:scale-105 hover:shadow-2xl hover:shadow-gold-500/50 animate-glow-pulse">
            <Ticket className="h-6 w-6 transition-transform group-hover:rotate-12" /> ¡Comprar Entradas en Preventa!
          </button>
          
          <a href="https://www.teatrex.com.ve/wp/" target="_blank" rel="noopener noreferrer" className="font-body text-sm text-midnight-200 hover:text-gold-300 transition-colors underline decoration-gold-500/30 underline-offset-4">
            ¿Prefieres comprar en taquilla o precio regular? Visita Teatrex aquí.
          </a>
        </div>

        <div className="mt-8 animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
          <Countdown />
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3 animate-fade-in-up" style={{ animationDelay: '0.5s' }}>
          <InfoCard icon={Calendar} title="Fechas" lines={['Sábado 23 de Enero', 'Domingo 24 de Enero']} />
          <InfoCard icon={Clock} title="Hora" lines={['4:00 PM']} />
          {/* AQUI LE AGREGAMOS EL ENLACE A LA TARJETA DE LUGAR */}
          <InfoCard 
            icon={MapPin} 
            title="Lugar" 
            lines={['Teatrex El Bosque']} 
            href="https://maps.google.com/?q=Teatrex+El+Bosque" 
          />
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 max-w-xl mx-auto animate-fade-in-up" style={{ animationDelay: '0.6s' }}>
          {loading ? (
            <div className="sm:col-span-2 flex items-center justify-center gap-2 py-4"><Loader2 className="h-5 w-5 text-gold-300 animate-spin" /><span className="font-body text-sm text-midnight-200">Cargando disponibilidad...</span></div>
          ) : error ? (
            <div className="sm:col-span-2 py-4"><p className="font-body text-sm text-red-300">{error}</p></div>
          ) : (
            zones.map((zone) => (
              <div key={zone.id} className="rounded-2xl glass-card p-4 text-left">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-display text-base font-semibold text-gold-200">{zone.name}</span>
                </div>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  <div className="bg-midnight-900/50 p-2 rounded-lg">
                    <p className="text-[10px] text-midnight-400 uppercase">Sábado</p>
                    <p className="text-sm font-bold text-gold-300">{zone.available_sat} disp.</p>
                  </div>
                  <div className="bg-midnight-900/50 p-2 rounded-lg">
                    <p className="text-[10px] text-midnight-400 uppercase">Domingo</p>
                    <p className="text-sm font-bold text-gold-300">{zone.available_sun} disp.</p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="mx-auto mt-8 max-w-xl rounded-2xl glass-card p-5 animate-fade-in-up" style={{ animationDelay: '0.7s' }}>
          <div className="flex flex-col items-center gap-2 sm:flex-row sm:justify-center sm:gap-4">
            <div className="flex items-center gap-2"><Star className="h-5 w-5 fill-gold-400 text-gold-400" /><span className="font-display text-lg font-bold text-gold-200">Precio Preventa: {PREVENTA_PRICE.toLocaleString('es-VE')} Bs.</span></div>
            <span className="font-body text-sm text-midnight-200">(Taquilla: {TAQUILLA_NOTE})</span>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto animate-fade-in-up" style={{ animationDelay: '0.8s' }}>
          <div className="glass-card p-4 rounded-xl flex items-center gap-3">
            <div className="bg-gold-500/20 p-2 rounded-full text-gold-300"><Star className="h-5 w-5" /></div>
            <div className="text-left">
              <p className="font-bold text-gold-100 text-sm">Precio Especial</p>
              <p className="text-xs text-midnight-300">Ahorra comprando antes del evento.</p>
            </div>
          </div>
          <div className="glass-card p-4 rounded-xl flex items-center gap-3">
            <div className="bg-gold-500/20 p-2 rounded-full text-gold-300"><Ticket className="h-5 w-5" /></div>
            <div className="text-left">
              <p className="font-bold text-gold-100 text-sm">Asiento Garantizado</p>
              <p className="text-xs text-midnight-300">Asegura tu lugar en la función.</p>
            </div>
          </div>
          <div className="glass-card p-4 rounded-xl flex items-center gap-3">
            <div className="bg-gold-500/20 p-2 rounded-full text-gold-300"><ShieldCheck className="h-5 w-5" /></div>
            <div className="text-left">
              <p className="font-bold text-gold-100 text-sm">QR Inmediato</p>
              <p className="text-xs text-midnight-300">Recíbelo por WhatsApp al aprobar.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// EL COMPONENTE INFOCARD AHORA ACEPTA UN ENLACE (href) OPCIONAL
function InfoCard({ icon: Icon, title, lines, href }: { icon: typeof Calendar; title: string; lines: string[]; href?: string; }) {
  const cardContent = (
    <div className="rounded-2xl glass-card p-5 text-center transition-all hover:border-gold-400/30 hover:shadow-lg hover:shadow-gold-500/10 h-full flex flex-col justify-center">
      <div className="mb-2 flex justify-center"><div className="flex h-10 w-10 items-center justify-center rounded-full bg-gold-500/15"><Icon className="h-5 w-5 text-gold-300" /></div></div>
      <p className="font-display text-sm font-semibold text-gold-200">{title}</p>
      {lines.map((line, i) => <p key={i} className="font-body text-sm text-midnight-100">{line}</p>)}
      
      {/* Si tiene enlace, muestra el aviso de "Haz clic" */}
      {href && <span className="text-[10px] text-gold-400 mt-2 block font-semibold">Haz clic para ver el mapa</span>}
    </div>
  );

  // Si le pasamos un enlace, lo envolvemos en un <a>
  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className="block h-full transition-transform hover:scale-105 cursor-pointer">
        {cardContent}
      </a>
    );
  }

  // Si no tiene enlace (como Fecha y Hora), se devuelve normal
  return cardContent;
}