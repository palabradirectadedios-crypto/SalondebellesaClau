import React, { useState } from 'react';
import { useSalon } from '../../../context/SalonContext';
import { BarChart3, TrendingUp, TrendingDown, DollarSign, Layers, Plus, Trash2, ShieldCheck, Scissors } from 'lucide-react';

export const AdminReportsModule: React.FC = () => {
  const {
    sales, expenses, services, products,
    serviceMaterials, addServiceMaterial, deleteServiceMaterial
  } = useSalon();

  const [activeTab, setActiveTab] = useState<'financial' | 'materials'>('financial');

  // New Service Material form state
  const [materialForm, setMaterialForm] = useState({
    serviceId: services[0]?.id || '',
    productId: products[0]?.id || '',
    quantityUsed: '1',
    unit: 'ml',
  });

  const totalSalesVal = sales.reduce((acc, s) => acc + s.total, 0);
  const totalExpensesVal = expenses.reduce((acc, e) => acc + e.amount, 0);
  const netProfit = totalSalesVal - totalExpensesVal;

  const handleAddMaterial = (e: React.FormEvent) => {
    e.preventDefault();
    const serviceObj = services.find((s) => s.id === materialForm.serviceId);
    const productObj = products.find((p) => p.id === materialForm.productId);
    if (!serviceObj || !productObj) return;

    addServiceMaterial({
      serviceId: serviceObj.id,
      serviceName: serviceObj.name,
      productId: productObj.id,
      productName: productObj.name,
      quantityUsed: parseFloat(materialForm.quantityUsed) || 1,
      unit: materialForm.unit,
    });
  };

  return (
    <div className="space-y-6">
      {/* Subtabs */}
      <div className="flex border-b border-[#E5E1DA] gap-4 text-xs font-medium overflow-x-auto whitespace-nowrap w-full touch-pan-x scrollbar-thin scrollbar-thumb-[#C4A484]/40 pb-2">
        <button
          onClick={() => setActiveTab('financial')}
          className={`pb-2.5 transition-all whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === 'financial'
              ? 'border-b-2 border-[#2D2926] text-[#2D2926] font-semibold'
              : 'text-[#8C8376] hover:text-[#2D2926]'
          }`}
        >
          <BarChart3 className="w-4 h-4 text-[#C4A484]" />
          <span>Reporte Financiero & Balance</span>
        </button>

        <button
          onClick={() => setActiveTab('materials')}
          className={`pb-2.5 transition-all whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === 'materials'
              ? 'border-b-2 border-[#2D2926] text-[#2D2926] font-semibold'
              : 'text-[#8C8376] hover:text-[#2D2926]'
          }`}
        >
          <Layers className="w-4 h-4 text-[#C4A484]" />
          <span>Consumo de Insumos / Materiales por Servicio</span>
        </button>
      </div>

      {activeTab === 'financial' && (
        <div className="space-y-6">
          {/* Top KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-[#E5E1DA] shadow-xs flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase tracking-wider text-[#8C8376] font-semibold">Ingresos Totales (Ventas)</span>
                <p className="font-serif text-2xl font-bold text-emerald-900 mt-1">${(totalSalesVal || 0).toLocaleString()}</p>
              </div>
              <div className="p-3 bg-emerald-50 text-emerald-800 rounded-xl">
                <TrendingUp className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[#E5E1DA] shadow-xs flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase tracking-wider text-[#8C8376] font-semibold">Gastos & Egresos Totales</span>
                <p className="font-serif text-2xl font-bold text-rose-800 mt-1">${(totalExpensesVal || 0).toLocaleString()}</p>
              </div>
              <div className="p-3 bg-rose-50 text-rose-700 rounded-xl">
                <TrendingDown className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[#E5E1DA] shadow-xs flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase tracking-wider text-[#8C8376] font-semibold">Ganancia Neta Calculada</span>
                <p className={`font-serif text-2xl font-bold mt-1 ${netProfit >= 0 ? 'text-[#2D2926]' : 'text-rose-800'}`}>
                  ${(netProfit || 0).toLocaleString()}
                </p>
              </div>
              <div className="p-3 bg-[#F5EFE6] text-[#2D2926] rounded-xl">
                <DollarSign className="w-5 h-5" />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-[#E5E1DA] space-y-4">
            <h4 className="font-serif text-base text-[#2D2926]">Resumen Ejecutivo del Salón</h4>
            <p className="text-xs text-[#8C8376]">
              Se han registrado un total de <strong>{sales.length} transacciones de venta</strong> y <strong>{expenses.length} egresos</strong> en la plataforma.
            </p>
          </div>
        </div>
      )}

      {activeTab === 'materials' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Form to bind material to service */}
          <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-[#E5E1DA] space-y-4">
            <h4 className="font-serif text-base text-[#2D2926]">Asignar Material/Insumo a Servicio</h4>
            <form onSubmit={handleAddMaterial} className="space-y-3 text-xs">
              <div>
                <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Servicio</label>
                <select
                  value={materialForm.serviceId}
                  onChange={(e) => setMaterialForm({ ...materialForm, serviceId: e.target.value })}
                  className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926]"
                >
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Insumo del Inventario</label>
                <select
                  value={materialForm.productId}
                  onChange={(e) => setMaterialForm({ ...materialForm, productId: e.target.value })}
                  className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926]"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} (Stock: {p.stock})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Cantidad Estimada</label>
                  <input
                    type="number"
                    required
                    value={materialForm.quantityUsed}
                    onChange={(e) => setMaterialForm({ ...materialForm, quantityUsed: e.target.value })}
                    className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Unidad de Medida</label>
                  <input
                    type="text"
                    required
                    placeholder="ml / gr / unidad"
                    value={materialForm.unit}
                    onChange={(e) => setMaterialForm({ ...materialForm, unit: e.target.value })}
                    className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-[#2D2926] hover:bg-[#C4A484] text-white py-2.5 rounded-xl uppercase tracking-wider font-semibold text-[11px] flex items-center justify-center gap-2 transition-all mt-2"
              >
                <Plus className="w-4 h-4 text-[#C4A484]" />
                <span>Vincular Insumo a Servicio</span>
              </button>
            </form>
          </div>

          {/* List of service materials */}
          <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-[#E5E1DA] space-y-4">
            <h4 className="font-serif text-base text-[#2D2926]">Fichas Técnicas & Consumo de Insumos</h4>
            {serviceMaterials.length === 0 ? (
              <p className="text-xs text-[#8C8376] py-12 text-center">No hay insumos vinculados a servicios.</p>
            ) : (
              <div className="divide-y divide-[#E5E1DA]">
                {serviceMaterials.map((mat) => (
                  <div key={mat.id} className="py-3 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-semibold text-[#2D2926] block">{mat.serviceName}</span>
                      <span className="text-[11px] text-[#8C8376]">Insumo: {mat.productName} ({mat.quantityUsed} {mat.unit})</span>
                    </div>
                    <button
                      onClick={() => deleteServiceMaterial(mat.id)}
                      className="text-[#8C8376] hover:text-rose-600 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
