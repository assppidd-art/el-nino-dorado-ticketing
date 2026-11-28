export type Zone = 'Platea' | 'Balcón';
export type PaymentMethod = 'Transferencia' | 'Pago Móvil' | 'Efectivo';
export type ReservationStatus = 'Pendiente' | 'Aprobado' | 'Rechazado';

export interface Attendee { name: string; cedula: string;  isChild?: boolean;  }

export interface ZoneRow {
  id: number;
  name: string;
  capacity: number;
  available_seats: number;
}

export interface OrderRow {
  id: number;
  customer_name: string;
  customer_id_number: string;
  customer_phone: string;
  customer_email: string;
  zone_id: number;
  quantity: number;
  total_bs: number;
  total_usd: number;
  payment_method: PaymentMethod;
  receipt_image_url: string | null;
  status: ReservationStatus;
  created_at: string;
  attendees: Attendee[];
  event_date: string; // <-- NUEVO
}

export interface TicketRow {
  id: number;
  ticket_code: string;
  attendee_name: string;
  attendee_cedula: string;
  zone_id: number;
  event_date: string;
  is_used: boolean;
}

export const PREVENTA_PRICE = 6000;
export const TAQUILLA_NOTE = '1x10 / 2x15 ';
export const COMMISSION_TEATRO = 0.4;
export const COMMISSION_GRUPO = 0.6;

export interface ZoneRow {
  id: number;
  name: string;
  capacity: number;
  available_seats: number;
  available_sat: number;
  available_sun: number;
}

export interface OrderRow {
  id: number;
  customer_name: string;
  customer_id_number: string;
  customer_phone: string;
  customer_email: string;
  zone_id: number;
  quantity: number;
  total_bs: number;
  total_usd: number;
  payment_method: PaymentMethod;
  receipt_image_url: string | null;
  status: ReservationStatus;
  created_at: string;
  attendees: Attendee[];
  event_date: string;
  qty_saturday: number;
  qty_sunday: number;
  zone_id_sat: number | null;
  zone_id_sun: number | null;
}