import { Instagram, Facebook, Music2, Mail, Sparkles } from 'lucide-react';

function WhatsAppIcon({ className = 'h-6 w-6' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
      <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
    </svg>
  );
}

export default function SocialSection() {
  const socials = [
    {
      name: 'Instagram',
      icon: Instagram,
      url: 'https://instagram.com/octavaestrella8',
      color: 'hover:text-pink-400 hover:border-pink-400/50 hover:bg-pink-500/10',
      label: '@octavaestrella8',
    },
    {
      name: 'TikTok',
      icon: Music2,
      url: 'https://www.tiktok.com/@octavaestrella8',
      color: 'hover:text-cyan-400 hover:border-cyan-400/50 hover:bg-cyan-500/10',
      label: '@octavaestrella8',
    },
    {
      name: 'Facebook',
      icon: Facebook,
      url: 'https://www.facebook.com/OctavaEstrellaOficial',
      color: 'hover:text-blue-400 hover:border-blue-400/50 hover:bg-blue-500/10',
      label: 'Octava Estrella',
    },
    {
      name: 'Correo',
      icon: Mail,
      url: 'mailto:grupoteatraloctavaestrella@gmail.com',
      color: 'hover:text-gold-300 hover:border-gold-400/50 hover:bg-gold-500/10',
      label: 'Escríbenos',
    },
    {
      name: 'Canal de WhatsApp',
      icon: WhatsAppIcon,
      url: 'https://whatsapp.com/channel/0029Vaa0bgP002TCNxe8422l',
      color: 'hover:text-emerald-400 hover:border-emerald-400/50 hover:bg-emerald-500/10',
      label: 'Únete',
    },
  ];

  return (
    <section className="relative py-20 bg-midnight-950 overflow-x-clip">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-midnight-800/20 via-midnight-950 to-midnight-950" />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-4 sm:px-6">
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

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 items-stretch justify-items-center">
          {socials.map((social) => {
            const Icon = social.icon;
            const isMailto = social.url.startsWith('mailto:');

            return (
              <a
                key={social.name}
                href={social.url}
                {...(!isMailto && { target: '_blank', rel: 'noopener noreferrer' })}
                className={`group flex w-full max-w-[240px] lg:max-w-none flex-col items-center justify-center gap-3 p-6 rounded-2xl glass-card border border-midnight-600/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${social.color}`}
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-midnight-800/80 group-hover:scale-110 transition-transform duration-300">
                  <Icon className="h-6 w-6 text-midnight-200 group-hover:text-inherit transition-colors" />
                </div>
                <div className="text-center min-w-0 w-full">
                  <p className="font-display text-sm font-bold text-midnight-100 group-hover:text-inherit transition-colors">
                    {social.name}
                  </p>
                  <p className="font-body text-[10px] text-midnight-400 mt-1 group-hover:text-midnight-300 transition-colors break-words">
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
