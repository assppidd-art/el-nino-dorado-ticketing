import { useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { Search, Loader2, ArrowLeft, CheckCircle2, XCircle, Clock, MessageCircle } from 'lucide-react';
import { type OrderRow } from '@/types';

interface MiReservaProps { onBack: () => void; }

type PublicOrderSummary = Pick<OrderRow, 'id' | 'customer_name' | 'quantity' | 'event_date' | 'status' | 'created_at'>;

export default function MiReserva({ onBack }: MiReservaProps) {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [orders, setOrders] = useState<PublicOrderSummary[]>([]);
  const [searched, setSearched] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanQuery = query.trim();
    if (!cleanQuery) return;

    setValidationError(null);

    const isEmail = cleanQuery.includes('@');
    if (!isEmail) {
      const digits = cleanQuery.replace(/\D/g, '');
      if (digits.length < 5) {
        setValidationError('Por favor, ingresa tu cédula completa o tu correo electrónico exacto.');
        setOrders([]);
        setSearched(false);
        return;
      }
    }

    setLoading(true);
    setSearched(true);

    let dbQuery = supabase
      .from('orders')
      .select('id, customer_name, quantity, event_date, status, created_at');

    if (isEmail) {
      dbQuery = dbQuery.eq('customer_email', cleanQuery.toLowerCase());
    } else {
      const digits = cleanQuery.replace(/\D/g, '');
      const candidates = Array.from(
        new Set([
          cleanQuery,
          cleanQuery.toUpperCase(),
          digits,
          `V-${digits}`,
          `v-${digits}`,
          `E-${digits}`,
          `e-${digits}`,
          `V${digits}`,
          `E${digits}`,
        ])
      );
      dbQuery = dbQuery.in('customer_id_number', candidates);
    }

    const { data: ordersData, error } = await dbQuery.order('created_at', { ascending: false });

    if (error || !ordersData) {
      setOrders([]);
      setLoading(false);
      return;
    }

    setOrders(ordersData as PublicOrderSummary[]);
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-night-sky pt-24 pb-12 px-6">
      <div className="max-w-3xl mx-auto">
        <button onClick={onBack} className="mb-6 flex items-center gap-2 text-midnight-200 hover:text-gold-300">
          <ArrowLeft className="h-4 w-4" /> Volver al inicio
        </button>

        <div className="text-center mb-8">
          <h1 className="font-display text-3xl font-bold text-gold-200 mb-2">Consulta tu Reserva</h1>
          <p className="text-midnight-200">Ingresa tu cédula o correo electrónico para ver el estado de tu pago.</p>
        </div>

        <form onSubmit={handleSearch} className="flex gap-2 mb-8">
          <input
            type="text"
            placeholder="Ej: 12345678 o tu@email.com"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 rounded-xl border border-midnight-600/50 bg-midnight-800/50 px-4 py-3 text-midnight-50 focus:border-gold-400/60 focus:outline-none"
          />
          <button type="submit" disabled={loading} className="bg-gold-500 text-midnight-900 px-6 py-3 rounded-xl font-bold hover:bg-gold-400 transition-colors">
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Search className="h-5 w-5" />}
          </button>
        </form>

        {validationError && (
          <div className="mb-6 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-200 text-center">
            {validationError}
          </div>
        )}

        {loading && <div className="text-center text-gold-300">Buscando...</div>}

        {!loading && searched && orders.length === 0 && (
          <div className="text-center glass-card p-8 rounded-2xl">
            <XCircle className="h-12 w-12 text-red-400 mx-auto mb-3" />
            <p className="text-midnight-100">No encontramos ninguna reserva con esos datos. Verifica tu cédula o correo.</p>
          </div>
        )}

        <div className="space-y-6">
          {orders.map(order => (
            <div key={order.id} className="glass-card p-6 rounded-2xl">
              <div className="flex justify-between items-start mb-4 border-b border-midnight-600/40 pb-4">
                <div>
                  <p className="text-sm text-midnight-300">Reserva #{order.id}</p>
                  <p className="text-lg font-bold text-gold-200">{order.customer_name}</p>
                  <p className="text-sm text-midnight-200">{order.quantity} entradas para el {order.event_date}</p>
                </div>
                <div>
                  {order.status === 'Pendiente' && <span className="flex items-center gap-1 text-yellow-400 bg-yellow-400/10 px-3 py-1 rounded-lg text-sm"><Clock className="h-4 w-4" /> Pendiente</span>}
                  {order.status === 'Aprobado' && <span className="flex items-center gap-1 text-green-400 bg-green-400/10 px-3 py-1 rounded-lg text-sm"><CheckCircle2 className="h-4 w-4" /> Aprobado</span>}
                  {order.status === 'Rechazado' && <span className="flex items-center gap-1 text-red-400 bg-red-400/10 px-3 py-1 rounded-lg text-sm"><XCircle className="h-4 w-4" /> Rechazado</span>}
                </div>
              </div>

              {order.status === 'Pendiente' && (
                <p className="text-sm text-midnight-300">Estamos verificando tu pago. Te notificaremos pronto por WhatsApp o correo.</p>
              )}

              {order.status === 'Aprobado' && (
                <div className="bg-green-500/10 border border-green-500/30 p-4 rounded-xl text-center">
                  <CheckCircle2 className="h-8 w-8 text-green-400 mx-auto mb-2" />
                  <p className="text-green-300 font-semibold mb-1">¡Pago verificado!</p>
                  <p className="text-sm text-midnight-200 mb-3">Tus entradas están listas. Por seguridad, te las hemos enviado a tu correo o WhatsApp registrado.</p>
                  <a 
                    href={`https://wa.me/584242844384?text=Hola,%20consulto%20por%20mi%20reserva%20%23${order.id}%20para%20El%20Ni%C3%B1o%20Dorado`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-500 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
                  >
                    <MessageCircle className="h-4 w-4" /> Solicitar por WhatsApp
                  </a>
                </div>
              )}

              {order.status === 'Rechazado' && (
                <p className="text-sm text-red-300">Tu pago no pudo ser verificado. Por favor, contacta al administrador.</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}