import React, { useState } from 'react';
import { useSalon } from '../../../context/SalonContext';
import { Building2, DollarSign, CreditCard, Receipt, Plus, Trash2, CheckCircle2, AlertCircle, FileText, Calendar, Wallet } from 'lucide-react';

export const AdminAccountingModule: React.FC = () => {
  const {
    providers, addProvider, deleteProvider,
    expenses, addExpense, deleteExpense,
    accountsPayable, addAccountPayable, addPaymentToAP,
    accountsReceivable, addPaymentToAR, clients
  } = useSalon();

  const [activeSubTab, setActiveSubTab] = useState<'expenses' | 'providers' | 'ap' | 'ar'>('expenses');

  // New Expense Form
  const [expenseForm, setExpenseForm] = useState({
    category: 'Insumos & Productos',
    description: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    providerId: '',
    paymentMethod: 'efectivo' as 'efectivo' | 'transferencia' | 'tarjeta' | 'credito',
  });

  // New Provider Form
  const [providerForm, setProviderForm] = useState({
    name: '',
    document: '',
    phone: '',
    email: '',
    contactPerson: '',
    notes: '',
  });

  // New Account Payable Form
  const [apForm, setApForm] = useState({
    providerName: '',
    concept: '',
    totalAmount: '',
    dueDate: new Date(Date.now() + 3600000 * 24 * 15).toISOString().split('T')[0],
  });

  // Payment Modal state
  const [payModal, setPayModal] = useState<{
    open: boolean;
    type: 'ap' | 'ar';
    id: string;
    targetName: string;
    totalAmount: number;
    pendingAmount: number;
    payAmount: string;
    method: 'efectivo' | 'transferencia' | 'tarjeta';
  }>({
    open: false,
    type: 'ap',
    id: '',
    targetName: '',
    totalAmount: 0,
    pendingAmount: 0,
    payAmount: '',
    method: 'efectivo',
  });

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expenseForm.description || !expenseForm.amount) return;
    const selectedProvider = providers.find(p => p.id === expenseForm.providerId);
    addExpense({
      category: expenseForm.category,
      description: expenseForm.description,
      amount: parseFloat(expenseForm.amount),
      date: expenseForm.date,
      providerId: expenseForm.providerId || undefined,
      providerName: selectedProvider?.name,
      paymentMethod: expenseForm.paymentMethod,
    });
    setExpenseForm({
      category: 'Insumos & Productos',
      description: '',
      amount: '',
      date: new Date().toISOString().split('T')[0],
      providerId: '',
      paymentMethod: 'efectivo',
    });
  };

  const handleAddProvider = (e: React.FormEvent) => {
    e.preventDefault();
    if (!providerForm.name || !providerForm.phone) return;
    addProvider(providerForm);
    setProviderForm({ name: '', document: '', phone: '', email: '', contactPerson: '', notes: '' });
  };

  const handleAddAP = (e: React.FormEvent) => {
    e.preventDefault();
    if (!apForm.providerName || !apForm.totalAmount) return;
    addAccountPayable({
      providerName: apForm.providerName,
      concept: apForm.concept || 'Factura / Insumos',
      totalAmount: parseFloat(apForm.totalAmount),
      dueDate: apForm.dueDate,
    });
    setApForm({
      providerName: '',
      concept: '',
      totalAmount: '',
      dueDate: new Date(Date.now() + 3600000 * 24 * 15).toISOString().split('T')[0],
    });
  };

  const handleProcessPayment = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(payModal.payAmount);
    if (!amt || amt <= 0) return;
    if (payModal.type === 'ap') {
      addPaymentToAP(payModal.id, amt, payModal.method);
    } else {
      addPaymentToAR(payModal.id, amt, payModal.method);
    }
    setPayModal({ ...payModal, open: false });
  };

  const totalExpensesMonth = expenses.reduce((acc, exp) => acc + exp.amount, 0);
  const totalAP = accountsPayable.filter(a => a.status !== 'paid').reduce((acc, a) => acc + (a.totalAmount - a.paidAmount), 0);
  const totalAR = accountsReceivable.filter(a => a.status !== 'paid').reduce((acc, a) => acc + (a.totalAmount - a.paidAmount), 0);

  return (
    <div className="space-y-6">
      {/* Top Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-[#E5E1DA] shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase tracking-wider text-[#8C8376] font-semibold">Total Gastos Registrados</span>
            <p className="font-serif text-2xl font-semibold text-[#2D2926] mt-1">${(totalExpensesMonth || 0).toLocaleString()}</p>
          </div>
          <div className="p-3 bg-rose-50 text-rose-700 rounded-xl">
            <Receipt className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E5E1DA] shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase tracking-wider text-[#8C8376] font-semibold">Cuentas por Pagar (Deudas)</span>
            <p className="font-serif text-2xl font-semibold text-amber-900 mt-1">${(totalAP || 0).toLocaleString()}</p>
          </div>
          <div className="p-3 bg-amber-50 text-amber-800 rounded-xl">
            <AlertCircle className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E5E1DA] shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase tracking-wider text-[#8C8376] font-semibold">Cuentas por Cobrar (Clientes)</span>
            <p className="font-serif text-2xl font-semibold text-emerald-900 mt-1">${(totalAR || 0).toLocaleString()}</p>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-800 rounded-xl">
            <Wallet className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Subtabs navigation */}
      <div className="flex border-b border-[#E5E1DA] gap-4 text-xs font-medium overflow-x-auto whitespace-nowrap w-full touch-pan-x scrollbar-thin scrollbar-thumb-[#C4A484]/40 pb-2">
        <button
          onClick={() => setActiveSubTab('expenses')}
          className={`pb-2.5 transition-all whitespace-nowrap flex items-center gap-1.5 ${
            activeSubTab === 'expenses'
              ? 'border-b-2 border-[#2D2926] text-[#2D2926] font-semibold'
              : 'text-[#8C8376] hover:text-[#2D2926]'
          }`}
        >
          <Receipt className="w-4 h-4 text-[#C4A484]" />
          <span>Registro de Gastos</span>
        </button>

        <button
          onClick={() => setActiveSubTab('providers')}
          className={`pb-2.5 transition-all whitespace-nowrap flex items-center gap-1.5 ${
            activeSubTab === 'providers'
              ? 'border-b-2 border-[#2D2926] text-[#2D2926] font-semibold'
              : 'text-[#8C8376] hover:text-[#2D2926]'
          }`}
        >
          <Building2 className="w-4 h-4 text-[#C4A484]" />
          <span>Proveedores ({providers.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('ap')}
          className={`pb-2.5 transition-all whitespace-nowrap flex items-center gap-1.5 ${
            activeSubTab === 'ap'
              ? 'border-b-2 border-[#2D2926] text-[#2D2926] font-semibold'
              : 'text-[#8C8376] hover:text-[#2D2926]'
          }`}
        >
          <CreditCard className="w-4 h-4 text-[#C4A484]" />
          <span>Cuentas por Pagar</span>
        </button>

        <button
          onClick={() => setActiveSubTab('ar')}
          className={`pb-2.5 transition-all whitespace-nowrap flex items-center gap-1.5 ${
            activeSubTab === 'ar'
              ? 'border-b-2 border-[#2D2926] text-[#2D2926] font-semibold'
              : 'text-[#8C8376] hover:text-[#2D2926]'
          }`}
        >
          <DollarSign className="w-4 h-4 text-[#C4A484]" />
          <span>Cuentas por Cobrar Clientes</span>
        </button>
      </div>

      {/* SUBTAB 1: REGISTRO DE GASTOS */}
      {activeSubTab === 'expenses' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-[#E5E1DA] space-y-4">
            <h4 className="font-serif font-normal text-base text-[#2D2926]">Registrar Nuevo Gasto</h4>
            <form onSubmit={handleAddExpense} className="space-y-3 text-xs">
              <div>
                <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Categoría</label>
                <select
                  value={expenseForm.category}
                  onChange={(e) => setExpenseForm({ ...expenseForm, category: e.target.value })}
                  className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926]"
                >
                  <option value="Insumos & Productos">Insumos & Productos</option>
                  <option value="Arriendo & Local">Arriendo & Local</option>
                  <option value="Servicios Públicos">Servicios Públicos</option>
                  <option value="Nómina / Sueldos">Nómina / Sueldos</option>
                  <option value="Mantenimiento & Equipos">Mantenimiento & Equipos</option>
                  <option value="Publicidad & Marketing">Publicidad & Marketing</option>
                  <option value="Otros Gastos">Otros Gastos</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Concepto / Descripción</label>
                <input
                  type="text"
                  required
                  placeholder="Ejemplo: Compra tintes L'Oreal o Pago energía"
                  value={expenseForm.description}
                  onChange={(e) => setExpenseForm({ ...expenseForm, description: e.target.value })}
                  className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Monto ($ COP)</label>
                  <input
                    type="number"
                    required
                    placeholder="150000"
                    value={expenseForm.amount}
                    onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })}
                    className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926] font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Fecha</label>
                  <input
                    type="date"
                    required
                    value={expenseForm.date}
                    onChange={(e) => setExpenseForm({ ...expenseForm, date: e.target.value })}
                    className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Proveedor (Opcional)</label>
                  <select
                    value={expenseForm.providerId}
                    onChange={(e) => setExpenseForm({ ...expenseForm, providerId: e.target.value })}
                    className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926]"
                  >
                    <option value="">Ninguno / Pago general</option>
                    {providers.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Medio de Pago</label>
                  <select
                    value={expenseForm.paymentMethod}
                    onChange={(e) => setExpenseForm({ ...expenseForm, paymentMethod: e.target.value as any })}
                    className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926]"
                  >
                    <option value="efectivo">Efectivo de Caja</option>
                    <option value="transferencia">Transferencia Bancaria</option>
                    <option value="tarjeta">Tarjeta Débito/Crédito</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-[#2D2926] hover:bg-[#C4A484] text-white py-2.5 rounded-xl uppercase tracking-wider font-medium text-[11px] flex items-center justify-center gap-2 transition-all mt-2"
              >
                <Plus className="w-4 h-4 text-[#C4A484]" />
                <span>Guardar Registro de Gasto</span>
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-[#E5E1DA] space-y-4">
            <h4 className="font-serif font-normal text-base text-[#2D2926]">Historial de Gastos</h4>
            {expenses.length === 0 ? (
              <p className="text-xs text-[#8C8376] py-8 text-center">No hay egresos registrados.</p>
            ) : (
              <div className="divide-y divide-[#E5E1DA] max-h-[420px] overflow-y-auto pr-1">
                {expenses.map((exp) => (
                  <div key={exp.id} className="py-3 flex items-center justify-between text-xs gap-3">
                    <div>
                      <span className="font-semibold text-[#2D2926] block">{exp.description}</span>
                      <div className="flex items-center gap-2 text-[10px] text-[#8C8376] mt-0.5">
                        <span className="bg-[#F5EFE6] px-2 py-0.5 rounded text-[#2D2926]">{exp.category}</span>
                        <span>• {exp.date}</span>
                        <span className="capitalize">• {exp.paymentMethod}</span>
                        {exp.providerName && <span>• Prov: {exp.providerName}</span>}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-serif text-sm font-semibold text-rose-800">-${(exp.amount || 0).toLocaleString()}</span>
                      <button
                        onClick={() => deleteExpense(exp.id)}
                        className="text-[#8C8376] hover:text-rose-600 transition-colors p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUBTAB 2: PROVEEDORES */}
      {activeSubTab === 'providers' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-[#E5E1DA] space-y-4">
            <h4 className="font-serif font-normal text-base text-[#2D2926]">Registrar Proveedor</h4>
            <form onSubmit={handleAddProvider} className="space-y-3 text-xs">
              <div>
                <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Nombre o Empresa</label>
                <input
                  type="text"
                  required
                  placeholder="Ej: L'Oréal Colombia / Masglo"
                  value={providerForm.name}
                  onChange={(e) => setProviderForm({ ...providerForm, name: e.target.value })}
                  className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">NIT o Documento</label>
                  <input
                    type="text"
                    placeholder="900123456-1"
                    value={providerForm.document}
                    onChange={(e) => setProviderForm({ ...providerForm, document: e.target.value })}
                    className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Teléfono</label>
                  <input
                    type="text"
                    required
                    placeholder="+57 300 123 4567"
                    value={providerForm.phone}
                    onChange={(e) => setProviderForm({ ...providerForm, phone: e.target.value })}
                    className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Contacto Directo (Persona)</label>
                <input
                  type="text"
                  placeholder="Nombre del asesor comercial"
                  value={providerForm.contactPerson}
                  onChange={(e) => setProviderForm({ ...providerForm, contactPerson: e.target.value })}
                  className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926]"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Notas</label>
                <textarea
                  rows={2}
                  placeholder="Días de pedido, productos que surte..."
                  value={providerForm.notes}
                  onChange={(e) => setProviderForm({ ...providerForm, notes: e.target.value })}
                  className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926]"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#2D2926] hover:bg-[#C4A484] text-white py-2.5 rounded-xl uppercase tracking-wider font-medium text-[11px] flex items-center justify-center gap-2 transition-all mt-2"
              >
                <Building2 className="w-4 h-4 text-[#C4A484]" />
                <span>Guardar Proveedor</span>
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-[#E5E1DA] space-y-4">
            <h4 className="font-serif font-normal text-base text-[#2D2926]">Directorio de Proveedores</h4>
            {providers.length === 0 ? (
              <p className="text-xs text-[#8C8376] py-8 text-center">No hay proveedores registrados.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {providers.map((p) => (
                  <div key={p.id} className="p-4 bg-[#FDFCFB] border border-[#E5E1DA] rounded-2xl space-y-2 relative">
                    <button
                      onClick={() => deleteProvider(p.id)}
                      className="absolute top-3 right-3 text-[#8C8376] hover:text-rose-600 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <span className="font-serif text-sm font-semibold text-[#2D2926] block pr-6">{p.name}</span>
                    <div className="text-[11px] text-[#8C8376] space-y-0.5">
                      {p.document && <p>NIT: <span className="font-mono text-[#2D2926]">{p.document}</span></p>}
                      <p>Tel: <span className="text-[#2D2926]">{p.phone}</span></p>
                      {p.contactPerson && <p>Contacto: <span className="text-[#2D2926]">{p.contactPerson}</span></p>}
                      {p.notes && <p className="text-[10px] italic text-[#8C8376] pt-1">{p.notes}</p>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUBTAB 3: CUENTAS POR PAGAR (AP) */}
      {activeSubTab === 'ap' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-[#E5E1DA] space-y-4">
            <h4 className="font-serif font-normal text-base text-[#2D2926]">Registrar Deuda / Cuenta por Pagar</h4>
            <form onSubmit={handleAddAP} className="space-y-3 text-xs">
              <div>
                <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Proveedor / Tercero</label>
                <input
                  type="text"
                  required
                  placeholder="Ej: L'Oreal Colombia o Arrendador"
                  value={apForm.providerName}
                  onChange={(e) => setApForm({ ...apForm, providerName: e.target.value })}
                  className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926]"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Concepto</label>
                <input
                  type="text"
                  placeholder="Factura de insumos #1029"
                  value={apForm.concept}
                  onChange={(e) => setApForm({ ...apForm, concept: e.target.value })}
                  className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Monto Total ($ COP)</label>
                  <input
                    type="number"
                    required
                    placeholder="500000"
                    value={apForm.totalAmount}
                    onChange={(e) => setApForm({ ...apForm, totalAmount: e.target.value })}
                    className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926] font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Fecha Vencimiento</label>
                  <input
                    type="date"
                    required
                    value={apForm.dueDate}
                    onChange={(e) => setApForm({ ...apForm, dueDate: e.target.value })}
                    className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-[#2D2926] hover:bg-[#C4A484] text-white py-2.5 rounded-xl uppercase tracking-wider font-medium text-[11px] flex items-center justify-center gap-2 transition-all mt-2"
              >
                <Plus className="w-4 h-4 text-[#C4A484]" />
                <span>Crear Cuenta por Pagar</span>
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-[#E5E1DA] space-y-4">
            <h4 className="font-serif font-normal text-base text-[#2D2926]">Listado de Deudas a Proveedores</h4>
            {accountsPayable.length === 0 ? (
              <p className="text-xs text-[#8C8376] py-8 text-center">No hay cuentas por pagar registradas.</p>
            ) : (
              <div className="space-y-3">
                {accountsPayable.map((ap) => {
                  const pending = ap.totalAmount - ap.paidAmount;
                  return (
                    <div key={ap.id} className="p-4 bg-[#FDFCFB] border border-[#E5E1DA] rounded-2xl flex items-center justify-between gap-4 text-xs">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-serif font-normal text-sm text-[#2D2926]">{ap.providerName}</span>
                          <span className={`text-[9px] px-2 py-0.5 rounded uppercase font-semibold ${
                            ap.status === 'paid'
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : 'bg-amber-50 text-amber-800 border border-amber-200'
                          }`}>
                            {ap.status === 'paid' ? 'Pagado' : ap.status === 'partial' ? 'Abonado' : 'Pendiente'}
                          </span>
                        </div>
                        <p className="text-[#8C8376] text-[11px] mt-0.5">{ap.concept}</p>
                        <p className="text-[10px] text-[#8C8376] mt-1">Vence: {ap.dueDate}</p>
                      </div>

                      <div className="text-right">
                        <span className="text-[10px] text-[#8C8376] block">Pendiente</span>
                        <span className="font-serif text-base font-semibold text-rose-800 block">${(pending || 0).toLocaleString()}</span>
                        {ap.status !== 'paid' && (
                          <button
                            onClick={() => setPayModal({
                              open: true,
                              type: 'ap',
                              id: ap.id,
                              targetName: ap.providerName,
                              totalAmount: ap.totalAmount,
                              pendingAmount: pending,
                              payAmount: pending.toString(),
                              method: 'efectivo',
                            })}
                            className="mt-1 bg-[#2D2926] hover:bg-[#C4A484] text-white text-[10px] px-3 py-1 rounded-lg transition-all"
                          >
                            Abonar / Liquidar
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUBTAB 4: CUENTAS POR COBRAR (AR) */}
      {activeSubTab === 'ar' && (
        <div className="bg-white p-6 rounded-2xl border border-[#E5E1DA] space-y-4">
          <h4 className="font-serif font-normal text-base text-[#2D2926]">Reporte de Cuentas por Cobrar a Clientes</h4>
          <p className="text-xs text-[#8C8376]">
            Aquí se registran los servicios o productos fiados/a crédito otorgados a clientes en el módulo de ventas.
          </p>

          {accountsReceivable.length === 0 ? (
            <p className="text-xs text-[#8C8376] py-12 text-center">No hay cuentas por cobrar pendientes.</p>
          ) : (
            <div className="divide-y divide-[#E5E1DA]">
              {accountsReceivable.map((ar) => {
                const pending = ar.totalAmount - ar.paidAmount;
                return (
                  <div key={ar.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[#2D2926]">{ar.clientName}</span>
                        <span className={`text-[9px] px-2 py-0.5 rounded uppercase font-semibold ${
                          ar.status === 'paid' ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'
                        }`}>
                          {ar.status === 'paid' ? 'Saldado' : 'Pendiente'}
                        </span>
                      </div>
                      <p className="text-[#8C8376] mt-0.5">{ar.concept}</p>
                      <p className="text-[10px] text-[#8C8376]">Fecha Vencimiento: {ar.dueDate}</p>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <span className="text-[10px] text-[#8C8376] block">Saldo Pendiente</span>
                        <span className="font-serif text-base font-semibold text-emerald-900">${(pending || 0).toLocaleString()}</span>
                      </div>
                      {ar.status !== 'paid' && (
                        <button
                          onClick={() => setPayModal({
                            open: true,
                            type: 'ar',
                            id: ar.id,
                            targetName: ar.clientName,
                            totalAmount: ar.totalAmount,
                            pendingAmount: pending,
                            payAmount: pending.toString(),
                            method: 'efectivo',
                          })}
                          className="bg-emerald-800 hover:bg-emerald-900 text-white px-3 py-1.5 rounded-xl text-[10px] transition-all"
                        >
                          Registrar Cobro
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ABONO / PAYMENT MODAL */}
      {payModal.open && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full space-y-4 border border-[#E5E1DA]">
            <h3 className="font-serif text-lg text-[#2D2926]">
              {payModal.type === 'ap' ? 'Registrar Pago a Proveedor' : 'Registrar Cobro a Cliente'}
            </h3>
            <p className="text-xs text-[#8C8376] font-medium">{payModal.targetName}</p>

            <form onSubmit={handleProcessPayment} className="space-y-3 text-xs">
              <div>
                <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Monto a Abonar ($ COP)</label>
                <input
                  type="number"
                  required
                  value={payModal.payAmount}
                  onChange={(e) => setPayModal({ ...payModal, payAmount: e.target.value })}
                  className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926] font-semibold"
                />
                <span className="text-[10px] text-[#8C8376]">Pendiente total: ${(payModal.pendingAmount || 0).toLocaleString()}</span>
              </div>

              <div>
                <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Medio de Pago</label>
                <select
                  value={payModal.method}
                  onChange={(e) => setPayModal({ ...payModal, method: e.target.value as any })}
                  className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926]"
                >
                  <option value="efectivo">Efectivo</option>
                  <option value="transferencia">Transferencia Bancaria</option>
                  <option value="tarjeta">Tarjeta Débito/Crédito</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPayModal({ ...payModal, open: false })}
                  className="px-4 py-2 border border-[#E5E1DA] rounded-xl text-[#8C8376]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#2D2926] text-white rounded-xl font-medium"
                >
                  Confirmar Pago
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
