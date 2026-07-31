import React, { useState } from 'react';
import { useSalon } from '../context/SalonContext';
import { Lock, Key, X, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';

export const AdminLoginModal: React.FC = () => {
  const { salonInfo, isAdminModalOpen, closeAdminModal, loginAdmin, isAdminLoggedIn } = useSalon();
  const [passwordInput, setPasswordInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  if (!isAdminModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const success = loginAdmin(passwordInput);
    if (success) {
      setPasswordInput('');
      closeAdminModal();
    } else {
      setErrorMsg('Clave de acceso no válida. Intenta nuevamente.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D2926]/75 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        className="relative w-full max-w-md bg-white rounded-3xl border border-[#E5E1DA] shadow-2xl overflow-hidden p-6 sm:p-8 space-y-6 text-[#2D2926]"
      >
        <button
          onClick={closeAdminModal}
          className="absolute top-4 right-4 p-2 text-[#8C8376] hover:text-[#2D2926] rounded-full hover:bg-[#F5EFE6]"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center space-y-2">
          {salonInfo.logoUrl ? (
            <img
              src={salonInfo.logoUrl}
              alt={salonInfo.name}
              className="w-16 h-16 rounded-full object-cover border-2 border-[#C4A484] shadow-md mx-auto"
            />
          ) : (
            <div className="w-12 h-12 bg-[#F5EFE6] text-[#C4A484] rounded-2xl flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>
          )}

          <h3 className="font-serif font-normal text-2xl text-[#2D2926]">Panel Administrativo</h3>
          <p className="text-xs text-[#8C8376]">
            Ingreso exclusivo para Claudia Abdala y administración.
          </p>
        </div>

        {isAdminLoggedIn ? (
          <div className="text-center space-y-4 py-2">
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-900 text-xs">
              <ShieldCheck className="w-8 h-8 text-emerald-600 mx-auto mb-1" />
              <p className="font-medium text-sm">¡Sesión de Administrador Activa!</p>
              <p className="text-[11px] opacity-80 mt-0.5">Tienes acceso para aprobar y rechazar citas.</p>
            </div>

            <button
              onClick={closeAdminModal}
              className="w-full py-3 bg-[#2D2926] hover:bg-[#C4A484] text-white font-medium text-[10px] uppercase tracking-[0.2em] rounded-xl shadow-sm transition-all"
            >
              Ir al Panel de Administración
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[10px] uppercase tracking-widest text-[#8C8376] font-semibold mb-1.5">
                Contraseña de Administrador
              </label>
              <div className="relative">
                <Key className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8C8376]" />
                <input
                  type="password"
                  required
                  placeholder="Ingresa la clave..."
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#E5E1DA] rounded-xl text-xs text-[#2D2926] placeholder-[#8C8376]/50 focus:outline-none focus:border-[#C4A484] font-mono"
                />
              </div>
              {errorMsg && <p className="text-xs text-rose-600 mt-1.5">{errorMsg}</p>}
            </div>

            <button
              type="submit"
              className="w-full py-3.5 bg-[#2D2926] hover:bg-[#C4A484] text-white font-medium text-[10px] uppercase tracking-[0.2em] rounded-xl shadow-sm transition-all"
            >
              Ingresar como Administradora
            </button>
          </form>
        )}
      </motion.div>
    </div>
  );
};
