import { useState, useRef, useEffect } from 'react';
import { Ticket, Upload, Check, ArrowLeft, User, IdCard, Phone, Mail, CreditCard, ImageIcon, Sparkles, PartyPopper, Loader2, AlertCircle, CalendarDays, Copy, MessageCircle } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import { type ZoneRow, type PaymentMethod, type Attendee, PREVENTA_PRICE } from '@/types';
import toast from 'react-hot-toast';

interface TicketFormProps { onBack: () => void; }

export default function TicketForm({ onBack }: TicketFormProps) {
  const [submitted, setSubmitted] = useState(false);
  
  const [isSaturday, setIsSaturday] = useState(true);
  const [isSunday, setIsSunday] = useState(false);
  const [qtySaturday, setQtySaturday] = useState(1);
  const [qtySunday, setQtySunday] = useState(1);
  const [selectedZoneSat, setSelectedZoneSat] = useState<ZoneRow | null>(null);
  const [selectedZoneSun, setSelectedZoneSun] = useState<ZoneRow | null>(null);

  const [zones, setZones] = useState<ZoneRow[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Transferencia');
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileData, setFileData] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [zonesLoading, setZonesLoading] = useState(true);
  const [form, setForm] = useState({ name: '', cedula: '', phone: '', email: '' });
  const [attendees, setAttendees] = useState<Attendee[]>([]);
  const [copied, setCopied] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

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

  const handleAutoFillFirstAttendee = (index: number) => {
    if (!form.name || !form.cedula) {
      toast.error('Por favor, llena primero tu Nombre y Cédula en los Datos de Contacto.');
      return;
    }
    updateAttendee(index, 'name', form.name);
    updateAttendee(index, 'cedula', form.cedula);
    updateAttendee(index, 'isChild', false);
  };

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
      toast.success('Datos de pago copiados al portapapeles.');
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast.error('No se pudo copiar. Por favor, anota los datos manualmente.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isSaturday && !selectedZoneSat) { toast.error('Por favor, selecciona una zona para el Sábado.'); return; }
    if (isSunday && !selectedZoneSun) { toast.error('Por favor, selecciona una zona para el Domingo.'); return; }
    if (totalQuantity === 0) { toast.error('Debes seleccionar al menos una entrada.'); return; }

    if (isSaturday && qtySaturday > (selectedZoneSat?.available_sat || 0)) {
      toast.error(`Lo sentimos, solo quedan ${selectedZoneSat?.available_sat} asientos el Sábado en ${selectedZoneSat?.name}.`);
      return;
    }
    if (isSunday && qtySunday > (selectedZoneSun?.available_sun || 0)) {
      toast.error(`Lo sentimos, solo quedan ${selectedZoneSun?.available_sun} asientos el Domingo en ${selectedZoneSun?.name}.`);
      return;
    }

    const invalidAttendee = attendees.find(a => !a.name || !a.cedula);
    if (invalidAttendee) { toast.error('Debes llenar el nombre y cédula/edad de todas las entradas.'); return; }

    if (!isCash && !fileData) {
      toast.error('El comprobante de pago es obligatorio para Transferencia o Pago Móvil.');
      return;
    }

    setLoading(true);

    let receiptUrl: string | null = null;
    if (fileData) {
      const fileExt = fileData.name.split('.').pop();
      const filePath = `recibos/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${fileExt}`;
      const { error: uploadError } = await supabase.storage.from('recibos').upload(filePath, fileData);
      
      if (uploadError) { 
        toast.error('Error al subir el comprobante.'); 
        setLoading(false); 
        return; 
      }
      const { data: urlData } = supabase.storage.from('recibos').getPublicUrl(filePath);
      receiptUrl = urlData.publicUrl;
    }

    let cleanPhone = form.phone.replace(/\D/g, '');
    if (cleanPhone.startsWith('0')) cleanPhone = '58' + cleanPhone.substring(1);

    const formattedAttendees = attendees.map(att => ({
      name: att.name,
      cedula: att.isChild ? `Edad: ${att.cedula}` : att.cedula
    }));

    let eventDateText = '';
    if (isSaturday && isSunday) eventDateText = `Sábado / Domingo`;
    else if (isSaturday) eventDateText = `Sábado 23 de Enero`;
    else if (isSunday) eventDateText = `Domingo 24 de Enero`;

    const { error: insertError } = await supabase.from('orders').insert({
      customer_name: form.name,
      customer_id_number: form.cedula,
      customer_phone: cleanPhone,
      customer_email: form.email.toLowerCase(),
      zone_id: selectedZoneSat?.id || selectedZoneSun?.id, 
      quantity: totalQuantity,
      payment_method: paymentMethod,
      total_bs: total,
      status: 'Pendiente',
      receipt_image_url: receiptUrl,
      attendees: formattedAttendees,
      event_date: eventDateText,
      qty_saturday: qtySatActive,
      qty_sunday: qtySunActive,
      zone_id_sat: selectedZoneSat?.id || null,
      zone_id_sun: selectedZoneSun?.id || null
    });

    if (insertError) {
      toast.error('Error al enviar la reserva. Por favor, intenta de nuevo.');
      setLoading(false);
      return;
    }
    
    setLoading(false);
    setSubmitted(true);
    toast.success('¡Reserva enviada con éxito! 🎉');
  };

  if (submitted) {
    // Construimos el mensaje de WhatsApp con los datos del cliente
    const whatsappMessage = encodeURIComponent(
      `Hola, acabo de hacer una reserva para "El Niño Dorado".\n\n` +
      `Nombre: ${form.name}\n` +
      `Total a pagar: ${total.toLocaleString('es-VE')} Bs.\n` +
      `Método de pago: ${paymentMethod}\n\n` +
      `${!isCash ? 'Aquí adjunto mi comprobante de pago.' : 'Pagaré en efectivo en taquilla.'}`
    );
    // El número de teléfono del teatro (agregando el código de país 58)
    const whatsappLink = `https://wa.me/584242844384?text=${whatsappMessage}`;

    return (
      <div className="relative min-h-screen flex items-center justify-center bg-night-sky pt-20 pb-12 px-6">
        <div className="relative z-10 w-full max-w-lg rounded-3xl glass-card p-8 sm:p-10 text-center animate-slide-down">
          <div className="relative">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full gold-gradient shadow-lg shadow-gold-500/30 animate-glow-pulse"><PartyPopper className="h-10 w-10 text-midnight-900" /></div>
            <h2 className="font-display text-3xl font-bold text-gold-200 mb-3">¡Reserva recibida!</h2>
            <p className="font-body text-lg text-midnight-100 leading-relaxed mb-2">Tu entrada está pendiente de aprobación.</p>
            
            <p className="font-body text-base text-midnight-200 leading-relaxed mb-6">
              {!isCash 
                ? 'Para agilizar la aprobación, envía tu comprobante por WhatsApp haciendo clic en el botón de abajo.' 
                : 'Recuerda que debes pagar en taquilla antes de la función. Te esperamos.'}
            </p>

            <div className="flex flex-col gap-3">
              {/* BOTÓN DE WHATSAPP (Solo si no es efectivo) */}
              {!isCash && (
                <a 
                  href={whatsappLink} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-500 hover:bg-green-400 px-6 py-3 font-display font-semibold text-white transition-all hover:scale-105 shadow-lg shadow-green-500/30"
                >
                  <MessageCircle className="h-5 w-5" /> Enviar comprobante por WhatsApp
                </a>
              )}
              
              <button onClick={onBack} className="inline-flex items-center justify-center gap-2 rounded-xl border border-midnight-600 px-6 py-3 font-display font-semibold text-midnight-100 transition-all hover:bg-midnight-800">
                <ArrowLeft className="h-5 w-5" /> Volver al inicio
              </button>
            </div>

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
        
        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* BLOQUES DE SELECCIÓN POR DÍA */}
          <div className="space-y-4">
            {/* SÁBADO */}
            <div className={`rounded-2xl border-2 p-6 transition-all ${isSaturday ? 'border-gold-400 bg-gold-500/5' : 'border-midnight-600/40 bg-midnight-900/30'}`}>
              <div className="flex items-center justify-between mb-4">
                <h3 className={`font-display text-lg font-semibold ${isSaturday ? 'text-gold-200' : 'text-midnight-400'}`}>Sábado 23 de Enero</h3>
                <button type="button" onClick={() => setIsSaturday(!isSaturday)} className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-bold transition-all ${isSaturday ? 'bg-gold-500 text-midnight-900' : 'bg-midnight-700 text-midnight-300'}`}>
                  {isSaturday ? 'Seleccionado' : 'Seleccionar'}
                </button>
              </div>

              {isSaturday && (
                <div className="animate-fade-in grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-midnight-200 block mb-1">Cantidad de entradas</label>
                    <select value={qtySaturday} onChange={(e) => setQtySaturday(Number(e.target.value))} className="w-full rounded-lg border border-midnight-600/50 bg-midnight-800/50 px-3 py-2 text-sm text-midnight-50">
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => <option key={n} value={n} className="bg-midnight-800">{n} entrada{n > 1 ? 's' : ''}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-midnight-200 block mb-1">Elige tu zona</label>
                    <div className="grid grid-cols-2 gap-2">
                      {zones.map(zone => (
                        <button key={zone.id} type="button" onClick={() => setSelectedZoneSat(zone)} className={`p-2 rounded-lg border text-sm font-semibold transition-all ${selectedZoneSat?.id === zone.id ? 'border-gold-400 bg-gold-500/20 text-gold-200' : 'border-midnight-600 text-midnight-300 hover:border-gold-500/50'}`}>
                          {zone.name} <span className="block text-[10px] font-normal text-midnight-400">{zone.available_sat} disp.</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* DOMINGO */}
            <div className={`rounded-2xl border-2 p-6 transition-all ${isSunday ? 'border-gold-400 bg-gold-500/5' : 'border-midnight-600/40 bg-midnight-900/30'}`}>
              <div className="flex items-center justify-between mb-4">
                <h3 className={`font-display text-lg font-semibold ${isSunday ? 'text-gold-200' : 'text-midnight-400'}`}>Domingo 24 de Enero</h3>
                <button type="button" onClick={() => setIsSunday(!isSunday)} className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-bold transition-all ${isSunday ? 'bg-gold-500 text-midnight-900' : 'bg-midnight-700 text-midnight-300'}`}>
                  {isSunday ? 'Seleccionado' : 'Seleccionar'}
                </button>
              </div>

              {isSunday && (
                <div className="animate-fade-in grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-midnight-200 block mb-1">Cantidad de entradas</label>
                    <select value={qtySunday} onChange={(e) => setQtySunday(Number(e.target.value))} className="w-full rounded-lg border border-midnight-600/50 bg-midnight-800/50 px-3 py-2 text-sm text-midnight-50">
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => <option key={n} value={n} className="bg-midnight-800">{n} entrada{n > 1 ? 's' : ''}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-midnight-200 block mb-1">Elige tu zona</label>
                    <div className="grid grid-cols-2 gap-2">
                      {zones.map(zone => (
                        <button key={zone.id} type="button" onClick={() => setSelectedZoneSun(zone)} className={`p-2 rounded-lg border text-sm font-semibold transition-all ${selectedZoneSun?.id === zone.id ? 'border-gold-400 bg-gold-500/20 text-gold-200' : 'border-midnight-600 text-midnight-300 hover:border-gold-500/50'}`}>
                          {zone.name} <span className="block text-[10px] font-normal text-midnight-400">{zone.available_sun} disp.</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* DATOS DE CONTACTO */}
          <div className="rounded-2xl glass-card p-6 space-y-4">
            <div>
              <h3 className="font-display text-lg font-semibold text-gold-200">Datos de contacto</h3>
              <p className="text-xs text-midnight-300 mb-4">Usaremos estos datos para notificarte cuando aprobemos tu pago y enviarte las entradas.</p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-sm text-midnight-100">Nombre Completo *</label>
                <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑ\s]/g, '') })} className="w-full rounded-xl border border-midnight-600/50 bg-midnight-800/50 px-4 py-3 text-sm text-midnight-50 mt-1" />
              </div>
              <div>
                <label className="text-sm text-midnight-100">Cédula *</label>
                <input type="text" required value={form.cedula} onChange={(e) => setForm({ ...form, cedula: e.target.value.replace(/[^0-9VvEe-]/g, '') })} className="w-full rounded-xl border border-midnight-600/50 bg-midnight-800/50 px-4 py-3 text-sm text-midnight-50 mt-1" />
              </div>
              <div>
                <label className="text-sm text-midnight-100">Teléfono * (Ej: 04121234567)</label>
                <input type="tel" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/[^0-9+]/g, '') })} className="w-full rounded-xl border border-midnight-600/50 bg-midnight-800/50 px-4 py-3 text-sm text-midnight-50 mt-1" />
              </div>
              <div><label className="text-sm text-midnight-100">Email *</label><input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-xl border border-midnight-600/50 bg-midnight-800/50 px-4 py-3 text-sm text-midnight-50 mt-1" /></div>
            </div>
          </div>

          <div className="rounded-2xl glass-card p-6 space-y-4">
            <h3 className="font-display text-lg font-semibold text-gold-200">Entradas y pago</h3>
            
            {/* INVITADOS SÁBADO */}
            {isSaturday && qtySaturday > 0 && (
              <div className="pt-4 border-t border-midnight-600/30">
                <p className="text-sm text-gold-200 mb-1 font-semibold flex items-center gap-2">
                  <CalendarDays className="h-4 w-4" /> Nombres de los asistentes para el Sábado
                </p>
                <p className="text-xs text-midnight-300 mb-3">
                  Escribe el nombre y cédula de cada persona que entrará al teatro. (Si tú vas a entrar, <strong>inclúyete aquí</strong>).
                </p>
                <div className="space-y-3">
                  {Array.from({ length: qtySaturday }).map((_, i) => (
                    <div key={`sat-${i}`} className="flex flex-col gap-2 bg-midnight-900/40 p-3 rounded-xl border border-midnight-700/50">
                      {i === 0 && (
                        <div className="flex justify-end mb-1">
                          <button type="button" onClick={() => handleAutoFillFirstAttendee(0)} className="text-[10px] bg-gold-500/20 text-gold-300 px-2 py-1 rounded hover:bg-gold-500/30 transition-colors">
                            Copiar mis datos de contacto
                          </button>
                        </div>
                      )}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-gold-400 w-6">{i + 1}.</span>
                          <input type="text" placeholder={`Nombre Asistente ${i + 1}`} required value={attendees[i]?.name || ''} onChange={(e) => updateAttendee(i, 'name', e.target.value.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑ\s]/g, ''))} className="w-full rounded-lg border border-midnight-600/50 bg-midnight-800/50 px-3 py-2 text-sm text-midnight-50" />
                        </div>
                        <div className="flex gap-2">
                          <select value={attendees[i]?.isChild ? 'edad' : 'cedula'} onChange={(e) => updateAttendee(i, 'isChild', e.target.value === 'edad')} className="w-1/3 rounded-lg border border-midnight-600/50 bg-midnight-800/50 px-2 py-2 text-sm text-midnight-50">
                            <option value="cedula">C.I.</option>
                            <option value="edad">Edad</option>
                          </select>
                          <input type="text" placeholder={attendees[i]?.isChild ? "Ej: 5" : "Ej: V-12345678"} required value={attendees[i]?.cedula || ''} onChange={(e) => {
                            const val = attendees[i]?.isChild ? e.target.value.replace(/[^0-9]/g, '') : e.target.value.replace(/[^0-9VvEe-]/g, '');
                            updateAttendee(i, 'cedula', val);
                          }} className="w-2/3 rounded-lg border border-midnight-600/50 bg-midnight-800/50 px-3 py-2 text-sm text-midnight-50" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* INVITADOS DOMINGO */}
            {isSunday && qtySunday > 0 && (
              <div className="pt-4 border-t border-midnight-600/30">
                <p className="text-sm text-gold-200 mb-1 font-semibold flex items-center gap-2">
                  <CalendarDays className="h-4 w-4" /> Nombres de los asistentes para el Domingo
                </p>
                <p className="text-xs text-midnight-300 mb-3">
                  Escribe el nombre y cédula de cada persona que entrará al teatro. (Si tú vas a entrar, <strong>inclúyete aquí</strong>).
                </p>
                <div className="space-y-3">
                  {Array.from({ length: qtySunday }).map((_, i) => {
                    const actualIndex = qtySaturday + i;
                    return (
                      <div key={`sun-${i}`} className="flex flex-col gap-2 bg-midnight-900/40 p-3 rounded-xl border border-midnight-700/50">
                        {i === 0 && (
                          <div className="flex justify-end mb-1">
                            <button type="button" onClick={() => handleAutoFillFirstAttendee(actualIndex)} className="text-[10px] bg-gold-500/20 text-gold-300 px-2 py-1 rounded hover:bg-gold-500/30 transition-colors">
                              Copiar mis datos de contacto
                            </button>
                          </div>
                        )}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-gold-400 w-6">{i + 1}.</span>
                            <input type="text" placeholder={`Nombre Asistente ${i + 1}`} required value={attendees[actualIndex]?.name || ''} onChange={(e) => updateAttendee(actualIndex, 'name', e.target.value.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑ\s]/g, ''))} className="w-full rounded-lg border border-midnight-600/50 bg-midnight-800/50 px-3 py-2 text-sm text-midnight-50" />
                          </div>
                          <div className="flex gap-2">
                            <select value={attendees[actualIndex]?.isChild ? 'edad' : 'cedula'} onChange={(e) => updateAttendee(actualIndex, 'isChild', e.target.value === 'edad')} className="w-1/3 rounded-lg border border-midnight-600/50 bg-midnight-800/50 px-2 py-2 text-sm text-midnight-50">
                              <option value="cedula">C.I.</option>
                              <option value="edad">Edad</option>
                            </select>
                            <input type="text" placeholder={attendees[actualIndex]?.isChild ? "Ej: 5" : "Ej: V-12345678"} required value={attendees[actualIndex]?.cedula || ''} onChange={(e) => {
                              const val = attendees[actualIndex]?.isChild ? e.target.value.replace(/[^0-9]/g, '') : e.target.value.replace(/[^0-9VvEe-]/g, '');
                              updateAttendee(actualIndex, 'cedula', val);
                            }} className="w-2/3 rounded-lg border border-midnight-600/50 bg-midnight-800/50 px-3 py-2 text-sm text-midnight-50" />
                          </div>
                        </div>
                      </div>
                    );
                  })}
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

            {!isCash && (
              <div className="bg-midnight-800 p-4 rounded-xl border border-gold-500/20 text-sm">
                <div className="flex justify-between items-center mb-3">
                  <p className="font-bold text-gold-300">Datos para {paymentMethod}:</p>
                  <button type="button" onClick={handleCopyPaymentInfo} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${copied ? 'bg-green-500/20 text-green-400' : 'bg-gold-500/20 text-gold-200 hover:bg-gold-500/30'}`}>
                    {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />} {copied ? '¡Copiado!' : 'Copiar'}
                  </button>
                </div>
                <div className="space-y-1 text-midnight-200">
                  <p><b className="text-midnight-100">Banco:</b> Venezuela (0102)</p>
                  {paymentMethod === 'Pago Móvil' && (<><p><b className="text-midnight-100">Cédula:</b> V-10.697.503</p><p><b className="text-midnight-100">Teléfono:</b> 0424-8046815</p></>)}
                  {paymentMethod === 'Transferencia' && (<><p><b className="text-midnight-100">Titular:</b> DANIEL ALEJANDRO MENDOZA GALINDO</p><p><b className="text-midnight-100">Cuenta:</b> 01020231100000294900</p></>)}
                </div>
                <p className="text-xs text-midnight-400 mt-3 italic">* Por favor, envía el comprobante abajo para validar tu reserva.</p>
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

          {/* TOTALIZADOR */}
          {totalQuantity > 0 && (
            <div className="bg-midnight-900 p-4 rounded-xl border border-gold-500/40 flex flex-col gap-2">
              <div className="flex justify-between items-center">
                <span className="text-midnight-100 font-semibold">Total a pagar:</span>
                <span className="text-2xl font-bold text-gold-300">{total.toLocaleString('es-VE')} Bs.</span>
              </div>
              <div className="text-xs text-midnight-400 text-right">
                {isSaturday && `Sábado (${qtySaturday} en ${selectedZoneSat?.name})`} 
                {isSaturday && isSunday && ' + '} 
                {isSunday && `Domingo (${qtySunday} en ${selectedZoneSun?.name})`}
              </div>
            </div>
          )}

          <button type="submit" disabled={totalQuantity === 0 || loading} className="w-full rounded-2xl gold-gradient px-6 py-4 font-display text-lg font-bold text-midnight-900 disabled:opacity-40">
            {loading ? 'Enviando...' : 'Enviar Reserva'}
          </button>
        </form>
      </div>
    </div>
  );
}