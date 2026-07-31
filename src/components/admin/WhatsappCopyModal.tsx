import React, { useState } from 'react';
import { Appointment } from '../../types';
import { buildApprovalWhatsappMessage, buildRejectionWhatsappMessage, buildReminderWhatsappMessage, openWhatsappWeb } from '../../utils/whatsapp';
import { useSalon } from '../../context/SalonContext';
import { X, Copy, Check, MessageSquare, ExternalLink } from 'lucide-react';
import { motion } from 'motion/react';

interface Props {
  appointment: Appointment;
  type: 'approval' | 'rejection' | 'reminder';
  rejectionReason?: string;
  onClose: () => void;
}

export const WhatsappCopyModal: React.FC<Props> = ({
  appointment,
  type,
  rejectionReason,
  onClose,
}) => {
  const { salonInfo, showToast, markReminderSent } = useSalon();
  const [copied, setCopied] = useState(false);

  let messageText = '';
  let titleText = '';

  if (type === 'approval') {
    titleText = 'Mensaje de Confirmación por WhatsApp';
    messageText = buildApprovalWhatsappMessage(appointment, salonInfo);
  } else if (type === 'rejection') {
    titleText = 'Mensaje de Notificación de Reagendamiento';
    messageText = buildRejectionWhatsappMessage(appointment, salonInfo, rejectionReason);
  } else {
    titleText = 'Recordatorio de Cita (24h Antes)';
    messageText = buildReminderWhatsappMessage(appointment, salonInfo);
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(messageText);
    setCopied(true);
    showToast('¡Copiado!', 'El mensaje fue copiado al portapapeles. Listo para pegar en WhatsApp.', 'success');
    setTimeout(() => setCopied(false), 3000);
  };

  const handleOpenWhatsapp = () => {
    if (type === 'reminder') {
      markReminderSent(appointment.id);
    }
    openWhatsappWeb(appointment.clientWhatsapp, messageText);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D2926]/75 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        className="relative w-full max-w-lg bg-white rounded-3xl border border-[#E5E1DA] shadow-2xl overflow-hidden p-6 sm:p-8 space-y-6 text-[#2D2926]"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-[#8C8376] hover:text-[#2D2926] rounded-full hover:bg-[#F5EFE6]"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3">
          <div className="p-3 bg-emerald-50 text-emerald-700 rounded-2xl border border-emerald-200">
            <MessageSquare className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-serif font-normal text-lg text-[#2D2926]">{titleText}</h3>
            <p className="text-xs text-[#8C8376]">Para: {appointment.clientName} ({appointment.clientWhatsapp})</p>
          </div>
        </div>

        {/* Generated Text Box */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-[#8C8376]">
            <span>Mensaje listo para enviar:</span>
            <span className="text-[11px] font-mono text-[#2D2926]">Solo copiar y enviar</span>
          </div>

          <div className="p-4 bg-[#FDFCFB] rounded-2xl border border-[#E5E1DA] text-xs font-mono text-[#2D2926] whitespace-pre-wrap max-h-60 overflow-y-auto leading-relaxed shadow-inner">
            {messageText}
          </div>
        </div>

        {/* Actions */}
        <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            onClick={handleCopy}
            className={`py-3 px-4 rounded-xl font-medium text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 border transition-all ${
              copied
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-white hover:bg-[#F5EFE6] text-[#2D2926] border-[#E5E1DA]'
            }`}
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-[#C4A484]" />}
            <span>{copied ? '¡Mensaje Copiado!' : 'Copiar Mensaje'}</span>
          </button>

          <button
            onClick={handleOpenWhatsapp}
            className="py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-[10px] uppercase tracking-widest rounded-xl flex items-center justify-center gap-2 shadow-sm transition-all"
          >
            <ExternalLink className="w-4 h-4" />
            <span>Abrir en WhatsApp</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};
