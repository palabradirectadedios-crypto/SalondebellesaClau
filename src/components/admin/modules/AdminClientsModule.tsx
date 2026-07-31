import React, { useState } from 'react';
import { useSalon } from '../../../context/SalonContext';
import { Users, UserPlus, Phone, Calendar, DollarSign, MessageCircle, Search, Edit2, Trash2, Heart, Send } from 'lucide-react';
import { Client } from '../../../types';

export const AdminClientsModule: React.FC = () => {
  const { clients, addClient, updateClient, deleteClient, appointments } = useSalon();

  const [searchTerm, setSearchTerm] = useState('');
  const [confirmDeleteClientId, setConfirmDeleteClientId] = useState<string | null>(null);
  const [clientModal, setClientModal] = useState<{ open: boolean; editItem: Client | null }>({ open: false, editItem: null });
  const [clientForm, setClientForm] = useState({
    name: '',
    whatsapp: '',
    email: '',
    birthday: '',
    notes: '',
  });

  const filteredClients = clients.filter((c) =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.whatsapp.includes(searchTerm)
  );

  const handleOpenModal = (cli?: Client) => {
    if (cli) {
      setClientModal({ open: true, editItem: cli });
      setClientForm({
        name: cli.name,
        whatsapp: cli.whatsapp,
        email: cli.email || '',
        birthday: cli.birthday || '',
        notes: cli.notes || '',
      });
    } else {
      setClientModal({ open: true, editItem: null });
      setClientForm({ name: '', whatsapp: '', email: '', birthday: '', notes: '' });
    }
  };

  const handleSaveClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientForm.name || !clientForm.whatsapp) return;

    if (clientModal.editItem) {
      updateClient({
        ...clientModal.editItem,
        name: clientForm.name,
        whatsapp: clientForm.whatsapp.replace(/[^0-9]/g, ''),
        email: clientForm.email,
        birthday: clientForm.birthday,
        notes: clientForm.notes,
      });
    } else {
      addClient({
        name: clientForm.name,
        whatsapp: clientForm.whatsapp.replace(/[^0-9]/g, ''),
        email: clientForm.email,
        birthday: clientForm.birthday,
        notes: clientForm.notes,
      });
    }
    setClientModal({ open: false, editItem: null });
  };

  const openWhatsAppReminder = (client: Client, customMessage?: string) => {
    const msg = customMessage || `¡Hola ${client.name}! ✨ Te saludamos desde Claudia Abdala Beauty & Spa. ¡Nos encantaría tenerte de nuevo en el salón! ¿Te gustaría agendar un retoque o mantenimiento?`;
    window.open(`https://wa.me/57${client.whatsapp.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  return (
    <div className="space-y-6">
      {/* Top Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-5 rounded-2xl border border-[#E5E1DA]">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#8C8376]" />
          <input
            type="text"
            placeholder="Buscar por nombre o celular..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl pl-9 pr-3 py-2 text-xs text-[#2D2926]"
          />
        </div>

        <button
          onClick={() => handleOpenModal()}
          className="bg-[#2D2926] hover:bg-[#C4A484] text-white px-4 py-2.5 rounded-xl text-xs uppercase tracking-wider font-medium flex items-center gap-2 transition-all shadow-xs w-full sm:w-auto justify-center"
        >
          <UserPlus className="w-4 h-4 text-[#C4A484]" />
          <span>Registrar Nuevo Cliente</span>
        </button>
      </div>

      {/* Clients Grid / List */}
      {filteredClients.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-[#E5E1DA]">
          <p className="text-xs text-[#8C8376]">No se encontraron clientes registrados.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredClients.map((client) => {
            const clientApts = appointments.filter((a) => a.clientWhatsapp === client.whatsapp);
            const lastApt = clientApts[0];

            return (
              <div key={client.id} className="bg-white p-5 rounded-2xl border border-[#E5E1DA] space-y-4 shadow-xs flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#F5EFE6] text-[#2D2926] font-serif font-bold text-sm flex items-center justify-center">
                        {client.name.substring(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <span className="font-serif font-semibold text-sm text-[#2D2926] block">{client.name}</span>
                        <a
                          href={`https://wa.me/57${client.whatsapp}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[11px] text-emerald-800 hover:underline flex items-center gap-1 mt-0.5"
                        >
                          <Phone className="w-3 h-3" />
                          <span>+57 {client.whatsapp}</span>
                        </a>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button onClick={() => handleOpenModal(client)} className="p-1 hover:text-[#2D2926]" title="Editar cliente">
                        <Edit2 className="w-3.5 h-3.5 text-[#8C8376]" />
                      </button>

                      {confirmDeleteClientId === client.id ? (
                        <div className="flex items-center gap-1 ml-1">
                          <button
                            onClick={() => {
                              deleteClient(client.id);
                              setConfirmDeleteClientId(null);
                            }}
                            className="text-[10px] bg-rose-600 text-white px-2 py-0.5 rounded font-medium hover:bg-rose-700"
                          >
                            Borrar
                          </button>
                          <button
                            onClick={() => setConfirmDeleteClientId(null)}
                            className="text-[10px] bg-gray-200 text-gray-700 px-1.5 py-0.5 rounded"
                          >
                            X
                          </button>
                        </div>
                      ) : (
                        <button onClick={() => setConfirmDeleteClientId(client.id)} className="p-1 hover:text-rose-600" title="Eliminar cliente">
                          <Trash2 className="w-3.5 h-3.5 text-[#8C8376]" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] bg-[#FDFCFB] p-3 rounded-xl border border-[#E5E1DA]">
                    <div>
                      <span className="text-[9px] uppercase text-[#8C8376] block font-semibold">Citas Realizadas</span>
                      <span className="font-serif text-sm font-semibold text-[#2D2926]">{client.appointmentsCount || clientApts.length}</span>
                    </div>

                    <div>
                      <span className="text-[9px] uppercase text-[#8C8376] block font-semibold">Total Gastado</span>
                      <span className="font-serif text-sm font-semibold text-emerald-900">${(client.totalSpent || 0).toLocaleString()}</span>
                    </div>
                  </div>

                  {client.birthday && (
                    <div className="text-[10px] text-[#8C8376] flex items-center gap-1.5 bg-rose-50/50 p-2 rounded-lg border border-rose-100">
                      <Heart className="w-3.5 h-3.5 text-rose-600" />
                      <span>Cumpleaños: <strong className="text-[#2D2926]">{client.birthday}</strong></span>
                    </div>
                  )}

                  {client.notes && (
                    <p className="text-[10px] text-[#8C8376] italic bg-[#FDFCFB] p-2 rounded-lg border border-[#E5E1DA]">
                      "{client.notes}"
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-[#E5E1DA] flex items-center justify-between">
                  <span className="text-[10px] text-[#8C8376]">
                    Última cita: {lastApt ? lastApt.date : 'Sin cita reciente'}
                  </span>

                  <button
                    onClick={() => openWhatsAppReminder(client)}
                    className="bg-emerald-800 hover:bg-emerald-900 text-white px-3 py-1.5 rounded-xl text-[10px] font-medium flex items-center gap-1.5 transition-all"
                  >
                    <Send className="w-3 h-3" />
                    <span>Recordatorio</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CLIENT MODAL */}
      {clientModal.open && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full space-y-4 border border-[#E5E1DA]">
            <h3 className="font-serif text-lg text-[#2D2926]">
              {clientModal.editItem ? 'Editar Ficha de Cliente' : 'Registrar Nuevo Cliente'}
            </h3>

            <form onSubmit={handleSaveClient} className="space-y-3 text-xs">
              <div>
                <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Nombre Completo</label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Carolina Gómez"
                  value={clientForm.name}
                  onChange={(e) => setClientForm({ ...clientForm, name: e.target.value })}
                  className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">WhatsApp / Celular</label>
                  <input
                    type="text"
                    required
                    placeholder="3001234567"
                    value={clientForm.whatsapp}
                    onChange={(e) => setClientForm({ ...clientForm, whatsapp: e.target.value })}
                    className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Cumpleaños</label>
                  <input
                    type="date"
                    value={clientForm.birthday}
                    onChange={(e) => setClientForm({ ...clientForm, birthday: e.target.value })}
                    className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Correo Electrónico (Opcional)</label>
                <input
                  type="email"
                  placeholder="carolina@ejemplo.com"
                  value={clientForm.email}
                  onChange={(e) => setClientForm({ ...clientForm, email: e.target.value })}
                  className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926]"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Notas / Preferencias del Cliente</label>
                <textarea
                  rows={2}
                  placeholder="Prefiere tinte sin amoníaco, tono Rubio 9.1..."
                  value={clientForm.notes}
                  onChange={(e) => setClientForm({ ...clientForm, notes: e.target.value })}
                  className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setClientModal({ open: false, editItem: null })}
                  className="px-4 py-2 border border-[#E5E1DA] rounded-xl text-[#8C8376]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#2D2926] text-white rounded-xl font-medium"
                >
                  Guardar Cliente
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
