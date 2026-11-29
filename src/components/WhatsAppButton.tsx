import { MessageCircle } from 'lucide-react';

export default function WhatsAppButton() {
  const phoneNumber = '584242844384';
  
  // Aquí está el mensaje de venta manual. Usamos comillas invertidas (`) para respetar los saltos de línea.
  const message = encodeURIComponent(`¡Hola! 👋 Quiero comprar entradas para "El Niño Dorado" 🎭✨. 
Prefiero que me las aparten por aquí. Les envío mis datos:

1. Datos del comprador:
- Nombre y Apellido:
- Cédula:
- Teléfono:
- Correo electrónico:

2. Detalles de las entradas:
- Función (Sábado 23 o Domingo 24 de Enero):
- Zona (Platea o Balcón):
- Cantidad de entradas:
- Nombre y Cédula (o Edad si es niño) de cada asistente:

3. Aquí adjunto mi comprobante de pago.`);
  
  // Construimos la URL correctamente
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