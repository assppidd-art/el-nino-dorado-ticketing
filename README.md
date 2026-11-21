# El Niño Dorado - Ticketera Web 🎭

Plataforma web para la venta de entradas, control de inventario y validación de QR para la obra de teatro infantil "El Niño Dorado" del Grupo Teatral Octava Estrella.

## 🛠️ Tecnologías utilizadas
- React + Vite + TypeScript
- Tailwind CSS (Diseño)
- Supabase (Base de datos PostgreSQL, Autenticación y Storage)
- Recharts (Gráficas)

## 🚀 Características principales
- Venta de entradas con preventa (Pago Móvil, Transferencia, Efectivo).
- Subida de comprobantes de pago.
- Panel de administración protegido (con cierre de sesión por inactividad).
- Generación de entradas con código QR único.
- Escáner de QR integrado para validar entradas el día del evento.
- Exportación de reportes a CSV.

## ⚙️ Instalación local
1. Clona el repositorio.
2. Instala las dependencias: `npm install`
3. Copia el archivo `.env.example` a `.env` y llena tus credenciales de Supabase.
4. Ejecuta el proyecto: `npm run dev`