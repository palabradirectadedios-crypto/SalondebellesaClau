import React, { useState } from 'react';
import { useSalon } from '../../../context/SalonContext';
import { Package, Plus, Trash2, Edit2, AlertTriangle, Layers, Tag, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { Product } from '../../../types';

export const AdminProductsModule: React.FC = () => {
  const { products, addProduct, updateProduct, deleteProduct, adjustStock } = useSalon();

  const [productModal, setProductModal] = useState<{ open: boolean; editItem: Product | null }>({ open: false, editItem: null });
  const [productForm, setProductForm] = useState({
    name: '',
    category: 'Venta Directa',
    costPrice: '',
    price: '',
    stock: '',
    minStock: '3',
    description: '',
  });

  const [stockAdjustModal, setStockAdjustModal] = useState<{ open: boolean; product: Product | null; qty: string; reason: string; type: 'add' | 'remove' }>({
    open: false,
    product: null,
    qty: '',
    reason: 'Compra / Reabastecimiento',
    type: 'add',
  });

  const handleOpenModal = (p?: Product) => {
    if (p) {
      setProductModal({ open: true, editItem: p });
      setProductForm({
        name: p.name,
        category: p.category,
        costPrice: p.costPrice.toString(),
        price: (p.salePrice || p.price || 0).toString(),
        stock: p.stock.toString(),
        minStock: p.minStock.toString(),
        description: p.notes || p.description || '',
      });
    } else {
      setProductModal({ open: true, editItem: null });
      setProductForm({
        name: '',
        category: 'Venta Directa',
        costPrice: '',
        price: '',
        stock: '10',
        minStock: '3',
        description: '',
      });
    }
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productForm.name || !productForm.price) return;

    const saleVal = parseFloat(productForm.price) || 0;
    const costVal = parseFloat(productForm.costPrice) || 0;

    if (productModal.editItem) {
      updateProduct({
        ...productModal.editItem,
        name: productForm.name,
        category: productForm.category,
        costPrice: costVal,
        salePrice: saleVal,
        price: saleVal,
        stock: parseInt(productForm.stock) || 0,
        minStock: parseInt(productForm.minStock) || 3,
        notes: productForm.description,
        description: productForm.description,
      });
    } else {
      addProduct({
        name: productForm.name,
        category: productForm.category,
        costPrice: costVal,
        salePrice: saleVal,
        price: saleVal,
        stock: parseInt(productForm.stock) || 0,
        minStock: parseInt(productForm.minStock) || 3,
        notes: productForm.description,
        description: productForm.description,
      });
    }
    setProductModal({ open: false, editItem: null });
  };

  const handleSaveStockAdjust = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stockAdjustModal.product) return;
    const qty = parseInt(stockAdjustModal.qty) || 0;
    if (qty <= 0) return;

    const delta = stockAdjustModal.type === 'add' ? qty : -qty;
    adjustStock(stockAdjustModal.product.id, delta, stockAdjustModal.reason);
    setStockAdjustModal({ open: false, product: null, qty: '', reason: 'Compra', type: 'add' });
  };

  const lowStockProducts = products.filter((p) => p.stock <= p.minStock);

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-[#E5E1DA] shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase tracking-wider text-[#8C8376] font-semibold">Total Referencias en Catálogo</span>
            <p className="font-serif text-2xl font-semibold text-[#2D2926] mt-1">{products.length} productos</p>
          </div>
          <div className="p-3 bg-amber-50 text-amber-800 rounded-xl">
            <Package className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E5E1DA] shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase tracking-wider text-[#8C8376] font-semibold">Alertas de Stock Bajo</span>
            <p className="font-serif text-2xl font-semibold text-rose-800 mt-1">{lowStockProducts.length} ítems</p>
          </div>
          <div className="p-3 bg-rose-50 text-rose-700 rounded-xl">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E5E1DA] shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase tracking-wider text-[#8C8376] font-semibold">Valor Total Inventario</span>
            <p className="font-serif text-2xl font-semibold text-emerald-900 mt-1">
              ${products.reduce((acc, p) => acc + p.stock * p.costPrice, 0).toLocaleString()}
            </p>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-800 rounded-xl">
            <Tag className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Header & Add Button */}
      <div className="flex justify-between items-center bg-white p-5 rounded-2xl border border-[#E5E1DA]">
        <h4 className="font-serif text-lg text-[#2D2926]">Inventario de Productos & Insumos</h4>
        <button
          onClick={() => handleOpenModal()}
          className="bg-[#2D2926] hover:bg-[#C4A484] text-white px-4 py-2.5 rounded-xl text-xs uppercase tracking-wider font-medium flex items-center gap-2 transition-all shadow-xs"
        >
          <Plus className="w-4 h-4 text-[#C4A484]" />
          <span>Crear Producto</span>
        </button>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {products.map((p) => {
          const isLow = p.stock <= p.minStock;
          return (
            <div key={p.id} className="bg-white p-5 rounded-2xl border border-[#E5E1DA] space-y-4 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start gap-2">
                  <span className="font-serif font-semibold text-sm text-[#2D2926]">{p.name}</span>
                  <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${
                    isLow ? 'bg-rose-50 text-rose-800 border border-rose-200' : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  }`}>
                    Stock: {p.stock} u.
                  </span>
                </div>
                <p className="text-[11px] text-[#8C8376] mt-1 line-clamp-2">{p.notes || p.description || 'Sin descripción'}</p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px] bg-[#FDFCFB] p-3 rounded-xl border border-[#E5E1DA]">
                <div>
                  <span className="text-[9px] uppercase text-[#8C8376] block">Precio Costo</span>
                  <span className="font-mono text-[#8C8376]">${p.costPrice.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-[9px] uppercase text-[#8C8376] block">Precio Venta Público</span>
                  <span className="font-serif font-bold text-[#2D2926]">${(p.salePrice || p.price || 0).toLocaleString()}</span>
                </div>
              </div>

              <div className="pt-2 border-t border-[#E5E1DA] flex items-center justify-between text-xs">
                <button
                  onClick={() => setStockAdjustModal({ open: true, product: p, qty: '', reason: 'Compra / Reabastecimiento', type: 'add' })}
                  className="bg-[#2D2926] text-white px-2.5 py-1 rounded-lg text-[10px] font-medium flex items-center gap-1 hover:bg-[#C4A484] transition-all"
                >
                  <ArrowUpRight className="w-3 h-3 text-[#C4A484]" />
                  <span>Ajustar Stock</span>
                </button>

                <div className="flex items-center gap-1">
                  <button onClick={() => handleOpenModal(p)} className="p-1 text-[#8C8376] hover:text-[#2D2926]">
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => deleteProduct(p.id)} className="p-1 text-[#8C8376] hover:text-rose-600">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* CREATE / EDIT PRODUCT MODAL */}
      {productModal.open && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full space-y-4 border border-[#E5E1DA]">
            <h3 className="font-serif text-lg text-[#2D2926]">
              {productModal.editItem ? 'Editar Producto' : 'Crear Producto'}
            </h3>

            <form onSubmit={handleSaveProduct} className="space-y-3 text-xs">
              <div>
                <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Nombre del Producto</label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Aceite de Argán Kerastase 100ml"
                  value={productForm.name}
                  onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                  className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Precio Costo ($ COP)</label>
                  <input
                    type="number"
                    required
                    placeholder="35000"
                    value={productForm.costPrice}
                    onChange={(e) => setProductForm({ ...productForm, costPrice: e.target.value })}
                    className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Precio Venta ($ COP)</label>
                  <input
                    type="number"
                    required
                    placeholder="65000"
                    value={productForm.price}
                    onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                    className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926] font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Stock Inicial</label>
                  <input
                    type="number"
                    required
                    value={productForm.stock}
                    onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                    className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Stock Mínimo (Alerta)</label>
                  <input
                    type="number"
                    required
                    value={productForm.minStock}
                    onChange={(e) => setProductForm({ ...productForm, minStock: e.target.value })}
                    className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setProductModal({ open: false, editItem: null })}
                  className="px-4 py-2 border border-[#E5E1DA] rounded-xl text-[#8C8376]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#2D2926] text-white rounded-xl font-medium"
                >
                  Guardar Producto
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADJUST STOCK MODAL */}
      {stockAdjustModal.open && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full space-y-4 border border-[#E5E1DA]">
            <h3 className="font-serif text-lg text-[#2D2926]">Ajustar Inventario</h3>
            <p className="text-xs text-[#8C8376] font-medium">{stockAdjustModal.product?.name}</p>

            <form onSubmit={handleSaveStockAdjust} className="space-y-3 text-xs">
              <div>
                <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Tipo de Movimiento</label>
                <select
                  value={stockAdjustModal.type}
                  onChange={(e) => setStockAdjustModal({ ...stockAdjustModal, type: e.target.value as any })}
                  className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926]"
                >
                  <option value="add">➕ Entrada / Entrada de Mercancía</option>
                  <option value="remove">➖ Salida / Merma / Consumo Interno</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Cantidad (Unidades)</label>
                <input
                  type="number"
                  required
                  placeholder="5"
                  value={stockAdjustModal.qty}
                  onChange={(e) => setStockAdjustModal({ ...stockAdjustModal, qty: e.target.value })}
                  className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926] font-bold"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setStockAdjustModal({ open: false, product: null, qty: '', reason: '', type: 'add' })}
                  className="px-4 py-2 border border-[#E5E1DA] rounded-xl text-[#8C8376]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#2D2926] text-white rounded-xl font-medium"
                >
                  Guardar Ajuste
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
