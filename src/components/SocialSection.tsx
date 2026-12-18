import { Instagram, Facebook, Music2, Mail, Sparkles } from 'lucide-react';

export default function SocialSection() {
  const socials = [
    {
      name: 'Instagram',
      icon: Instagram,
      url: 'https://instagram.com/octavaestrella8',
      color: 'hover:text-pink-400 hover:border-pink-400/50 hover:bg-pink-500/10',
      label: '@octavaestrella8'
    },
    {
      name: 'TikTok',
      icon: Music2,
      url: 'https://www.tiktok.com/@octavaestrella8',
      color: 'hover:text-cyan-400 hover:border-cyan-400/50 hover:bg-cyan-500/10',
      label: '@octavaestrella8'
    },
    {
      name: 'Facebook',
      icon: Facebook,
      url: 'https://www.facebook.com/OctavaEstrellaOficial',
      color: 'hover:text-blue-400 hover:border-blue-400/50 hover:bg-blue-500/10',
      label: 'Octava Estrella'
    },
    {
      name: 'Correo',
      icon: Mail,
      // Se agregó "mailto:" para que abra la app de correo
      url: 'mailto:grupoteatraloctavaestrella@gmail.com', 
      color: 'hover:text-gold-300 hover:border-gold-400/50 hover:bg-gold-500/10',
      label: 'Escríbenos'
    },
    {
      name: 'Canal de WhatsApp',
      icon: WhatsApp,
      url: 'https://whatsapp.com/channel/0029Vaa0bgP002TCNxe8422l', 
      color: 'hover:text-gold-300 hover:border-gold-400/50 hover:bg-gold-500/10',
      label: 'Únete'
    }
  ];

  return (
    <section className="relative py-20 bg-midnight-950 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-midnight-800/20 via-midnight-950 to-midnight-950"></div>
      
      <div className="relative z-10 mx-auto max-w-5xl px-6">
        
        <div className="text-center mb-12">
          <div className="flex justify-center mb-4">
            <Sparkles className="h-8 w-8 text-gold-400 animate-twinkle" />
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-gold-200 mb-3">
            Sigue la magia
          </h2>
          <p className="font-body text-midnight-200 max-w-xl mx-auto">
            Únete a nuestras redes para ver los detrás de cámaras, avances de la obra y sorpresas especiales.
          </p>
        </div>

        {/* CAMBIO: Cambié lg:grid-cols-5 a lg:grid-cols-4 para que queden centrados */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
          {socials.map((social) => {
            const Icon = social.icon;
            return (
              <a
                key={social.name}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`group flex flex-col items-center justify-center gap-3 p-6 rounded-2xl glass-card border border-midnight-600/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${social.color}`}
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-midnight-800/80 group-hover:scale-110 transition-transform duration-300">
                  <Icon className="h-6 w-6 text-midnight-200 group-hover:text-inherit transition-colors" />
                </div>
                <div className="text-center">
                  <p className="font-display text-sm font-bold text-midnight-100 group-hover:text-inherit transition-colors">
                    {social.name}
                  </p>
                  <p className="font-body text-[10px] text-midnight-400 mt-1 group-hover:text-midnight-300 transition-colors break-all">
                    {social.label}
                  </p>
                </div>
              </a>
            );
          })}
        </div>

        <div className="mt-12 text-center">
          <p className="font-body text-xs text-midnight-400">
            Etiquétanos en tus fotos con <span className="font-bold text-gold-300">#ElNiñoDorado</span>
          </p>
        </div>

      </div>
    </section>
  );
}