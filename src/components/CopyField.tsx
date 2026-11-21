import { useState } from 'react';
import { Copy, Check } from 'lucide-react';

interface CopyFieldProps {
  label: string;
  value: string;
}

export default function CopyField({ label, value }: CopyFieldProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000); // Vuelve al icono de copiar tras 2 segundos
    } catch (err) {
      console.error('Error al copiar:', err);
      // Fallback para navegadores muy antiguos o contextos no seguros
      alert('No se pudo copiar automáticamente. Por favor, selecciona y copia manualmente: ' + value);
    }
  };

  return (
    <div className="flex items-center justify-between bg-midnight-900/60 p-2 rounded-lg border border-midnight-700/50">
      <div className="text-sm">
        <span className="text-midnight-400 text-xs block">{label}</span>
        <span className="text-midnight-50 font-semibold">{value}</span>
      </div>
      <button
        type="button"
        onClick={handleCopy}
        className={`p-2 rounded-md transition-colors ${
          copied ? 'bg-green-500/20 text-green-400' : 'bg-midnight-700 hover:bg-midnight-600 text-midnight-200'
        }`}
        title="Copiar al portapapeles"
      >
        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
      </button>
    </div>
  );
}