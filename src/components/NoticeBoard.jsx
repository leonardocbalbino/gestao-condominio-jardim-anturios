
import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from '@/components/ui/use-toast';
import { Megaphone, Plus, Trash2 } from 'lucide-react';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { buttonVariants } from './ui/button';

const NoticeBoard = ({ isAdmin }) => {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isAlertOpen, setIsAlertOpen] = useState(false);
  const [announcementToDelete, setAnnouncementToDelete] = useState(null);
  const [newAnnouncement, setNewAnnouncement] = useState({ title: '', content: '' });
  const { user } = useAuth();

  const fetchAnnouncements = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('announcements')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      toast({ title: "Erro ao buscar avisos", description: error.message, variant: "destructive" });
    } else {
      setAnnouncements(data);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchAnnouncements();
  }, [fetchAnnouncements]);

  const handleOpenForm = () => {
    setNewAnnouncement({ title: '', content: '' });
    setIsFormOpen(true);
  };
  
  const handleSave = async (e) => {
    e.preventDefault();
    if (!user || !newAnnouncement.title || !newAnnouncement.content) {
      return toast({ title: "Campos obrigatórios", description: "Por favor, preencha o título e o conteúdo do aviso.", variant: "destructive" });
    }

    const { error } = await supabase
      .from('announcements')
      .insert({
        title: newAnnouncement.title,
        content: newAnnouncement.content,
        author_email: user.email,
        user_id: user.id
      });
    
    if (error) {
      toast({ title: "Erro ao salvar aviso", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Sucesso!", description: "Aviso publicado no mural." });
      setIsFormOpen(false);
      fetchAnnouncements();
    }
  };

  const handleDelete = (announcement) => {
    setAnnouncementToDelete(announcement);
    setIsAlertOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (announcementToDelete) {
      const { error } = await supabase
        .from('announcements')
        .delete()
        .eq('id', announcementToDelete.id);

      if (error) {
        toast({ title: "Erro ao excluir", description: error.message, variant: "destructive" });
      } else {
        toast({ title: "Aviso excluído", description: "O aviso foi removido do mural." });
        fetchAnnouncements();
      }
      setAnnouncementToDelete(null);
    }
    setIsAlertOpen(false);
  };
  
  const formatDate = (dateString) => new Date(dateString).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold gradient-text break-words">Mural de Avisos</h2>
          <p className="text-gray-600 break-words">Fique por dentro das últimas novidades e comunicados do condomínio.</p>
        </div>
        {isAdmin && user && (
          <Button onClick={handleOpenForm} className="admin-gradient text-white self-start sm:self-center">
            <Plus className="w-4 h-4 mr-2" />
            Novo Aviso
          </Button>
        )}
      </div>

      {loading ? (
        <p>Carregando avisos...</p>
      ) : announcements.length === 0 ? (
        <Card className="p-12 text-center">
          <Megaphone className="w-16 h-16 mx-auto mb-4 text-gray-400" />
          <h3 className="text-xl font-semibold text-gray-600 mb-2 break-words">Nenhum aviso por enquanto</h3>
          <p className="text-gray-500 break-words">O mural está vazio. Volte em breve!</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {announcements.map((announcement, index) => (
            <motion.div
              key={announcement.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="glass-effect">
                <CardHeader className="flex flex-row justify-between items-start">
                  <div>
                    <CardTitle className="gradient-text">{announcement.title}</CardTitle>
                    <p className="text-sm text-gray-500 mt-1">
                      Publicado por {announcement.author_email} em {formatDate(announcement.created_at)}
                    </p>
                  </div>
                  {isAdmin && user && (
                    <Button onClick={() => handleDelete(announcement)} variant="ghost" size="sm" className="text-red-500 hover:bg-red-100 hover:text-red-600">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700 whitespace-pre-wrap">{announcement.content}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
      
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Novo Comunicado</DialogTitle>
            <DialogDescription>Crie um novo aviso para ser exibido no mural para todos os moradores.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
             <div>
                <Label htmlFor="title">Título</Label>
                <Input id="title" value={newAnnouncement.title} onChange={(e) => setNewAnnouncement({...newAnnouncement, title: e.target.value})} placeholder="Ex: Manutenção da Piscina" />
             </div>
              <div>
                <Label htmlFor="content">Conteúdo</Label>
                <Textarea id="content" value={newAnnouncement.content} onChange={(e) => setNewAnnouncement({...newAnnouncement, content: e.target.value})} placeholder="Descreva o comunicado em detalhes..." className="min-h-[150px]" />
              </div>
              <DialogFooter>
                <Button type="submit" className="admin-gradient text-white">Publicar Aviso</Button>
              </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      
      <AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
            <AlertDialogDescription>Esta ação não pode ser desfeita e excluirá o aviso permanentemente.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm} className={buttonVariants({ variant: "destructive" })}>Excluir</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

    </div>
  );
};

export default NoticeBoard;
