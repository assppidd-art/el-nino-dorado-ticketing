import { useState, useEffect, useMemo, useCallback } from 'react';
import { Shield, Search, Eye, Check, X, Clock, CheckCircle2, XCircle, Theater, Users, TrendingUp, LogOut, ImageOff, Loader2, DollarSign, Phone, Mail, QrCode, Download, Printer, ScanLine, CalendarDays, Store, UserPlus, Bell, MessageCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { supabase } from '@/lib/supabaseClient';
import { type OrderRow, type TicketRow, type ReservationStatus, type ZoneRow, type Attendee, COMMISSION_TEATRO, COMMISSION_GRUPO, PREVENTA_PRICE } from '@/types';
import toast from 'react-hot-toast';

type StatusFilter = 'Todas' | ReservationStatus;
interface AdminPanelProps { onLogout: () => void; onNavigateToScanner: () => void; }

export default function AdminPanel({ onLogout, onNavigateToScanner }: AdminPanelProps) {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [zones, setZones] = useState<ZoneRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<StatusFilter>('Todas');
  const [search, setSearch] = useState('');
  const [viewingReceipt, setViewingReceipt] = useState<OrderRow | null>(null);
  const [viewingTickets, setViewingTickets] = useState<OrderRow | null>(null);
  const [ticketsData, setTicketsData] = useState<TicketRow[]>([]);
  const [approvingOrder, setApprovingOrder] = useState<OrderRow | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  
  const [isManualSale, setIsManualSale] = useState(false);
  const [manualLoading, setManualLoading] = useState(false);
  const [manualData, setManualData] = useState({
    name: '', cedula: '', phone: '', email: '', zone_id: 1, quantity: 1, event_date: 'Sábado 23 de Enero', method: 'Efectivo' as any
  });
  const [manualAttendees, setManualAttendees] = useState<Attendee[]>([{ name: '', cedula: '', isChild: false }]);

  const [exportDay, setExportDay] = useState<'Todos' | 'Sábado' | 'Domingo'>('Todos');

  // 👇 NUEVOS ESTADOS PARA LA CAMPAÑA DE RECORDATORIOS
  const [isReminderModal, setIsReminderModal] = useState(false);
  const [sentReminders, setSentReminders] = useState<number[]>([]);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    
    const { data: ordersData, error: fetchError } = await supabase.from('orders').select('*').order('created_at', { ascending: false });
    if (fetchError) { 
      toast.error('Error al cargar las reservas.'); 
      setLoading(false); 
      return; 
    }
    setOrders((ordersData as OrderRow[]) || []);

    const { data: zonesData } = await supabase.from('zones').select('*').order('name');
    if (zonesData && zonesData.length > 0) {
      const typedZones = zonesData as ZoneRow[];
      setZones(typedZones);
      setManualData((prev) =>
        typedZones.some((z) => z.id === prev.zone_id) ? prev : { ...prev, zone_id: typedZones[0].id }
      );
    }

    setLoading(false);
  }, []);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const getZoneName = (id: number | null) => {
    if (!id) return 'N/A';
    const zone = zones.find(z => z.id === id);
    return zone ? zone.name : `Zona ${id}`;
  };

  const filtered = useMemo(() => {
    return orders.filter((r) => {
      const matchFilter = filter === 'Todas' || r.status === filter;
      const s = search.toLowerCase();
      const matchSearch = (r.customer_name?.toLowerCase() || '').includes(s) || (r.customer_id_number?.toLowerCase() || '').includes(s);
      return matchFilter && matchSearch;
    });
  }, [orders, filter, search]);

  // Lista de solo los aprobados para la campaña
  const approvedOrders = useMemo(() => {
    return orders.filter((r) => r.status === 'Aprobado');
  }, [orders]);

  const stats = useMemo(() => {
    const approved = orders.filter((r) => r.status === 'Aprobado');
    const grossRevenue = approved.reduce((sum, r) => sum + (r.total_bs || 0), 0);
    const grupoAmount = Math.round(grossRevenue * COMMISSION_GRUPO);
    const teatroAmount = Math.round(grossRevenue * COMMISSION_TEATRO);
    const pendingCount = orders.filter((r) => r.status === 'Pendiente').length;
    const totalTickets = approved.reduce((sum, r) => sum + (r.quantity || 0), 0);
    return { total: orders.length, pending: pendingCount, approved: approved.length, grossRevenue, grupoAmount, teatroAmount, totalTickets };
  }, [orders]);

  const chartData = useMemo(() => {
    const approved = orders.filter((r) => r.status === 'Aprobado');
    const colors = ['#fbbf24', '#c89e62', '#38bdf8', '#34d399'];

    return zones.map((zone, idx) => {
      const tickets = approved.reduce((sum, r) => {
        let q = 0;
        if (r.zone_id_sat === zone.id) q += r.qty_saturday || 0;
        if (r.zone_id_sun === zone.id) q += r.qty_sunday || 0;
        return sum + q;
      }, 0);
      return { zone: zone.name, tickets, fill: colors[idx % colors.length] };
    });
  }, [orders, zones]);

  const confirmApprove = async () => {
    if (!approvingOrder) return;
    setActionLoading(true);
    const { error: rpcError } = await supabase.rpc('approve_order', { order_id: approvingOrder.id });
    
    if (rpcError) { 
      toast.error('Error al aprobar: ' + rpcError.message); 
      setActionLoading(false); 
      setApprovingOrder(null); 
      return; 
    }
    
    toast.success('¡Reserva aprobada con éxito! 🎉');
    setActionLoading(false);
    setApprovingOrder(null);
    await fetchOrders();
  };

  const handleReject = async (id: number) => {
    if (!window.confirm("¿Estás seguro de que deseas cancelar/rechazar esta reserva?")) return;
    
    const { error: updateError } = await supabase.from('orders').update({ status: 'Rechazado' }).eq('id', id);
    
    if (updateError) { 
      toast.error('Error al rechazar la reserva.'); 
      return; 
    }
    
    toast.success('Reserva cancelada correctamente.');
    await fetchOrders();
  };

  const openTicketsModal = async (order: OrderRow) => {
    setViewingTickets(order);
    const { data, error } = await supabase.from('tickets').select('*').eq('order_id', order.id);
    if (!error) setTicketsData(data || []);
  };

  const handleManualQtyChange = (qty: number) => {
    setManualData({ ...manualData, quantity: qty });
    const newAtt = [...manualAttendees];
    if (qty > newAtt.length) {
      for (let i = newAtt.length; i < qty; i++) newAtt.push({ name: '', cedula: '', isChild: false });
    } else {
      newAtt.splice(qty);
    }
    setManualAttendees(newAtt);
  };

  const updateManualAttendee = (index: number, field: keyof Attendee, value: string | boolean) => {
    setManualAttendees((prev) => prev.map((att, i) => (i === index ? { ...att, [field]: value } : att)));
  };

  const submitManualSale = async (e: React.FormEvent) => {
    e.preventDefault();
    if (manualAttendees.some(a => !a.name.trim() || !a.cedula.trim())) {
      toast.error('Debes llenar los datos de todos los asistentes.');
      return;
    }
    
    setManualLoading(true);
    const totalBs = manualData.quantity * PREVENTA_PRICE;

    const formattedManualAttendees = manualAttendees.map(att => ({
      name: att.name.trim(),
      cedula: att.isChild ? `Edad: ${att.cedula.trim()}` : att.cedula.trim()
    }));

    let cleanManualPhone = manualData.phone.replace(/\D/g, '');
    if (cleanManualPhone.startsWith('0')) cleanManualPhone = '58' + cleanManualPhone.substring(1);

    const isSat = manualData.event_date.includes('Sábado');
    const qtySat = isSat ? manualData.quantity : 0;
    const qtySun = !isSat ? manualData.quantity : 0;

    const { data, error: insertError } = await supabase.from('orders').insert({
      customer_name: manualData.name,
      customer_id_number: manualData.cedula,
      customer_phone: cleanManualPhone || '0000000000',
      customer_email: manualData.email || `taquilla_${Date.now()}@teatro.com`,
      zone_id: manualData.zone_id,
      quantity: manualData.quantity,
      payment_method: manualData.method,
      total_bs: totalBs,
      status: 'Pendiente',
      event_date: manualData.event_date,
      attendees: formattedManualAttendees,
      receipt_image_url: null,
      qty_saturday: qtySat,
      qty_sunday: qtySun,
      zone_id_sat: isSat ? manualData.zone_id : null,
      zone_id_sun: !isSat ? manualData.zone_id : null
    }).select().single();

    if (insertError) {
      toast.error('Error al crear orden: ' + insertError.message);
      setManualLoading(false);
      return;
    }

    const { error: rpcError } = await supabase.rpc('approve_order', { order_id: data.id });

    if (rpcError) {
      toast.error('Error al generar QRs: ' + rpcError.message);
      setManualLoading(false);
      return;
    }

    toast.success('¡Venta registrada y QRs generados con éxito! 🎟️');
    setIsManualSale(false);
    setManualData({ name: '', cedula: '', phone: '', email: '', zone_id: 1, quantity: 1, event_date: 'Sábado 23 de Enero', method: 'Efectivo' });
    setManualAttendees([{ name: '', cedula: '', isChild: false }]);
    setManualLoading(false);
    fetchOrders();
  };

  const exportToCSV = () => {
    const headers = [
      'ID_Entrada', 'ID_Orden', 'Fecha_Compra', 'Comprador', 'Cedula_Comprador', 'Telefono', 'Email', 
      'Día_Obra', 'Zona', 'Asistente', 'Tipo_Asistente', 'Documento_Edad', 
      'Estado', 'Metodo_Pago', 'Precio_Unitario', 'Total_Orden'
    ];
    
    const rows: string[] = [];

    const esc = (str: any) => {
      if (str === null || str === undefined) return '""';
      return `"${String(str).replace(/"/g, '""')}"`;
    };

    const forceText = (str: any) => {
      if (!str) return '""';
      return `="${String(str).replace(/"/g, '""')}"`;
    };

    filtered.forEach(r => {
      if (r.attendees && r.attendees.length > 0) {
        const totalQty = r.attendees.length;
        const unitPrice = totalQty > 0 ? Math.round((r.total_bs || 0) / totalQty) : 0;
        
        const dateObj = r.created_at ? new Date(r.created_at) : new Date();
        const purchaseDate = `${dateObj.toLocaleDateString('es-VE')} ${dateObj.toLocaleTimeString('es-VE')}`;

        r.attendees.forEach((att, index) => {
          const isSaturdayTicket = index < (r.qty_saturday || 0);
          
          let dia = isSaturdayTicket ? 'Sábado 23 de Enero' : 'Domingo 24 de Enero';
          let zona = isSaturdayTicket ? getZoneName(r.zone_id_sat) : getZoneName(r.zone_id_sun);

          if (exportDay === 'Sábado' && !isSaturdayTicket) return;
          if (exportDay === 'Domingo' && isSaturdayTicket) return;

          let tipoAsistente = 'Adulto';
          let documento = att.cedula;

          if (att.cedula && att.cedula.toString().toLowerCase().includes('edad:')) {
            tipoAsistente = 'Niño';
            documento = att.cedula.replace(/edad:/i, '').trim();
          }

          const ticketId = `ORD-${r.id}-${String(index + 1).padStart(2, '0')}`;

          rows.push([
            esc(ticketId),
            esc(r.id),
            esc(purchaseDate),
            esc(r.customer_name),
            forceText(r.customer_id_number),
            forceText(r.customer_phone),
            esc(r.customer_email),
            esc(dia),
            esc(zona),
            esc(att.name),
            esc(tipoAsistente),
            forceText(documento),
            esc(r.status),
            esc(r.payment_method),
            esc(unitPrice),
            esc(r.total_bs)
          ].join(','));
        });
      }
    });

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    
    const fileDay = exportDay === 'Todos' ? 'Completa' : exportDay;
    link.download = `Lista_Asistencia_${fileDay}_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    toast.success(`CSV (${exportDay}) descargado correctamente.`);
  };

  const formatWhatsAppPhone = (phone: string | null | undefined): string | null => {
    if (!phone) return null;
    let clean = phone.replace(/\D/g, '');
    if (!clean || /^0+$/.test(clean) || clean.length < 10) return null;
    if (clean.startsWith('0')) clean = '58' + clean.substring(1);
    return clean;
  };

  const getReminderWhatsAppLink = (order: OrderRow) => {
    const clean = formatWhatsAppPhone(order.customer_phone);
    if (!clean) return null;
    const message = `¡Hola ${order.customer_name}! 👋 Te recordamos que tu entrada para "El Niño Dorado" es el *${order.event_date}* a las *4:00 PM* en Teatrex El Bosque. 🎭 Por favor, ten a la mano tu código QR para agilizar tu entrada. ¡Te esperamos!`;
    return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
  };

  const getContactWhatsAppLink = (order: OrderRow) => {
    const clean = formatWhatsAppPhone(order.customer_phone);
    if (!clean) return null;
    const text = encodeURIComponent(`Hola ${order.customer_name}, te saludamos del grupo teatral Octava Estrella.`);
    return `https://wa.me/${clean}?text=${text}`;
  };

  // Función para marcar como enviado en la lista local
  const handleSendReminder = (id: number) => {
    if (!sentReminders.includes(id)) {
      setSentReminders(prev => [...prev, id]);
    }
  };

  if (loading) return <div className="min-h-screen bg-night-sky flex items-center justify-center"><Loader2 className="h-8 w-8 text-gold-300 animate-spin" /></div>;

  return (
    <div className="relative min-h-screen bg-night-sky pt-20 pb-12 print:bg-white print:pt-0">
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 print:hidden">
        <div className="mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <h2 className="font-display text-2xl font-bold text-gold-200">Panel de Administración</h2>
          <div className="flex flex-wrap gap-2 items-center">
            <button type="button" onClick={() => setIsReminderModal(true)} className="flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2 text-sm text-amber-400 hover:bg-amber-500/20 transition-all font-bold">
              <Bell className="h-4 w-4" /> Recordatorios
            </button>
            <button type="button" onClick={() => setIsManualSale(true)} className="flex items-center gap-2 rounded-xl border border-sky-500/40 bg-sky-500/10 px-4 py-2 text-sm text-sky-400 hover:bg-sky-500/20 transition-all">
              <Store className="h-4 w-4" /> Venta Manual
            </button>
            <button type="button" onClick={onNavigateToScanner} className="flex items-center gap-2 rounded-xl border border-green-500/40 bg-green-500/10 px-4 py-2 text-sm text-green-400 hover:bg-green-500/20 transition-all">
              <ScanLine className="h-4 w-4" /> Escáner
            </button>
            
            <div className="flex items-center bg-midnight-800 rounded-xl border border-gold-500/40 overflow-hidden shadow-sm">
              <select 
                value={exportDay} 
                onChange={(e) => setExportDay(e.target.value as any)} 
                className="bg-transparent text-gold-200 text-sm px-3 py-2 outline-none cursor-pointer hover:bg-midnight-700 transition-colors"
              >
                <option value="Todos" className="bg-midnight-900 text-white">Ambos Días</option>
                <option value="Sábado" className="bg-midnight-900 text-white">Solo Sábado</option>
                <option value="Domingo" className="bg-midnight-900 text-white">Solo Domingo</option>
              </select>
              <button type="button" onClick={exportToCSV} className="flex items-center gap-2 bg-gold-500/10 px-4 py-2 text-sm text-gold-200 hover:bg-gold-500/20 transition-all border-l border-gold-500/40">
                <Download className="h-4 w-4" /> CSV
              </button>
            </div>

            <button type="button" onClick={async () => { await supabase.auth.signOut(); onLogout(); }} className="flex items-center gap-2 rounded-xl border border-midnight-600/40 px-4 py-2 text-sm text-midnight-200 hover:text-red-300 transition-all">
              <LogOut className="h-4 w-4" /> Salir
            </button>
          </div>
        </div>

        {/* RESTO DE LA VISTA DE TABLA Y TARJETAS (Mismo código que ya tenías) */}
        <div className="mb-6 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <StatCard icon={DollarSign} label="Total Bruto" value={`${stats.grossRevenue.toLocaleString('es-VE')} Bs.`} />
          <StatCard icon={Users} label="Grupo (60%)" value={`${stats.grupoAmount.toLocaleString('es-VE')} Bs.`} accent="text-green-400" />
          <StatCard icon={Theater} label="Teatro (40%)" value={`${stats.teatroAmount.toLocaleString('es-VE')} Bs.`} accent="text-sky-400" />
          <StatCard icon={TrendingUp} label="Entradas" value={stats.totalTickets.toString()} />
        </div>

        <div className="mb-6 rounded-2xl glass-card p-6 h-64 hidden sm:block print:hidden">
          <ResponsiveContainer width="100%" height="100%"><BarChart data={chartData}><CartesianGrid strokeDasharray="3 3" stroke="#1e3258" /><XAxis dataKey="zone" stroke="#9aaad0" /><YAxis stroke="#9aaad0" /><Tooltip /><Bar dataKey="tickets" fill="#fbbf24" radius={[8, 8, 0, 0]} /></BarChart></ResponsiveContainer>
        </div>

        <div className="flex flex-col gap-3 mb-6">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-midnight-400" />
            <input type="text" placeholder="Buscar por nombre o cédula..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full rounded-xl border border-midnight-600/50 bg-midnight-800/50 pl-10 pr-4 py-2.5 text-sm text-midnight-50" />
          </div>
          <div className="flex flex-wrap gap-2">
            {(['Todas', 'Pendiente', 'Aprobado', 'Rechazado'] as StatusFilter[]).map((f) => (
              <button type="button" key={f} onClick={() => setFilter(f)} className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-all ${filter === f ? 'bg-gold-500/20 text-gold-200 border border-gold-400/40' : 'border border-midnight-600/40 text-midnight-200'}`}>{f}</button>
            ))}
          </div>
        </div>

        {/* VISTA DE TABLA */}
        <div className="hidden md:block rounded-2xl glass-card overflow-hidden">
          <table className="w-full text-left min-w-[1000px]">
            <thead><tr className="border-b border-midnight-600/40"><Th>Cliente</Th><Th>Día y Zona</Th><Th>Contacto</Th><Th>Cant.</Th><Th>Monto</Th><Th>Estado</Th><Th>Acciones</Th></tr></thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id} className="border-b border-midnight-700/30">
                  <Td><p className="font-semibold text-midnight-50">{r.customer_name}</p><p className="text-xs text-midnight-300">{r.customer_id_number}</p></Td>
                  
                  <Td>
                    <div className="text-xs space-y-1">
                      {r.qty_saturday > 0 && (
                        <span className="flex items-center gap-1 text-gold-200 bg-gold-500/10 px-2 py-0.5 rounded w-max">
                          Sáb: {getZoneName(r.zone_id_sat)} ({r.qty_saturday})
                        </span>
                      )}
                      {r.qty_sunday > 0 && (
                        <span className="flex items-center gap-1 text-sky-200 bg-sky-500/10 px-2 py-0.5 rounded w-max">
                          Dom: {getZoneName(r.zone_id_sun)} ({r.qty_sunday})
                        </span>
                      )}
                    </div>
                  </Td>
                  
                  <Td>
                    <div className="flex gap-2">
                      {getContactWhatsAppLink(r) && (
                        <a href={getContactWhatsAppLink(r)!} target="_blank" rel="noreferrer" title="Contactar" className="p-1.5 bg-green-500/10 text-green-400 rounded-lg hover:bg-green-500/20"><Phone className="h-4 w-4" /></a>
                      )}
                      <a href={`mailto:${r.customer_email}`} className="p-1.5 bg-blue-500/10 text-blue-400 rounded-lg hover:bg-blue-500/20"><Mail className="h-4 w-4" /></a>
                    </div>
                  </Td>
                  <Td>{r.quantity}</Td>
                  <Td className="text-gold-300">{r.total_bs?.toLocaleString('es-VE')} Bs.</Td>
                  <Td><StatusBadge status={r.status} /></Td>
                  <Td>
                    <div className="flex gap-1.5">
                      <button type="button" onClick={() => setViewingReceipt(r)} className="p-2 bg-midnight-700/50 rounded-lg hover:text-gold-200"><Eye className="h-4 w-4" /></button>
                      
                      {r.status === 'Aprobado' && (
                        <>
                          <button type="button" onClick={() => openTicketsModal(r)} className="p-2 bg-gold-500/20 text-gold-300 rounded-lg hover:bg-gold-500/30"><QrCode className="h-4 w-4" /></button>
                          {r.payment_method === 'Efectivo' && (
                            <button type="button" onClick={() => handleReject(r.id)} className="p-2 bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500/20 border border-red-500/30" title="Cancelar Entrada (No asistió)"><X className="h-4 w-4" /></button>
                          )}
                        </>
                      )}
                      
                      {r.status === 'Pendiente' && (
                        <>
                          <button type="button" onClick={() => setApprovingOrder(r)} className="p-2 bg-midnight-700/50 rounded-lg hover:text-green-400"><Check className="h-4 w-4" /></button>
                          <button type="button" onClick={() => handleReject(r.id)} className="p-2 bg-midnight-700/50 rounded-lg hover:text-red-400"><X className="h-4 w-4" /></button>
                        </>
                      )}

                      {r.status === 'Rechazado' && (
                        <button type="button" onClick={() => setApprovingOrder(r)} className="p-2 bg-green-500/10 text-green-400 rounded-lg hover:bg-green-500/20 border border-green-500/30" title="Aprobar Reserva"><Check className="h-4 w-4" /></button>
                      )}
                    </div>
                  </Td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* VISTA DE TARJETAS (Móvil) */}
        <div className="md:hidden space-y-4">
          {filtered.map((r) => (
            <div key={r.id} className="glass-card p-4 rounded-2xl space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-bold text-midnight-50 text-lg">{r.customer_name}</p>
                  <p className="text-xs text-midnight-300">CI: {r.customer_id_number}</p>
                </div>
                <StatusBadge status={r.status} />
              </div>
              
              <div className="text-sm space-y-1 bg-midnight-900/50 p-3 rounded-xl border border-midnight-700/50">
                {r.qty_saturday > 0 && (
                  <p className="text-gold-200 flex items-center justify-between">
                    <span>Sábado 23:</span> <span className="font-bold">{getZoneName(r.zone_id_sat)} ({r.qty_saturday})</span>
                  </p>
                )}
                {r.qty_sunday > 0 && (
                  <p className="text-sky-200 flex items-center justify-between">
                    <span>Domingo 24:</span> <span className="font-bold">{getZoneName(r.zone_id_sun)} ({r.qty_sunday})</span>
                  </p>
                )}
                <div className="border-t border-midnight-700 my-2 pt-2 flex justify-between items-center">
                  <span className="text-midnight-400">Total:</span> <span className="text-gold-300 font-bold">{(r.total_bs || 0).toLocaleString('es-VE')} Bs.</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => setViewingReceipt(r)} className="flex-1 flex justify-center items-center gap-2 py-2 bg-midnight-700/50 rounded-lg text-sm text-midnight-200"><Eye className="h-4 w-4" /> Comprobante</button>
                {getContactWhatsAppLink(r) && (
                  <a href={getContactWhatsAppLink(r)!} target="_blank" rel="noreferrer" className="flex justify-center items-center p-2 bg-green-500/10 text-green-400 rounded-lg"><Phone className="h-4 w-4" /></a>
                )}
                <a href={`mailto:${r.customer_email}`} className="flex justify-center items-center p-2 bg-blue-500/10 text-blue-400 rounded-lg"><Mail className="h-4 w-4" /></a>
              </div>

              {r.status === 'Pendiente' && (
                <div className="flex gap-2 pt-2 border-t border-midnight-600/30">
                  <button type="button" onClick={() => setApprovingOrder(r)} className="flex-1 flex justify-center items-center gap-1 py-2.5 bg-green-500/20 text-green-400 font-bold rounded-lg active:bg-green-500/40"><Check className="h-4 w-4" /> Aprobar</button>
                  <button type="button" onClick={() => handleReject(r.id)} className="flex-1 flex justify-center items-center gap-1 py-2.5 bg-red-500/20 text-red-400 font-bold rounded-lg active:bg-red-500/40"><X className="h-4 w-4" /> Rechazar</button>
                </div>
              )}
              
              {r.status === 'Aprobado' && (
                <div className="flex flex-col gap-2">
                  <div className="flex gap-2">
                    <button type="button" onClick={() => openTicketsModal(r)} className="flex-1 flex justify-center items-center gap-1 py-2.5 bg-gold-500/20 text-gold-300 font-bold rounded-lg active:bg-gold-500/40"><QrCode className="h-4 w-4" /> Ver QRs</button>
                    {r.payment_method === 'Efectivo' && (
                      <button type="button" onClick={() => handleReject(r.id)} className="flex-1 flex justify-center items-center gap-1 py-2.5 bg-red-500/20 text-red-400 font-bold rounded-lg active:bg-red-500/40">
                        <X className="h-4 w-4" /> Cancelar
                      </button>
                    )}
                  </div>
                </div>
              )}

              {r.status === 'Rechazado' && (
                <div className="pt-2 border-t border-midnight-600/30">
                  <button type="button" onClick={() => setApprovingOrder(r)} className="w-full flex justify-center items-center gap-1 py-2.5 bg-green-500/20 text-green-400 font-bold rounded-lg active:bg-green-500/40">
                    <Check className="h-4 w-4" /> Aprobar Reserva
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

      </div>

      {/* 👇 NUEVO MODAL DE RECORDATORIOS MASIVOS */}
      {isReminderModal && (
        <Modal onClose={() => setIsReminderModal(false)} title="Campaña de Recordatorios">
          <div className="space-y-4">
            <p className="text-sm text-midnight-200">
              Haz clic en cada botón para enviar el recordatorio por WhatsApp. Los que ya enviaste se marcarán con un ✓.
            </p>
            <div className="max-h-[60vh] overflow-y-auto space-y-2 pr-2">
              {approvedOrders.length === 0 ? (
                <p className="text-center text-midnight-400 py-4">No hay reservas aprobadas aún.</p>
              ) : (
                approvedOrders.map((order) => {
                  const isSent = sentReminders.includes(order.id);
                  const reminderUrl = getReminderWhatsAppLink(order);
                  return (
                    <div key={order.id} className={`flex items-center justify-between p-3 rounded-xl border transition-colors ${isSent ? 'bg-green-500/10 border-green-500/30' : 'bg-midnight-800 border-midnight-600'}`}>
                      <div>
                        <p className="font-bold text-midnight-50 text-sm">{order.customer_name}</p>
                        <p className="text-[10px] text-midnight-300">{order.event_date} | {reminderUrl ? order.customer_phone : 'Sin teléfono'}</p>
                      </div>
                      {!reminderUrl ? (
                        <span className="text-midnight-400 text-xs px-3 py-2">Sin teléfono</span>
                      ) : isSent ? (
                        <span className="flex items-center gap-1 text-green-400 text-xs font-bold px-3 py-2">
                          <CheckCircle2 className="h-4 w-4" /> Enviado
                        </span>
                      ) : (
                        <a 
                          href={reminderUrl} 
                          target="_blank" 
                          rel="noreferrer"
                          onClick={() => handleSendReminder(order.id)}
                          className="flex items-center gap-1 bg-green-500 hover:bg-green-400 text-white text-xs font-bold px-3 py-2 rounded-lg transition-colors"
                        >
                          <MessageCircle className="h-3 w-3" /> Enviar
                        </a>
                      )}
                    </div>
                  );
                })
              )}
            </div>
            <div className="pt-2 border-t border-midnight-600/30 flex justify-between items-center text-xs text-midnight-400">
              <span>Total enviados: {sentReminders.length} de {approvedOrders.length}</span>
              <button type="button" onClick={() => setSentReminders([])} className="text-amber-400 hover:underline">Reiniciar contador</button>
            </div>
          </div>
        </Modal>
      )}

      {/* Modales existentes */}
      {viewingReceipt && (
        <Modal onClose={() => setViewingReceipt(null)} title={`Reserva — ${viewingReceipt.customer_name}`}>
          <div className="space-y-4">
            {viewingReceipt.receipt_image_url ? <img src={viewingReceipt.receipt_image_url!} alt="Comprobante" className="max-h-64 mx-auto rounded-xl" /> : <p className="text-center py-4 text-midnight-300">Sin comprobante</p>}
            <div className="p-3 bg-midnight-800 rounded-xl text-sm">
              <p><b>Teléfono:</b> {viewingReceipt.customer_phone}</p>
              <p><b>Email:</b> {viewingReceipt.customer_email}</p>
            </div>
            
            <div className="p-3 bg-midnight-800 rounded-xl">
              <p className="text-gold-200 font-semibold mb-3 text-sm">Asistentes:</p>
              
              {viewingReceipt.qty_saturday > 0 && (
                <div className="mb-4">
                  <p className="text-xs font-bold text-gold-300 bg-gold-500/10 px-2 py-1 rounded mb-2">
                    Sábado 23 de Enero - {getZoneName(viewingReceipt.zone_id_sat)}
                  </p>
                  <ul className="space-y-1 text-sm text-midnight-200">
                    {(viewingReceipt.attendees || []).slice(0, viewingReceipt.qty_saturday || 0).map((att, i) => (
                      <li key={i} className="flex justify-between border-b border-midnight-700/50 pb-1 last:border-0">
                        <span>{i + 1}. {att.name}</span>
                        <span className="text-midnight-400">{att.cedula}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {viewingReceipt.qty_sunday > 0 && (
                <div>
                  <p className="text-xs font-bold text-sky-300 bg-sky-500/10 px-2 py-1 rounded mb-2">
                    Domingo 24 de Enero - {getZoneName(viewingReceipt.zone_id_sun)}
                  </p>
                  <ul className="space-y-1 text-sm text-midnight-200">
                    {(viewingReceipt.attendees || []).slice(viewingReceipt.qty_saturday || 0).map((att, i) => (
                      <li key={i} className="flex justify-between border-b border-midnight-700/50 pb-1 last:border-0">
                        <span>{i + 1}. {att.name}</span>
                        <span className="text-midnight-400">{att.cedula}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </Modal>
      )}

      {approvingOrder && (
        <Modal onClose={() => setApprovingOrder(null)} title="Aprobar Reserva">
          <p className="mb-4 text-midnight-100">Aprobar reserva de <b className="text-gold-200">{approvingOrder.customer_name}</b> por <b className="text-gold-300">{approvingOrder.total_bs?.toLocaleString('es-VE')} Bs.</b></p>
          <div className="flex gap-3">
            <button type="button" onClick={() => setApprovingOrder(null)} className="flex-1 border border-midnight-600 py-2 rounded-xl text-midnight-200">Cancelar</button>
            <button type="button" onClick={confirmApprove} disabled={actionLoading} className="flex-1 bg-green-600 py-2 rounded-xl text-white">{actionLoading ? 'Aprobando...' : 'Confirmar'}</button>
          </div>
        </Modal>
      )}

      {viewingTickets && (
        <Modal onClose={() => setViewingTickets(null)} title="Entradas Generadas">
          <div className="space-y-6 max-h-[60vh] overflow-y-auto pr-2 print:max-h-none print:overflow-visible" id="print-area">
            {ticketsData.map((t, idx) => (
              <div key={t.id} className="ticket-card bg-white rounded-2xl overflow-hidden shadow-md border border-gray-300 text-gray-900 flex flex-col sm:flex-row relative">
                <div className="w-full h-2 sm:w-2 sm:h-full bg-gradient-to-r from-amber-400 to-amber-600 absolute top-0 left-0 sm:right-0 sm:left-auto"></div>
                <div className="flex-1 p-6 flex flex-col justify-between">
                  <div>
                    <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight text-gray-900 mb-1">El Niño Dorado</h2>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-4">Escrita y dirigida por Daniel Ferb</p>
                    <div className="grid grid-cols-2 gap-y-3 text-sm mb-4">
                      <div className="col-span-2 sm:col-span-1"><span className="text-gray-500 block text-xs">Fecha de la Obra</span><span className="font-bold text-gray-900">{t.event_date}</span></div>
                      <div className="col-span-2 sm:col-span-1"><span className="text-gray-500 block text-xs">Hora</span><span className="font-bold text-gray-900">4:00 PM</span></div>
                      <div className="col-span-2 sm:col-span-1"><span className="text-gray-500 block text-xs">Lugar</span><span className="font-bold text-gray-900">Teatrex El Bosque</span></div>
                      <div className="col-span-2 sm:col-span-1"><span className="text-gray-500 block text-xs">Zona</span><span className="font-bold text-gray-900">{getZoneName(t.zone_id)}</span></div>
                    </div>
                    <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
                      <p className="text-xs text-gray-500">Entrada válida para:</p>
                      <p className="font-bold text-lg text-gray-900 leading-tight">{t.attendee_name}</p>
                      <p className="text-xs text-gray-600">ID / Edad: {t.attendee_cedula}</p>
                    </div>
                  </div>
                  <div className="text-[10px] text-gray-400 mt-4">Comprado por: {viewingTickets.customer_name} el {new Date(viewingTickets.created_at).toLocaleDateString()}</div>
                </div>
                <div className="bg-gray-50 p-6 flex flex-col items-center justify-center border-t sm:border-t-0 sm:border-l border-dashed border-gray-300 min-w-[160px]">
                  <img src={`https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${t.ticket_code}`} alt="QR" className="w-[120px] h-[120px]" />
                  <p className="text-[9px] font-mono text-gray-500 mt-2 text-center break-all w-[120px]">{t.ticket_code.substring(0, 18)}...</p>
                </div>
              </div>
            ))}
          </div>
          <button type="button" onClick={() => window.print()} className="mt-4 w-full flex justify-center items-center gap-2 bg-midnight-700 py-3 rounded-xl text-white hover:bg-midnight-600 transition print:hidden"><Printer className="h-5 w-5" /> Imprimir / Guardar PDF</button>
        </Modal>
      )}

      {isManualSale && (
        <Modal onClose={() => setIsManualSale(false)} title="Venta Manual (Taquilla)">
          <form onSubmit={submitManualSale} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-midnight-200">Nombre *</label>
                <input required value={manualData.name} onChange={e => setManualData({...manualData, name: e.target.value.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑ\s]/g, '')})} placeholder="Ej: Juan Pérez" className="w-full rounded-lg bg-midnight-800 p-2 text-sm text-white mt-1" />
              </div>
              <div>
                <label className="text-xs text-midnight-200">Cédula *</label>
                <input required value={manualData.cedula} onChange={e => setManualData({...manualData, cedula: e.target.value.replace(/[^0-9VvEe-]/g, '')})} placeholder="Ej: V-12345678" className="w-full rounded-lg bg-midnight-800 p-2 text-sm text-white mt-1" />
              </div>
            </div>

            <div>
              <label className="text-xs text-midnight-200">Teléfono (Opcional)</label>
              <input type="tel" value={manualData.phone} onChange={e => setManualData({...manualData, phone: e.target.value.replace(/[^0-9+]/g, '')})} placeholder="Ej: 04121234567" className="w-full rounded-lg bg-midnight-800 p-2 text-sm text-white mt-1" />
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-midnight-200">Función *</label>
                <select value={manualData.event_date} onChange={e => setManualData({...manualData, event_date: e.target.value})} className="w-full rounded-lg bg-midnight-800 p-2 text-sm text-white mt-1">
                  <option value="Sábado 23 de Enero">Sábado 23 de Enero</option>
                  <option value="Domingo 24 de Enero">Domingo 24 de Enero</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-midnight-200">Zona *</label>
                <select value={manualData.zone_id} onChange={e => setManualData({...manualData, zone_id: Number(e.target.value)})} className="w-full rounded-lg bg-midnight-800 p-2 text-sm text-white mt-1">
                  {zones.map(z => <option key={z.id} value={z.id}>{z.name}</option>)}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-midnight-200">Cantidad *</label>
                <select value={manualData.quantity} onChange={e => handleManualQtyChange(Number(e.target.value))} className="w-full rounded-lg bg-midnight-800 p-2 text-sm text-white mt-1">
                  {[1,2,3,4,5,6,7,8,9,10].map(n => <option key={n} value={n}>{n} Entradas</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-midnight-200">Pago *</label>
                <select value={manualData.method} onChange={e => setManualData({...manualData, method: e.target.value as any})} className="w-full rounded-lg bg-midnight-800 p-2 text-sm text-white mt-1">
                  <option value="Efectivo">Efectivo</option>
                  <option value="Pago Móvil">Pago Móvil</option>
                  <option value="Transferencia">Transferencia</option>
                </select>
              </div>
            </div>

            <div className="pt-2 border-t border-midnight-600/30">
              <p className="text-xs text-gold-200 font-bold mb-2 flex items-center gap-1"><UserPlus className="h-3 w-3"/> Datos de los Asistentes</p>
              <div className="space-y-2">
                {manualAttendees.map((att, i) => (
                  <div key={i} className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input placeholder={`Nombre Asist. ${i+1}`} required value={att.name} onChange={e => {
                      updateManualAttendee(i, 'name', e.target.value.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑ\s]/g, ''));
                    }} className="w-full rounded-lg bg-midnight-900 p-2 text-xs text-white" />
                    
                    <div className="flex gap-2">
                      <select
                        value={att.isChild ? 'edad' : 'cedula'}
                        onChange={e => {
                          updateManualAttendee(i, 'isChild', e.target.value === 'edad');
                        }}
                        className="w-1/3 rounded-lg bg-midnight-900 p-2 text-xs text-white"
                      >
                        <option value="cedula">C.I.</option>
                        <option value="edad">Edad</option>
                      </select>
                      <input 
                        placeholder={att.isChild ? "Ej: 5" : "Ej: V-12345"} 
                        required 
                        value={att.cedula} 
                        onChange={e => {
                          const valorLimpio = att.isChild 
                            ? e.target.value.replace(/[^0-9]/g, '') 
                            : e.target.value.replace(/[^0-9VvEe-]/g, '');
                          updateManualAttendee(i, 'cedula', valorLimpio);
                        }} 
                        className="w-2/3 rounded-lg bg-midnight-900 p-2 text-xs text-white" 
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-midnight-800 p-3 rounded-lg flex justify-between items-center mt-2">
              <span className="text-sm text-midnight-200">Total:</span>
              <span className="text-lg font-bold text-gold-300">{(manualData.quantity * PREVENTA_PRICE).toLocaleString('es-VE')} Bs.</span>
            </div>

            <button type="submit" disabled={manualLoading} className="w-full bg-green-600 text-white font-bold py-3 rounded-xl hover:bg-green-500 flex justify-center items-center gap-2">
              {manualLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Check className="h-5 w-5" />} Registrar Venta y Generar QRs
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, accent = 'text-midnight-50' }: any) { return <div className="rounded-xl glass-card p-4"><div className="flex items-center gap-2 mb-2"><Icon className="h-4 w-4 text-gold-300" /><span className="text-xs text-midnight-200">{label}</span></div><p className={`text-xl font-bold ${accent}`}>{value}</p></div>; }
function StatusBadge({ status }: { status: ReservationStatus }) { const c = { Pendiente: 'text-gold-300 bg-gold-500/15', Aprobado: 'text-green-400 bg-green-500/15', Rechazado: 'text-red-400 bg-red-500/15' }; return <span className={`px-2 py-1 rounded-lg text-xs ${c[status]}`}>{status}</span>; }
function Th({ children }: any) { return <th className="px-4 py-3 text-xs text-gold-200/80 uppercase">{children}</th>; }
function Td({ children, className = '' }: any) { return <td className={`px-4 py-3 text-sm ${className}`}>{children}</td>; }
function Modal({ title, onClose, children }: any) { 
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-midnight-950/70 p-4 print:bg-white print:p-0 print:static" onClick={onClose}>
      <div className="w-full max-w-lg rounded-2xl glass-card p-6 print:shadow-none print:bg-white print:w-full print:max-w-none print:p-0 overflow-y-auto max-h-[90vh] print:max-h-none print:overflow-visible" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between mb-4 print:hidden">
          <h3 className="text-gold-200 text-lg font-bold">{title}</h3>
          <button type="button" onClick={onClose}><X className="h-5 w-5" /></button>
        </div>
        {children}
      </div>
    </div>
  ); 
}