import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { toast } from '@/components/ui/use-toast';
import { Phone, Mail, MessageCircle, Clock, MapPin, AlertCircle, Edit, Save } from 'lucide-react';
import { supabase } from '@/lib/customSupabaseClient';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { useAuth } from '@/contexts/SupabaseAuthContext';

const CommunicationCenter = ({ isAdmin }) => {
  const [info, setInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({});
  const { user } = useAuth();

  const fetchContactInfo = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('condo_info')
      .select('*')
      .eq('id', 1)
      .single();

    if (error) {
      toast({ title: "Erro ao buscar informações", description: error.message, variant: "destructive" });
    } else {
      setInfo(data);
      setEditData(data || {});
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchContactInfo();
  }, [fetchContactInfo]);
  
  const handleContact = (type, value) => {
    if(!value) return toast({ title: "Informação não disponível", variant: "destructive" });
    switch (type) {
      case 'phone':
        window.open(`tel:${value.replace(/\D/g, '')}`);
        break;
      case 'email':
        window.open(`mailto:${value}`);
        break;
      case 'whatsapp':
        window.open(`https://wa.me/55${value.replace(/\D/g, '')}`);
        break;
      default:
        toast({
          title: "🚧 Esta funcionalidade não está implementada ainda—mas não se preocupe! Você pode solicitá-la no seu próximo prompt! 🚀"
        });
    }
  };

  const handleEditChange = (e) => {
    setEditData({ ...editData, [e.target.name]: e.target.value });
  }

  const handleSave = async () => {
    if(!user) return;
    const { error } = await supabase
      .from('condo_info')
      .update(editData)
      .eq('id', 1);

    if (error) {
      toast({ title: "Erro ao salvar", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Sucesso!", description: "Informações de contato atualizadas." });
      setIsEditing(false);
      fetchContactInfo();
    }
  };

  const contactItems = info ? [
    { name: 'syndic_phone', label: 'Telefone do Síndico', value: info.syndic_phone, icon: Phone, type: 'phone' },
    { name: 'syndic_email', label: 'E-mail do Condomínio', value: info.syndic_email, icon: Mail, type: 'email' },
    { name: 'whatsapp', label: 'WhatsApp', value: info.whatsapp, icon: MessageCircle, type: 'whatsapp' },
    { name: 'emergency_numbers', label: 'Emergências', value: info.emergency_numbers, icon: AlertCircle, type: 'emergency' },
  ] : [];

  if (loading) {
    return <p>Carregando informações de contato...</p>;
  }
  
  if (!info) {
    return <p>Não foi possível carregar as informações de contato.</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold gradient-text break-words">
            Canais de Comunicação
          </h2>
          <p className="text-gray-600 break-words">
            Entre em contato conosco
          </p>
        </div>
        {isAdmin && user && (
           <Button onClick={() => isEditing ? handleSave() : setIsEditing(true)} variant="outline">
              {isEditing ? <><Save className="w-4 h-4 mr-2" />Salvar Tudo</> : <><Edit className="w-4 h-4 mr-2" />Editar</>}
            </Button>
        )}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {contactItems.map((contact, index) => (
          <motion.div
            key={contact.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className={`glass-effect p-6 ${!isEditing && 'card-hover cursor-pointer'}`} onClick={() => !isEditing && handleContact(contact.type, contact.value)}>
              <div className="flex items-center space-x-4">
                <div className={`p-3 rounded-lg ${contact.type === 'emergency' ? 'bg-red-500' : 'resident-gradient'} flex-shrink-0`}>
                  <contact.icon className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <Label htmlFor={contact.name} className="font-semibold text-gray-800 break-words">{contact.label}</Label>
                  {isEditing ? (
                    <Input id={contact.name} name={contact.name} value={editData[contact.name] || ''} onChange={handleEditChange} className="mt-1" />
                  ) : (
                    <p className="text-lg font-mono text-blue-600 break-words">{contact.value || "Não informado"}</p>
                  )}
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      <Card className="glass-effect p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center break-words">
          <Clock className="w-5 h-5 mr-2 flex-shrink-0" />
          Horário de Atendimento
        </h3>
        <div className="space-y-3">
          {info.office_hours && info.office_hours.map((schedule, index) => (
            <div key={index} className="flex flex-wrap justify-between items-center py-2 border-b border-gray-200 last:border-b-0">
              <span className="font-medium text-gray-700 break-words">{schedule.day}</span>
              <span className="text-gray-600 break-words">{schedule.hours}</span>
            </div>
          ))}
        </div>
      </Card>

      <Card className="glass-effect p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center break-words">
          <MapPin className="w-5 h-5 mr-2 flex-shrink-0" />
          Localização da Administração
        </h3>
        {isEditing ? (
          <div className="space-y-4">
             <div>
                <Label htmlFor="office_address">Endereço</Label>
                <Input id="office_address" name="office_address" value={editData.office_address || ''} onChange={handleEditChange} />
              </div>
               <div>
                <Label htmlFor="office_neighborhood">Bairro</Label>
                <Input id="office_neighborhood" name="office_neighborhood" value={editData.office_neighborhood || ''} onChange={handleEditChange} />
              </div>
               <div>
                <Label htmlFor="office_cep">CEP</Label>
                <Input id="office_cep" name="office_cep" value={editData.office_cep || ''} onChange={handleEditChange} />
              </div>
          </div>
        ) : (
          <div className="space-y-2">
            <p className="text-gray-700 break-words"><strong>Endereço:</strong> {info.office_address || "Não informado"}</p>
            <p className="text-gray-700 break-words"><strong>Bairro:</strong> {info.office_neighborhood || "Não informado"}</p>
            <p className="text-gray-700 break-words"><strong>CEP:</strong> {info.office_cep || "Não informado"}</p>
          </div>
        )}
        <Button className="mt-4 resident-gradient text-white" onClick={() => toast({ title: "🚧 Função em breve!", description: "O mapa será integrado em breve." })}>
          <MapPin className="w-4 h-4 mr-2" />
          Ver no Mapa
        </Button>
      </Card>
    </div>
  );
};

export default CommunicationCenter;