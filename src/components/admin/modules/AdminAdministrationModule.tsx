import React, { useState } from 'react';
import { useSalon } from '../../../context/SalonContext';
import { Users, FolderTree, Scissors, Percent, Plus, Trash2, Edit2, CheckCircle2, UserCheck, Shield, Upload, Image as ImageIcon } from 'lucide-react';
import { Service, Employee } from '../../../types';

export const AdminAdministrationModule: React.FC = () => {
  const {
    categories, addCategory, deleteCategory,
    services, addService, updateService, deleteService,
    employees, addEmployee, updateEmployee, deleteEmployee,
  } = useSalon();

  const [activeSubTab, setActiveSubTab] = useState<'categories' | 'services' | 'employees' | 'commissions'>('services');

  // Category state
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');

  // Service modal & form
  const [serviceModal, setServiceModal] = useState<{ open: boolean; editItem: Service | null }>({ open: false, editItem: null });
  const [serviceForm, setServiceForm] = useState({
    name: '',
    category: 'peluqueria',
    description: '',
    price: '',
    durationMinutes: '60',
    defaultCommissionPercentage: '40',
    popular: false,
    image: '',
    maxBookingTime: '',
  });

  // Employee modal & form
  const [empModal, setEmpModal] = useState<{ open: boolean; editItem: Employee | null }>({ open: false, editItem: null });
  const [empForm, setEmpForm] = useState({
    name: '',
    phone: '',
    email: '',
    specialty: 'Estilista',
    commissionPercentage: '40',
    selectedServices: [] as string[],
  });

  // Handle service image upload from device
  const handleServiceImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 8 * 1024 * 1024) {
      alert('La imagen es muy pesada. Por favor selecciona una imagen menor a 8MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      if (base64) {
        setServiceForm((prev) => ({ ...prev, image: base64 }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    addCategory({ name: newCatName.trim(), description: newCatDesc.trim() });
    setNewCatName('');
    setNewCatDesc('');
  };

  const handleOpenServiceModal = (s?: Service) => {
    if (s) {
      setServiceModal({ open: true, editItem: s });
      setServiceForm({
        name: s.name,
        category: s.category,
        description: s.description,
        price: s.price.toString(),
        durationMinutes: s.durationMinutes.toString(),
        defaultCommissionPercentage: (s.defaultCommissionPercentage || 40).toString(),
        popular: s.popular || false,
        image: s.image || '',
        maxBookingTime: s.maxBookingTime || '',
      });
    } else {
      setServiceModal({ open: true, editItem: null });
      setServiceForm({
        name: '',
        category: categories[0]?.id || 'peluqueria',
        description: '',
        price: '',
        durationMinutes: '60',
        defaultCommissionPercentage: '40',
        popular: false,
        image: '',
        maxBookingTime: '',
      });
    }
  };

  const handleSaveService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!serviceForm.name || serviceForm.price === '') return;

    if (serviceModal.editItem) {
      updateService({
        ...serviceModal.editItem,
        name: serviceForm.name,
        category: serviceForm.category,
        description: serviceForm.description,
        price: parseFloat(serviceForm.price),
        durationMinutes: parseInt(serviceForm.durationMinutes) || 60,
        defaultCommissionPercentage: parseFloat(serviceForm.defaultCommissionPercentage) || 40,
        popular: serviceForm.popular,
        image: serviceForm.image,
        maxBookingTime: serviceForm.maxBookingTime || undefined,
      });
    } else {
      addService({
        name: serviceForm.name,
        category: serviceForm.category,
        description: serviceForm.description,
        price: parseFloat(serviceForm.price),
        durationMinutes: parseInt(serviceForm.durationMinutes) || 60,
        defaultCommissionPercentage: parseFloat(serviceForm.defaultCommissionPercentage) || 40,
        popular: serviceForm.popular,
        image: serviceForm.image || 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&q=80&w=600',
        maxBookingTime: serviceForm.maxBookingTime || undefined,
      });
    }
    setServiceModal({ open: false, editItem: null });
  };

  const handleOpenEmpModal = (emp?: Employee) => {
    if (emp) {
      setEmpModal({ open: true, editItem: emp });
      setEmpForm({
        name: emp.name,
        phone: emp.phone,
        email: emp.email || '',
        specialty: emp.specialty,
        commissionPercentage: emp.commissionPercentage.toString(),
        selectedServices: emp.serviceIds || [],
      });
    } else {
      setEmpModal({ open: true, editItem: null });
      setEmpForm({
        name: '',
        phone: '',
        email: '',
        specialty: 'Estilista',
        commissionPercentage: '40',
        selectedServices: services.map(s => s.id),
      });
    }
  };

  const handleSaveEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!empForm.name || !empForm.phone) return;

    if (empModal.editItem) {
      updateEmployee({
        ...empModal.editItem,
        name: empForm.name,
        phone: empForm.phone,
        email: empForm.email,
        specialty: empForm.specialty,
        commissionPercentage: parseFloat(empForm.commissionPercentage) || 40,
        serviceIds: empForm.selectedServices,
      });
    } else {
      addEmployee({
        name: empForm.name,
        phone: empForm.phone,
        email: empForm.email,
        specialty: empForm.specialty,
        active: true,
        commissionPercentage: parseFloat(empForm.commissionPercentage) || 40,
        serviceIds: empForm.selectedServices,
      });
    }
    setEmpModal({ open: false, editItem: null });
  };

  const toggleEmpService = (serviceId: string) => {
    setEmpForm((prev) => {
      const exists = prev.selectedServices.includes(serviceId);
      if (exists) return { ...prev, selectedServices: prev.selectedServices.filter(id => id !== serviceId) };
      return { ...prev, selectedServices: [...prev.selectedServices, serviceId] };
    });
  };

  return (
    <div className="space-y-6">
      {/* Subtabs Header */}
      <div className="flex border-b border-[#E5E1DA] gap-4 text-xs font-medium overflow-x-auto whitespace-nowrap w-full touch-pan-x scrollbar-thin scrollbar-thumb-[#C4A484]/40 pb-2">
        <button
          onClick={() => setActiveSubTab('services')}
          className={`pb-2.5 transition-all whitespace-nowrap flex items-center gap-1.5 ${
            activeSubTab === 'services'
              ? 'border-b-2 border-[#2D2926] text-[#2D2926] font-semibold'
              : 'text-[#8C8376] hover:text-[#2D2926]'
          }`}
        >
          <Scissors className="w-4 h-4 text-[#C4A484]" />
          <span>Servicios del Salón ({services.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('categories')}
          className={`pb-2.5 transition-all whitespace-nowrap flex items-center gap-1.5 ${
            activeSubTab === 'categories'
              ? 'border-b-2 border-[#2D2926] text-[#2D2926] font-semibold'
              : 'text-[#8C8376] hover:text-[#2D2926]'
          }`}
        >
          <FolderTree className="w-4 h-4 text-[#C4A484]" />
          <span>Categorías ({categories.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('employees')}
          className={`pb-2.5 transition-all whitespace-nowrap flex items-center gap-1.5 ${
            activeSubTab === 'employees'
              ? 'border-b-2 border-[#2D2926] text-[#2D2926] font-semibold'
              : 'text-[#8C8376] hover:text-[#2D2926]'
          }`}
        >
          <Users className="w-4 h-4 text-[#C4A484]" />
          <span>Profesionales / Empleados ({employees.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('commissions')}
          className={`pb-2.5 transition-all whitespace-nowrap flex items-center gap-1.5 ${
            activeSubTab === 'commissions'
              ? 'border-b-2 border-[#2D2926] text-[#2D2926] font-semibold'
              : 'text-[#8C8376] hover:text-[#2D2926]'
          }`}
        >
          <Percent className="w-4 h-4 text-[#C4A484]" />
          <span>Configuración de Comisiones</span>
        </button>
      </div>

      {/* SUBTAB 1: SERVICIOS */}
      {activeSubTab === 'services' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h4 className="font-serif font-normal text-base text-[#2D2926]">Catálogo de Servicios</h4>
            <button
              onClick={() => handleOpenServiceModal()}
              className="bg-[#2D2926] hover:bg-[#C4A484] text-white px-4 py-2 rounded-xl text-xs uppercase tracking-wider font-medium flex items-center gap-2 transition-all shadow-xs"
            >
              <Plus className="w-4 h-4 text-[#C4A484]" />
              <span>Nuevo Servicio</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {services.map((s) => (
              <div key={s.id} className="bg-white rounded-2xl border border-[#E5E1DA] overflow-hidden shadow-xs flex flex-col justify-between">
                {s.image && (
                  <div className="h-32 w-full overflow-hidden bg-[#F5EFE6] relative">
                    <img src={s.image} alt={s.name} className="w-full h-full object-cover" />
                  </div>
                )}
                <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start gap-2">
                      <span className="font-serif font-semibold text-sm text-[#2D2926]">{s.name}</span>
                      <span className="font-mono text-xs font-bold text-[#2D2926] bg-[#F5EFE6] px-2 py-0.5 rounded shrink-0">
                        ${(s.price || 0).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#8C8376] mt-1 line-clamp-2">{s.description}</p>
                  </div>

                  <div className="pt-2 border-t border-[#E5E1DA] flex items-center justify-between text-[11px] text-[#8C8376]">
                    <span className="uppercase text-[9px] font-semibold bg-[#2D2926] text-white px-2 py-0.5 rounded">
                      {s.category}
                    </span>
                    <span>⏱ {s.durationMinutes} min • Com: {s.defaultCommissionPercentage || 40}%</span>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleOpenServiceModal(s)}
                        className="p-1 hover:text-[#2D2926]"
                        title="Editar Servicio"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => deleteService(s.id)}
                        className="p-1 hover:text-rose-600"
                        title="Eliminar Servicio"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBTAB 2: CATEGORIAS */}
      {activeSubTab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-[#E5E1DA] space-y-4">
            <h4 className="font-serif text-base text-[#2D2926]">Crear Nueva Categoría</h4>
            <form onSubmit={handleAddCategory} className="space-y-3 text-xs">
              <div>
                <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Nombre Categoría</label>
                <input
                  type="text"
                  required
                  placeholder="Ejemplo: Tratamientos Capilares Spa"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926]"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Descripción Breve</label>
                <input
                  type="text"
                  placeholder="Descripción opcional"
                  value={newCatDesc}
                  onChange={(e) => setNewCatDesc(e.target.value)}
                  className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926]"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#2D2926] hover:bg-[#C4A484] text-white py-2.5 rounded-xl uppercase tracking-wider font-medium text-[11px] flex items-center justify-center gap-2 transition-all"
              >
                <Plus className="w-4 h-4 text-[#C4A484]" />
                <span>Guardar Categoría</span>
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-[#E5E1DA] space-y-4">
            <h4 className="font-serif text-base text-[#2D2926]">Categorías Activas</h4>
            <div className="space-y-2">
              {categories.map((c) => (
                <div key={c.id} className="p-3 bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl flex items-center justify-between text-xs">
                  <div>
                    <span className="font-semibold text-[#2D2926] block">{c.name}</span>
                    {c.description && <span className="text-[10px] text-[#8C8376]">{c.description}</span>}
                  </div>
                  <button
                    onClick={() => deleteCategory(c.id)}
                    className="text-[#8C8376] hover:text-rose-600 p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 3: EMPLEADOS / PROFESIONALES */}
      {activeSubTab === 'employees' && (
        <div className="space-y-4">
          {/* Capacity Banner */}
          <div className="p-4 bg-[#F5EFE6]/70 border border-[#E5E1DA] rounded-2xl flex items-start gap-3">
            <Users className="w-5 h-5 text-[#C4A484] shrink-0 mt-0.5" />
            <div className="text-xs space-y-1">
              <span className="font-semibold text-[#2D2926] block">
                Gestión de Personal & Agendamiento Simultáneo ({employees.length} trabajadoras registradas)
              </span>
              <p className="text-[#8C8376] leading-relaxed">
                Define las trabajadoras del salón y las especialidades de cada una. Gracias a esta configuración, si un cliente reserva un servicio de <strong className="text-[#2D2926]">cabello</strong> y otro solicita <strong className="text-[#2D2926]">uñas</strong> o <strong className="text-[#2D2926]">cejas/maquillaje</strong>, ambos podrán agendar el mismo día y a la misma hora sin bloqueos, ya que serán atendidos por profesionales distintas.
              </p>
            </div>
          </div>

          <div className="flex justify-between items-center">
            <h4 className="font-serif font-normal text-base text-[#2D2926]">Equipo de Trabajo del Salón</h4>
            <button
              onClick={() => handleOpenEmpModal()}
              className="bg-[#2D2926] hover:bg-[#C4A484] text-white px-4 py-2 rounded-xl text-xs uppercase tracking-wider font-medium flex items-center gap-2 transition-all shadow-xs"
            >
              <Plus className="w-4 h-4 text-[#C4A484]" />
              <span>Registrar Profesional</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {employees.map((e) => (
              <div key={e.id} className="bg-white p-5 rounded-2xl border border-[#E5E1DA] space-y-3 shadow-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#2D2926] text-white font-serif flex items-center justify-center text-sm font-semibold">
                      {e.name.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <span className="font-serif text-sm font-semibold text-[#2D2926] block">{e.name}</span>
                      <span className="text-[10px] text-[#8C8376] uppercase tracking-wider">{e.specialty}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => handleOpenEmpModal(e)} className="p-1 hover:text-[#2D2926]" title="Editar">
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => deleteEmployee(e.id)} className="p-1 hover:text-rose-600" title="Eliminar">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="text-xs text-[#8C8376] space-y-2 bg-[#FDFCFB] p-3.5 rounded-xl border border-[#E5E1DA]">
                  <div className="flex justify-between items-center border-b border-[#E5E1DA]/60 pb-2">
                    <span>Comisión de Trabajo:</span>
                    <span className="text-emerald-800 font-bold bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                      {e.commissionPercentage}%
                    </span>
                  </div>
                  <p>Teléfono: <span className="text-[#2D2926] font-medium">{e.phone}</span></p>
                  <div>
                    <span className="text-[10px] uppercase font-semibold text-[#8C8376] block mb-1">
                      Servicios que realiza ({e.serviceIds.length}):
                    </span>
                    <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto pt-0.5">
                      {services
                        .filter((s) => e.serviceIds.includes(s.id))
                        .map((s) => (
                          <span
                            key={s.id}
                            className="bg-[#F5EFE6] text-[#2D2926] text-[10px] px-2 py-0.5 rounded-md font-medium border border-[#E5E1DA]"
                          >
                            {s.name}
                          </span>
                        ))}
                      {e.serviceIds.length === 0 && (
                        <span className="text-rose-600 text-[10px] italic">Sin servicios asignados</span>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => handleOpenEmpModal(e)}
                    className="w-full mt-2 bg-white hover:bg-[#F5EFE6] text-[#2D2926] border border-[#E5E1DA] font-medium text-[10px] uppercase tracking-wider py-1.5 rounded-lg transition-all flex items-center justify-center gap-1.5"
                  >
                    <Edit2 className="w-3 h-3 text-[#C4A484]" />
                    <span>Modificar Comisión y Servicios</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBTAB 4: CONFIGURACIÓN DE COMISIONES */}
      {activeSubTab === 'commissions' && (
        <div className="bg-white p-6 rounded-2xl border border-[#E5E1DA] space-y-6">
          <div className="space-y-1">
            <h4 className="font-serif text-lg text-[#2D2926]">Matriz de Comisiones por Profesional & Servicio</h4>
            <p className="text-xs text-[#8C8376]">
              Configura los porcentajes de comisión que gana cada empleada al realizar un servicio del catálogo.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E5E1DA] bg-[#FDFCFB]">
                  <th className="p-3 text-[10px] uppercase tracking-wider text-[#8C8376]">Servicio</th>
                  <th className="p-3 text-[10px] uppercase tracking-wider text-[#8C8376]">Precio</th>
                  <th className="p-3 text-[10px] uppercase tracking-wider text-[#8C8376]">Comisión Estándar</th>
                  {employees.map((emp) => (
                    <th key={emp.id} className="p-3 text-[10px] uppercase tracking-wider text-[#2D2926]">
                      {emp.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E1DA]">
                {services.map((s) => (
                  <tr key={s.id} className="hover:bg-[#FDFCFB]/60 transition-colors">
                    <td className="p-3 font-medium text-[#2D2926]">{s.name}</td>
                    <td className="p-3 font-mono font-semibold">${(s.price || 0).toLocaleString()}</td>
                    <td className="p-3 text-emerald-800 font-bold">{s.defaultCommissionPercentage || 40}%</td>
                    {employees.map((emp) => {
                      const canDo = emp.serviceIds.includes(s.id);
                      return (
                        <td key={emp.id} className="p-3">
                          {canDo ? (
                            <span className="bg-emerald-50 text-emerald-800 px-2 py-1 rounded border border-emerald-200 font-semibold text-[11px]">
                              {s.defaultCommissionPercentage || emp.commissionPercentage}%
                            </span>
                          ) : (
                            <span className="text-[10px] text-[#8C8376] italic">No Habilitado</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SERVICE MODAL */}
      {serviceModal.open && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full space-y-4 border border-[#E5E1DA] max-h-[90vh] overflow-y-auto">
            <h3 className="font-serif text-lg text-[#2D2926]">
              {serviceModal.editItem ? 'Editar Servicio' : 'Crear Nuevo Servicio'}
            </h3>

            <form onSubmit={handleSaveService} className="space-y-3 text-xs">
              <div>
                <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Nombre del Servicio</label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Balayage Deluxe"
                  value={serviceForm.name}
                  onChange={(e) => setServiceForm({ ...serviceForm, name: e.target.value })}
                  className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Categoría</label>
                  <select
                    value={serviceForm.category}
                    onChange={(e) => setServiceForm({ ...serviceForm, category: e.target.value })}
                    className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926]"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Precio ($ COP)</label>
                  <input
                    type="number"
                    required
                    placeholder="120000"
                    value={serviceForm.price}
                    onChange={(e) => setServiceForm({ ...serviceForm, price: e.target.value })}
                    className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926] font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Duración (Minutos)</label>
                  <input
                    type="number"
                    required
                    value={serviceForm.durationMinutes}
                    onChange={(e) => setServiceForm({ ...serviceForm, durationMinutes: e.target.value })}
                    className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Comisión % Estándar</label>
                  <input
                    type="number"
                    required
                    value={serviceForm.defaultCommissionPercentage}
                    onChange={(e) => setServiceForm({ ...serviceForm, defaultCommissionPercentage: e.target.value })}
                    className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926] font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Hora Máxima de Cita (Opcional)</label>
                <input
                  type="time"
                  value={serviceForm.maxBookingTime}
                  onChange={(e) => setServiceForm({ ...serviceForm, maxBookingTime: e.target.value })}
                  className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926]"
                />
                <p className="text-[9px] text-[#8C8376] mt-0.5">Ej: 14:00 (Tinte), 10:00 (Mechas/Balayage), 11:00 (Alisado). Deja vacío si no tiene límite.</p>
              </div>

              <div>
                <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Descripción</label>
                <textarea
                  rows={2}
                  value={serviceForm.description}
                  onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })}
                  className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926]"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">
                  Fotografía del Servicio
                </label>
                <div className="flex items-center gap-3 p-3 bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl">
                  {serviceForm.image ? (
                    <div className="relative w-16 h-16 rounded-lg overflow-hidden border border-[#E5E1DA] shrink-0 group">
                      <img
                        src={serviceForm.image}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => setServiceForm({ ...serviceForm, image: '' })}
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
                        onChange={handleServiceImageUpload}
                        className="hidden"
                      />
                    </label>
                    <p className="text-[10px] text-[#8C8376]">Formatos JPG, PNG, WEBP de tu dispositivo</p>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setServiceModal({ open: false, editItem: null })}
                  className="px-4 py-2 border border-[#E5E1DA] rounded-xl text-[#8C8376]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#2D2926] text-white rounded-xl font-medium"
                >
                  Guardar Servicio
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EMPLOYEE MODAL */}
      {empModal.open && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full space-y-4 border border-[#E5E1DA] max-h-[90vh] overflow-y-auto">
            <h3 className="font-serif text-lg text-[#2D2926]">
              {empModal.editItem ? 'Editar Empleada / Profesional' : 'Registrar Nueva Empleada'}
            </h3>

            <form onSubmit={handleSaveEmployee} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Nombre Completo</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej: Valentina Ospina"
                    value={empForm.name}
                    onChange={(e) => setEmpForm({ ...empForm, name: e.target.value })}
                    className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Teléfono</label>
                  <input
                    type="text"
                    required
                    placeholder="+57 300 123 4567"
                    value={empForm.phone}
                    onChange={(e) => setEmpForm({ ...empForm, phone: e.target.value })}
                    className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Especialidad</label>
                  <input
                    type="text"
                    required
                    placeholder="Especialista en Uñas / Colorista"
                    value={empForm.specialty}
                    onChange={(e) => setEmpForm({ ...empForm, specialty: e.target.value })}
                    className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Comisión Base %</label>
                  <input
                    type="number"
                    required
                    value={empForm.commissionPercentage}
                    onChange={(e) => setEmpForm({ ...empForm, commissionPercentage: e.target.value })}
                    className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926] font-semibold"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-[10px] uppercase text-[#8C8376] font-semibold">Servicios que Realiza Esta Profesional</label>
                  <div className="flex gap-1 text-[9px]">
                    <button
                      type="button"
                      onClick={() => setEmpForm(prev => ({ ...prev, selectedServices: services.map(s => s.id) }))}
                      className="text-[#2D2926] hover:underline"
                    >
                      Todos
                    </button>
                    <span>•</span>
                    <button
                      type="button"
                      onClick={() => setEmpForm(prev => ({ ...prev, selectedServices: services.filter(s => s.category === 'peluqueria').map(s => s.id) }))}
                      className="text-[#2D2926] hover:underline"
                    >
                      Solo Cabello
                    </button>
                    <span>•</span>
                    <button
                      type="button"
                      onClick={() => setEmpForm(prev => ({ ...prev, selectedServices: services.filter(s => s.category === 'unas').map(s => s.id) }))}
                      className="text-[#2D2926] hover:underline"
                    >
                      Solo Uñas
                    </button>
                    <span>•</span>
                    <button
                      type="button"
                      onClick={() => setEmpForm(prev => ({ ...prev, selectedServices: services.filter(s => s.category === 'rostro').map(s => s.id) }))}
                      className="text-[#2D2926] hover:underline"
                    >
                      Solo Rostro
                    </button>
                    <span>•</span>
                    <button
                      type="button"
                      onClick={() => setEmpForm(prev => ({ ...prev, selectedServices: [] }))}
                      className="text-rose-600 hover:underline"
                    >
                      Ninguno
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto p-2 border border-[#E5E1DA] rounded-xl bg-[#FDFCFB]">
                  {services.map((s) => {
                    const checked = empForm.selectedServices.includes(s.id);
                    return (
                      <label key={s.id} className="flex items-center gap-2 cursor-pointer p-1 rounded hover:bg-white text-[11px]">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleEmpService(s.id)}
                          className="rounded text-[#2D2926]"
                        />
                        <span className="truncate">{s.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEmpModal({ open: false, editItem: null })}
                  className="px-4 py-2 border border-[#E5E1DA] rounded-xl text-[#8C8376]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#2D2926] text-white rounded-xl font-medium"
                >
                  Guardar Profesional
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
