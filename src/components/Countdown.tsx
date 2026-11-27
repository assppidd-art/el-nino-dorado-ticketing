import { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

export default function Countdown() {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    // Fecha objetivo: 10 de Enero de 2027 a las 00:00:00
    const targetDate = new Date('2027-01-10T00:00:00').getTime();

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const distance = targetDate - now;

      if (distance < 0) {
        clearInterval(interval);
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      } else {
        setTimeLeft({
          days: Math.floor(distance / (1000 * 60 * 60 * 24)),
          hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((distance % (1000 * 60)) / 1000),
        });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center p-6 bg-gradient-to-r from-gold-900/20 via-gold-500/10 to-gold-900/20 rounded-2xl border border-gold-500/30 my-8 mx-auto max-w-2xl animate-fade-in-up">
      <div className="flex items-center gap-2 text-gold-300 mb-3">
        <Clock className="h-5 w-5 animate-pulse" />
        <p className="font-display font-bold uppercase tracking-wider text-sm">La preventa termina pronto</p>
      </div>
      <div className="flex gap-4 text-center">
        <div className="bg-midnight-900/80 rounded-xl p-3 min-w-[70px] border border-midnight-700">
          <span className="block font-display text-2xl sm:text-3xl font-bold text-gold-200">{timeLeft.days}</span>
          <span className="text-xs text-midnight-300 uppercase">Días</span>
        </div>
        <div className="bg-midnight-900/80 rounded-xl p-3 min-w-[70px] border border-midnight-700">
          <span className="block font-display text-2xl sm:text-3xl font-bold text-gold-200">{timeLeft.hours}</span>
          <span className="text-xs text-midnight-300 uppercase">Horas</span>
        </div>
        <div className="bg-midnight-900/80 rounded-xl p-3 min-w-[70px] border border-midnight-700">
          <span className="block font-display text-2xl sm:text-3xl font-bold text-gold-200">{timeLeft.minutes}</span>
          <span className="text-xs text-midnight-300 uppercase">Min</span>
        </div>
        <div className="bg-midnight-900/80 rounded-xl p-3 min-w-[70px] border border-midnight-700">
          <span className="block font-display text-2xl sm:text-3xl font-bold text-gold-200">{timeLeft.seconds}</span>
          <span className="text-xs text-midnight-300 uppercase">Seg</span>
        </div>
      </div>
    </div>
  );
}