import React, { useState } from 'react';
import { useSalon } from '../../context/SalonContext';
import { Appointment, Service, DaySchedule, BlockedSlot } from '../../types';
import { WhatsappCopyModal } from './WhatsappCopyModal';
import { ManualBookingModal } from './ManualBookingModal';
import { CompleteAppointmentModal } from './CompleteAppointmentModal';
import { EditAppointmentPriceModal } from './EditAppointmentPriceModal';
import { openWhatsappWeb } from '../../utils/whatsapp';
import {
  AdminAccountingModule,
  AdminAdministrationModule,
  AdminClientsModule,
  AdminSalesModule,
  AdminProductsModule,
  AdminAgendaModule,
  AdminReportsModule
} from './modules';
import {
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  XCircle,
  MessageSquare,
  Search,
  Plus,
  Lock,
  LogOut,
  RefreshCw,
  Bell,
  Sliders,
  DollarSign,
  UserCheck,
  Ban,
  Settings,
  Scissors,
  Check,
  Trash2,
  ExternalLink,
  Sparkles,
  Pencil,
  Upload,
  Image as ImageIcon,
  Building,
  Smartphone,
  FolderTree,
  Users,
  ShoppingCart,
  Receipt,
  Package,
  BarChart3,
  Building2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const AdminDashboard: React.FC = () => {
  const {
    salonInfo,
    updateSalonInfo,
    appointments,
    services,
    schedule,
    blockedSlots,
    approveAppointment,
    rejectAppointment,
    completeAppointment,
    cancelAppointment,
    deleteAppointment,
    logoutAdmin,
    resetToDefaults,
    updateSchedule,
    addBlockedSlot,
    removeBlockedSlot,
    addService,
    updateService,
    deleteService,
    showToast,
  } = useSalon();

  const [activeTab, setActiveTab] = useState<
    'appointments' | 'administration' | 'sales' | 'accounting' | 'clients' | 'products' | 'agenda' | 'reports' | 'settings'
  >('appointments');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'approved' | 'rejected' | 'completed'>('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [confirmDeleteAptId, setConfirmDeleteAptId] = useState<string | null>(null);


  // Local state for salon settings form
  const [salonForm, setSalonForm] = useState(salonInfo);

  // Sync salonForm when salonInfo changes
  React.useEffect(() => {
    setSalonForm(salonInfo);
  }, [salonInfo]);

  // Handle Logo Upload from PC / Phone
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      showToast('Imagen muy pesada', 'Por favor selecciona un archivo de imagen menor a 5MB.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64Data = event.target?.result as string;
      if (base64Data) {
        updateSalonInfo({
          ...salonInfo,
          logoUrl: base64Data,
        });
        showToast('Ícono del Sitio Actualizado', 'El nuevo logo se ha cargado correctamente desde tu equipo.', 'success');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveLogo = () => {
    const { logoUrl, ...rest } = salonInfo;
    updateSalonInfo(rest);
    showToast('Logo Restaurado', 'Se volvió a la insignia predeterminada.', 'info');
  };

  const handleSaveSalonSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSalonInfo(salonForm);
    showToast('Datos Guardados', 'Información general del salón actualizada correctamente.', 'success');
  };

  // Editing service state
  const [editingService, setEditingService] = useState<Service | null>(null);

  const handleEditingServiceImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingService) return;

    if (file.size > 8 * 1024 * 1024) {
      showToast('Imagen muy pesada', 'Por favor selecciona una imagen menor a 8MB.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      if (base64) {
        setEditingService((prev) => prev ? { ...prev, image: base64 } : null);
      }
    };
    reader.readAsDataURL(file);
  };

  // Modal states for WhatsApp generator
  const [whatsappModalData, setWhatsappModalData] = useState<{
    appointment: Appointment;
    type: 'approval' | 'rejection' | 'reminder';
    rejectionReason?: string;
  } | null>(null);

  // Rejection modal prompt state
  const [rejectingApt, setRejectingApt] = useState<Appointment | null>(null);
  const [rejectionReasonInput, setRejectionReasonInput] = useState('');

  // Manual booking modal
  const [showManualModal, setShowManualModal] = useState(false);

  // Complete appointment modal & Edit price modal
  const [completingApt, setCompletingApt] = useState<Appointment | null>(null);
  const [editingPriceApt, setEditingPriceApt] = useState<Appointment | null>(null);

  // Block date form state
  const [blockDate, setBlockDate] = useState('');
  const [blockStartTime, setBlockStartTime] = useState('');
  const [blockEndTime, setBlockEndTime] = useState('');
  const [blockReason, setBlockReason] = useState('Agenda administrativa ocupada');

  // New Service form state
  const [newServiceName, setNewServiceName] = useState('');
  const [newServiceCategory, setNewServiceCategory] = useState<Service['category']>('peluqueria');
  const [newServicePrice, setNewServicePrice] = useState(80000);
  const [newServiceDuration, setNewServiceDuration] = useState(60);
  const [newServiceDesc, setNewServiceDesc] = useState('');

  // Stats calculation
  const pendingCount = appointments.filter((a) => a.status === 'pending').length;
  const approvedCount = appointments.filter((a) => a.status === 'approved').length;
  const completedCount = appointments.filter((a) => a.status === 'completed').length;
  
  const totalRevenueApproved = appointments
    .filter((a) => a.status === 'approved' || a.status === 'completed')
    .reduce((acc, a) => acc + a.totalPrice, 0);

  // Filtered appointments
  const filteredAppointments = appointments.filter((apt) => {
    const matchesStatus = statusFilter === 'all' || apt.status === statusFilter;
    const matchesSearch =
      apt.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      apt.clientWhatsapp.includes(searchQuery) ||
      apt.referenceCode.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDate = !dateFilter || apt.date === dateFilter;

    return matchesStatus && matchesSearch && matchesDate;
  });

  // Upcoming 24h reminders
  const upcomingApprovedForReminders = appointments.filter(
    (a) => a.status === 'approved'
  );

  const handleApprove = (apt: Appointment) => {
    const updated = approveAppointment(apt.id);
    if (updated) {
      setWhatsappModalData({
        appointment: updated,
        type: 'approval',
      });
    }
  };

  const handleStartReject = (apt: Appointment) => {
    setRejectingApt(apt);
    setRejectionReasonInput('Horario sin disponibilidad en agenda');
  };

  const handleConfirmReject = () => {
    if (!rejectingApt) return;
    const updated = rejectAppointment(rejectingApt.id, rejectionReasonInput);
    if (updated) {
      setWhatsappModalData({
        appointment: updated,
        type: 'rejection',
        rejectionReason: rejectionReasonInput,
      });
    }
    setRejectingApt(null);
  };

  const handleAddBlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!blockDate) return;
    addBlockedSlot({
      date: blockDate,
      startTime: blockStartTime || undefined,
      endTime: blockEndTime || undefined,
      reason: blockReason,
    });
    setBlockDate('');
    setBlockStartTime('');
    setBlockEndTime('');
  };

  const handleAddService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newServiceName.trim()) return;
    addService({
      name: newServiceName,
      category: newServiceCategory,
      price: Number(newServicePrice),
      durationMinutes: Number(newServiceDuration),
      description: newServiceDesc,
    });
    setNewServiceName('');
    setNewServiceDesc('');
  };

  return (
    <div className="min-h-screen bg-[#FDFCFB] text-[#2D2926] pb-20 font-sans">
      
      {/* Top Admin Header */}
      <div className="bg-white border-b border-[#E5E1DA] sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#2D2926] text-white font-bold flex items-center justify-center shadow-xs">
              <Lock className="w-5 h-5 text-[#C4A484]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-serif font-normal text-xl text-[#2D2926]">Claudia Abdala - Panel Admin</h1>
                <span className="text-[10px] font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                  Sesión Activa
                </span>
              </div>
              <p className="text-xs text-[#8C8376]">Aprobación de citas, horarios y gestión de WhatsApp</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setShowManualModal(true)}
              className="flex items-center gap-1.5 bg-[#2D2926] hover:bg-[#C4A484] text-white font-medium text-[10px] uppercase tracking-widest px-4 py-2.5 rounded-xl shadow-xs transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Cita Manual</span>
            </button>

            <button
              onClick={resetToDefaults}
              title="Restaurar datos de prueba"
              className="p-2.5 text-[#8C8376] hover:text-[#2D2926] bg-white rounded-xl border border-[#E5E1DA] text-xs flex items-center gap-1 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Restaurar Demo</span>
            </button>

            <button
              onClick={logoutAdmin}
              className="flex items-center gap-1.5 bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 font-medium text-xs px-3.5 py-2 rounded-xl transition-all"
            >
              <LogOut className="w-4 h-4" />
              <span>Salir</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        
        {/* KPI Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 bg-white rounded-2xl border border-[#E5E1DA] shadow-xs relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-widest text-[#8C8376] font-semibold">Pendientes</span>
              <div className="p-2 bg-amber-50 text-amber-700 rounded-xl">
                <AlertCircle className="w-4 h-4" />
              </div>
            </div>
            <p className="font-serif text-3xl font-normal text-[#2D2926] mt-2 flex items-center gap-2">
              <span>{pendingCount}</span>
              {pendingCount > 0 && (
                <span className="text-[9px] uppercase tracking-widest font-semibold text-amber-900 bg-amber-100 px-2 py-0.5 rounded-full">
                  ¡Atención!
                </span>
              )}
            </p>
          </div>

          <div className="p-5 bg-white rounded-2xl border border-[#E5E1DA] shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-widest text-[#8C8376] font-semibold">Citas Aprobadas</span>
              <div className="p-2 bg-emerald-50 text-emerald-700 rounded-xl">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>
            <p className="font-serif text-3xl font-normal text-[#2D2926] mt-2">{approvedCount}</p>
          </div>

          <div className="p-5 bg-white rounded-2xl border border-[#E5E1DA] shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-widest text-[#8C8376] font-semibold">Citas Atendidas</span>
              <div className="p-2 bg-purple-50 text-purple-700 rounded-xl">
                <UserCheck className="w-4 h-4" />
              </div>
            </div>
            <p className="font-serif text-3xl font-normal text-[#2D2926] mt-2">{completedCount}</p>
          </div>

          <div className="p-5 bg-white rounded-2xl border border-[#E5E1DA] shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-widest text-[#8C8376] font-semibold">Ingreso Proyectado</span>
              <div className="p-2 bg-[#F5EFE6] text-[#C4A484] rounded-xl">
                <DollarSign className="w-4 h-4" />
              </div>
            </div>
            <p className="font-serif text-2xl font-normal text-[#2D2926] mt-2">
              ${(totalRevenueApproved || 0).toLocaleString('es-CO')}
            </p>
          </div>
        </div>

        {/* Tab Selector */}
        <div className="space-y-1.5 w-full max-w-full min-w-0">
          <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-[#8C8376] md:hidden px-1 font-medium">
            <span>Secciones del Panel</span>
            <span className="text-[#C4A484] flex items-center gap-1 font-semibold">
              Desliza para ver todas &rarr;
            </span>
          </div>

          <div className="flex items-center overflow-x-auto whitespace-nowrap gap-2 border-b border-[#E5E1DA] pb-3 pt-1 touch-pan-x w-full max-w-full scrollbar-thin scrollbar-thumb-[#C4A484]/40 scrollbar-track-transparent">
            <button
              onClick={() => setActiveTab('appointments')}
              className={`px-4 py-2.5 rounded-xl text-xs font-medium uppercase tracking-wider transition-all flex items-center gap-2 shrink-0 ${
                activeTab === 'appointments'
                  ? 'bg-[#2D2926] text-white shadow-xs'
                  : 'bg-white text-[#8C8376] hover:text-[#2D2926] border border-[#E5E1DA]'
              }`}
            >
              <Calendar className="w-4 h-4 text-[#C4A484]" />
              <span>Citas</span>
              {pendingCount > 0 && (
                <span className="w-5 h-5 bg-rose-600 text-white rounded-full text-[10px] flex items-center justify-center font-mono font-bold">
                  {pendingCount}
                </span>
              )}
            </button>

          <button
            onClick={() => setActiveTab('administration')}
            className={`px-4 py-2.5 rounded-xl text-xs font-medium uppercase tracking-wider transition-all flex items-center gap-2 shrink-0 ${
              activeTab === 'administration'
                ? 'bg-[#2D2926] text-white shadow-xs'
                : 'bg-white text-[#8C8376] hover:text-[#2D2926] border border-[#E5E1DA]'
            }`}
          >
            <FolderTree className="w-4 h-4 text-[#C4A484]" />
            <span>Administración</span>
          </button>

          <button
            onClick={() => setActiveTab('sales')}
            className={`px-4 py-2.5 rounded-xl text-xs font-medium uppercase tracking-wider transition-all flex items-center gap-2 shrink-0 ${
              activeTab === 'sales'
                ? 'bg-[#2D2926] text-white shadow-xs'
                : 'bg-white text-[#8C8376] hover:text-[#2D2926] border border-[#E5E1DA]'
            }`}
          >
            <ShoppingCart className="w-4 h-4 text-[#C4A484]" />
            <span>Ventas & POS</span>
          </button>

          <button
            onClick={() => setActiveTab('accounting')}
            className={`px-4 py-2.5 rounded-xl text-xs font-medium uppercase tracking-wider transition-all flex items-center gap-2 shrink-0 ${
              activeTab === 'accounting'
                ? 'bg-[#2D2926] text-white shadow-xs'
                : 'bg-white text-[#8C8376] hover:text-[#2D2926] border border-[#E5E1DA]'
            }`}
          >
            <Receipt className="w-4 h-4 text-[#C4A484]" />
            <span>Contabilidad</span>
          </button>

          <button
            onClick={() => setActiveTab('clients')}
            className={`px-4 py-2.5 rounded-xl text-xs font-medium uppercase tracking-wider transition-all flex items-center gap-2 shrink-0 ${
              activeTab === 'clients'
                ? 'bg-[#2D2926] text-white shadow-xs'
                : 'bg-white text-[#8C8376] hover:text-[#2D2926] border border-[#E5E1DA]'
            }`}
          >
            <Users className="w-4 h-4 text-[#C4A484]" />
            <span>Clientes</span>
          </button>

          <button
            onClick={() => setActiveTab('products')}
            className={`px-4 py-2.5 rounded-xl text-xs font-medium uppercase tracking-wider transition-all flex items-center gap-2 shrink-0 ${
              activeTab === 'products'
                ? 'bg-[#2D2926] text-white shadow-xs'
                : 'bg-white text-[#8C8376] hover:text-[#2D2926] border border-[#E5E1DA]'
            }`}
          >
            <Package className="w-4 h-4 text-[#C4A484]" />
            <span>Productos</span>
          </button>

          <button
            onClick={() => setActiveTab('agenda')}
            className={`px-4 py-2.5 rounded-xl text-xs font-medium uppercase tracking-wider transition-all flex items-center gap-2 shrink-0 ${
              activeTab === 'agenda'
                ? 'bg-[#2D2926] text-white shadow-xs'
                : 'bg-white text-[#8C8376] hover:text-[#2D2926] border border-[#E5E1DA]'
            }`}
          >
            <Clock className="w-4 h-4 text-[#C4A484]" />
            <span>Agenda</span>
          </button>

          <button
            onClick={() => setActiveTab('reports')}
            className={`px-4 py-2.5 rounded-xl text-xs font-medium uppercase tracking-wider transition-all flex items-center gap-2 shrink-0 ${
              activeTab === 'reports'
                ? 'bg-[#2D2926] text-white shadow-xs'
                : 'bg-white text-[#8C8376] hover:text-[#2D2926] border border-[#E5E1DA]'
            }`}
          >
            <BarChart3 className="w-4 h-4 text-[#C4A484]" />
            <span>Reportes & Insumos</span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`px-4 py-2.5 rounded-xl text-xs font-medium uppercase tracking-wider transition-all flex items-center gap-2 shrink-0 ${
              activeTab === 'settings'
                ? 'bg-[#2D2926] text-white shadow-xs'
                : 'bg-white text-[#8C8376] hover:text-[#2D2926] border border-[#E5E1DA]'
            }`}
          >
            <ImageIcon className="w-4 h-4 text-[#C4A484]" />
            <span>Ajustes & Logo</span>
          </button>
        </div>
      </div>

        {/* TAB 1: APPOINTMENTS MANAGEMENT */}
        {activeTab === 'appointments' && (
          <div className="space-y-6">
            
            {/* Filter controls */}
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-white p-3.5 sm:p-4 rounded-2xl border border-[#E5E1DA]">
              
              {/* Status pills - horizontal touch scroll on mobile */}
              <div className="flex items-center overflow-x-auto whitespace-nowrap gap-1.5 w-full md:w-auto pb-1 md:pb-0 touch-pan-x scrollbar-thin scrollbar-thumb-[#C4A484]/40">
                <button
                  onClick={() => setStatusFilter('pending')}
                  className={`px-3 py-2 rounded-lg text-xs font-medium transition-all shrink-0 ${
                    statusFilter === 'pending'
                      ? 'bg-amber-100 text-amber-900 border border-amber-300'
                      : 'bg-[#FDFCFB] text-[#8C8376] hover:text-[#2D2926] border border-[#E5E1DA]'
                  }`}
                >
                  ⏳ Pendientes ({pendingCount})
                </button>
                <button
                  onClick={() => setStatusFilter('approved')}
                  className={`px-3 py-2 rounded-lg text-xs font-medium transition-all shrink-0 ${
                    statusFilter === 'approved'
                      ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                      : 'bg-[#FDFCFB] text-[#8C8376] hover:text-[#2D2926] border border-[#E5E1DA]'
                  }`}
                >
                  ✅ Aprobadas ({approvedCount})
                </button>
                <button
                  onClick={() => setStatusFilter('all')}
                  className={`px-3 py-2 rounded-lg text-xs font-medium transition-all shrink-0 ${
                    statusFilter === 'all'
                      ? 'bg-[#2D2926] text-white'
                      : 'bg-[#FDFCFB] text-[#8C8376] hover:text-[#2D2926] border border-[#E5E1DA]'
                  }`}
                >
                  Todas ({appointments.length})
                </button>
                <button
                  onClick={() => setStatusFilter('rejected')}
                  className={`px-3 py-2 rounded-lg text-xs font-medium transition-all shrink-0 ${
                    statusFilter === 'rejected'
                      ? 'bg-rose-100 text-rose-900 border border-rose-300'
                      : 'bg-[#FDFCFB] text-[#8C8376] hover:text-[#2D2926] border border-[#E5E1DA]'
                  }`}
                >
                  ❌ Rechazadas
                </button>
                <button
                  onClick={() => setStatusFilter('completed')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    statusFilter === 'completed'
                      ? 'bg-purple-100 text-purple-900 border border-purple-300'
                      : 'bg-[#FDFCFB] text-[#8C8376] hover:text-[#2D2926] border border-[#E5E1DA]'
                  }`}
                >
                  ✨ Atendidas
                </button>
              </div>

              {/* Search & Date Filter */}
              <div className="flex items-center gap-2 w-full md:w-auto">
                <input
                  type="date"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="bg-white border border-[#E5E1DA] rounded-xl px-3 py-1.5 text-xs text-[#2D2926] focus:outline-none"
                />
                {dateFilter && (
                  <button onClick={() => setDateFilter('')} className="text-xs text-[#8C8376] hover:underline">
                    Limpiar
                  </button>
                )}

                <div className="relative flex-1 md:w-48">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#8C8376]" />
                  <input
                    type="text"
                    placeholder="Buscar cliente..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-1.5 bg-white border border-[#E5E1DA] rounded-xl text-xs text-[#2D2926] placeholder-[#8C8376]/50 focus:outline-none"
                  />
                </div>
              </div>

            </div>

            {/* Appointment Cards Feed */}
            <div className="space-y-4">
              {filteredAppointments.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-2xl border border-[#E5E1DA]">
                  <p className="text-[#8C8376] text-xs">No hay citas registradas en esta categoría.</p>
                </div>
              ) : (
                filteredAppointments.map((apt) => {
                  const isPending = apt.status === 'pending';
                  const isApproved = apt.status === 'approved';

                  return (
                    <motion.div
                      key={apt.id}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`p-5 rounded-2xl border transition-all ${
                        isPending
                          ? 'bg-amber-50/50 border-amber-200 shadow-xs'
                          : isApproved
                          ? 'bg-emerald-50/50 border-emerald-200'
                          : 'bg-white border-[#E5E1DA]'
                      }`}
                    >
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        
                        {/* Left client info */}
                        <div className="space-y-2 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-bold text-[#2D2926] bg-[#F5EFE6] px-2.5 py-0.5 rounded-md border border-[#E5E1DA]">
                              #{apt.referenceCode}
                            </span>

                            {isPending && (
                              <span className="text-[10px] font-medium text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                                ⏳ Pendiente de Aprobación
                              </span>
                            )}
                            {isApproved && (
                              <span className="text-[10px] font-medium text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                                ✅ Cita Aprobada
                              </span>
                            )}
                            {apt.status === 'rejected' && (
                              <span className="text-[10px] font-medium text-rose-800 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
                                ❌ Rechazada
                              </span>
                            )}
                            {apt.status === 'completed' && (
                              <span className="text-[10px] font-medium text-purple-800 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-200">
                                ✨ Completada
                              </span>
                            )}
                          </div>

                          <div>
                            <h3 className="font-serif font-normal text-lg text-[#2D2926] flex items-center gap-2">
                              <span>{apt.clientName}</span>
                              <button
                                onClick={() => openWhatsappWeb(apt.clientWhatsapp, `Hola ${apt.clientName}, te escribo desde Claudia Abdala Studio respecto a tu cita #${apt.referenceCode}.`)}
                                className="text-emerald-700 hover:underline font-mono text-xs inline-flex items-center gap-1 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200"
                              >
                                <MessageSquare className="w-3 h-3" />
                                <span>{apt.clientWhatsapp}</span>
                              </button>
                            </h3>
                            <p className="text-xs text-[#8C8376] mt-0.5">
                              Servicio: <strong className="text-[#2D2926] font-medium">{apt.serviceNames.join(', ')}</strong>
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-[#4A443D]">
                            <span className="flex items-center gap-1 text-[#2D2926]">
                              <Calendar className="w-3.5 h-3.5 text-[#C4A484]" />
                              <span>{apt.date}</span>
                            </span>
                            <span className="flex items-center gap-1 text-[#2D2926]">
                              <Clock className="w-3.5 h-3.5 text-[#C4A484]" />
                              <span>{apt.timeSlot} hrs ({apt.totalDurationMinutes} min)</span>
                            </span>
                            <div className="flex items-center gap-1.5 font-serif font-semibold text-[#2D2926] text-sm">
                              <span>${(apt.totalPrice || 0).toLocaleString('es-CO')}</span>
                              <button
                                onClick={() => setEditingPriceApt(apt)}
                                className="p-1 text-[#8C8376] hover:text-[#C4A484] hover:bg-[#F5EFE6] rounded-md transition-colors"
                                title="Editar/definir precio de la cita"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              {apt.totalPrice === 0 && (
                                <button
                                  onClick={() => setEditingPriceApt(apt)}
                                  className="text-[10px] bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-md hover:bg-amber-100 font-sans transition-all"
                                >
                                  💲 Definir Precio
                                </button>
                              )}
                            </div>
                          </div>

                          {apt.notes && (
                            <p className="text-xs text-[#8C8376] bg-[#FDFCFB] p-2 rounded-lg border border-[#E5E1DA] italic">
                              "{apt.notes}"
                            </p>
                          )}
                        </div>

                        {/* Right action controls */}
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 lg:self-center shrink-0 w-full lg:w-auto pt-2 lg:pt-0 border-t lg:border-t-0 border-[#E5E1DA]">
                          {isPending && (
                            <>
                              <button
                                onClick={() => handleApprove(apt)}
                                className="bg-emerald-700 hover:bg-emerald-800 text-white font-medium text-xs px-4 py-3 sm:py-2.5 rounded-xl shadow-xs flex items-center justify-center gap-1.5 transition-all w-full sm:w-auto"
                              >
                                <CheckCircle2 className="w-4 h-4" />
                                <span>Aprobar & Generar WA</span>
                              </button>

                              <button
                                onClick={() => handleStartReject(apt)}
                                className="bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 font-medium text-xs px-3.5 py-3 sm:py-2.5 rounded-xl flex items-center justify-center gap-1 transition-all w-full sm:w-auto"
                              >
                                <Ban className="w-4 h-4 text-rose-600" />
                                <span>Rechazar</span>
                              </button>
                            </>
                          )}

                          {isApproved && (
                            <>
                              <button
                                onClick={() => setWhatsappModalData({ appointment: apt, type: 'approval' })}
                                className="bg-white hover:bg-[#F5EFE6] text-[#2D2926] border border-[#E5E1DA] text-xs font-medium px-3.5 py-3 sm:py-2 rounded-xl flex items-center justify-center gap-1.5 transition-all w-full sm:w-auto"
                              >
                                <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                                <span>Ver WhatsApp</span>
                              </button>

                              <button
                                onClick={() => setCompletingApt(apt)}
                                className="bg-purple-50 hover:bg-purple-100 text-purple-900 border border-purple-200 text-xs font-medium px-3.5 py-3 sm:py-2 rounded-xl flex items-center justify-center gap-1 transition-all w-full sm:w-auto"
                              >
                                <UserCheck className="w-3.5 h-3.5 text-purple-600" />
                                <span>Marcar Atendida</span>
                              </button>
                            </>
                          )}

                          {confirmDeleteAptId === apt.id ? (
                            <div className="flex items-center gap-1.5 w-full sm:w-auto justify-end">
                              <button
                                onClick={() => {
                                  deleteAppointment(apt.id);
                                  setConfirmDeleteAptId(null);
                                }}
                                className="bg-rose-600 hover:bg-rose-700 text-white font-medium text-xs px-3 py-2.5 rounded-xl flex items-center gap-1 shadow-xs transition-all"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>¿Confirmar Borrar?</span>
                              </button>
                              <button
                                onClick={() => setConfirmDeleteAptId(null)}
                                className="bg-[#F5EFE6] hover:bg-[#E5E1DA] text-[#2D2926] font-medium text-xs px-2.5 py-2.5 rounded-xl transition-all"
                              >
                                Cancelar
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setConfirmDeleteAptId(apt.id)}
                              className="bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 text-xs font-medium px-3.5 py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-all w-full sm:w-auto"
                              title="Eliminar cita permanentemente"
                            >
                              <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                              <span>Eliminar</span>
                            </button>
                          )}
                        </div>

                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>

          </div>
        )}

        {/* TAB: ADMINISTRACION (Categorías, Servicios, Empleados, Comisiones) */}
        {activeTab === 'administration' && <AdminAdministrationModule />}

        {/* TAB: VENTAS (POS, Caja, Transacciones, Reporte Ventas) */}
        {activeTab === 'sales' && <AdminSalesModule />}

        {/* TAB: CONTABILIDAD (Proveedores, Gastos, Cuentas por Pagar/Cobrar) */}
        {activeTab === 'accounting' && <AdminAccountingModule />}

        {/* TAB: CLIENTES (Base de datos, Recordatorios) */}
        {activeTab === 'clients' && <AdminClientsModule />}

        {/* TAB: PRODUCTOS (Inventario) */}
        {activeTab === 'products' && <AdminProductsModule />}

        {/* TAB: AGENDA (Por Empleadas, Bloqueos) */}
        {activeTab === 'agenda' && <AdminAgendaModule />}

        {/* TAB: REPORTES (Balance Financiero, Consumo Insumos) */}
        {activeTab === 'reports' && <AdminReportsModule />}

        {/* TAB: WEBSITE LOGO & SALON SETTINGS */}
        {activeTab === 'settings' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left: Operational Schedule by Day */}
            <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-[#E5E1DA] space-y-4">
              <h3 className="font-serif font-normal text-xl text-[#2D2926] flex items-center gap-2">
                <Clock className="w-5 h-5 text-[#C4A484]" />
                <span>Horario de Atención Semanal</span>
              </h3>
              <p className="text-xs text-[#8C8376]">
                El sistema bloquea automáticamente los días u horas fuera de este rango.
              </p>

              <div className="space-y-3 pt-2">
                {schedule.map((day, idx) => (
                  <div
                    key={day.dayOfWeek}
                    className="p-3 bg-[#FDFCFB] rounded-xl border border-[#E5E1DA] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={day.isOpen}
                        onChange={(e) => {
                          const updated = [...schedule];
                          updated[idx].isOpen = e.target.checked;
                          updateSchedule(updated);
                        }}
                        className="w-4 h-4 accent-[#2D2926] rounded"
                      />
                      <span className="font-medium text-[#2D2926] w-24">{day.dayName}</span>
                    </div>

                    {day.isOpen ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="time"
                          value={day.openTime}
                          onChange={(e) => {
                            const updated = [...schedule];
                            updated[idx].openTime = e.target.value;
                            updateSchedule(updated);
                          }}
                          className="bg-white border border-[#E5E1DA] rounded px-2 py-1 text-[#2D2926] font-mono"
                        />
                        <span>a</span>
                        <input
                          type="time"
                          value={day.closeTime}
                          onChange={(e) => {
                            const updated = [...schedule];
                            updated[idx].closeTime = e.target.value;
                            updateSchedule(updated);
                          }}
                          className="bg-white border border-[#E5E1DA] rounded px-2 py-1 text-[#2D2926] font-mono"
                        />
                      </div>
                    ) : (
                      <span className="text-rose-600 font-medium uppercase text-[10px] tracking-wider">Día Cerrado</span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Block specific date/time */}
            <div className="lg:col-span-5 space-y-6">
              
              <form onSubmit={handleAddBlock} className="bg-white p-6 rounded-3xl border border-[#E5E1DA] space-y-4">
                <h3 className="font-serif font-normal text-xl text-[#2D2926] flex items-center gap-2">
                  <Ban className="w-5 h-5 text-rose-600" />
                  <span>Bloquear Agenda por Excepción</span>
                </h3>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block text-[10px] uppercase tracking-widest text-[#8C8376] font-semibold mb-1">Fecha a Bloquear *</label>
                    <input
                      type="date"
                      required
                      value={blockDate}
                      onChange={(e) => setBlockDate(e.target.value)}
                      className="w-full bg-white border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] uppercase tracking-widest text-[#8C8376] font-semibold mb-1">Hora Inicio</label>
                      <input
                        type="time"
                        value={blockStartTime}
                        onChange={(e) => setBlockStartTime(e.target.value)}
                        className="w-full bg-white border border-[#E5E1DA] rounded-xl px-2.5 py-1.5 text-[#2D2926] font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-widest text-[#8C8376] font-semibold mb-1">Hora Fin</label>
                      <input
                        type="time"
                        value={blockEndTime}
                        onChange={(e) => setBlockEndTime(e.target.value)}
                        className="w-full bg-white border border-[#E5E1DA] rounded-xl px-2.5 py-1.5 text-[#2D2926] font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-widest text-[#8C8376] font-semibold mb-1">Motivo del Bloqueo</label>
                    <input
                      type="text"
                      value={blockReason}
                      onChange={(e) => setBlockReason(e.target.value)}
                      className="w-full bg-white border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-[#2D2926] hover:bg-[#C4A484] text-white font-medium border border-[#2D2926] rounded-xl text-[10px] uppercase tracking-widest transition-all"
                  >
                    Guardar Bloqueo de Agenda
                  </button>
                </div>
              </form>

              {/* Active blocks list */}
              <div className="bg-white p-6 rounded-3xl border border-[#E5E1DA] space-y-3">
                <h4 className="font-serif font-normal text-base text-[#2D2926]">Bloqueos Activos ({blockedSlots.length})</h4>
                {blockedSlots.length === 0 ? (
                  <p className="text-xs text-[#8C8376]">No hay excepciones o bloqueos vigentes.</p>
                ) : (
                  blockedSlots.map((b) => (
                    <div key={b.id} className="p-3 bg-[#FDFCFB] rounded-xl border border-[#E5E1DA] flex items-center justify-between text-xs">
                      <div>
                        <p className="font-medium text-[#2D2926]">{b.date} {b.startTime ? `(${b.startTime} - ${b.endTime})` : '(Todo el día)'}</p>
                        <p className="text-[11px] text-[#8C8376]">{b.reason}</p>
                      </div>
                      <button
                        onClick={() => removeBlockedSlot(b.id)}
                        className="p-1.5 text-[#8C8376] hover:text-rose-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>

            </div>

          </div>
        )}

        {/* TAB 3: SERVICES CATALOG MANAGEMENT */}
        {activeTab === 'services' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Add Service Form */}
            <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-[#E5E1DA] space-y-4">
              <h3 className="font-serif font-normal text-xl text-[#2D2926] flex items-center gap-2">
                <Plus className="w-5 h-5 text-[#C4A484]" />
                <span>Agregar Nuevo Servicio</span>
              </h3>

              <form onSubmit={handleAddService} className="space-y-3 text-xs">
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-[#8C8376] font-semibold mb-1">Nombre del Servicio *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Bótox Capilar Térmico"
                    value={newServiceName}
                    onChange={(e) => setNewServiceName(e.target.value)}
                    className="w-full bg-white border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-[#8C8376] font-semibold mb-1">Categoría *</label>
                  <select
                    value={newServiceCategory}
                    onChange={(e) => setNewServiceCategory(e.target.value as Service['category'])}
                    className="w-full bg-white border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926]"
                  >
                    <option value="peluqueria">Peluquería & Color</option>
                    <option value="unas">Uñas & Manicura</option>
                    <option value="rostro">Rostro & Maquillaje</option>
                    <option value="paquetes">Paquetes Especiales</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] uppercase tracking-widest text-[#8C8376] font-semibold mb-1">Precio ($ COP) *</label>
                    <input
                      type="number"
                      required
                      value={newServicePrice}
                      onChange={(e) => setNewServicePrice(Number(e.target.value))}
                      className="w-full bg-white border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926] font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-widest text-[#8C8376] font-semibold mb-1">Duración (min) *</label>
                    <input
                      type="number"
                      required
                      value={newServiceDuration}
                      onChange={(e) => setNewServiceDuration(Number(e.target.value))}
                      className="w-full bg-white border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926] font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-[#8C8376] font-semibold mb-1">Descripción</label>
                  <textarea
                    rows={2}
                    placeholder="Detalles del tratamiento o técnica..."
                    value={newServiceDesc}
                    onChange={(e) => setNewServiceDesc(e.target.value)}
                    className="w-full bg-white border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926] resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-[#2D2926] hover:bg-[#C4A484] text-white font-medium text-[10px] uppercase tracking-widest rounded-xl transition-all shadow-xs mt-2"
                >
                  Guardar Servicio en Catálogo
                </button>
              </form>
            </div>

            {/* Existing Services List */}
            <div className="lg:col-span-7 space-y-4">
              <h3 className="font-serif font-normal text-xl text-[#2D2926]">Catálogo Activo</h3>

              <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
                {services.map((serv) => (
                  <div
                    key={serv.id}
                    className="p-4 bg-white rounded-2xl border border-[#E5E1DA] flex items-center justify-between gap-4 text-xs"
                  >
                    <div>
                      <p className="font-serif font-normal text-base text-[#2D2926]">{serv.name}</p>
                      <p className="text-[11px] text-[#8C8376] line-clamp-1">{serv.description}</p>
                      <p className="text-[#C4A484] font-mono mt-1 font-medium">
                        ${(serv.price || 0).toLocaleString('es-CO')} — ⏱ {serv.durationMinutes} min
                      </p>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setEditingService(serv)}
                        className="p-2 text-[#8C8376] hover:text-[#2D2926] hover:bg-[#F5EFE6] rounded-xl transition-colors flex items-center gap-1 font-medium text-[11px]"
                        title="Editar precio y detalles"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Editar</span>
                      </button>

                      <button
                        onClick={() => deleteService(serv.id)}
                        className="p-2 text-[#8C8376] hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                        title="Eliminar servicio"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* TAB 5: WEBSITE LOGO & SALON SETTINGS */}
        {activeTab === 'settings' && (
          <div className="space-y-8">
            
            {/* LOGO & ICON UPLOADER CARD */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E5E1DA] space-y-6 shadow-xs">
              <div className="space-y-1">
                <h3 className="font-serif font-normal text-xl text-[#2D2926] flex items-center gap-2">
                  <ImageIcon className="w-5 h-5 text-[#C4A484]" />
                  <span>Cargar Logo o Ícono del Sitio Web</span>
                </h3>
                <p className="text-xs text-[#8C8376]">
                  Personaliza la imagen distintiva de tu página web. Puedes cargar cualquier foto o logo en formato PNG, JPG o SVG guardado en tu computador o teléfono.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center bg-[#FDFCFB] p-6 rounded-2xl border border-[#E5E1DA]">
                {/* Upload Button Controls */}
                <div className="lg:col-span-7 space-y-4">
                  <input
                    type="file"
                    id="logo-file-picker"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />

                  <div className="flex flex-wrap items-center gap-3">
                    <label
                      htmlFor="logo-file-picker"
                      className="bg-[#2D2926] hover:bg-[#C4A484] text-white px-5 py-3 rounded-2xl text-xs uppercase tracking-wider font-medium flex items-center gap-2 cursor-pointer transition-all shadow-xs active:scale-95"
                    >
                      <Upload className="w-4 h-4 text-[#C4A484]" />
                      <span>Seleccionar Imagen desde mi PC</span>
                    </label>

                    {salonInfo.logoUrl && (
                      <button
                        type="button"
                        onClick={handleRemoveLogo}
                        className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 px-4 py-3 rounded-2xl text-xs font-medium flex items-center gap-1.5 transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>Quitar Logo y Usar Iniciales</span>
                      </button>
                    )}
                  </div>

                  <p className="text-[11px] text-[#8C8376] leading-relaxed">
                    💡 <strong className="text-[#2D2926]">Nota:</strong> Esta imagen se actualizará instantáneamente en la cabecera, en la barra móvil, en la ventana de acceso admin y en la pestaña del navegador (favicon).
                  </p>
                </div>

                {/* Real-time Previews */}
                <div className="lg:col-span-5 bg-white p-4 rounded-2xl border border-[#E5E1DA] space-y-3">
                  <span className="text-[10px] uppercase tracking-widest text-[#8C8376] font-semibold block">
                    Vista Previa del Ícono Cargado
                  </span>

                  <div className="flex items-center gap-4 pt-1">
                    {/* Size 1: Circular Header Avatar */}
                    <div className="flex flex-col items-center gap-1">
                      {salonInfo.logoUrl ? (
                        <img
                          src={salonInfo.logoUrl}
                          alt="Logo Preview"
                          className="w-12 h-12 rounded-full object-cover border-2 border-[#C4A484] shadow-xs"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-[#2D2926] text-[#FDFCFB] flex items-center justify-center font-serif text-sm italic font-semibold shadow-xs">
                          CA
                        </div>
                      )}
                      <span className="text-[9px] text-[#8C8376]">Cabecera</span>
                    </div>

                    {/* Size 2: Larger Square Preview */}
                    <div className="flex flex-col items-center gap-1">
                      {salonInfo.logoUrl ? (
                        <img
                          src={salonInfo.logoUrl}
                          alt="Logo Square Preview"
                          className="w-16 h-16 rounded-2xl object-cover border border-[#E5E1DA] shadow-xs"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-2xl bg-[#F5EFE6] text-[#C4A484] flex items-center justify-center font-serif text-lg font-bold">
                          CA
                        </div>
                      )}
                      <span className="text-[9px] text-[#8C8376]">Mediana</span>
                    </div>

                    {/* Size 3: Browser Favicon Simulation */}
                    <div className="flex flex-col items-start gap-1 flex-1">
                      <div className="bg-[#E5E1DA]/40 border border-[#E5E1DA] rounded-lg px-2.5 py-1.5 flex items-center gap-2 text-[10px] text-[#2D2926] w-full">
                        {salonInfo.logoUrl ? (
                          <img src={salonInfo.logoUrl} alt="Favicon" className="w-3.5 h-3.5 rounded-full object-cover" />
                        ) : (
                          <div className="w-3.5 h-3.5 bg-[#2D2926] text-white text-[8px] rounded-full flex items-center justify-center font-bold">C</div>
                        )}
                        <span className="truncate font-medium">Claudia Abdala | Reservas</span>
                      </div>
                      <span className="text-[9px] text-[#8C8376]">Pestaña del Navegador</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* SALON CONTACT & SETTINGS FORM */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E5E1DA] space-y-6 shadow-xs">
              <div className="space-y-1 border-b border-[#E5E1DA] pb-4">
                <h3 className="font-serif font-normal text-xl text-[#2D2926] flex items-center gap-2">
                  <Building className="w-5 h-5 text-[#C4A484]" />
                  <span>Información General del Salón</span>
                </h3>
                <p className="text-xs text-[#8C8376]">
                  Modifica los números de contacto para recibir notificaciones y mensajes por WhatsApp de tus clientas.
                </p>
              </div>

              <form onSubmit={handleSaveSalonSettings} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] uppercase tracking-widest text-[#8C8376] font-semibold mb-1">
                      Nombre del Negocio
                    </label>
                    <input
                      type="text"
                      required
                      value={salonForm.name}
                      onChange={(e) => setSalonForm({ ...salonForm, name: e.target.value })}
                      className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3.5 py-2.5 text-[#2D2926] font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-widest text-[#8C8376] font-semibold mb-1">
                      Nombre de la Propietaria
                    </label>
                    <input
                      type="text"
                      required
                      value={salonForm.ownerName}
                      onChange={(e) => setSalonForm({ ...salonForm, ownerName: e.target.value })}
                      className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3.5 py-2.5 text-[#2D2926]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] uppercase tracking-widest text-[#8C8376] font-semibold mb-1">
                      Número WhatsApp (Solo Números para Links)
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ejemplo: 573001234567"
                      value={salonForm.whatsappNumber}
                      onChange={(e) => setSalonForm({ ...salonForm, whatsappNumber: e.target.value })}
                      className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3.5 py-2.5 text-[#2D2926] font-mono"
                    />
                    <p className="text-[10px] text-[#8C8376] mt-0.5">Incluye el código de país sin el signo más (+), ej. 573001234567 para Colombia.</p>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-widest text-[#8C8376] font-semibold mb-1">
                      WhatsApp Formateado (Para Mostrar en Pantalla)
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ejemplo: +57 300 123 4567"
                      value={salonForm.whatsappFormatted}
                      onChange={(e) => setSalonForm({ ...salonForm, whatsappFormatted: e.target.value })}
                      className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3.5 py-2.5 text-[#2D2926]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] uppercase tracking-widest text-[#8C8376] font-semibold mb-1">
                      Dirección
                    </label>
                    <input
                      type="text"
                      value={salonForm.address}
                      onChange={(e) => setSalonForm({ ...salonForm, address: e.target.value })}
                      className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3.5 py-2.5 text-[#2D2926]"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-widest text-[#8C8376] font-semibold mb-1">
                      Ciudad
                    </label>
                    <input
                      type="text"
                      value={salonForm.city}
                      onChange={(e) => setSalonForm({ ...salonForm, city: e.target.value })}
                      className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3.5 py-2.5 text-[#2D2926]"
                    />
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    className="bg-[#2D2926] hover:bg-[#C4A484] text-white px-6 py-3 rounded-xl text-xs uppercase tracking-widest font-medium transition-all shadow-xs"
                  >
                    Guardar Datos del Negocio
                  </button>
                </div>
              </form>
            </div>

          </div>
        )}

      </div>

      {/* WHATSAPP GENERATOR MODAL */}
      {whatsappModalData && (
        <WhatsappCopyModal
          appointment={whatsappModalData.appointment}
          type={whatsappModalData.type}
          rejectionReason={whatsappModalData.rejectionReason}
          onClose={() => setWhatsappModalData(null)}
        />
      )}

      {/* MANUAL BOOKING MODAL */}
      {showManualModal && (
        <ManualBookingModal onClose={() => setShowManualModal(false)} />
      )}

      {/* REJECTION REASON PROMPT MODAL */}
      {rejectingApt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D2926]/75 backdrop-blur-sm">
          <div className="bg-white p-6 rounded-3xl border border-[#E5E1DA] w-full max-w-md space-y-4 text-[#2D2926]">
            <h3 className="font-serif font-normal text-lg text-[#2D2926]">Motivo del Rechazo de Cita</h3>
            <p className="text-xs text-[#8C8376]">
              Cita de {rejectingApt.clientName} (#{rejectingApt.referenceCode}). Se generará un mensaje amable sugiriendo reagendar.
            </p>

            <select
              value={rejectionReasonInput}
              onChange={(e) => setRejectionReasonInput(e.target.value)}
              className="w-full bg-white border border-[#E5E1DA] rounded-xl px-3 py-2 text-xs text-[#2D2926]"
            >
              <option value="Horario sin disponibilidad en agenda">Horario sin disponibilidad en agenda</option>
              <option value="Servicio no disponible ese día por capacitación">Servicio no disponible ese día por capacitación</option>
              <option value="Mantenimiento de instalaciones del estudio">Mantenimiento de instalaciones del estudio</option>
              <option value="Día festivo / cerrado">Día festivo / cerrado</option>
            </select>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setRejectingApt(null)}
                className="px-4 py-2 rounded-xl text-xs font-medium text-[#8C8376] hover:bg-[#F5EFE6]"
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirmReject}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-medium text-xs rounded-xl shadow-xs"
              >
                Confirmar Rechazo
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT SERVICE MODAL */}
      {editingService && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D2926]/75 backdrop-blur-sm">
          <div className="bg-white p-6 rounded-3xl border border-[#E5E1DA] w-full max-w-lg space-y-4 text-[#2D2926]">
            <div className="flex items-center justify-between border-b border-[#E5E1DA] pb-3">
              <h3 className="font-serif font-normal text-xl text-[#2D2926] flex items-center gap-2">
                <Pencil className="w-5 h-5 text-[#C4A484]" />
                <span>Modificar Servicio & Tarifa</span>
              </h3>
              <button
                onClick={() => setEditingService(null)}
                className="text-[#8C8376] hover:text-[#2D2926] text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateService(editingService);
                setEditingService(null);
              }}
              className="space-y-4 text-xs"
            >
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-[#8C8376] font-semibold mb-1">
                  Nombre del Servicio
                </label>
                <input
                  type="text"
                  required
                  value={editingService.name}
                  onChange={(e) => setEditingService({ ...editingService, name: e.target.value })}
                  className="w-full bg-white border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926]"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-widest text-[#8C8376] font-semibold mb-1">
                  Categoría
                </label>
                <select
                  value={editingService.category}
                  onChange={(e) => setEditingService({ ...editingService, category: e.target.value as Service['category'] })}
                  className="w-full bg-white border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926]"
                >
                  <option value="peluqueria">Peluquería & Color</option>
                  <option value="unas">Uñas & Manicura</option>
                  <option value="rostro">Rostro & Maquillaje</option>
                  <option value="paquetes">Paquetes Especiales</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-[#8C8376] font-semibold mb-1">
                    Precio ($ COP)
                  </label>
                  <input
                    type="number"
                    required
                    step="1000"
                    value={editingService.price}
                    onChange={(e) => setEditingService({ ...editingService, price: Number(e.target.value) })}
                    className="w-full bg-white border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926] font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-[#8C8376] font-semibold mb-1">
                    Duración (minutos)
                  </label>
                  <input
                    type="number"
                    required
                    step="5"
                    value={editingService.durationMinutes}
                    onChange={(e) => setEditingService({ ...editingService, durationMinutes: Number(e.target.value) })}
                    className="w-full bg-white border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926] font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-widest text-[#8C8376] font-semibold mb-1">
                  Descripción
                </label>
                <textarea
                  rows={2}
                  value={editingService.description}
                  onChange={(e) => setEditingService({ ...editingService, description: e.target.value })}
                  className="w-full bg-white border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926] resize-none"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-widest text-[#8C8376] font-semibold mb-1">
                  Fotografía del Servicio
                </label>
                <div className="flex items-center gap-3 p-3 bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl">
                  {editingService.image ? (
                    <div className="relative w-16 h-16 rounded-lg overflow-hidden border border-[#E5E1DA] shrink-0 group">
                      <img
                        src={editingService.image}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => setEditingService({ ...editingService, image: '' })}
                        className="absolute inset-0 bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-[10px] font-medium"
                      >
                        Quitar
                      </button>
                    </div>
                  ) : (
                    <div className="w-16 h-16 rounded-lg bg-[#F5EFE6] text-[#C4A484] flex flex-col items-center justify-center shrink-0 border border-dashed border-[#C4A484]/50">
                      <ImageIcon className="w-5 h-5" />
                      <span className="text-[9px] mt-0.5">Sin foto</span>
                    </div>
                  )}

                  <div className="flex-1 space-y-1.5">
                    <label className="cursor-pointer bg-white hover:bg-[#F5EFE6] text-[#2D2926] border border-[#E5E1DA] px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors shadow-xs">
                      <Upload className="w-3.5 h-3.5 text-[#C4A484]" />
                      <span>Cargar foto desde Celular / PC</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleEditingServiceImageUpload}
                        className="hidden"
                      />
                    </label>
                    <p className="text-[10px] text-[#8C8376]">Formatos JPG, PNG, WEBP de tu dispositivo</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingService(null)}
                  className="px-4 py-2.5 rounded-xl border border-[#E5E1DA] text-[#8C8376] hover:bg-[#F5EFE6] font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#2D2926] hover:bg-[#C4A484] text-white font-medium text-[10px] uppercase tracking-widest rounded-xl transition-all shadow-xs"
                >
                  Guardar Cambios de Tarifa
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Complete Appointment & Edit Price Modals */}
      <CompleteAppointmentModal
        appointment={completingApt}
        onClose={() => setCompletingApt(null)}
      />

      <EditAppointmentPriceModal
        appointment={editingPriceApt}
        onClose={() => setEditingPriceApt(null)}
      />

    </div>
  );
};
