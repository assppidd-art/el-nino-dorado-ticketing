import { useState, useRef, useEffect } from 'react';
import { Ticket, Upload, Check, ArrowLeft, User, IdCard, Phone, Mail, CreditCard, ImageIcon, Sparkles, PartyPopper, Loader2, AlertCircle, CalendarDays, Copy } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import { type ZoneRow, type PaymentMethod, type Attendee, PREVENTA_PRICE } from '@/types';

interface TicketFormProps { onBack: () => void; }

export default function TicketForm({ onBack }: TicketFormProps) {
  const [submitted, setSubmitted] = useState(false);
  const [selectedZone, setSelectedZone] = useState<ZoneRow | null>(null);
  
  // ESTADOS NUEVOS PARA MÚLTIPLES DÍAS
  const [isSaturday, setIsSaturday] = useState(true);
  const [isSunday, setIsSunday] = useState(false);
  const [qtySaturday, setQtySaturday] = useState(1);
  const [qtySunday, setQtySunday] = useState(1);

  const [zones, setZones] = useState<ZoneRow[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Transferencia');
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileData, setFileData] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [zonesLoading, setZonesLoading] = useState(true);
  const [form, setForm] = useState({ name: '', cedula: '', phone: '', email: '' });
  const [attendees, setAttendees] = useState<Attendee[]>([]);
  const [copied, setCopied] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  // CÁLCULOS DINÁMICOS
  const qtySatActive = isSaturday ? qtySaturday : 0;
  const qtySunActive = isSunday ? qtySunday : 0;
  const totalQuantity = qtySatActive + qtySunActive;
  const total = totalQuantity * PREVENTA_PRICE;
  const isCash = paymentMethod === 'Efectivo';

  useEffect(() => {
    async function fetchZones() {
      const { data } = await supabase.from('zones').select('*').order('name');
      setZones(data || []);
      setZonesLoading(false);
    }
    fetchZones();
  }, []);

  // Sincronizar asistentes con la cantidad total
  useEffect(() => {
    const newAttendees = [...attendees];
    if (totalQuantity > newAttendees.length) {
      for (let i = newAttendees.length; i < totalQuantity; i++) newAttendees.push({ name: '', cedula: '', isChild: false });
    } else {
      newAttendees.splice(totalQuantity);
    }
    setAttendees(newAttendees);
  }, [totalQuantity]);

  const updateAttendee = (index: number, field: keyof Attendee, value: any) => {
    const newArr = [...attendees];
    newArr[index][field] = value;
    setAttendees(newArr);
  };

  // 🛠️ FUNCIÓN PARA COPIAR AL PORTAPAPELES (Intacta)
  const copyToClipboard = (text: string) => {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    } else {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      textArea.style.position = "absolute";
      textArea.style.left = "-999999px";
      document.body.appendChild(textArea);
      textArea.select();
      try { document.execCommand('copy'); } catch (error) { console.error(error); }
      textArea.remove();
      return Promise.resolve();
    }
  };

  // 🔄 Copiar datos según método de pago (Intacto)
  const handleCopyPaymentInfo = async () => {
    let textToCopy = '';
    if (paymentMethod === 'Pago Móvil') {
      textToCopy = `Pago Móvil\nBanco: Venezuela (0102)\nCédula: V-10.697.503\nTeléfono: 0424-8046815`;
    } else if (paymentMethod === 'Transferencia') {
      textToCopy = `Transferencia\nBanco: Venezuela (0102)\nTitular: DANIEL ALEJANDRO MENDOZA GALINDO\nCuenta: 01020231100000294900`;
    }
    try {
      await copyToClipboard(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      alert('No se pudo copiar. Por favor, anota los datos manualmente.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedZone) { setError('Selecciona una zona.'); return; }
    if (totalQuantity === 0) { setError('Debes seleccionar al menos una entrada para algún día.'); return; }
    
    if (totalQuantity > selectedZone.available_seats) {
      setError(`Lo sentimos, solo quedan ${selectedZone.available_seats} asientos en ${selectedZone.name}.`);
      return;
    }

    const invalidAttendee = attendees.find(a => !a.name || !a.cedula);
    if (invalidAttendee) { setError('Debes llenar el nombre y cédula/edad de todas las entradas.'); return; }

    if (!isCash && !fileData) {
      setError('El comprobante de pago es obligatorio para Transferencia o Pago Móvil.');
      return;
    }

    setLoading(true);
    setError(null);

    let receiptUrl: string | null = null;
    if (fileData) {
      const fileExt = fileData.name.split('.').pop();
      const filePath = `recibos/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${fileExt}`;
      const { error: uploadError } = await supabase.storage.from('recibos').upload(filePath, fileData);
      if (uploadError) { setError('Error al subir el comprobante.'); setLoading(false); return; }
      const { data: urlData } = supabase.storage.from('recibos').getPublicUrl(filePath);
      receiptUrl = urlData.publicUrl;
    }

    let cleanPhone = form.phone.replace(/\D/g, '');
    if (cleanPhone.startsWith('0')) cleanPhone = '58' + cleanPhone.substring(1);

    const formattedAttendees = attendees.map(att => ({
      name: att.name,
      cedula: att.isChild ? `Edad: ${att.cedula}` : att.cedula
    }));

    // Crear el texto descriptivo de los días elegidos
    let eventDateText = '';
    if (isSaturday && isSunday) eventDateText = `Sábado (${qtySaturday}) / Domingo (${qtySunday})`;
    else if (isSaturday) eventDateText = `Sábado (${qtySaturday})`;
    else if (isSunday) eventDateText = `Domingo (${qtySunday})`;

    const { error: insertError } = await supabase.from('orders').insert({
      customer_name: form.name,
      customer_id_number: form.cedula,
      customer_phone: cleanPhone,
      customer_email: form.email.toLowerCase(),
      zone_id: selectedZone.id,
      quantity: totalQuantity,
      payment_method: paymentMethod,
      total_bs: total,
      status: 'Pendiente',
      receipt_image_url: receiptUrl,
      attendees: formattedAttendees,
      event_date: eventDateText
    });

    if (insertError) {
      if (insertError.code === '23505') setError('Este correo electrónico ya tiene una reserva.');
      else setError('Error al enviar la reserva.');
      setLoading(false);
      return;
    }
    setLoading(false);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="relative min-h-screen flex items-center justify-center bg-night-sky pt-20 pb-12 px-6">
        <div className="relative z-10 w-full max-w-lg rounded-3xl glass-card p-8 sm:p-10 text-center animate-slide-down">
          <div className="relative">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full gold-gradient shadow-lg shadow-gold-500/30 animate-glow-pulse"><PartyPopper className="h-10 w-10 text-midnight-900" /></div>
            <h2 className="font-display text-3xl font-bold text-gold-200 mb-3">¡Reserva recibida!</h2>
            <p className="font-body text-lg text-midnight-100 leading-relaxed mb-2">Tu entrada está pendiente de aprobación.</p>
            <p className="font-body text-base text-midnight-200 leading-relaxed mb-8">Te contactaremos pronto por WhatsApp o correo.</p>
            <button onClick={onBack} className="inline-flex items-center gap-2 rounded-xl gold-gradient px-6 py-3 font-display font-semibold text-midnight-900 transition-all hover:scale-105"><ArrowLeft className="h-5 w-5" /> Volver al inicio</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-night-sky pt-20 pb-12">
      <div className="relative z-10 mx-auto max-w-3xl px-6">
        <button onClick={onBack} className="mb-6 inline-flex items-center gap-2 font-body text-sm text-midnight-200 hover:text-gold-200"><ArrowLeft className="h-4 w-4" /> Volver</button>
        <div className="mb-8 text-center"><h2 className="font-display text-3xl sm:text-4xl font-bold text-gold-200">Reserva tus entradas</h2></div>
        
        {error && <div className="mb-6 flex items-start gap-2 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3"><AlertCircle className="h-5 w-5 text-red-400" /><p className="text-sm text-red-300">{error}</p></div>}
        
        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* SELECCIÓN DE DÍA Y ZONA */}
          <div className="rounded-2xl glass-card p-6 space-y-4">
            <h3 className="font-display text-lg font-semibold text-gold-200">Elige tu función y zona</h3>
            
            {/* INTERRUPTORES DE DÍAS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className={`rounded-xl border-2 p-4 transition-all ${isSaturday ? 'border-gold-400 bg-gold-500/10' : 'border-midnight-600/40 bg-midnight-800/20'}`}>
                <button type="button" onClick={() => setIsSaturday(!isSaturday)} className="w-full flex items-center justify-between mb-2">
                  <span className={`font-semibold ${isSaturday ? 'text-gold-200' : 'text-midnight-300'}`}>Sábado 23 de Enero</span>
                  <div className={`h-5 w-5 rounded border flex items-center justify-center ${isSaturday ? 'bg-gold-500 border-gold-500' : 'border-midnight-500'}`}>
                    {isSaturday && <Check className="h-4 w-4 text-midnight-900" />}
                  </div>
                </button>
                {isSaturday && (
                  <div className="animate-fade-in mt-3">
                    <label className="text-xs text-midnight-200 block mb-1">Cantidad</label>
                    <select value={qtySaturday} onChange={(e) => setQtySaturday(Number(e.target.value))} className="w-full rounded-lg border border-midnight-600/50 bg-midnight-800/50 px-3 py-2 text-sm text-midnight-50">
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => <option key={n} value={n} className="bg-midnight-800">{n} entrada{n > 1 ? 's' : ''}</option>)}
                    </select>
                  </div>
                )}
              </div>

              <div className={`rounded-xl border-2 p-4 transition-all ${isSunday ? 'border-gold-400 bg-gold-500/10' : 'border-midnight-600/40 bg-midnight-800/20'}`}>
                <button type="button" onClick={() => setIsSunday(!isSunday)} className="w-full flex items-center justify-between mb-2">
                  <span className={`font-semibold ${isSunday ? 'text-gold-200' : 'text-midnight-300'}`}>Domingo 24 de Enero</span>
                  <div className={`h-5 w-5 rounded border flex items-center justify-center ${isSunday ? 'bg-gold-500 border-gold-500' : 'border-midnight-500'}`}>
                    {isSunday && <Check className="h-4 w-4 text-midnight-900" />}
                  </div>
                </button>
                {isSunday && (
                  <div className="animate-fade-in mt-3">
                    <label className="text-xs text-midnight-200 block mb-1">Cantidad</label>
                    <select value={qtySunday} onChange={(e) => setQtySunday(Number(e.target.value))} className="w-full rounded-lg border border-midnight-600/50 bg-midnight-800/50 px-3 py-2 text-sm text-midnight-50">
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => <option key={n} value={n} className="bg-midnight-800">{n} entrada{n > 1 ? 's' : ''}</option>)}
                    </select>
                  </div>
                )}
              </div>
            </div>

            {zonesLoading ? <div className="flex justify-center py-6"><Loader2 className="h-5 w-5 text-gold-300 animate-spin" /></div> : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 pt-2 border-t border-midnight-600/30 mt-4">
                {zones.map((zone) => (
                  <button key={zone.id} type="button" onClick={() => setSelectedZone(zone)} className={`relative rounded-2xl border-2 p-5 text-left transition-all ${selectedZone?.id === zone.id ? 'border-gold-400 bg-gold-500/10' : 'border-midnight-600/40 bg-midnight-800/40'}`}>
                    <p className="font-display text-xl font-bold text-gold-100">{zone.name}</p>
                    <p className="mt-1 font-body text-sm text-midnight-200">Disponibles: <span className="font-semibold text-gold-300">{zone.available_seats}</span></p>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl glass-card p-6 space-y-4">
            <h3 className="font-display text-lg font-semibold text-gold-200">Datos del comprador</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div><label className="text-sm text-midnight-100">Nombre Completo *</label><input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-xl border border-midnight-600/50 bg-midnight-800/50 px-4 py-3 text-sm text-midnight-50 mt-1" /></div>
              <div><label className="text-sm text-midnight-100">Cédula *</label><input type="text" required value={form.cedula} onChange={(e) => setForm({ ...form, cedula: e.target.value })} className="w-full rounded-xl border border-midnight-600/50 bg-midnight-800/50 px-4 py-3 text-sm text-midnight-50 mt-1" /></div>
              <div><label className="text-sm text-midnight-100">Teléfono * (Ej: 04121234567)</label><input type="tel" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-xl border border-midnight-600/50 bg-midnight-800/50 px-4 py-3 text-sm text-midnight-50 mt-1" /></div>
              <div><label className="text-sm text-midnight-100">Email *</label><input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-xl border border-midnight-600/50 bg-midnight-800/50 px-4 py-3 text-sm text-midnight-50 mt-1" /></div>
            </div>
          </div>

          <div className="rounded-2xl glass-card p-6 space-y-4">
            <h3 className="font-display text-lg font-semibold text-gold-200">Entradas y pago</h3>
            
            {totalQuantity > 0 && (
              <div className="pt-4 border-t border-midnight-600/30">
                <p className="text-sm text-gold-200 mb-1 font-semibold">Datos de los invitados (Total: {totalQuantity})</p>
                <p className="text-xs text-midnight-300 mb-3 italic">
                  * Si el invitado es un niño pequeño y no tiene cédula, selecciona "Edad" e ingresa cuántos años tiene.
                </p>

                <div className="space-y-3">
                  {attendees.map((att, i) => (
                    <div key={i} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input type="text" placeholder={`Nombre Invitado ${i + 1}`} required value={att.name} onChange={(e) => updateAttendee(i, 'name', e.target.value)} className="w-full rounded-xl border border-midnight-600/50 bg-midnight-800/50 px-4 py-2 text-sm text-midnight-50" />
                      
                      <div className="flex gap-2">
                        <select 
                          value={att.isChild ? 'edad' : 'cedula'} 
                          onChange={(e) => updateAttendee(i, 'isChild', e.target.value === 'edad')}
                          className="w-1/3 rounded-xl border border-midnight-600/50 bg-midnight-800/50 px-2 py-2 text-sm text-midnight-50"
                        >
                          <option value="cedula">C.I.</option>
                          <option value="edad">Edad</option>
                        </select>
                        <input 
                          type="text" 
                          placeholder={att.isChild ? "Ej: 5" : "Ej: V-12345678"} 
                          required 
                          value={att.cedula} 
                          onChange={(e) => updateAttendee(i, 'cedula', e.target.value)} 
                          className="w-2/3 rounded-xl border border-midnight-600/50 bg-midnight-800/50 px-4 py-2 text-sm text-midnight-50" 
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-midnight-600/30">
              <label className="text-sm text-midnight-100">Método de Pago *</label>
              <div className="grid grid-cols-3 gap-3 mt-1">
                {(['Transferencia', 'Pago Móvil', 'Efectivo'] as PaymentMethod[]).map((method) => (
                  <button key={method} type="button" onClick={() => setPaymentMethod(method)} className={`rounded-xl border-2 px-3 py-3 text-sm font-semibold ${paymentMethod === method ? 'border-gold-400 bg-gold-500/10 text-gold-200' : 'border-midnight-600/40 text-midnight-200'}`}>{method}</button>
                ))}
              </div>
            </div>

            {/* DATOS BANCARIOS DINÁMICOS (Intactos) */}
            {!isCash && (
              <div className="bg-midnight-800 p-4 rounded-xl border border-gold-500/20 text-sm">
                <div className="flex justify-between items-center mb-3">
                  <p className="font-bold text-gold-300">Datos para {paymentMethod}:</p>
                  <button
                    type="button"
                    onClick={handleCopyPaymentInfo}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      copied ? 'bg-green-500/20 text-green-400' : 'bg-gold-500/20 text-gold-200 hover:bg-gold-500/30'
                    }`}
                  >
                    {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    {copied ? '¡Copiado!' : 'Copiar Datos'}
                  </button>
                </div>
                
                <div className="space-y-1 text-midnight-200">
                  <p><b className="text-midnight-100">Banco:</b> Venezuela (0102)</p>
                  
                  {paymentMethod === 'Pago Móvil' && (
                    <>
                      <p><b className="text-midnight-100">Cédula:</b> V-10.697.503</p>
                      <p><b className="text-midnight-100">Teléfono:</b> 0424-8046815</p>
                    </>
                  )}

                  {paymentMethod === 'Transferencia' && (
                    <>
                      <p><b className="text-midnight-100">Titular:</b> DANIEL ALEJANDRO MENDOZA GALINDO</p>
                      <p><b className="text-midnight-100">Cuenta:</b> 01020231100000294900</p>
                    </>
                  )}
                </div>
                
                <p className="text-xs text-midnight-400 mt-3 italic">
                  * Por favor, envía el comprobante abajo para validar tu reserva.
                </p>
              </div>
            )}

            <div>
              <label className="text-sm text-midnight-100">Comprobante de pago {!isCash && '*'}</label>
              <input ref={fileRef} type="file" accept="image/*" onChange={(e) => { if (e.target.files) { setFileName(e.target.files[0].name); setFileData(e.target.files[0]); } }} className="hidden" />
              <button type="button" onClick={() => fileRef.current?.click()} className="flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed border-midnight-500/50 bg-midnight-800/30 px-4 py-6 mt-1">
                {fileName ? <span className="text-gold-200 text-sm">{fileName}</span> : <span className="text-midnight-200 text-sm">Subir comprobante</span>}
              </button>
            </div>
          </div>

          {/* Totalizador (Nuevo, para mostrar el desglose) */}
          {totalQuantity > 0 && (
            <div className="bg-midnight-900 p-4 rounded-xl border border-gold-500/40 flex justify-between items-center">
              <div className="flex flex-col">
                <span className="text-midnight-100 font-semibold">Total a pagar:</span>
                <span className="text-xs text-midnight-400">
                  {isSaturday && `Sáb (${qtySaturday})`} {isSaturday && isSunday && ' + '} {isSunday && `Dom (${qtySunday})`} = {totalQuantity} entradas
                </span>
              </div>
              <span className="text-2xl font-bold text-gold-300">{total.toLocaleString('es-VE')} Bs.</span>
            </div>
          )}

          <button type="submit" disabled={!selectedZone || totalQuantity === 0 || loading} className="w-full rounded-2xl gold-gradient px-6 py-4 font-display text-lg font-bold text-midnight-900 disabled:opacity-40">
            {loading ? 'Enviando...' : 'Enviar Reserva'}
          </button>
        </form>
      </div>
    </div>
  );
}