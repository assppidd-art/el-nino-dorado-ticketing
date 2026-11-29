import { useState } from 'react';
import { HelpCircle, ChevronDown, MessageCircle } from 'lucide-react';

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const faqs = [
    {
      q: '¿Cómo compro mi entrada?',
      a: 'Haz clic en "Comprar Entradas", selecciona el día (23 o 24 de Enero), elige tu zona (Platea o Balcón) y llena tus datos. Luego, sube tu comprobante de pago (Transferencia, Pago Móvil o Efectivo). Al validarlo, recibirás tus entradas con código QR por WhatsApp o correo.'
    },
    {
      q: '¿Los niños pagan entrada?',
      a: 'Sí, todos los asistentes (adultos y niños) deben tener su entrada para poder controlar el aforo del teatro. En el formulario, si el niño no tiene cédula, puedes seleccionar "Edad" y colocar cuántos años tiene.'
    },
    {
      q: '¿Cómo recibiré mi entrada?',
      a: 'Una vez que nuestro equipo verifique tu pago (lo cual puede tomar unas horas), te enviaremos tu boleto en formato PDF con un código QR único a través de WhatsApp o correo electrónico.'
    },
    {
      q: '¿Puedo comprar en taquilla el día del evento?',
      a: 'Sí, pero sujeto a disponibilidad. Las entradas en preventa tienen un precio especial y te garantizan el asiento. Para compras el día del evento o a precio regular, puedes visitar la página de Teatrex.'
    },
    {
      q: '¿Hay reembolsos?',
      a: 'No se realizan reembolsos de dinero, pero si no puedes asistir, puedes transferir tu entrada a otra persona notificándonos previamente.'
    },

      {
    question: "¿Puedo comprar sin usar la página web?",
    answer: "¡Claro que sí! Si prefieres que te ayudemos con el proceso, puedes escribirnos directamente a nuestro WhatsApp. Solo tienes que enviarnos los datos de los asistentes y tu comprobante de pago, y nosotros generamos tus entradas con el código QR y te las enviamos por el mismo chat."
  }
  
  ];

  return (
    <section className="relative py-20 bg-night-sky">
      <div className="mx-auto max-w-3xl px-6">
        <div className="text-center mb-10">
          <HelpCircle className="h-10 w-10 text-gold-400 mx-auto mb-4" />
          <h2 className="font-display text-3xl font-bold text-gold-200">Preguntas Frecuentes</h2>
          <p className="text-midnight-200 mt-2">¿Tienes dudas? Aquí te ayudamos.</p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <div key={index} className="glass-card rounded-2xl overflow-hidden transition-all">
              <button
                type="button"
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                className="w-full flex items-center justify-between p-5 text-left hover:bg-midnight-800/30 transition-colors"
              >
                <span className="font-display font-semibold text-gold-100">{faq.q}</span>
                <ChevronDown className={`h-5 w-5 text-gold-400 transition-transform ${openIndex === index ? 'rotate-180' : ''}`} />
              </button>
              {openIndex === index && (
                <div className="px-5 pb-5 text-sm text-midnight-200 leading-relaxed animate-fade-in border-t border-midnight-600/30 pt-4">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="mt-10 text-center bg-midnight-900/50 p-6 rounded-2xl border border-midnight-700">
          <p className="text-midnight-100 mb-4">¿No encontraste lo que buscabas?</p>
          <a href="https://wa.me/584242844384" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-500 text-white px-6 py-3 rounded-xl font-bold transition-colors">
            <MessageCircle className="h-5 w-5" /> Escríbenos por WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
