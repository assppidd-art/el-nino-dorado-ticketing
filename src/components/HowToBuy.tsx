import { MousePointerClick, CreditCard, QrCode } from 'lucide-react';

export default function HowToBuy() {
  return (
    <section className="relative py-16 bg-midnight-900/50 border-y border-midnight-800">
      <div className="mx-auto max-w-5xl px-6">
        <h2 className="text-center font-display text-2xl font-bold text-gold-200 mb-10">¿Cómo comprar tu entrada?</h2>
        
        <div className="grid md:grid-cols-3 gap-8 text-center">
          <div className="flex flex-col items-center">
            <div className="h-16 w-16 bg-gold-500/10 rounded-full flex items-center justify-center mb-4 border border-gold-500/20">
              <MousePointerClick className="h-8 w-8 text-gold-400" />
            </div>
            <h3 className="font-bold text-gold-100 mb-2">1. Elige tu zona</h3>
            <p className="text-sm text-midnight-300">Selecciona el día, la zona y la cantidad de entradas. Llena los datos de los asistentes.</p>
          </div>
          
          <div className="flex flex-col items-center">
            <div className="h-16 w-16 bg-gold-500/10 rounded-full flex items-center justify-center mb-4 border border-gold-500/20">
              <CreditCard className="h-8 w-8 text-gold-400" />
            </div>
            <h3 className="font-bold text-gold-100 mb-2">2. Paga fácil</h3>
            <p className="text-sm text-midnight-300">Paga por Pago Móvil, Transferencia o Efectivo. Sube el comprobante en el formulario.</p>
          </div>
          
          <div className="flex flex-col items-center">
            <div className="h-16 w-16 bg-gold-500/10 rounded-full flex items-center justify-center mb-4 border border-gold-500/20">
              <QrCode className="h-8 w-8 text-gold-400" />
            </div>
            <h3 className="font-bold text-gold-100 mb-2">3. Recibe tu QR</h3>
            <p className="text-sm text-midnight-300">Al validar tu pago, te enviaremos tus entradas con código QR por WhatsApp o correo.</p>
          </div>
        </div>
      </div>
    </section>
  );
}