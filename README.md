# El Niño Dorado - Ticketera Web 🎭

Plataforma web integral para la venta de entradas, control de inventario, validación de QR y atención al cliente para la obra de teatro infantil "El Niño Dorado" del Grupo Teatral Octava Estrella.

## 🛠️ Tecnologías utilizadas
- **Frontend:** React + Vite + TypeScript
- **Estilos:** Tailwind CSS + Lucide Icons
- **Backend & Base de Datos:** Supabase (PostgreSQL, Auth, Storage y Edge Functions)
- **Inteligencia Artificial:** Google Gemini API (Modelo `gemini-4-hydrogen`)
- **Gráficas:** Recharts
- **Notificaciones:** React Hot Toast

## 🚀 Características principales
- **Venta de entradas:** Flujo de preventa con selección de zonas, días y asientos (Pago Móvil, Transferencia, Efectivo).
- **Gestión de pagos:** Subida de comprobantes y validación manual desde el panel de administración.
- **Generación de entradas:** Creación automática de códigos QR únicos e intransferibles por cada asistente.
- **Escáner QR:** Validador de entradas en tiempo real para el día del evento.
- **Panel de Administración:** Protegido con autenticación y cierre de sesión automático por inactividad (20 min).
- **Exportación Inteligente a CSV:** Reportes listos para Excel, separados por día (Sábado/Domingo), con protección de datos (cédulas/teléfonos) y cálculo unitario.
- **ChatBot con IA:** Asistente virtual integrado con Gemini que responde dudas sobre precios, fechas y métodos de pago 24/7.
- **Integración con WhatsApp:** 
  - Botón directo para que el cliente envíe su comprobante tras reservar.
  - Sistema de campaña de "Recordatorios" para avisar a los compradores antes de la obra.
- **Optimización (SEO):** Etiquetas Meta (Open Graph) configuradas para que los enlaces se vean profesionales al compartirlos en redes sociales.

## ⚙️ Instalación local
1. Clona el repositorio.
2. Instala las dependencias: 
   ```bash
   npm install