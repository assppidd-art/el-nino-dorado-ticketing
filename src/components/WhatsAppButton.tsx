import { MessageCircle } from 'lucide-react';

export default function WhatsAppButton() {
  const phoneNumber = '584242844384';
  // Codificamos el mensaje para que los espacios y acentos viajen correctamente en la URL
  const message = encodeURIComponent('Hola, quiero información sobre la obra "El Niño Dorado"');
  
  // Construimos la URL correctamente (sin la palabra href= adentro)
  const href = `https://wa.me/${phoneNumber}?text=${message}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Soporte por WhatsApp"
      className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg shadow-[#25D366]/30 transition-all hover:scale-110 hover:shadow-xl hover:shadow-[#25D366]/40 animate-glow-pulse"
    >
      <MessageCircle className="h-7 w-7" fill="white" />
    </a>
  );
}