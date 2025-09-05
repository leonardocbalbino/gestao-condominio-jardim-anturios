import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { toast } from '@/components/ui/use-toast';
import { Upload, Download, Trash2, FileText, Calendar, User } from 'lucide-react';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/SupabaseAuthContext';

const FileManager = ({ isAdmin }) => {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchFiles = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('files')
      .select('*')
      .order('upload_date', { ascending: false });

    if (error) {
      toast({ title: "Erro ao buscar arquivos", description: error.message, variant: "destructive" });
    } else {
      setFiles(data);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if(supabase) fetchFiles();
  }, [fetchFiles, supabase]);

  const sanitizeFilename = (filename) => {
    return filename.replace(/[^a-zA-Z0-9.\-_]/g, '_');
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file || !user) return;

    const sanitizedName = sanitizeFilename(file.name);
    const fileName = `${user.id}/${Date.now()}-${sanitizedName}`;
    
    const { error: uploadError } = await supabase.storage
      .from('condominium-files')
      .upload(fileName, file);

    if (uploadError) {
      toast({ title: "Erro no upload", description: uploadError.message, variant: "destructive" });
      return;
    }

    const { error: insertError } = await supabase
      .from('files')
      .insert({
        name: file.name,
        size: file.size,
        type: file.type,
        uploaded_by: user.email,
        storage_path: fileName,
        user_id: user.id
      });

    if (insertError) {
      toast({ title: "Erro ao salvar informações", description: insertError.message, variant: "destructive" });
    } else {
      toast({ title: "Arquivo enviado!", description: `${file.name} foi adicionado.` });
      fetchFiles();
    }
    event.target.value = '';
  };

  const handleFileDelete = async (fileToDelete) => {
    const { error: storageError } = await supabase.storage
      .from('condominium-files')
      .remove([fileToDelete.storage_path]);
    
    if (storageError) {
        toast({ title: "Erro ao remover do armazenamento", description: storageError.message, variant: "destructive" });
        return;
    }

    const { error: dbError } = await supabase
        .from('files')
        .delete()
        .eq('id', fileToDelete.id);
    
    if (dbError) {
        toast({ title: "Erro ao deletar do banco", description: dbError.message, variant: "destructive" });
    } else {
        toast({ title: "Arquivo removido", description: "O arquivo foi excluído." });
        fetchFiles();
    }
  };

  const handleFileDownload = async (fileToDownload) => {
    const { data, error } = await supabase.storage
      .from('condominium-files')
      .download(fileToDownload.storage_path);

    if (error) {
        toast({ title: "Erro no download", description: error.message, variant: "destructive" });
        return;
    }

    const blob = new Blob([data]);
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileToDownload.name;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };


  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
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
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div>
          <h2 className="text-2xl font-bold gradient-text break-words">
            {isAdmin ? 'Gerenciar Arquivos' : 'Documentos do Condomínio'}
          </h2>
          <p className="text-gray-600 break-words">
            {isAdmin ? 'Faça upload e gerencie os documentos' : 'Acesse os documentos disponibilizados'}
          </p>
        </div>

        {isAdmin && (
          <div className="relative self-end sm:self-center flex-shrink-0">
            <Input
              type="file"
              onChange={handleFileUpload}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.txt"
              disabled={!user}
            />
            <Button className="admin-gradient text-white w-full" disabled={!user}>
              <Upload className="w-4 h-4 mr-2" />
              Enviar Arquivo
            </Button>
          </div>
        )}
      </div>

      {loading ? (
        <p>Carregando arquivos...</p>
      ) : files.length === 0 ? (
        <Card className="p-12 text-center">
          <FileText className="w-16 h-16 mx-auto mb-4 text-gray-400" />
          <h3 className="text-xl font-semibold text-gray-600 mb-2 break-words">
            Nenhum documento disponível
          </h3>
          <p className="text-gray-500 break-words">
            {isAdmin ? 'Faça upload do primeiro documento' : 'Aguarde o síndico disponibilizar documentos'}
          </p>
        </Card>
      ) : (
        <div className="grid gap-4">
          {files.map((file) => (
            <motion.div
              key={file.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-effect p-4 rounded-lg card-hover"
            >
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between">
                <div className="flex items-center space-x-4 mb-4 sm:mb-0 flex-1 min-w-0">
                  <div className="resident-gradient p-3 rounded-lg hidden sm:block flex-shrink-0">
                    <FileText className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-800 break-words" title={file.name}>{file.name}</h3>
                    <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-4 text-sm text-gray-600 break-words">
                      <span className="flex items-center mt-1 sm:mt-0 flex-shrink-0">
                        <Calendar className="w-4 h-4 mr-1" />
                        {formatDate(file.upload_date)}
                      </span>
                      <span className='mt-1 sm:mt-0 flex-shrink-0'>{formatFileSize(file.size)}</span>
                      <span className="flex items-center mt-1 sm:mt-0 flex-shrink-0">
                        <User className="w-4 h-4 mr-1" />
                        {file.uploaded_by}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2 self-end sm:self-center flex-shrink-0">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleFileDownload(file)}
                  >
                    <Download className="w-4 h-4" />
                  </Button>
                  
                  {isAdmin && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleFileDelete(file)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FileManager;
