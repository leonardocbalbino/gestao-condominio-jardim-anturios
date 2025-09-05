
import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { toast } from '@/components/ui/use-toast';
import { Hammer, Truck, Waves, Sun, Moon, Trash2 } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import ScheduleForm from '@/components/ScheduleForm';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/SupabaseAuthContext';

const iconMap = { Hammer, Truck, Waves, Sun, Moon };

const Schedules = ({ isAdmin }) => {
  const [schedules, setSchedules] = useState([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState(null);
  const [isAlertOpen, setIsAlertOpen] = useState(false);
  const [scheduleToDelete, setScheduleToDelete] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchSchedules = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('schedules')
      .select('*')
      .order('id', { ascending: true });

    if (error) {
      toast({ title: "Erro ao buscar horários", description: error.message, variant: "destructive" });
    } else {
      setSchedules(data);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (supabase) fetchSchedules();
  }, [fetchSchedules, supabase]);

  const handleEdit = (schedule) => {
    setSelectedSchedule(schedule);
    setIsFormOpen(true);
  };

  const handleAddNew = () => {
    setSelectedSchedule(null);
    setIsFormOpen(true);
  };

  const handleSave = async (formData) => {
    if (!user) return;

    let error;
    if (formData.id) {
      ({ error } = await supabase
        .from('schedules')
        .update({ ...formData, user_id: user.id })
        .eq('id', formData.id));
      if (!error) toast({ title: "Sucesso!", description: "Horário atualizado." });
    } else {
      const { id, ...newScheduleData } = formData;
      ({ error } = await supabase
        .from('schedules')
        .insert({ ...newScheduleData, user_id: user.id }));
      if (!error) toast({ title: "Sucesso!", description: "Novo horário adicionado." });
    }

    if (error) {
      toast({ title: "Erro ao salvar", description: error.message, variant: "destructive" });
    } else {
      fetchSchedules();
    }
  };

  const handleDelete = (schedule) => {
    setScheduleToDelete(schedule);
    setIsAlertOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (scheduleToDelete) {
      const { error } = await supabase
        .from('schedules')
        .delete()
        .eq('id', scheduleToDelete.id);

      if (error) {
        toast({ title: "Erro ao excluir", description: error.message, variant: "destructive" });
      } else {
        toast({ title: "Sucesso!", description: "Horário excluído." });
        fetchSchedules();
      }
      setScheduleToDelete(null);
    }
    setIsAlertOpen(false);
  };

  const ScheduleIcon = ({ iconName }) => {
    const IconComponent = iconMap[iconName];
    if (!IconComponent) return null;
    return <IconComponent className="w-6 h-6" />;
  };

  if (!supabase) {
    return (
        <Card className="p-12 text-center">
          <h3 className="text-xl font-semibold text-gray-600 mb-2 break-words">
            Conexão com o Banco de Dados não configurada.
          </h3>
          <p className="text-gray-500 break-words">
            Por favor, conecte a integração do Supabase para continuar.
          </p>
        </Card>
      );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold gradient-text break-words">Horários do Condomínio</h2>
          <p className="text-gray-600 break-words">Consulte as regras e horários de utilização dos espaços e serviços.</p>
        </div>
      </div>

      {loading ? (
        <p>Carregando horários...</p>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {schedules.map((item, index) => (
            <motion.div key={item.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }}>
              <Card className="glass-effect p-6 h-full flex flex-col">
                <div className="flex items-center space-x-4 mb-4">
                  <div className={`p-3 rounded-lg ${item.color} flex-shrink-0`}>
                    <ScheduleIcon iconName={item.icon_name} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg text-gray-800 break-words">{item.title}</h3>
                  </div>
                </div>
                <div className="flex-grow">
                  <p className="text-blue-600 font-mono text-lg mb-3 break-words">{item.schedule}</p>
                  <p className="text-sm text-gray-600 break-words">{item.details}</p>
                </div>
                {isAdmin && user && (
                  <div className="flex items-center space-x-2 mt-4 self-start">
                    <Button onClick={() => handleEdit(item)} variant="outline" size="sm">Editar</Button>
                    <Button onClick={() => handleDelete(item)} variant="destructive" size="sm"><Trash2 className="w-4 h-4" /></Button>
                  </div>
                )}
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {isAdmin && user && (
        <Card className="glass-effect p-6">
          <h3 className="text-lg font-semibold mb-4 break-words">Ferramentas do Administrador</h3>
          <Button onClick={handleAddNew} className="admin-gradient text-white">Adicionar Novo Horário</Button>
        </Card>
      )}

      <ScheduleForm isOpen={isFormOpen} onOpenChange={setIsFormOpen} schedule={selectedSchedule} onSave={handleSave} />

      <AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
            <AlertDialogDescription>Essa ação não pode ser desfeita. Isso excluirá permanentemente o horário "{scheduleToDelete?.title}".</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setScheduleToDelete(null)}>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm} className={buttonVariants({ variant: "destructive" })}>Excluir</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Schedules;
