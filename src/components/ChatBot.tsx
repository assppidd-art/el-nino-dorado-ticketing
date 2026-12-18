// src/components/ChatBot.tsx
import { useState } from 'react';
import { MessageSquare, X, Send, Bot, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';

export default function ChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'bot', text: '¡Hola! Soy el asistente virtual de El Niño Dorado. ¿En qué te puedo ayudar hoy?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input;
    setInput('');
    
    // Guardamos el mensaje del usuario en el historial
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setLoading(true);

    let timeoutId: ReturnType<typeof setTimeout> | undefined;

    try {
      // Preparamos el historial de los últimos 10 mensajes para enviarlo a la IA
      // (Incluimos el mensaje nuevo que acabamos de enviar)
      const historialParaIA = messages.slice(-9).concat({ role: 'user', text: userMessage }).map(msg => ({
        role: msg.role === 'user' ? 'user' : 'model', // Gemini usa 'model' en vez de 'bot'
        text: msg.text
      }));

      const timeoutPromise = new Promise<never>((_, reject) => {
        timeoutId = setTimeout(() => {
          const timeoutError = new Error('Request timeout');
          timeoutError.name = 'AbortError';
          reject(timeoutError);
        }, 15000); // 15 segundos
      });

      const { data, error } = await Promise.race([
        supabase.functions.invoke('chat-gemini-ts', {
          body: { 
            prompt: userMessage,
            history: historialParaIA // 👈 Enviamos la memoria
          }
        }),
        timeoutPromise
      ]);

      if (error) throw error;

      setMessages(prev => [...prev, { 
        role: 'bot', 
        text: data.text 
      }]);

    } catch (err: any) {
      console.error(err);
      const errorMsg = err.name === 'AbortError' 
        ? 'La conexión tardó demasiado. Por favor, intenta de nuevo.' 
        : 'Lo siento, hubo un error de conexión. Por favor, intenta de nuevo o escríbenos por WhatsApp.';

      setMessages(prev => [...prev, { role: 'bot', text: errorMsg }]);
    } finally {
      clearTimeout(timeoutId);
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-24 right-6 z-50 flex flex-col items-end">
      
      {isOpen && (
        <div className="w-80 sm:w-96 bg-midnight-900 border border-midnight-600 rounded-2xl shadow-2xl overflow-hidden mb-4 animate-slide-down flex flex-col h-[500px]">
          
          <div className="bg-midnight-800 p-4 flex items-center justify-between border-b border-midnight-700">
            <div className="flex items-center gap-2">
              <div className="bg-gold-500/20 p-2 rounded-full">
                <Bot className="h-5 w-5 text-gold-400" />
              </div>
              <div>
                <p className="font-bold text-gold-200 text-sm">Asistente Virtual</p>
                <p className="text-[10px] text-green-400">En línea</p>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-midnight-300 hover:text-white">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 p-4 overflow-y-auto space-y-4">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${msg.role === 'user' ? 'bg-gold-500 text-midnight-900 rounded-tr-sm' : 'bg-midnight-800 text-midnight-100 rounded-tl-sm'}`}>
                  {msg.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-midnight-800 p-3 rounded-2xl rounded-tl-sm text-midnight-300 text-sm flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" /> Pensando...
                </div>
              </div>
            )}
          </div>

          <form onSubmit={handleSend} className="p-3 border-t border-midnight-700 bg-midnight-800">
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Escribe tu duda aquí..."
                className="flex-1 bg-midnight-900 border border-midnight-600 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-gold-500"
              />
              <button type="submit" disabled={loading} className="bg-gold-500 text-midnight-900 p-2 rounded-xl hover:bg-gold-400 transition-colors disabled:opacity-50">
                <Send className="h-5 w-5" />
              </button>
            </div>
          </form>

        </div>
      )}

      <button
        onClick={() => setIsOpen(!isOpen)}
        className="bg-gold-500 text-midnight-900 h-14 w-14 rounded-full flex items-center justify-center shadow-lg shadow-gold-500/30 hover:scale-110 transition-transform animate-glow-pulse"
      >
        {isOpen ? <X className="h-6 w-6" /> : <MessageSquare className="h-6 w-6" />}
      </button>

    </div>
  );
}