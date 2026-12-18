import { useEffect, useState } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { supabase } from '@/lib/supabaseClient';
import { CheckCircle2, XCircle, AlertCircle, RefreshCcw, ArrowLeft } from 'lucide-react';

interface ScannerProps { onBack: () => void; }

export default function Scanner({ onBack }: ScannerProps) {
  // Ahora guardamos el nombre del asistente y la zona
  const [scanResult, setScanResult] = useState<null | { status: 'ok' | 'used' | 'invalid' | 'error', name?: string, zone?: string }>(null);
  const [scanning, setScanning] = useState(true);

  useEffect(() => {
    if (!scanning) return;

    const scanner = new Html5QrcodeScanner('reader', {
      qrbox: { width: 250, height: 250 },
      fps: 10,
    }, false);

    scanner.render(onScanSuccess, onScanError);

    async function onScanSuccess(decodedText: string) {
      scanner.clear();
      setScanning(false);

      // Buscamos en la tabla tickets y extraemos los datos del ASISTENTE
      const { data, error } = await supabase
        .from('tickets')
        .select('id, is_used, attendee_name, zone_id')
        .eq('ticket_code', decodedText)
        .single();

      if (error || !data) {
        setScanResult({ status: 'invalid' });
        return;
      }

      const zoneName = data.zone_id === 1 ? 'Platea' : 'Balcón';

      if (data.is_used) {
        setScanResult({ status: 'used', name: data.attendee_name, zone: zoneName });
        return;
      }

      // Marcamos como usado de forma atómica (solo si sigue sin usarse) y validamos errores
      const { data: updatedRows, error: updateError } = await supabase
        .from('tickets')
        .update({ is_used: true })
        .eq('id', data.id)
        .eq('is_used', false)
        .select('id');

      if (updateError) {
        setScanResult({ status: 'error', name: data.attendee_name, zone: zoneName });
        return;
      }

      if (!updatedRows || updatedRows.length === 0) {
        setScanResult({ status: 'used', name: data.attendee_name, zone: zoneName });
        return;
      }

      setScanResult({ status: 'ok', name: data.attendee_name, zone: zoneName });
    }

    function onScanError(err: any) {}

    return () => {
      scanner.clear().catch(e => console.error(e));
    };
  }, [scanning]);

  const resetScanner = () => {
    setScanResult(null);
    setScanning(true);
  };

  return (
    <div className="min-h-screen bg-midnight-950 flex flex-col items-center justify-center p-6 relative">
      <button onClick={onBack} className="absolute top-8 left-8 flex items-center gap-2 text-midnight-300 hover:text-gold-300 transition-colors">
        <ArrowLeft className="h-5 w-5" /> Volver al Panel
      </button>

      <h1 className="text-3xl font-display font-bold text-gold-300 mb-8 mt-12">Lector de Entradas</h1>

      {scanning ? (
        <div className="w-full max-w-md bg-white rounded-3xl overflow-hidden p-4">
          <div id="reader" className="w-full"></div>
          <p className="text-center text-midnight-800 text-sm mt-4 font-semibold">Apunta la cámara al código QR</p>
        </div>
      ) : (
        <div className="w-full max-w-md flex flex-col items-center animate-slide-down">
          {scanResult?.status === 'ok' && (
            <div className="bg-green-500/10 border-2 border-green-500 rounded-3xl p-8 text-center w-full">
              <CheckCircle2 className="h-24 w-24 text-green-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-green-400 mb-2">¡Entrada Válida!</h2>
              <p className="text-white text-lg">Bienvenido(a):</p>
              <p className="text-gold-300 font-bold text-2xl mb-2">{scanResult.name}</p>
              <p className="text-midnight-300 font-semibold text-lg bg-midnight-800 inline-block px-4 py-1 rounded-full">Zona: {scanResult.zone}</p>
            </div>
          )}

          {scanResult?.status === 'used' && (
            <div className="bg-red-500/10 border-2 border-red-500 rounded-3xl p-8 text-center w-full">
              <XCircle className="h-24 w-24 text-red-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-red-500 mb-2">¡Entrada Ya Usada!</h2>
              <p className="text-white text-sm">Esta entrada ya fue escaneada anteriormente.</p>
              <p className="text-midnight-300 font-bold text-lg mt-2">{scanResult.name}</p>
              <p className="text-midnight-400 text-sm mt-1">Zona: {scanResult.zone}</p>
            </div>
          )}

          {scanResult?.status === 'invalid' && (
            <div className="bg-red-500/10 border-2 border-red-500 rounded-3xl p-8 text-center w-full">
              <AlertCircle className="h-24 w-24 text-red-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-red-500 mb-2">Entrada Inválida</h2>
              <p className="text-white text-sm">Este código no existe en el sistema o es falso.</p>
            </div>
          )}

          {scanResult?.status === 'error' && (
            <div className="bg-amber-500/10 border-2 border-amber-500 rounded-3xl p-8 text-center w-full">
              <AlertCircle className="h-24 w-24 text-amber-400 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-amber-400 mb-2">Error al Registrar</h2>
              <p className="text-white text-sm">No se pudo marcar la entrada como usada en el sistema. Verifica tu conexión e intenta escanearla de nuevo.</p>
              {scanResult.name && <p className="text-midnight-300 font-bold text-lg mt-2">{scanResult.name}</p>}
              {scanResult.zone && <p className="text-midnight-400 text-sm mt-1">Zona: {scanResult.zone}</p>}
            </div>
          )}

          <button onClick={resetScanner} className="mt-6 flex items-center gap-2 bg-gold-500 text-midnight-900 font-bold px-8 py-3 rounded-xl hover:bg-gold-400 transition-colors">
            <RefreshCcw className="h-5 w-5" /> Escanear Otra
          </button>
        </div>
      )}
    </div>
  );
}