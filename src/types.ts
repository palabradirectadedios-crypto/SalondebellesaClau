export type AppointmentStatus = 'pending' | 'approved' | 'rejected' | 'completed' | 'cancelled';

export interface ServiceCategory {
  id: string;
  name: string;
  description?: string;
}

export interface Service {
  id: string;
  name: string;
  category: string; // ID or category name e.g. peluqueria, unas, rostro, paquetes
  description: string;
  price: number;
  durationMinutes: number;
  popular?: boolean;
  image?: string;
  defaultCommissionPercentage?: number;
  hidePrice?: boolean;
  maxBookingTime?: string; // HH:mm format e.g. '14:00', '10:00', '11:00'
}

export interface Employee {
  id: string;
  name: string;
  phone: string;
  email?: string;
  specialty: string; // e.g. 'Estilista Senior', 'Manicurista', 'Esteticista'
  active: boolean;
  serviceIds: string[]; // List of services this employee can perform
  commissionPercentage: number; // Default commission % e.g. 40
  avatar?: string;
}

export interface EmployeeCommissionConfig {
  id: string;
  employeeId: string;
  serviceId: string;
  commissionPercentage?: number;
  commissionAmount?: number;
}

export interface Client {
  id: string;
  name: string;
  whatsapp: string;
  email?: string;
  birthdate?: string; // YYYY-MM-DD
  birthday?: string; // Alias
  address?: string;
  notes?: string;
  totalSpent: number;
  appointmentsCount: number;
  balanceDue: number; // For Accounts Receivable
  createdAt: string;
}

export interface ClientReminder {
  id: string;
  clientId: string;
  clientName: string;
  clientWhatsapp: string;
  type: 'appointment' | 'birthday' | 'followup' | 'custom';
  date: string;
  message: string;
  sent: boolean;
  createdAt: string;
}

// Contabilidad Types
export interface Provider {
  id: string;
  name: string;
  document: string; // NIT or Cedula
  phone: string;
  email?: string;
  contactPerson?: string;
  notes?: string;
  createdAt: string;
}

export interface Expense {
  id: string;
  category: string; // e.g. 'Insumos', 'Servicios Públicos', 'Nómina', 'Arriendo', 'Mantenimiento'
  description: string;
  amount: number;
  date: string; // YYYY-MM-DD
  providerId?: string;
  providerName?: string;
  paymentMethod: 'efectivo' | 'transferencia' | 'tarjeta' | 'credito';
  receiptNumber?: string;
  createdAt: string;
}

export interface AccountPayable {
  id: string;
  providerId?: string;
  providerName: string;
  concept: string;
  totalAmount: number;
  paidAmount: number;
  dueDate: string; // YYYY-MM-DD
  status: 'pending' | 'partial' | 'paid';
  createdAt: string;
  payments: Array<{
    id: string;
    amount: number;
    date: string;
    paymentMethod: 'efectivo' | 'transferencia' | 'tarjeta';
    notes?: string;
  }>;
}

export interface AccountReceivable {
  id: string;
  clientId: string;
  clientName: string;
  saleId?: string;
  concept: string;
  totalAmount: number;
  paidAmount: number;
  dueDate: string;
  status: 'pending' | 'partial' | 'paid';
  createdAt: string;
  payments: Array<{
    id: string;
    amount: number;
    date: string;
    paymentMethod: 'efectivo' | 'transferencia' | 'tarjeta';
    notes?: string;
  }>;
}

// Ventas, POS & Caja
export interface CashRegister {
  id: string;
  openedAt: string; // ISO String
  closedAt?: string; // ISO String
  openedBy: string;
  initialCash: number;
  finalCashExpected?: number;
  finalCashActual?: number;
  totalCashSales: number;
  totalTransferSales: number;
  totalCardSales: number;
  totalExpensesCash: number;
  status: 'open' | 'closed';
  notes?: string;
}

export interface SaleItem {
  type: 'service' | 'product';
  id: string;
  name: string;
  price: number;
  quantity: number;
  employeeId?: string;
  employeeName?: string;
  commissionAmount?: number;
}

export interface Sale {
  id: string;
  orderNumber: string; // e.g. VENTA-1001
  clientId?: string;
  clientName: string;
  clientWhatsapp?: string;
  employeeId?: string;
  employeeName?: string;
  items: SaleItem[];
  subtotal: number;
  discount: number;
  total: number;
  paymentMethod: 'efectivo' | 'transferencia' | 'tarjeta' | 'credito';
  cashReceived?: number;
  change?: number;
  status: 'paid' | 'pending';
  cashRegisterId?: string;
  createdAt: string;
}

export interface CommissionRecord {
  id: string;
  saleId: string;
  employeeId: string;
  employeeName: string;
  serviceId?: string;
  serviceName: string;
  saleAmount: number;
  commissionPercentage: number;
  commissionAmount: number;
  date: string; // YYYY-MM-DD
  paidStatus: 'pending' | 'paid';
  paidAt?: string;
}

// Productos e Inventario
export interface Product {
  id: string;
  code: string;
  name: string;
  category: string;
  costPrice: number;
  salePrice: number;
  price?: number; // Alias for salePrice
  stock: number;
  minStock: number;
  unit: string; // 'Unidad', 'ml', 'gr', 'Caja'
  notes?: string;
  description?: string; // Alias for notes
}

export interface StockMovement {
  id: string;
  productId: string;
  productName: string;
  type: 'entry' | 'exit' | 'sale' | 'service_usage' | 'adjustment';
  quantity: number;
  reason: string;
  date: string;
  createdAt: string;
}

// Materiales / Insumos por Servicio
export interface ServiceMaterial {
  id: string;
  serviceId: string;
  serviceName: string;
  productId: string;
  productName: string;
  quantityUsed: number; // e.g. 50 (ml)
  unit: string;
}

export interface Appointment {
  id: string;
  referenceCode: string;
  clientName: string;
  clientWhatsapp: string;
  serviceIds: string[];
  serviceNames: string[];
  employeeId?: string;
  employeeName?: string;
  totalPrice: number;
  totalDurationMinutes: number;
  date: string; // YYYY-MM-DD
  timeSlot: string; // HH:mm
  notes?: string;
  status: AppointmentStatus;
  createdAt: string; // ISO String
  approvedAt?: string;
  rejectedReason?: string;
  reminderSent?: boolean;
}

export interface DaySchedule {
  dayOfWeek: number; // 0 (Sun) to 6 (Sat)
  dayName: string;
  isOpen: boolean;
  openTime: string; // HH:mm
  closeTime: string; // HH:mm
  slotDurationMinutes: number;
}

export interface BlockedSlot {
  id: string;
  date: string; // YYYY-MM-DD
  employeeId?: string; // Block specifically for an employee or all
  startTime?: string; // HH:mm (if empty, whole day blocked)
  endTime?: string;
  reason: string;
}

export interface SalonInfo {
  name: string;
  ownerName: string;
  tagline: string;
  phone: string;
  whatsappNumber: string; // formatted without + for wa.me link e.g. 573001234567
  whatsappFormatted: string; // +57 300 123 4567
  address: string;
  city: string;
  googleMapsUrl: string;
  instagram: string;
  facebook: string;
  logoUrl?: string; // base64 data URL or image URL loaded by user from PC
}

