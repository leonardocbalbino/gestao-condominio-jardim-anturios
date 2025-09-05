
import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Button, buttonVariants } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import { Phone, Globe, Smartphone, Trash2, Edit } from 'lucide-react';
import ProviderForm from '@/components/ProviderForm';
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

const ProvidersManager = ({ isAdmin }) => {
  const [providers, setProviders] = useState([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [isAlertOpen, setIsAlertOpen] = useState(false);
  const [providerToDelete, setProviderToDelete] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchProviders = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('providers')
      .select('*')
      .order('name', { ascending: true });

    if (error) {
      toast({ title: "Erro ao buscar prestadores", description: error.message, variant: "destructive" });
    } else {
      setProviders(data);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (supabase) fetchProviders();
  }, [fetchProviders, supabase]);

  const handleEdit = (provider) => {
    setSelectedProvider(provider);
    setIsFormOpen(true);
  };
  
  const handleAddNew = () => {
    setSelectedProvider(null);
    setIsFormOpen(true);
  };

  const handleSave = async (formData) => {
    if (!user) return;
    
    let error;
    if (formData.id) {
      ({ error } = await supabase
        .from('providers')
        .update({ ...formData, user_id: user.id })
        .eq('id', formData.id));
      if (!error) toast({ title: 'Sucesso!', description: 'Prestador atualizado.' });
    } else {
      const { id, ...newProviderData } = formData;
      ({ error } = await supabase
        .from('providers')
        .insert({ ...newProviderData, user_id: user.id, logo_description: newProviderData.logo  }));
      if (!error) toast({ title: 'Sucesso!', description: 'Novo prestador adicionado.' });
    }

    if(error) {
      toast({ title: 'Erro!', description: error.message, variant: 'destructive' });
    } else {
      fetchProviders();
    }
  };

  const handleDelete = (provider) => {
    setProviderToDelete(provider);
    setIsAlertOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (providerToDelete) {
      const { error } = await supabase
        .from('providers')
        .delete()
        .eq('id', providerToDelete.id);

      if (error) {
        toast({ title: 'Erro!', description: error.message, variant: 'destructive' });
      } else {
        toast({ title: 'Sucesso!', description: 'Prestador excluído.' });
        fetchProviders();
      }
    }
    setIsAlertOpen(false);
    setProviderToDelete(null);
  };

  const handleAction = (url, type) => {
    if (!url) {
      toast({
        title: 'Informação não disponível',
        description: 'Este prestador não forneceu esta informação.',
        variant: 'destructive',
      });
      return;
    }
    let fullUrl = url;
    if (type === 'website' && !url.startsWith('http')) {
      fullUrl = `https://${url}`;
    } else if (type === 'phone') {
      fullUrl = `tel:${url.replace(/\D/g, '')}`;
    } else if (type === 'app') {
      toast({
        title: "🚧 Esta funcionalidade não está implementada ainda—mas não se preocupe! Você pode solicitá-la no seu próximo prompt! 🚀"
      });
      return;
    }
    window.open(fullUrl, '_blank');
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
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold gradient-text break-words">Prestadores de Serviço</h2>
          <p className="text-gray-600 break-words">Lista de profissionais e serviços recomendados.</p>
        </div>
        {isAdmin && user && (
          <Button onClick={handleAddNew} className="admin-gradient text-white self-start sm:self-center">
            Adicionar Prestador
          </Button>
        )}
      </div>

      {loading ? (
        <p>Carregando prestadores...</p>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {providers.map((provider, index) => (
            <motion.div
              key={provider.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="glass-effect p-6 h-full flex flex-col justify-between">
                <div>
                  <div className="flex items-start space-x-4 mb-4">
                    <div className="w-16 h-16 rounded-lg bg-gray-200 flex-shrink-0">
                      <img  className="w-full h-full object-cover rounded-lg" alt={`Logo de ${provider.name}`} src="https://images.unsplash.com/photo-1485531865381-286666aa80a9" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-lg text-gray-800 break-words">{provider.name}</h3>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 mb-4 min-h-[40px] break-words">{provider.description}</p>
                </div>

                <div className="mt-auto">
                  <div className="flex flex-wrap gap-2 mb-4">
                    <Button size="sm" variant="outline" onClick={() => handleAction(provider.contact, 'phone')}><Phone className="w-4 h-4 mr-2" /> {provider.contact}</Button>
                    {provider.website && <Button size="sm" variant="outline" onClick={() => handleAction(provider.website, 'website')}><Globe className="w-4 h-4 mr-2" /> Site</Button>}
                    {provider.app_name && <Button size="sm" variant="outline" onClick={() => handleAction(provider.app_name, 'app')}><Smartphone className="w-4 h-4 mr-2" /> App</Button>}
                  </div>

                  {isAdmin && user && (
                    <div className="flex items-center space-x-2 border-t pt-4 mt-4">
                      <Button onClick={() => handleEdit(provider)} variant="outline" size="sm" className="w-full"><Edit className="w-4 h-4 mr-2"/> Editar</Button>
                      <Button onClick={() => handleDelete(provider)} variant="destructive" size="sm" className="w-full"><Trash2 className="w-4 h-4 mr-2"/> Excluir</Button>
                    </div>
                  )}
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      <ProviderForm 
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        provider={selectedProvider}
        onSave={handleSave}
      />

      <AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
            <AlertDialogDescription>
              Essa ação não pode ser desfeita. Isso excluirá permanentemente o prestador "{providerToDelete?.name}".
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm} className={buttonVariants({ variant: 'destructive' })}>Excluir</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default ProvidersManager;
