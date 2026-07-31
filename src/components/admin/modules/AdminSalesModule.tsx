import React, { useState } from 'react';
import { useSalon } from '../../../context/SalonContext';
import { ShoppingCart, DollarSign, Lock, Unlock, FileText, CheckCircle2, Percent, Filter, Plus, Trash2, Printer, Search, ArrowRight } from 'lucide-react';
import { Service, Product, Employee, Sale } from '../../../types';

export const AdminSalesModule: React.FC = () => {
  const {
    services, products, employees, clients, sales, createSale,
    cashRegisters, openCashRegister, closeCashRegister,
    commissions, markCommissionPaid, showToast
  } = useSalon();

  const [activeSubTab, setActiveSubTab] = useState<'pos' | 'cash' | 'reports' | 'commissions'>('pos');

  // POS State
  const activeRegister = cashRegisters.find((c) => c.status === 'open');
  const [selectedClientId, setSelectedClientId] = useState('');
  const [clientName, setClientName] = useState('Cliente Ocasional');
  const [clientWhatsapp, setClientWhatsapp] = useState('');
  const [selectedEmployeeId, setSelectedEmployeeId] = useState(employees[0]?.id || '');

  const [cart, setCart] = useState<{
    type: 'service' | 'product';
    id: string;
    name: string;
    price: number;
    quantity: number;
    employeeId?: string;
    hidePrice?: boolean;
  }[]>([]);

  const [discount, setDiscount] = useState('0');
  const [paymentMethod, setPaymentMethod] = useState<'efectivo' | 'transferencia' | 'tarjeta' | 'credito'>('efectivo');
  const [cashReceived, setCashReceived] = useState('');

  // Cash register form state
  const [initialCashInput, setInitialCashInput] = useState('100000');
  const [actualCashInput, setActualCashInput] = useState('');

  // Sales report filter state
  const [filterDate, setFilterDate] = useState('');
  const [filterEmployeeId, setFilterEmployeeId] = useState('');
  const [filterPaymentMethod, setFilterPaymentMethod] = useState('');

  const addToCart = (item: { type: 'service' | 'product'; id: string; name: string; price: number; hidePrice?: boolean }) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === item.id && i.type === item.type);
      if (existing) {
        return prev.map((i) => (i.id === item.id && i.type === item.type ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [...prev, { ...item, quantity: 1, employeeId: selectedEmployeeId }];
    });
  };

  const updateCartItemPrice = (index: number, newPrice: number) => {
    setCart((prev) => prev.map((item, i) => (i === index ? { ...item, price: newPrice } : item)));
  };

  const removeFromCart = (index: number) => {
    setCart((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSelectClient = (clientId: string) => {
    setSelectedClientId(clientId);
    const cli = clients.find((c) => c.id === clientId);
    if (cli) {
      setClientName(cli.name);
      setClientWhatsapp(cli.whatsapp);
    } else {
      setClientName('Cliente Ocasional');
      setClientWhatsapp('');
    }
  };

  const subtotalCart = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const discountVal = parseFloat(discount) || 0;
  const totalCart = Math.max(0, subtotalCart - discountVal);
  const cashRecVal = parseFloat(cashReceived) || totalCart;
  const changeVal = Math.max(0, cashRecVal - totalCart);

  const handleProcessSale = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      showToast('Carrito Vacío', 'Agrega al menos un servicio o producto para vender.', 'warning');
      return;
    }

    const empObj = employees.find((e) => e.id === selectedEmployeeId);

    createSale({
      clientId: selectedClientId || undefined,
      clientName: clientName.trim() || 'Cliente Ocasional',
      clientWhatsapp,
      employeeId: selectedEmployeeId,
      employeeName: empObj?.name,
      items: cart.map((i) => ({
        type: i.type,
        id: i.id,
        name: i.name,
        price: i.price,
        quantity: i.quantity,
        employeeId: i.employeeId || selectedEmployeeId,
        employeeName: employees.find((e) => e.id === (i.employeeId || selectedEmployeeId))?.name,
      })),
      discount: discountVal,
      paymentMethod,
      cashReceived: paymentMethod === 'efectivo' ? cashRecVal : totalCart,
    });

    // Reset POS
    setCart([]);
    setDiscount('0');
    setCashReceived('');
    setSelectedClientId('');
    setClientName('Cliente Ocasional');
    setClientWhatsapp('');
  };

  // Filter sales
  const filteredSales = sales.filter((s) => {
    if (filterDate && !s.createdAt.startsWith(filterDate)) return false;
    if (filterEmployeeId && s.employeeId !== filterEmployeeId) return false;
    if (filterPaymentMethod && s.paymentMethod !== filterPaymentMethod) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Subtabs Header */}
      <div className="flex border-b border-[#E5E1DA] gap-4 text-xs font-medium overflow-x-auto whitespace-nowrap w-full touch-pan-x scrollbar-thin scrollbar-thumb-[#C4A484]/40 pb-2">
        <button
          onClick={() => setActiveSubTab('pos')}
          className={`pb-2.5 transition-all whitespace-nowrap flex items-center gap-1.5 ${
            activeSubTab === 'pos'
              ? 'border-b-2 border-[#2D2926] text-[#2D2926] font-semibold'
              : 'text-[#8C8376] hover:text-[#2D2926]'
          }`}
        >
          <ShoppingCart className="w-4 h-4 text-[#C4A484]" />
          <span>Nueva Venta (Punto de Venta)</span>
        </button>

        <button
          onClick={() => setActiveSubTab('cash')}
          className={`pb-2.5 transition-all whitespace-nowrap flex items-center gap-1.5 ${
            activeSubTab === 'cash'
              ? 'border-b-2 border-[#2D2926] text-[#2D2926] font-semibold'
              : 'text-[#8C8376] hover:text-[#2D2926]'
          }`}
        >
          <DollarSign className="w-4 h-4 text-[#C4A484]" />
          <span>Control de Caja {activeRegister ? '🟢 (Abierta)' : '🔴 (Cerrada)'}</span>
        </button>

        <button
          onClick={() => setActiveSubTab('reports')}
          className={`pb-2.5 transition-all whitespace-nowrap flex items-center gap-1.5 ${
            activeSubTab === 'reports'
              ? 'border-b-2 border-[#2D2926] text-[#2D2926] font-semibold'
              : 'text-[#8C8376] hover:text-[#2D2926]'
          }`}
        >
          <FileText className="w-4 h-4 text-[#C4A484]" />
          <span>Reporte de Ventas</span>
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
          <span>Comisiones por Empleada</span>
        </button>
      </div>

      {/* SUBTAB 1: PUNTO DE VENTA (POS) */}
      {activeSubTab === 'pos' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Catalog Selection Column */}
          <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-[#E5E1DA] space-y-6">
            <div className="space-y-1">
              <h4 className="font-serif text-base text-[#2D2926]">Seleccionar Servicios & Productos</h4>
              <p className="text-xs text-[#8C8376]">Haz clic en cualquier ítem para agregarlo a la orden de trabajo.</p>
            </div>

            {/* Services catalog */}
            <div className="space-y-2">
              <span className="text-[10px] uppercase tracking-wider font-semibold text-[#8C8376]">Servicios</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {services.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => addToCart({ type: 'service', id: s.id, name: s.name, price: s.price || 0, hidePrice: s.hidePrice })}
                    className="p-3 bg-[#FDFCFB] hover:bg-[#F5EFE6] border border-[#E5E1DA] rounded-xl text-left transition-all flex justify-between items-center group"
                  >
                    <div>
                      <span className="font-semibold text-xs text-[#2D2926] block group-hover:text-[#2D2926]">{s.name}</span>
                      <span className="text-[10px] text-[#8C8376]">{s.durationMinutes} min</span>
                    </div>
                    {s.hidePrice ? (
                      <span className="text-[11px] font-medium text-[#C4A484] bg-[#F5EFE6] px-1.5 py-0.5 rounded">Sin precio fijo</span>
                    ) : (
                      <span className="font-mono text-xs font-bold text-[#2D2926]">${(s.price || 0).toLocaleString()}</span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Products catalog */}
            <div className="space-y-2 pt-2 border-t border-[#E5E1DA]">
              <span className="text-[10px] uppercase tracking-wider font-semibold text-[#8C8376]">Productos de Venta</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {products.map((p) => {
                  const productPrice = p.salePrice || p.price || 0;
                  return (
                    <button
                      key={p.id}
                      onClick={() => addToCart({ type: 'product', id: p.id, name: p.name, price: productPrice })}
                      disabled={p.stock <= 0}
                      className={`p-3 border rounded-xl text-left transition-all flex justify-between items-center group ${
                        p.stock > 0
                          ? 'bg-[#FDFCFB] hover:bg-[#F5EFE6] border-[#E5E1DA]'
                          : 'bg-stone-50 border-stone-200 opacity-50 cursor-not-allowed'
                      }`}
                    >
                      <div>
                        <span className="font-semibold text-xs text-[#2D2926] block">{p.name}</span>
                        <span className="text-[10px] text-[#8C8376]">Stock: {p.stock} u.</span>
                      </div>
                      <span className="font-mono text-xs font-bold text-[#2D2926]">${productPrice.toLocaleString()}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Cart & Billing Column */}
          <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-[#E5E1DA] space-y-4">
            <h4 className="font-serif text-base text-[#2D2926]">Orden de Trabajo / Facturación</h4>

            <form onSubmit={handleProcessSale} className="space-y-4 text-xs">
              {/* Select Client */}
              <div>
                <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Cliente</label>
                <select
                  value={selectedClientId}
                  onChange={(e) => handleSelectClient(e.target.value)}
                  className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926]"
                >
                  <option value="">Cliente Ocasional / General</option>
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>{c.name} ({c.whatsapp})</option>
                  ))}
                </select>
              </div>

              {/* Select Employee */}
              <div>
                <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Profesional que Atiende</label>
                <select
                  value={selectedEmployeeId}
                  onChange={(e) => setSelectedEmployeeId(e.target.value)}
                  className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926]"
                >
                  {employees.map((e) => (
                    <option key={e.id} value={e.id}>{e.name} ({e.specialty})</option>
                  ))}
                </select>
              </div>

              {/* Items in Cart */}
              <div className="border border-[#E5E1DA] rounded-xl p-3 bg-[#FDFCFB] space-y-2 max-h-48 overflow-y-auto">
                <span className="text-[10px] uppercase font-semibold text-[#8C8376] block border-b border-[#E5E1DA] pb-1">
                  Ítems Seleccionados ({cart.length})
                </span>
                {cart.length === 0 ? (
                  <p className="text-[11px] text-[#8C8376] text-center py-4">No hay ítems agregados.</p>
                ) : (
                  cart.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center text-xs py-1.5 border-b border-[#E5E1DA] last:border-0">
                      <div className="flex-1 mr-2">
                        <span className="font-semibold text-[#2D2926] block">{item.name}</span>
                        <span className="text-[10px] text-[#8C8376] block">
                          {item.quantity} x {item.hidePrice ? 'Precio cobrado:' : `$${item.price.toLocaleString()}`} ({item.type === 'service' ? 'Servicio' : 'Producto'})
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {item.hidePrice ? (
                          <div className="flex items-center gap-1">
                            <span className="text-[11px] font-semibold text-[#8C8376]">$</span>
                            <input
                              type="number"
                              min="0"
                              step="1000"
                              value={item.price || ''}
                              placeholder="Cobro"
                              onChange={(e) => updateCartItemPrice(idx, parseFloat(e.target.value) || 0)}
                              className="w-24 bg-white border border-[#C4A484] rounded-lg px-2 py-1 text-xs text-right font-mono font-bold text-[#2D2926] focus:outline-none focus:ring-1 focus:ring-[#C4A484]"
                            />
                          </div>
                        ) : (
                          <span className="font-serif font-bold text-[#2D2926]">
                            ${(item.price * item.quantity).toLocaleString()}
                          </span>
                        )}
                        <button type="button" onClick={() => removeFromCart(idx)} className="text-rose-600 hover:text-rose-800 p-1">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Payment Calculations */}
              <div className="space-y-2 bg-[#FDFCFB] p-3 rounded-xl border border-[#E5E1DA]">
                <div className="flex justify-between text-xs">
                  <span className="text-[#8C8376]">Subtotal:</span>
                  <span className="font-serif font-semibold text-[#2D2926]">${subtotalCart.toLocaleString()}</span>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#8C8376]">Descuento ($ COP):</span>
                  <input
                    type="number"
                    value={discount}
                    onChange={(e) => setDiscount(e.target.value)}
                    className="w-24 bg-white border border-[#E5E1DA] rounded px-2 py-0.5 text-right font-mono"
                  />
                </div>

                <div className="flex justify-between text-sm font-bold text-[#2D2926] pt-1 border-t border-[#E5E1DA]">
                  <span>Total Final:</span>
                  <span className="font-serif text-lg text-[#2D2926]">${totalCart.toLocaleString()}</span>
                </div>
              </div>

              {/* Payment Method */}
              <div>
                <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Medio de Pago</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as any)}
                  className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926] font-medium"
                >
                  <option value="efectivo">Efectivo</option>
                  <option value="transferencia">Transferencia Bancaria (Nequi/Bancolombia)</option>
                  <option value="tarjeta">Datafono / Tarjeta Débito/Crédito</option>
                  <option value="credito">Fiado / Crédito Cliente (Aplica Cuentas por Cobrar)</option>
                </select>
              </div>

              {paymentMethod === 'efectivo' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Efectivo Recibido</label>
                    <input
                      type="number"
                      placeholder={totalCart.toString()}
                      value={cashReceived}
                      onChange={(e) => setCashReceived(e.target.value)}
                      className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926] font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Devuelta / Cambio</label>
                    <div className="w-full bg-[#F5EFE6] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926] font-serif font-bold text-sm">
                      ${changeVal.toLocaleString()}
                    </div>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={cart.length === 0}
                className="w-full bg-[#2D2926] hover:bg-[#C4A484] text-white py-3 rounded-xl uppercase tracking-wider font-semibold text-xs flex items-center justify-center gap-2 transition-all shadow-md disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4 text-[#C4A484]" />
                <span>Finalizar & Registrar Venta</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* SUBTAB 2: ABRIR & CERRAR CAJA */}
      {activeSubTab === 'cash' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-[#E5E1DA] space-y-4">
            <h4 className="font-serif text-lg text-[#2D2926]">Estado Actual de la Caja</h4>

            {activeRegister ? (
              <div className="space-y-4 text-xs">
                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-emerald-900 block text-sm">Caja Abierta & Operativa</span>
                    <span className="text-[10px] text-emerald-700">Apertura: {new Date(activeRegister.openedAt).toLocaleString()}</span>
                  </div>
                  <Unlock className="w-6 h-6 text-emerald-800" />
                </div>

                <div className="grid grid-cols-2 gap-3 bg-[#FDFCFB] p-4 rounded-2xl border border-[#E5E1DA]">
                  <div>
                    <span className="text-[10px] uppercase text-[#8C8376] block font-semibold">Base Inicial Efectivo</span>
                    <span className="font-serif text-base font-semibold text-[#2D2926]">${activeRegister.initialCash.toLocaleString()}</span>
                  </div>

                  <div>
                    <span className="text-[10px] uppercase text-[#8C8376] block font-semibold">Ventas en Efectivo</span>
                    <span className="font-serif text-base font-semibold text-emerald-900">+${activeRegister.totalCashSales.toLocaleString()}</span>
                  </div>

                  <div>
                    <span className="text-[10px] uppercase text-[#8C8376] block font-semibold">Gastos Salidos en Efectivo</span>
                    <span className="font-serif text-base font-semibold text-rose-800">-${activeRegister.totalExpensesCash.toLocaleString()}</span>
                  </div>

                  <div>
                    <span className="text-[10px] uppercase text-[#8C8376] block font-semibold">Efectivo Esperado en Caja</span>
                    <span className="font-serif text-base font-bold text-[#2D2926]">
                      ${(activeRegister.initialCash + activeRegister.totalCashSales - activeRegister.totalExpensesCash).toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 bg-[#FDFCFB] p-4 rounded-2xl border border-[#E5E1DA]">
                  <div>
                    <span className="text-[10px] uppercase text-[#8C8376] block font-semibold">Transferencias Nequi/Bancolombia</span>
                    <span className="font-serif text-base font-semibold text-[#2D2926]">${activeRegister.totalTransferSales.toLocaleString()}</span>
                  </div>

                  <div>
                    <span className="text-[10px] uppercase text-[#8C8376] block font-semibold">Datáfono / Tarjeta</span>
                    <span className="font-serif text-base font-semibold text-[#2D2926]">${activeRegister.totalCardSales.toLocaleString()}</span>
                  </div>
                </div>

                {/* Form to Close Cash */}
                <div className="pt-2 space-y-3 border-t border-[#E5E1DA]">
                  <h5 className="font-serif text-sm font-semibold text-[#2D2926]">Arqueo & Cierre de Caja</h5>
                  <div>
                    <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Efectivo Real en Físico ($ COP)</label>
                    <input
                      type="number"
                      required
                      placeholder="Monto contado físicamente en el cajón"
                      value={actualCashInput}
                      onChange={(e) => setActualCashInput(e.target.value)}
                      className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926] font-mono font-bold"
                    />
                  </div>

                  <button
                    onClick={() => closeCashRegister(parseFloat(actualCashInput) || 0)}
                    disabled={!actualCashInput}
                    className="w-full bg-rose-800 hover:bg-rose-900 text-white py-2.5 rounded-xl uppercase tracking-wider font-semibold text-xs flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                  >
                    <Lock className="w-4 h-4" />
                    <span>Realizar Cierre de Caja</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4 text-xs">
                <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-amber-900 block text-sm">Caja Cerrada actualmente</span>
                    <span className="text-[10px] text-amber-700">Abre caja para iniciar turno de ventas.</span>
                  </div>
                  <Lock className="w-6 h-6 text-amber-800" />
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Base de Efectivo Inicial ($ COP)</label>
                    <input
                      type="number"
                      required
                      value={initialCashInput}
                      onChange={(e) => setInitialCashInput(e.target.value)}
                      className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926] font-mono font-bold"
                    />
                  </div>

                  <button
                    onClick={() => openCashRegister(parseFloat(initialCashInput) || 0)}
                    className="w-full bg-emerald-800 hover:bg-emerald-900 text-white py-2.5 rounded-xl uppercase tracking-wider font-semibold text-xs flex items-center justify-center gap-2 transition-all shadow-xs"
                  >
                    <Unlock className="w-4 h-4" />
                    <span>Abrir Caja de Hoy</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-[#E5E1DA] space-y-4">
            <h4 className="font-serif text-lg text-[#2D2926]">Historial de Cierres de Caja</h4>
            <div className="divide-y divide-[#E5E1DA] max-h-96 overflow-y-auto">
              {cashRegisters.map((c) => (
                <div key={c.id} className="py-3 text-xs space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-[#2D2926]">
                      {c.status === 'open' ? '🟢 En Operación' : '🔴 Caja Cerrada'}
                    </span>
                    <span className="text-[10px] text-[#8C8376]">{new Date(c.openedAt).toLocaleDateString()}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-[10px] text-[#8C8376]">
                    <span>Base: ${c.initialCash.toLocaleString()}</span>
                    <span>Vtas Efec: ${c.totalCashSales.toLocaleString()}</span>
                    <span>Transf: ${c.totalTransferSales.toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 3: REPORTE DE VENTAS */}
      {activeSubTab === 'reports' && (
        <div className="bg-white p-6 rounded-2xl border border-[#E5E1DA] space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <h4 className="font-serif text-lg text-[#2D2926]">Registro & Reporte de Ventas Realizadas</h4>

            {/* Filters */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <input
                type="date"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                className="bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-1.5 text-[#2D2926]"
              />

              <select
                value={filterEmployeeId}
                onChange={(e) => setFilterEmployeeId(e.target.value)}
                className="bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-1.5 text-[#2D2926]"
              >
                <option value="">Todas las Empleadas</option>
                {employees.map((e) => (
                  <option key={e.id} value={e.id}>{e.name}</option>
                ))}
              </select>

              <select
                value={filterPaymentMethod}
                onChange={(e) => setFilterPaymentMethod(e.target.value)}
                className="bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-1.5 text-[#2D2926]"
              >
                <option value="">Todos los Medios de Pago</option>
                <option value="efectivo">Efectivo</option>
                <option value="transferencia">Transferencia</option>
                <option value="tarjeta">Tarjeta</option>
                <option value="credito">Crédito</option>
              </select>
            </div>
          </div>

          {filteredSales.length === 0 ? (
            <p className="text-xs text-[#8C8376] py-12 text-center">No hay ventas que coincidan con los filtros.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#E5E1DA] bg-[#FDFCFB]">
                    <th className="p-3 text-[10px] uppercase text-[#8C8376]">Orden #</th>
                    <th className="p-3 text-[10px] uppercase text-[#8C8376]">Fecha</th>
                    <th className="p-3 text-[10px] uppercase text-[#8C8376]">Cliente</th>
                    <th className="p-3 text-[10px] uppercase text-[#8C8376]">Profesional</th>
                    <th className="p-3 text-[10px] uppercase text-[#8C8376]">Medio Pago</th>
                    <th className="p-3 text-[10px] uppercase text-[#8C8376]">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E1DA]">
                  {filteredSales.map((s) => (
                    <tr key={s.id} className="hover:bg-[#FDFCFB] transition-colors">
                      <td className="p-3 font-mono font-semibold text-[#2D2926]">{s.orderNumber}</td>
                      <td className="p-3 text-[10px] text-[#8C8376]">{new Date(s.createdAt).toLocaleString()}</td>
                      <td className="p-3 font-medium text-[#2D2926]">{s.clientName}</td>
                      <td className="p-3 text-[#2D2926]">{s.employeeName || 'No asignado'}</td>
                      <td className="p-3 capitalize">
                        <span className="bg-[#F5EFE6] px-2 py-0.5 rounded text-[10px] font-semibold text-[#2D2926]">
                          {s.paymentMethod}
                        </span>
                      </td>
                      <td className="p-3 font-serif font-bold text-emerald-900">${s.total.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* SUBTAB 4: REPORTE DE COMISIONES */}
      {activeSubTab === 'commissions' && (
        <div className="bg-white p-6 rounded-2xl border border-[#E5E1DA] space-y-6">
          <div className="space-y-1">
            <h4 className="font-serif text-lg text-[#2D2926]">Reporte & Liquidación de Comisiones</h4>
            <p className="text-xs text-[#8C8376]">Informe de ganancias acumuladas por cada profesional según ventas atendidas.</p>
          </div>

          {commissions.length === 0 ? (
            <p className="text-xs text-[#8C8376] py-12 text-center">No hay registros de comisiones generadas.</p>
          ) : (
            <div className="space-y-3">
              {commissions.map((comm) => (
                <div key={comm.id} className="p-4 bg-[#FDFCFB] border border-[#E5E1DA] rounded-2xl flex items-center justify-between gap-4 text-xs">
                  <div>
                    <span className="font-semibold text-[#2D2926] block text-sm">{comm.employeeName}</span>
                    <span className="text-[11px] text-[#8C8376]">{comm.serviceName} • {comm.date}</span>
                    <span className="text-[10px] text-[#8C8376] block mt-0.5">
                      Venta Total: ${comm.saleAmount.toLocaleString()} ({comm.commissionPercentage}%)
                    </span>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <span className="text-[10px] text-[#8C8376] block">Comisión a Pagar</span>
                      <span className="font-serif text-base font-bold text-emerald-900">${comm.commissionAmount.toLocaleString()}</span>
                    </div>

                    {comm.paidStatus === 'paid' ? (
                      <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1 rounded-xl text-[10px] font-semibold uppercase">
                        Liquidadas
                      </span>
                    ) : (
                      <button
                        onClick={() => markCommissionPaid(comm.id)}
                        className="bg-[#2D2926] hover:bg-[#C4A484] text-white px-3 py-1.5 rounded-xl text-[10px] transition-all"
                      >
                        Liquidar / Pagar
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
