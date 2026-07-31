import {
  Appointment, Service, DaySchedule, BlockedSlot, SalonInfo,
  Employee, Provider, Product, Client, Expense, AccountPayable, AccountReceivable,
  CashRegister, Sale, ServiceCategory, ServiceMaterial, CommissionRecord, ClientReminder
} from '../types';
import {
  INITIAL_SALON_INFO, INITIAL_SERVICES, DEFAULT_WEEK_SCHEDULE, MOCK_INITIAL_APPOINTMENTS,
  INITIAL_EMPLOYEES, INITIAL_PROVIDERS, INITIAL_PRODUCTS, INITIAL_CLIENTS,
  INITIAL_EXPENSES, INITIAL_CASH_REGISTERS, INITIAL_SERVICE_CATEGORIES, INITIAL_SERVICE_MATERIALS
} from '../data/initialData';

const KEYS = {
  APPOINTMENTS: 'claudia_abdala_appointments_v7',
  SERVICES: 'claudia_abdala_services_v7',
  CATEGORIES: 'claudia_abdala_categories_v7',
  SCHEDULE: 'claudia_abdala_schedule_v7',
  BLOCKED_SLOTS: 'claudia_abdala_blocked_v7',
  SALON_INFO: 'claudia_abdala_info_v7',
  EMPLOYEES: 'claudia_abdala_employees_v7',
  PROVIDERS: 'claudia_abdala_providers_v7',
  PRODUCTS: 'claudia_abdala_products_v7',
  CLIENTS: 'claudia_abdala_clients_v7',
  EXPENSES: 'claudia_abdala_expenses_v7',
  ACCOUNTS_PAYABLE: 'claudia_abdala_ap_v7',
  ACCOUNTS_RECEIVABLE: 'claudia_abdala_ar_v7',
  CASH_REGISTERS: 'claudia_abdala_cash_v7',
  SALES: 'claudia_abdala_sales_v7',
  SERVICE_MATERIALS: 'claudia_abdala_materials_v7',
  COMMISSIONS: 'claudia_abdala_commissions_v7',
  REMINDERS: 'claudia_abdala_reminders_v7',
};

function getItem<T>(key: string, defaultValue: T): T {
  try {
    const data = localStorage.getItem(key);
    if (!data) {
      localStorage.setItem(key, JSON.stringify(defaultValue));
      return defaultValue;
    }
    return JSON.parse(data);
  } catch {
    return defaultValue;
  }
}

function setItem<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error(`Failed to save ${key}:`, e);
  }
}

export const storage = {
  getAppointments: (): Appointment[] => getItem(KEYS.APPOINTMENTS, MOCK_INITIAL_APPOINTMENTS),
  saveAppointments: (data: Appointment[]) => setItem(KEYS.APPOINTMENTS, data),

  getServices: (): Service[] => getItem(KEYS.SERVICES, INITIAL_SERVICES),
  saveServices: (data: Service[]) => setItem(KEYS.SERVICES, data),

  getCategories: (): ServiceCategory[] => getItem(KEYS.CATEGORIES, INITIAL_SERVICE_CATEGORIES),
  saveCategories: (data: ServiceCategory[]) => setItem(KEYS.CATEGORIES, data),

  getSchedule: (): DaySchedule[] => getItem(KEYS.SCHEDULE, DEFAULT_WEEK_SCHEDULE),
  saveSchedule: (data: DaySchedule[]) => setItem(KEYS.SCHEDULE, data),

  getBlockedSlots: (): BlockedSlot[] => getItem(KEYS.BLOCKED_SLOTS, []),
  saveBlockedSlots: (data: BlockedSlot[]) => setItem(KEYS.BLOCKED_SLOTS, data),

  getSalonInfo: (): SalonInfo => {
    const stored = getItem(KEYS.SALON_INFO, INITIAL_SALON_INFO);
    if (!stored.logoUrl) {
      return { ...stored, logoUrl: INITIAL_SALON_INFO.logoUrl };
    }
    return stored;
  },
  saveSalonInfo: (data: SalonInfo) => setItem(KEYS.SALON_INFO, data),

  getEmployees: (): Employee[] => getItem(KEYS.EMPLOYEES, INITIAL_EMPLOYEES),
  saveEmployees: (data: Employee[]) => setItem(KEYS.EMPLOYEES, data),

  getProviders: (): Provider[] => getItem(KEYS.PROVIDERS, INITIAL_PROVIDERS),
  saveProviders: (data: Provider[]) => setItem(KEYS.PROVIDERS, data),

  getProducts: (): Product[] => getItem(KEYS.PRODUCTS, INITIAL_PRODUCTS),
  saveProducts: (data: Product[]) => setItem(KEYS.PRODUCTS, data),

  getClients: (): Client[] => getItem(KEYS.CLIENTS, INITIAL_CLIENTS),
  saveClients: (data: Client[]) => setItem(KEYS.CLIENTS, data),

  getExpenses: (): Expense[] => getItem(KEYS.EXPENSES, INITIAL_EXPENSES),
  saveExpenses: (data: Expense[]) => setItem(KEYS.EXPENSES, data),

  getAccountsPayable: (): AccountPayable[] => getItem(KEYS.ACCOUNTS_PAYABLE, []),
  saveAccountsPayable: (data: AccountPayable[]) => setItem(KEYS.ACCOUNTS_PAYABLE, data),

  getAccountsReceivable: (): AccountReceivable[] => getItem(KEYS.ACCOUNTS_RECEIVABLE, []),
  saveAccountsReceivable: (data: AccountReceivable[]) => setItem(KEYS.ACCOUNTS_RECEIVABLE, data),

  getCashRegisters: (): CashRegister[] => getItem(KEYS.CASH_REGISTERS, INITIAL_CASH_REGISTERS),
  saveCashRegisters: (data: CashRegister[]) => setItem(KEYS.CASH_REGISTERS, data),

  getSales: (): Sale[] => getItem(KEYS.SALES, []),
  saveSales: (data: Sale[]) => setItem(KEYS.SALES, data),

  getServiceMaterials: (): ServiceMaterial[] => getItem(KEYS.SERVICE_MATERIALS, INITIAL_SERVICE_MATERIALS),
  saveServiceMaterials: (data: ServiceMaterial[]) => setItem(KEYS.SERVICE_MATERIALS, data),

  getCommissions: (): CommissionRecord[] => getItem(KEYS.COMMISSIONS, []),
  saveCommissions: (data: CommissionRecord[]) => setItem(KEYS.COMMISSIONS, data),

  getReminders: (): ClientReminder[] => getItem(KEYS.REMINDERS, []),
  saveReminders: (data: ClientReminder[]) => setItem(KEYS.REMINDERS, data),

  resetToDefault: () => {
    localStorage.clear();
  }
};

