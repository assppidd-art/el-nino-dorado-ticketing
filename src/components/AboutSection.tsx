import { BookOpen, Users, Settings, Info, Sparkles } from 'lucide-react';

export default function AboutSection() {
  return (
    <section className="relative py-20 bg-midnight-950 overflow-hidden">
      <div className="mx-auto max-w-5xl px-6">
        
        {/* 1. SINOPSIS */}
        <div className="grid md:grid-cols-2 gap-10 items-center mb-24">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold-500/10 text-gold-300 text-sm font-semibold mb-4">
              <BookOpen className="h-4 w-4" /> La Historia
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-gold-200 mb-4">
              Un viaje para despertar la imaginación
            </h2>
            <p className="text-midnight-100 leading-relaxed mb-4 text-justify">
              Tras sufrir un aterrizaje forzoso en el desierto, un aviador estresado conoce al Niño Dorado, un inocente visitante de la estrella A08 que busca salvar su planeta y a su Bella Tulipán. 
            </p>
            <p className="text-midnight-200 leading-relaxed text-justify">
              Juntos, en una aventura guiada por un Zorro Cuentacuentos, intentarán despertar a una sociedad adulta atrapada en la tecnología y la automatización. A través de este viaje, el aviador logrará romper su coraza y reconectar con la magia de la imaginación.
            </p>
          </div>
          
          {/* Imagen de la obra */}
          <div className="relative h-80 sm:h-96 rounded-3xl overflow-hidden glass-card p-2 shadow-2xl shadow-gold-500/20 group">
             <img 
                src="https://burhugaferwbmkpnbwyp.supabase.co/storage/v1/object/public/recibos/recibos/galeria/WhatsApp%20Image%202026-11-04%20at%208.32.34%20PM.jpeg" 
                alt="Afiche de El Niño Dorado" 
                className="w-full h-full object-cover rounded-2xl transition-transform duration-700 group-hover:scale-105" 
             />
             <div className="absolute inset-0 bg-gradient-to-t from-midnight-950/80 via-transparent to-transparent rounded-2xl pointer-events-none"></div>
          </div>
        </div>

        {/* 2. FICHA ARTÍSTICA (ELENCO Y EQUIPO) */}
        <div className="mb-24">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold-500/10 text-gold-300 text-sm font-semibold mb-4">
              <Users className="h-4 w-4" /> Ficha Artística
            </div>
            <h2 className="font-display text-3xl font-bold text-gold-200">Detrás de la magia</h2>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            
            {/* Elenco */}
            <div className="glass-card p-6 rounded-2xl">
              <h3 className="text-xl font-display font-bold text-gold-200 mb-4 flex items-center gap-2 border-b border-midnight-600/50 pb-3">
                <Sparkles className="h-5 w-5 text-gold-400" /> Elenco
              </h3>
              <ul className="space-y-3">
                {[
                  { actor: 'Diego Castañeda', rol: 'Niño Dorado' },
                  { actor: 'José Ángel', rol: 'Zorro Cuentacuentos / Adulto 1' },
                  { actor: 'Valentina Rojas', rol: 'Bella Tulipán / Adulto 2' },
                  { actor: 'Yonnaise Sunielt', rol: 'Adulto 3' },
                  { actor: 'Isabella Alessandra', rol: 'Hija cabezona mayor' },
                  { actor: 'Sara Rodríguez', rol: 'Hija cabezona menor' },
                  { actor: 'Sebastián Mendoza', rol: 'Aviador (Niño)' },
                  { actor: 'Daniel Ferb', rol: 'Aviador' },
                ].map((item, i) => (
                  <li key={i} className="flex justify-between items-center text-sm border-b border-midnight-700/30 pb-2 last:border-0 last:pb-0">
                    <span className="text-midnight-100 font-semibold">{item.actor}</span>
                    <span className="text-midnight-400 text-right">{item.rol}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Equipo Técnico */}
            <div className="glass-card p-6 rounded-2xl">
              <h3 className="text-xl font-display font-bold text-gold-200 mb-4 flex items-center gap-2 border-b border-midnight-600/50 pb-3">
                <Settings className="h-5 w-5 text-gold-400" /> Equipo Técnico
              </h3>
              <ul className="space-y-3">
                {[
                  { persona: 'Dei D´Vila', rol: 'Vestuario y Maquillaje' },
                  { persona: 'Simón Mendoza', rol: 'Sonido' },
                  { persona: 'Víctor Alexandre Iglesias', rol: 'Diseño de Luces e Iluminación' },
                  { persona: 'José Briceño', rol: 'Diseño Sonoro y Música Original' },
                  { persona: 'Dulcimar Guarepe', rol: 'Coreografías' },
                  { persona: 'Grupo Teatral Octava Estrella', rol: 'Producción General y Escenografía' },
                  { persona: 'Sara Rodríguez', rol: 'Diseño y Desarrollo Web' },
                  { persona: 'Daniel Ferb', rol: 'Dramaturgia y Dirección General' },
                ].map((item, i) => (
                  <li key={i} className="flex justify-between items-center text-sm border-b border-midnight-700/30 pb-2 last:border-0 last:pb-0">
                    <span className="text-midnight-100 font-semibold">{item.persona}</span>
                    <span className="text-midnight-400 text-right max-w-[50%]">{item.rol}</span>
                  </li>
                ))}
              </ul>
            </div>

          </div>
        </div>

        {/* 3. CARACTERÍSTICAS DEL MONTAJE */}
        <div>
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold-500/10 text-gold-300 text-sm font-semibold mb-4">
              <Info className="h-4 w-4" /> Detalles
            </div>
            <h2 className="font-display text-3xl font-bold text-gold-200">Características del Montaje</h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="glass-card p-4 rounded-xl text-center">
              <p className="text-xs text-midnight-400 uppercase tracking-wider mb-1">Género</p>
              <p className="font-bold text-gold-100 text-sm">Comedia Infantil</p>
            </div>
            <div className="glass-card p-4 rounded-xl text-center">
              <p className="text-xs text-midnight-400 uppercase tracking-wider mb-1">Duración</p>
              <p className="font-bold text-gold-100 text-sm">1h 20min aprox.</p>
            </div>
            <div className="glass-card p-4 rounded-xl text-center">
              <p className="text-xs text-midnight-400 uppercase tracking-wider mb-1">Actos</p>
              <p className="font-bold text-gold-100 text-sm">1 Acto sin intermedio</p>
            </div>
            <div className="glass-card p-4 rounded-xl text-center">
              <p className="text-xs text-midnight-400 uppercase tracking-wider mb-1">Público</p>
              <p className="font-bold text-gold-100 text-sm">Mayores de 6 años</p>
            </div>
            <div className="glass-card p-4 rounded-xl text-center col-span-2">
              <p className="text-xs text-midnight-400 uppercase tracking-wider mb-1">Elenco</p>
              <p className="font-bold text-gold-100 text-sm">5 Actores y 3 Actrices</p>
            </div>
            <div className="glass-card p-4 rounded-xl text-center col-span-2">
              <p className="text-xs text-midnight-400 uppercase tracking-wider mb-1">Técnicos</p>
              <p className="font-bold text-gold-100 text-sm">Director, Asistente y Asistente Técnico</p>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}