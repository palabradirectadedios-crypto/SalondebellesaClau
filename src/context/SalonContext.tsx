import React, { createContext, useContext, useState, useEffect } from 'react';
import { useFirestoreSync } from '../utils/firestoreSync';
import {
  Appointment, Service, DaySchedule, BlockedSlot, SalonInfo, AppointmentStatus,
  Employee, Provider, Product, Client, Expense, AccountPayable, AccountReceivable,
  CashRegister, Sale, ServiceCategory, ServiceMaterial, CommissionRecord, ClientReminder
} from '../types';
import { storage, syncInitialServiceDefaults, syncInitialScheduleDefaults } from '../utils/storage';
import { generateReferenceCode } from '../utils/availability';

interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  message?: string;
}

interface SalonContextType {
  salonInfo: SalonInfo;
  services: Service[];
  categories: ServiceCategory[];
  appointments: Appointment[];
  schedule: DaySchedule[];
  blockedSlots: BlockedSlot[];
  employees: Employee[];
  providers: Provider[];
  products: Product[];
  clients: Client[];
  expenses: Expense[];
  accountsPayable: AccountPayable[];
  accountsReceivable: AccountReceivable[];
  cashRegisters: CashRegister[];
  sales: Sale[];
  serviceMaterials: ServiceMaterial[];
  commissions: CommissionRecord[];
  reminders: ClientReminder[];

  isAdminLoggedIn: boolean;
  isAdminModalOpen: boolean;
  isBookingModalOpen: boolean;
  isLookupModalOpen: boolean;
  selectedServiceForBooking: Service | null;
  toasts: ToastMessage[];

  // Modals controls
  openBooking: (service?: Service) => void;
  closeBooking: () => void;
  openAdminModal: () => void;
  closeAdminModal: () => void;
  openLookupModal: () => void;
  closeLookupModal: () => void;
  showToast: (title: string, message?: string, type?: ToastMessage['type']) => void;
  removeToast: (id: string) => void;

  // Admin auth
  loginAdmin: (password: string) => boolean;
  logoutAdmin: () => void;

  // Appointments actions
  createAppointment: (data: {
    clientName: string;
    clientWhatsapp: string;
    services: Service[];
    employeeId?: string;
    employeeName?: string;
    date: string;
    timeSlot: string;
    notes?: string;
  }) => Appointment;
  approveAppointment: (id: string) => Appointment | null;
  rejectAppointment: (id: string, reason?: string) => Appointment | null;
  updateAppointmentPrice: (id: string, newPrice: number) => void;
  completeAppointment: (
    id: string,
    options?: {
      customPrice?: number;
      paymentMethod?: 'efectivo' | 'transferencia' | 'tarjeta' | 'credito';
      employeeId?: string;
    }
  ) => void;
  cancelAppointment: (id: string) => void;
  deleteAppointment: (id: string) => void;
  markReminderSent: (id: string) => void;

  // Services & Categories
  addService: (service: Omit<Service, 'id'>) => void;
  updateService: (service: Service) => void;
  deleteService: (id: string) => void;
  addCategory: (category: Omit<ServiceCategory, 'id'>) => void;
  deleteCategory: (id: string) => void;

  // Employees
  addEmployee: (employee: Omit<Employee, 'id'>) => void;
  updateEmployee: (employee: Employee) => void;
  deleteEmployee: (id: string) => void;

  // Providers
  addProvider: (provider: Omit<Provider, 'id' | 'createdAt'>) => void;
  updateProvider: (provider: Provider) => void;
  deleteProvider: (id: string) => void;

  // Products
  addProduct: (product: Omit<Product, 'id'>) => void;
  updateProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;
  adjustStock: (productId: string, delta: number, reason: string) => void;

  // Clients
  addClient: (client: Omit<Client, 'id' | 'totalSpent' | 'appointmentsCount' | 'balanceDue' | 'createdAt'>) => Client;
  updateClient: (client: Client) => void;
  deleteClient: (id: string) => void;

  // Expenses & Accounting
  addExpense: (expense: Omit<Expense, 'id' | 'createdAt'>) => void;
  deleteExpense: (id: string) => void;
  addAccountPayable: (ap: Omit<AccountPayable, 'id' | 'paidAmount' | 'status' | 'createdAt' | 'payments'>) => void;
  addPaymentToAP: (apId: string, amount: number, method: 'efectivo' | 'transferencia' | 'tarjeta', notes?: string) => void;
  addPaymentToAR: (arId: string, amount: number, method: 'efectivo' | 'transferencia' | 'tarjeta', notes?: string) => void;

  // POS & Sales
  openCashRegister: (initialCash: number, notes?: string) => void;
  closeCashRegister: (actualCash: number, notes?: string) => void;
  createSale: (saleData: {
    clientId?: string;
    clientName: string;
    clientWhatsapp?: string;
    employeeId?: string;
    employeeName?: string;
    items: {
      type: 'service' | 'product';
      id: string;
      name: string;
      price: number;
      quantity: number;
      employeeId?: string;
      employeeName?: string;
    }[];
    discount: number;
    paymentMethod: 'efectivo' | 'transferencia' | 'tarjeta' | 'credito';
    cashReceived?: number;
  }) => Sale;

  // Materials & Commissions
  addServiceMaterial: (material: Omit<ServiceMaterial, 'id'>) => void;
  deleteServiceMaterial: (id: string) => void;
  markCommissionPaid: (id: string) => void;

  // System
  addBlockedSlot: (block: Omit<BlockedSlot, 'id'>) => void;
  removeBlockedSlot: (id: string) => void;
  updateSchedule: (schedule: DaySchedule[]) => void;
  updateSalonInfo: (info: SalonInfo) => void;
  resetToDefaults: () => void;
}

const SalonContext = createContext<SalonContextType | undefined>(undefined);

export const ADMIN_PASSWORD = 'Clau12345#';

export const SalonProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [salonInfo, setSalonInfo] = useState<SalonInfo>(storage.getSalonInfo());
  const [services, setServices] = useState<Service[]>(storage.getServices());
  const [categories, setCategories] = useState<ServiceCategory[]>(storage.getCategories());
  const [appointments, setAppointments] = useState<Appointment[]>(storage.getAppointments());
  const [schedule, setSchedule] = useState<DaySchedule[]>(storage.getSchedule());
  const [blockedSlots, setBlockedSlots] = useState<BlockedSlot[]>(storage.getBlockedSlots());

  const [employees, setEmployees] = useState<Employee[]>(storage.getEmployees());
  const [providers, setProviders] = useState<Provider[]>(storage.getProviders());
  const [products, setProducts] = useState<Product[]>(storage.getProducts());
  const [clients, setClients] = useState<Client[]>(storage.getClients());
  const [expenses, setExpenses] = useState<Expense[]>(storage.getExpenses());
  const [accountsPayable, setAccountsPayable] = useState<AccountPayable[]>(storage.getAccountsPayable());
  const [accountsReceivable, setAccountsReceivable] = useState<AccountReceivable[]>(storage.getAccountsReceivable());
  const [cashRegisters, setCashRegisters] = useState<CashRegister[]>(storage.getCashRegisters());
  const [sales, setSales] = useState<Sale[]>(storage.getSales());
  const [serviceMaterials, setServiceMaterials] = useState<ServiceMaterial[]>(storage.getServiceMaterials());
  const [commissions, setCommissions] = useState<CommissionRecord[]>(storage.getCommissions());
  const [reminders, setReminders] = useState<ClientReminder[]>(storage.getReminders());

  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(() => {
    return sessionStorage.getItem('claudia_admin_auth') === 'true';
  });
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [isLookupModalOpen, setIsLookupModalOpen] = useState(false);
  const [selectedServiceForBooking, setSelectedServiceForBooking] = useState<Service | null>(null);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Real-time Firestore & localStorage sync across all users and devices
  useFirestoreSync('salon_info', salonInfo, setSalonInfo, storage.saveSalonInfo);
  useFirestoreSync('services', services, setServices, storage.saveServices, syncInitialServiceDefaults);
  useFirestoreSync('categories', categories, setCategories, storage.saveCategories);
  useFirestoreSync('appointments', appointments, setAppointments, storage.saveAppointments);
  useFirestoreSync('schedule', schedule, setSchedule, storage.saveSchedule, syncInitialScheduleDefaults);
  useFirestoreSync('blocked_slots', blockedSlots, setBlockedSlots, storage.saveBlockedSlots);
  useFirestoreSync('employees', employees, setEmployees, storage.saveEmployees);
  useFirestoreSync('providers', providers, setProviders, storage.saveProviders);
  useFirestoreSync('products', products, setProducts, storage.saveProducts);
  useFirestoreSync('clients', clients, setClients, storage.saveClients);
  useFirestoreSync('expenses', expenses, setExpenses, storage.saveExpenses);
  useFirestoreSync('accounts_payable', accountsPayable, setAccountsPayable, storage.saveAccountsPayable);
  useFirestoreSync('accounts_receivable', accountsReceivable, setAccountsReceivable, storage.saveAccountsReceivable);
  useFirestoreSync('cash_registers', cashRegisters, setCashRegisters, storage.saveCashRegisters);
  useFirestoreSync('sales', sales, setSales, storage.saveSales);
  useFirestoreSync('service_materials', serviceMaterials, setServiceMaterials, storage.saveServiceMaterials);
  useFirestoreSync('commissions', commissions, setCommissions, storage.saveCommissions);
  useFirestoreSync('reminders', reminders, setReminders, storage.saveReminders);

  useEffect(() => {
    if (salonInfo.logoUrl) {
      let link: HTMLLinkElement | null = document.querySelector("link[rel*='icon']");
      if (!link) {
        link = document.createElement('link');
        link.rel = 'shortcut icon';
        document.getElementsByTagName('head')[0].appendChild(link);
      }
      link.href = salonInfo.logoUrl;
    }
  }, [salonInfo]);

  const showToast = (title: string, message?: string, type: ToastMessage['type'] = 'info') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const openBooking = (service?: Service) => {
    if (service) setSelectedServiceForBooking(service);
    else setSelectedServiceForBooking(null);
    setIsBookingModalOpen(true);
  };

  const closeBooking = () => {
    setIsBookingModalOpen(false);
    setSelectedServiceForBooking(null);
  };

  const openAdminModal = () => setIsAdminModalOpen(true);
  const closeAdminModal = () => setIsAdminModalOpen(false);
  const openLookupModal = () => setIsLookupModalOpen(true);
  const closeLookupModal = () => setIsLookupModalOpen(false);

  const loginAdmin = (password: string): boolean => {
    if (password === ADMIN_PASSWORD) {
      setIsAdminLoggedIn(true);
      sessionStorage.setItem('claudia_admin_auth', 'true');
      showToast('Sesión Iniciada', '¡Bienvenida Claudia! Acceso de administración concedido.', 'success');
      return true;
    }
    showToast('Clave Incorrecta', 'La contraseña ingresada no es válida.', 'error');
    return false;
  };

  const logoutAdmin = () => {
    setIsAdminLoggedIn(false);
    sessionStorage.removeItem('claudia_admin_auth');
    showToast('Sesión Cerrada', 'Has salido del panel de administración.', 'info');
  };

  const createAppointment = (data: {
    clientName: string;
    clientWhatsapp: string;
    services: Service[];
    employeeId?: string;
    employeeName?: string;
    date: string;
    timeSlot: string;
    notes?: string;
  }): Appointment => {
    const totalPrice = data.services.reduce((acc, s) => acc + s.price, 0);
    const totalDurationMinutes = data.services.reduce((acc, s) => acc + s.durationMinutes, 0);

    // Auto-assign matching employee if not provided
    let assignedEmpId = data.employeeId;
    let assignedEmpName = data.employeeName;

    if (!assignedEmpId && data.services.length > 0) {
      const activeEmps = employees.filter((e) => e.active);
      const matchedEmp = activeEmps.find((e) =>
        data.services.some((srv) => e.serviceIds && e.serviceIds.includes(srv.id))
      );
      if (matchedEmp) {
        assignedEmpId = matchedEmp.id;
        assignedEmpName = matchedEmp.name;
      }
    }

    const newApt: Appointment = {
      id: `apt-${Date.now()}`,
      referenceCode: generateReferenceCode(),
      clientName: data.clientName.trim(),
      clientWhatsapp: data.clientWhatsapp.replace(/[^0-9]/g, ''),
      serviceIds: data.services.map((s) => s.id),
      serviceNames: data.services.map((s) => s.name),
      employeeId: assignedEmpId,
      employeeName: assignedEmpName,
      totalPrice,
      totalDurationMinutes,
      date: data.date,
      timeSlot: data.timeSlot,
      notes: data.notes?.trim() || '',
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    setAppointments((prev) => [newApt, ...prev]);

    // Also update or add client to clients database
    const existingClient = clients.find((c) => c.whatsapp === newApt.clientWhatsapp);
    if (existingClient) {
      setClients((prev) =>
        prev.map((c) =>
          c.id === existingClient.id
            ? { ...c, appointmentsCount: c.appointmentsCount + 1 }
            : c
        )
      );
    } else {
      const newClientObj: Client = {
        id: `cli-${Date.now()}`,
        name: newApt.clientName,
        whatsapp: newApt.clientWhatsapp,
        appointmentsCount: 1,
        totalSpent: 0,
        balanceDue: 0,
        createdAt: new Date().toISOString(),
      };
      setClients((prev) => [newClientObj, ...prev]);
    }

    showToast(
      '¡Solicitud de Cita Enviada!',
      `Cita #${newApt.referenceCode} registrada en estado pendiente.`,
      'success'
    );
    return newApt;
  };

  const isNonFixedPriceAppointment = (apt: Appointment): boolean => {
    if (apt.totalPrice === 0) return true;
    const aptServices = services.filter((s) => apt.serviceIds?.includes(s.id));
    if (aptServices.some((s) => s.hidePrice || s.price === 0)) return true;
    if (apt.serviceNames.some((n) => /tinte|mecha|balayage|alisado/i.test(n))) return true;
    return false;
  };

  const approveAppointment = (id: string): Appointment | null => {
    let updatedApt: Appointment | null = null;
    const targetApt = appointments.find((a) => a.id === id);

    let assignedEmpId = targetApt?.employeeId;
    let assignedEmpName = targetApt?.employeeName;

    if (targetApt && !assignedEmpId) {
      const targetServices = services.filter((s) => targetApt.serviceIds?.includes(s.id));
      const activeEmps = employees.filter((e) => e.active);
      const matchedEmp = activeEmps.find((e) =>
        targetServices.some((srv) => e.serviceIds && e.serviceIds.includes(srv.id))
      );
      if (matchedEmp) {
        assignedEmpId = matchedEmp.id;
        assignedEmpName = matchedEmp.name;
      }
    }

    setAppointments((prev) =>
      prev.map((apt) => {
        if (apt.id === id) {
          updatedApt = {
            ...apt,
            status: 'approved',
            employeeId: assignedEmpId || apt.employeeId,
            employeeName: assignedEmpName || apt.employeeName,
            approvedAt: new Date().toISOString(),
          };
          return updatedApt;
        }
        return apt;
      })
    );

    if (targetApt) {
      const isVariablePrice = isNonFixedPriceAppointment(targetApt);
      if (isVariablePrice && assignedEmpId) {
        const emp = employees.find((e) => e.id === assignedEmpId);
        const empName = emp?.name || assignedEmpName || 'Profesional';
        const blockReason = `Agenda cerrada por servicio sin valor fijo (${targetApt.serviceNames.join(', ')}) - Cita #${targetApt.referenceCode}`;

        setBlockedSlots((prev) => {
          const alreadyBlocked = prev.some(
            (b) => b.date === targetApt.date && b.employeeId === assignedEmpId && b.startTime === targetApt.timeSlot
          );
          if (alreadyBlocked) return prev;
          return [
            ...prev,
            {
              id: `block-auto-${Date.now()}`,
              date: targetApt.date,
              employeeId: assignedEmpId,
              startTime: targetApt.timeSlot,
              endTime: '23:59',
              reason: blockReason,
            },
          ];
        });

        showToast(
          'Cita Aprobada y Agenda Cerrada',
          `Se cerró la agenda del resto del día para ${empName} (${targetApt.date} a partir de las ${targetApt.timeSlot}).`,
          'success'
        );
        return updatedApt;
      }
    }

    showToast('Cita Aprobada', 'Se ha actualizado el estado a Aprobada.', 'success');
    return updatedApt;
  };

  const rejectAppointment = (id: string, reason?: string): Appointment | null => {
    let updatedApt: Appointment | null = null;
    const targetApt = appointments.find((a) => a.id === id);

    setAppointments((prev) =>
      prev.map((apt) => {
        if (apt.id === id) {
          updatedApt = {
            ...apt,
            status: 'rejected',
            rejectedReason: reason || 'Sin especificar',
          };
          return updatedApt;
        }
        return apt;
      })
    );

    if (targetApt?.referenceCode) {
      setBlockedSlots((prev) => prev.filter((b) => !b.reason.includes(targetApt.referenceCode)));
    }

    showToast('Cita Rechazada', 'El estado de la cita fue cambiado a Rechazada.', 'warning');
    return updatedApt;
  };

  const updateAppointmentPrice = (id: string, newPrice: number) => {
    setAppointments((prev) =>
      prev.map((apt) => (apt.id === id ? { ...apt, totalPrice: Math.max(0, newPrice) } : apt))
    );
    showToast('Precio de Cita Actualizado', `Se definió el valor en $${Math.max(0, newPrice).toLocaleString('es-CO')}.`, 'success');
  };

  const completeAppointment = (
    id: string,
    options?: {
      customPrice?: number;
      paymentMethod?: 'efectivo' | 'transferencia' | 'tarjeta' | 'credito';
      employeeId?: string;
    }
  ) => {
    const targetApt = appointments.find((a) => a.id === id);
    if (!targetApt) return;

    const finalPrice = options?.customPrice !== undefined ? Math.max(0, options.customPrice) : targetApt.totalPrice;
    const paymentMethod = options?.paymentMethod || 'efectivo';
    const assignedEmpId = options?.employeeId || targetApt.employeeId;
    const empObj = employees.find((e) => e.id === assignedEmpId);

    setAppointments((prev) =>
      prev.map((apt) => {
        if (apt.id === id) {
          return {
            ...apt,
            status: 'completed' as AppointmentStatus,
            totalPrice: finalPrice,
            employeeId: assignedEmpId,
            employeeName: empObj?.name || apt.employeeName,
          };
        }
        return apt;
      })
    );

    // Build items for automatic sales entry
    const saleItems = targetApt.serviceNames.map((name, idx) => ({
      type: 'service' as const,
      id: targetApt.serviceIds[idx] || `srv-${idx}`,
      name: name,
      price: idx === 0 ? finalPrice : 0,
      quantity: 1,
      employeeId: assignedEmpId,
      employeeName: empObj?.name || targetApt.employeeName,
    }));

    const matchedClient = clients.find((c) => c.whatsapp === targetApt.clientWhatsapp);

    // Register sale in contabilidad, caja, and reportes
    createSale({
      clientId: matchedClient?.id,
      clientName: targetApt.clientName,
      clientWhatsapp: targetApt.clientWhatsapp,
      employeeId: assignedEmpId,
      employeeName: empObj?.name || targetApt.employeeName,
      items: saleItems,
      discount: 0,
      paymentMethod: paymentMethod,
      cashReceived: finalPrice,
    });

    showToast('Cita Atendida y Cargada a Contabilidad', `Cita #${targetApt.referenceCode} finalizada con éxito.`, 'info');
  };

  const cancelAppointment = (id: string) => {
    const targetApt = appointments.find((a) => a.id === id);
    setAppointments((prev) =>
      prev.map((apt) => (apt.id === id ? { ...apt, status: 'cancelled' as AppointmentStatus } : apt))
    );
    if (targetApt?.referenceCode) {
      setBlockedSlots((prev) => prev.filter((b) => !b.reason.includes(targetApt.referenceCode)));
    }
    showToast('Cita Cancelada', 'Cita cancelada.', 'info');
  };

  const deleteAppointment = (id: string) => {
    const targetApt = appointments.find((a) => a.id === id);
    setAppointments((prev) => prev.filter((apt) => apt.id !== id));
    if (targetApt?.referenceCode) {
      setBlockedSlots((prev) => prev.filter((b) => !b.reason.includes(targetApt.referenceCode)));
    }
    showToast('Cita Eliminada', 'La cita fue eliminada permanentemente.', 'info');
  };

  const markReminderSent = (id: string) => {
    setAppointments((prev) =>
      prev.map((apt) => (apt.id === id ? { ...apt, reminderSent: true } : apt))
    );
  };

  // Service CRUD
  const addService = (serviceData: Omit<Service, 'id'>) => {
    const newService: Service = { ...serviceData, id: `s-${Date.now()}` };
    setServices((prev) => [...prev, newService]);
    showToast('Servicio Agregado', `"${newService.name}" añadido al catálogo.`, 'success');
  };

  const updateService = (updated: Service) => {
    setServices((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
    showToast('Servicio Actualizado', 'Cambios guardados exitosamente.', 'success');
  };

  const deleteService = (id: string) => {
    setServices((prev) => prev.filter((s) => s.id !== id));
    showToast('Servicio Eliminado', 'Servicio removido.', 'info');
  };

  // Category CRUD
  const addCategory = (catData: Omit<ServiceCategory, 'id'>) => {
    const newCat: ServiceCategory = { ...catData, id: `cat-${Date.now()}` };
    setCategories((prev) => [...prev, newCat]);
    showToast('Categoría Creada', `"${newCat.name}" agregada.`, 'success');
  };

  const deleteCategory = (id: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
    showToast('Categoría Eliminada', 'Categoría removida.', 'info');
  };

  // Employees CRUD
  const addEmployee = (empData: Omit<Employee, 'id'>) => {
    const newEmp: Employee = { ...empData, id: `emp-${Date.now()}` };
    setEmployees((prev) => [...prev, newEmp]);
    showToast('Empleado Registrado', `"${newEmp.name}" ingresado como profesional.`, 'success');
  };

  const updateEmployee = (emp: Employee) => {
    setEmployees((prev) => prev.map((e) => (e.id === emp.id ? emp : e)));
    showToast('Empleado Actualizado', 'Información guardada.', 'success');
  };

  const deleteEmployee = (id: string) => {
    setEmployees((prev) => prev.filter((e) => e.id !== id));
    showToast('Empleado Eliminado', 'Empleado retirado.', 'info');
  };

  // Providers CRUD
  const addProvider = (provData: Omit<Provider, 'id' | 'createdAt'>) => {
    const newProv: Provider = { ...provData, id: `prov-${Date.now()}`, createdAt: new Date().toISOString() };
    setProviders((prev) => [...prev, newProv]);
    showToast('Proveedor Registrado', `"${newProv.name}" guardado.`, 'success');
  };

  const updateProvider = (prov: Provider) => {
    setProviders((prev) => prev.map((p) => (p.id === prov.id ? prov : p)));
    showToast('Proveedor Actualizado', 'Cambios guardados.', 'success');
  };

  const deleteProvider = (id: string) => {
    setProviders((prev) => prev.filter((p) => p.id !== id));
    showToast('Proveedor Eliminado', 'Proveedor removido.', 'info');
  };

  // Products CRUD
  const addProduct = (prodData: Omit<Product, 'id'>) => {
    const newProd: Product = { ...prodData, id: `p-${Date.now()}` };
    setProducts((prev) => [...prev, newProd]);
    showToast('Producto Creado', `"${newProd.name}" guardado en inventario.`, 'success');
  };

  const updateProduct = (prod: Product) => {
    setProducts((prev) => prev.map((p) => (p.id === prod.id ? prod : p)));
    showToast('Producto Actualizado', 'Cambios guardados.', 'success');
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    showToast('Producto Eliminado', 'Producto removido.', 'info');
  };

  const adjustStock = (productId: string, delta: number, reason: string) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, stock: Math.max(0, p.stock + delta) } : p))
    );
    showToast('Inventario Ajustado', `Ajuste de stock realizado (${reason}).`, 'info');
  };

  // Clients CRUD
  const addClient = (cliData: Omit<Client, 'id' | 'totalSpent' | 'appointmentsCount' | 'balanceDue' | 'createdAt'>): Client => {
    const newClient: Client = {
      ...cliData,
      id: `cli-${Date.now()}`,
      totalSpent: 0,
      appointmentsCount: 0,
      balanceDue: 0,
      createdAt: new Date().toISOString(),
    };
    setClients((prev) => [...prev, newClient]);
    showToast('Cliente Registrado', `"${newClient.name}" añadido a la base de datos.`, 'success');
    return newClient;
  };

  const updateClient = (client: Client) => {
    setClients((prev) => prev.map((c) => (c.id === client.id ? client : c)));
    showToast('Cliente Actualizado', 'Ficha del cliente actualizada.', 'success');
  };

  const deleteClient = (id: string) => {
    setClients((prev) => prev.filter((c) => c.id !== id));
    showToast('Cliente Eliminado', 'Cliente borrado.', 'info');
  };

  // Expenses & Accounting
  const addExpense = (expenseData: Omit<Expense, 'id' | 'createdAt'>) => {
    const newExpense: Expense = {
      ...expenseData,
      id: `exp-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setExpenses((prev) => [newExpense, ...prev]);

    // If paid from active cash register in efectivo
    if (newExpense.paymentMethod === 'efectivo') {
      setCashRegisters((prev) =>
        prev.map((c) =>
          c.status === 'open'
            ? { ...c, totalExpensesCash: c.totalExpensesCash + newExpense.amount }
            : c
        )
      );
    }
    showToast('Gasto Registrado', `$${(newExpense.amount || 0).toLocaleString()} - ${newExpense.description}`, 'success');
  };

  const deleteExpense = (id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
    showToast('Gasto Eliminado', 'Registro eliminado.', 'info');
  };

  const addAccountPayable = (apData: Omit<AccountPayable, 'id' | 'paidAmount' | 'status' | 'createdAt' | 'payments'>) => {
    const newAP: AccountPayable = {
      ...apData,
      id: `ap-${Date.now()}`,
      paidAmount: 0,
      status: 'pending',
      payments: [],
      createdAt: new Date().toISOString(),
    };
    setAccountsPayable((prev) => [newAP, ...prev]);
    showToast('Cuenta por Pagar Registrada', `Deuda a ${newAP.providerName} agregada.`, 'success');
  };

  const addPaymentToAP = (apId: string, amount: number, method: 'efectivo' | 'transferencia' | 'tarjeta', notes?: string) => {
    setAccountsPayable((prev) =>
      prev.map((ap) => {
        if (ap.id === apId) {
          const newPaidAmount = ap.paidAmount + amount;
          const newStatus = newPaidAmount >= ap.totalAmount ? 'paid' : 'partial';
          const newPayment = {
            id: `pay-${Date.now()}`,
            amount,
            date: new Date().toISOString().split('T')[0],
            paymentMethod: method,
            notes,
          };
          return {
            ...ap,
            paidAmount: newPaidAmount,
            status: newStatus,
            payments: [...ap.payments, newPayment],
          };
        }
        return ap;
      })
    );
    showToast('Abono Registrado', `Pago de $${(amount || 0).toLocaleString()} registrado.`, 'success');
  };

  const addPaymentToAR = (arId: string, amount: number, method: 'efectivo' | 'transferencia' | 'tarjeta', notes?: string) => {
    setAccountsReceivable((prev) =>
      prev.map((ar) => {
        if (ar.id === arId) {
          const newPaidAmount = ar.paidAmount + amount;
          const newStatus = newPaidAmount >= ar.totalAmount ? 'paid' : 'partial';
          const newPayment = {
            id: `pay-${Date.now()}`,
            amount,
            date: new Date().toISOString().split('T')[0],
            paymentMethod: method,
            notes,
          };

          // Update client balance due
          setClients((clis) =>
            clis.map((c) =>
              c.id === ar.clientId
                ? { ...c, balanceDue: Math.max(0, c.balanceDue - amount) }
                : c
            )
          );

          return {
            ...ar,
            paidAmount: newPaidAmount,
            status: newStatus,
            payments: [...ar.payments, newPayment],
          };
        }
        return ar;
      })
    );
    showToast('Abono de Cliente Registrado', `Cobro de $${(amount || 0).toLocaleString()} recibido.`, 'success');
  };

  // Cash Register Controls
  const openCashRegister = (initialCash: number, notes?: string) => {
    const newRegister: CashRegister = {
      id: `cash-${Date.now()}`,
      openedAt: new Date().toISOString(),
      openedBy: salonInfo.ownerName || 'Claudia Abdala',
      initialCash,
      totalCashSales: 0,
      totalTransferSales: 0,
      totalCardSales: 0,
      totalExpensesCash: 0,
      status: 'open',
      notes,
    };
    setCashRegisters((prev) => [newRegister, ...prev]);
    showToast('Caja Abierta', `Apertura con $${(initialCash || 0).toLocaleString()} en efectivo.`, 'success');
  };

  const closeCashRegister = (actualCash: number, notes?: string) => {
    setCashRegisters((prev) =>
      prev.map((c) => {
        if (c.status === 'open') {
          const expectedCash = c.initialCash + c.totalCashSales - c.totalExpensesCash;
          return {
            ...c,
            status: 'closed',
            closedAt: new Date().toISOString(),
            finalCashExpected: expectedCash,
            finalCashActual: actualCash,
            notes: notes || c.notes,
          };
        }
        return c;
      })
    );
    showToast('Caja Cerrada', 'Cierre de caja completado.', 'info');
  };

  // POS & Create Sale
  const createSale = (saleData: {
    clientId?: string;
    clientName: string;
    clientWhatsapp?: string;
    employeeId?: string;
    employeeName?: string;
    items: {
      type: 'service' | 'product';
      id: string;
      name: string;
      price: number;
      quantity: number;
      employeeId?: string;
      employeeName?: string;
    }[];
    discount: number;
    paymentMethod: 'efectivo' | 'transferencia' | 'tarjeta' | 'credito';
    cashReceived?: number;
  }): Sale => {
    const subtotal = saleData.items.reduce((acc, item) => acc + item.price * item.quantity, 0);
    const total = Math.max(0, subtotal - saleData.discount);
    const activeRegister = cashRegisters.find((c) => c.status === 'open');

    const orderNumber = `VENTA-${1000 + sales.length + 1}`;
    const newSale: Sale = {
      id: `sale-${Date.now()}`,
      orderNumber,
      clientId: saleData.clientId,
      clientName: saleData.clientName,
      clientWhatsapp: saleData.clientWhatsapp,
      employeeId: saleData.employeeId,
      employeeName: saleData.employeeName,
      items: saleData.items,
      subtotal,
      discount: saleData.discount,
      total,
      paymentMethod: saleData.paymentMethod,
      cashReceived: saleData.cashReceived,
      change: saleData.cashReceived ? Math.max(0, saleData.cashReceived - total) : 0,
      status: saleData.paymentMethod === 'credito' ? 'pending' : 'paid',
      cashRegisterId: activeRegister?.id,
      createdAt: new Date().toISOString(),
    };

    setSales((prev) => [newSale, ...prev]);

    // Update active cash register totals
    if (activeRegister && saleData.paymentMethod !== 'credito') {
      setCashRegisters((prev) =>
        prev.map((c) => {
          if (c.id === activeRegister.id) {
            return {
              ...c,
              totalCashSales: c.totalCashSales + (saleData.paymentMethod === 'efectivo' ? total : 0),
              totalTransferSales: c.totalTransferSales + (saleData.paymentMethod === 'transferencia' ? total : 0),
              totalCardSales: c.totalCardSales + (saleData.paymentMethod === 'tarjeta' ? total : 0),
            };
          }
          return c;
        })
      );
    }

    // Deduct stock for product items
    saleData.items.forEach((item) => {
      if (item.type === 'product') {
        adjustStock(item.id, -item.quantity, `Venta #${orderNumber}`);
      }
    });

    // Update client total spent & balance due if credit
    if (saleData.clientId) {
      setClients((prev) =>
        prev.map((c) => {
          if (c.id === saleData.clientId) {
            return {
              ...c,
              totalSpent: c.totalSpent + (saleData.paymentMethod !== 'credito' ? total : 0),
              balanceDue: c.balanceDue + (saleData.paymentMethod === 'credito' ? total : 0),
            };
          }
          return c;
        })
      );
    }

    // Generate credit receivable if paid with credito
    if (saleData.paymentMethod === 'credito') {
      const newAR: AccountReceivable = {
        id: `ar-${Date.now()}`,
        clientId: saleData.clientId || 'cli-generic',
        clientName: saleData.clientName,
        saleId: newSale.id,
        concept: `Venta #${orderNumber} a crédito`,
        totalAmount: total,
        paidAmount: 0,
        dueDate: new Date(Date.now() + 3600000 * 24 * 15).toISOString().split('T')[0],
        status: 'pending',
        payments: [],
        createdAt: new Date().toISOString(),
      };
      setAccountsReceivable((prev) => [newAR, ...prev]);
    }

    // Calculate Commissions for Employees
    saleData.items.forEach((item) => {
      const empId = item.employeeId || saleData.employeeId;
      const empName = item.employeeName || saleData.employeeName;

      if (empId) {
        const emp = employees.find((e) => e.id === empId);
        const serviceObj = services.find((s) => s.id === item.id);
        const pct = serviceObj?.defaultCommissionPercentage || emp?.commissionPercentage || 40;
        const itemTotal = item.price * item.quantity;
        const commAmt = Math.round((itemTotal * pct) / 100);

        const commRecord: CommissionRecord = {
          id: `comm-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
          saleId: newSale.id,
          employeeId: empId,
          employeeName: empName || emp?.name || 'Profesional',
          serviceId: item.type === 'service' ? item.id : undefined,
          serviceName: item.name,
          saleAmount: itemTotal,
          commissionPercentage: pct,
          commissionAmount: commAmt,
          date: new Date().toISOString().split('T')[0],
          paidStatus: 'pending',
        };
        setCommissions((prev) => [commRecord, ...prev]);
      }
    });

    showToast('Venta Registrada', `#${orderNumber} por $${(total || 0).toLocaleString()}`, 'success');
    return newSale;
  };

  // Materials CRUD
  const addServiceMaterial = (matData: Omit<ServiceMaterial, 'id'>) => {
    const newMat: ServiceMaterial = { ...matData, id: `sm-${Date.now()}` };
    setServiceMaterials((prev) => [...prev, newMat]);
    showToast('Material Asignado', 'Insumo vinculado al servicio.', 'success');
  };

  const deleteServiceMaterial = (id: string) => {
    setServiceMaterials((prev) => prev.filter((m) => m.id !== id));
    showToast('Insumo Removido', 'Desvinculado del servicio.', 'info');
  };

  const markCommissionPaid = (id: string) => {
    setCommissions((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, paidStatus: 'paid', paidAt: new Date().toISOString() } : c
      )
    );
    showToast('Comisión Pagada', 'Estado cambiado a liquidada.', 'success');
  };

  const addBlockedSlot = (blockData: Omit<BlockedSlot, 'id'>) => {
    const newBlock: BlockedSlot = {
      ...blockData,
      id: `block-${Date.now()}`,
    };
    setBlockedSlots((prev) => [...prev, newBlock]);
    showToast('Horario Bloqueado', 'El espacio fue bloqueado en la agenda.', 'warning');
  };

  const removeBlockedSlot = (id: string) => {
    setBlockedSlots((prev) => prev.filter((b) => b.id !== id));
    showToast('Desbloqueado', 'Espacio liberado nuevamente.', 'info');
  };

  const updateSchedule = (newSchedule: DaySchedule[]) => {
    setSchedule(newSchedule);
    showToast('Horario Actualizado', 'La configuración de atención fue guardada.', 'success');
  };

  const updateSalonInfo = (newInfo: SalonInfo) => {
    setSalonInfo(newInfo);
    showToast('Información Actualizada', 'Datos del salón guardados.', 'success');
  };

  const resetToDefaults = () => {
    storage.resetToDefault();
    setSalonInfo(storage.getSalonInfo());
    setServices(storage.getServices());
    setCategories(storage.getCategories());
    setAppointments(storage.getAppointments());
    setSchedule(storage.getSchedule());
    setBlockedSlots(storage.getBlockedSlots());
    setEmployees(storage.getEmployees());
    setProviders(storage.getProviders());
    setProducts(storage.getProducts());
    setClients(storage.getClients());
    setExpenses(storage.getExpenses());
    setAccountsPayable(storage.getAccountsPayable());
    setAccountsReceivable(storage.getAccountsReceivable());
    setCashRegisters(storage.getCashRegisters());
    setSales(storage.getSales());
    setServiceMaterials(storage.getServiceMaterials());
    setCommissions(storage.getCommissions());
    setReminders(storage.getReminders());
    showToast('Datos Reiniciados', 'Se han restaurado los datos por defecto.', 'info');
  };

  return (
    <SalonContext.Provider
      value={{
        salonInfo,
        services,
        categories,
        appointments,
        schedule,
        blockedSlots,
        employees,
        providers,
        products,
        clients,
        expenses,
        accountsPayable,
        accountsReceivable,
        cashRegisters,
        sales,
        serviceMaterials,
        commissions,
        reminders,
        isAdminLoggedIn,
        isAdminModalOpen,
        isBookingModalOpen,
        isLookupModalOpen,
        selectedServiceForBooking,
        toasts,
        openBooking,
        closeBooking,
        openAdminModal,
        closeAdminModal,
        openLookupModal,
        closeLookupModal,
        showToast,
        removeToast,
        loginAdmin,
        logoutAdmin,
        createAppointment,
        approveAppointment,
        rejectAppointment,
        updateAppointmentPrice,
        completeAppointment,
        cancelAppointment,
        deleteAppointment,
        markReminderSent,
        addService,
        updateService,
        deleteService,
        addCategory,
        deleteCategory,
        addEmployee,
        updateEmployee,
        deleteEmployee,
        addProvider,
        updateProvider,
        deleteProvider,
        addProduct,
        updateProduct,
        deleteProduct,
        adjustStock,
        addClient,
        updateClient,
        deleteClient,
        addExpense,
        deleteExpense,
        addAccountPayable,
        addPaymentToAP,
        addPaymentToAR,
        openCashRegister,
        closeCashRegister,
        createSale,
        addServiceMaterial,
        deleteServiceMaterial,
        markCommissionPaid,
        addBlockedSlot,
        removeBlockedSlot,
        updateSchedule,
        updateSalonInfo,
        resetToDefaults,
      }}
    >
      {children}
    </SalonContext.Provider>
  );
};

export const useSalon = () => {
  const context = useContext(SalonContext);
  if (!context) {
    throw new Error('useSalon must be used within a SalonProvider');
  }
  return context;
};

