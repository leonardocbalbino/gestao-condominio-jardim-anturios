
import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from '@/components/ui/use-toast';
import { Lightbulb, AlertTriangle, Wrench, MessageCircle, Clock, CheckCircle, XCircle } from 'lucide-react';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/SupabaseAuthContext';

const SuggestionsManager = ({ isAdmin }) => {
  const [suggestions, setSuggestions] = useState([]);
  const [newSuggestion, setNewSuggestion] = useState('');
  const [suggestionType, setSuggestionType] = useState('suggestion');
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchSuggestions = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('suggestions')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      toast({ title: "Erro ao buscar sugestões", description: error.message, variant: "destructive" });
    } else {
      setSuggestions(data);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (supabase) fetchSuggestions();
  }, [fetchSuggestions, supabase]);

  const handleSubmitSuggestion = async (e) => {
    e.preventDefault();
    if (!newSuggestion.trim()) return;

    const author = user ? user.email : 'Morador Anônimo';

    const { error } = await supabase
      .from('suggestions')
      .insert({
        text: newSuggestion,
        type: suggestionType,
        author: author,
        user_id: user ? user.id : null
      });

    if (error) {
      toast({ title: "Erro ao enviar", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Enviado com sucesso!", description: `Sua ${getTypeLabel(suggestionType).toLowerCase()} foi registrada.` });
      setNewSuggestion('');
      setSuggestionType('suggestion');
      fetchSuggestions();
    }
  };

  const updateSuggestionStatus = async (id, status) => {
    const { error } = await supabase
      .from('suggestions')
      .update({ status })
      .eq('id', id);

    if (error) {
      toast({ title: "Erro ao atualizar", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Status atualizado", description: `A sugestão foi marcada como ${getStatusLabel(status).toLowerCase()}.` });
      fetchSuggestions();
    }
  };

  const getTypeLabel = (type) => {
    const types = { suggestion: 'Sugestão', complaint: 'Reclamação', improvement: 'Melhoria', communication: 'Comunicação' };
    return types[type] || 'Sugestão';
  };

  const getTypeIcon = (type) => {
    const icons = { suggestion: Lightbulb, complaint: AlertTriangle, improvement: Wrench, communication: MessageCircle };
    const Icon = icons[type] || Lightbulb;
    return <Icon className="w-5 h-5 flex-shrink-0" />;
  };

  const getTypeColor = (type) => {
    const colors = { suggestion: 'bg-blue-100 text-blue-700', complaint: 'bg-red-100 text-red-700', improvement: 'bg-green-100 text-green-700', communication: 'bg-purple-100 text-purple-700' };
    return colors[type] || 'bg-blue-100 text-blue-700';
  };

  const getStatusLabel = (status) => {
    const statuses = { pending: 'Pendente', approved: 'Aprovada', rejected: 'Rejeitada', implemented: 'Implementada' };
    return statuses[status] || 'Pendente';
  };

  const getStatusIcon = (status) => {
    const icons = { pending: Clock, approved: CheckCircle, rejected: XCircle, implemented: CheckCircle };
    const Icon = icons[status] || Clock;
    return <Icon className="w-4 h-4 flex-shrink-0" />;
  };

  const getStatusColor = (status) => {
    const colors = { pending: 'bg-yellow-100 text-yellow-700', approved: 'bg-green-100 text-green-700', rejected: 'bg-red-100 text-red-700', implemented: 'bg-blue-100 text-blue-700' };
    return colors[status] || 'bg-yellow-100 text-yellow-700';
  };

  const formatDate = (dateString) => new Date(dateString).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });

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
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-2 sm:space-y-0">
        <div>
          <h2 className="text-2xl font-bold gradient-text break-words">
            {isAdmin ? 'Gerenciar Sugestões' : 'Sugestões e Reclamações'}
          </h2>
          <p className="text-gray-600 break-words">
            {isAdmin ? 'Analise e responda às contribuições dos moradores' : 'Contribua para melhorar nosso condomínio'}
          </p>
        </div>
      </div>

      <Card className="glass-effect p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center break-words">
          <Lightbulb className="w-5 h-5 mr-2 flex-shrink-0" />
          {isAdmin ? 'Adicionar Registro' : 'Enviar Contribuição'}
        </h3>
        <form onSubmit={handleSubmitSuggestion} className="space-y-4">
          <Select value={suggestionType} onValueChange={setSuggestionType}>
            <SelectTrigger><SelectValue placeholder="Selecione o tipo" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="suggestion">Sugestão</SelectItem>
              <SelectItem value="complaint">Reclamação</SelectItem>
              <SelectItem value="improvement">Melhoria</SelectItem>
              <SelectItem value="communication">Comunicação</SelectItem>
            </SelectContent>
          </Select>
          <Textarea
            placeholder="Descreva sua sugestão, reclamação ou ideia de melhoria..."
            value={newSuggestion}
            onChange={(e) => setNewSuggestion(e.target.value)}
            className="min-h-[120px]"
          />
          <Button type="submit" className="admin-gradient text-white break-words">
            {getTypeIcon(suggestionType)}
            <span className="ml-2">Enviar {getTypeLabel(suggestionType)}</span>
          </Button>
        </form>
      </Card>

      {loading ? (
        <p>Carregando sugestões...</p>
      ) : suggestions.length === 0 ? (
        <Card className="p-12 text-center">
          <Lightbulb className="w-16 h-16 mx-auto mb-4 text-gray-400" />
          <h3 className="text-xl font-semibold text-gray-600 mb-2 break-words">Nenhuma contribuição ainda</h3>
          <p className="text-gray-500 break-words">{isAdmin ? 'Aguarde as contribuições dos moradores' : 'Seja o primeiro a contribuir!'}</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {suggestions.map((suggestion) => (
            <motion.div key={suggestion.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-effect p-6 rounded-lg">
              <div className="flex items-start justify-between mb-4 flex-wrap">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2 mb-2 flex-wrap">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium flex items-center ${getTypeColor(suggestion.type)} mb-2 sm:mb-0 break-words`}>
                      {getTypeIcon(suggestion.type)}<span className="ml-1">{getTypeLabel(suggestion.type)}</span>
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs flex items-center ${getStatusColor(suggestion.status)} mb-2 sm:mb-0 break-words`}>
                      {getStatusIcon(suggestion.status)}<span className="ml-1">{getStatusLabel(suggestion.status)}</span>
                    </span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-2 mb-3">
                    <span className="font-semibold text-gray-800 break-words">{suggestion.author}</span>
                    <span className="text-sm text-gray-500 break-words">{formatDate(suggestion.created_at)}</span>
                  </div>
                  <p className="text-gray-700 break-words">{suggestion.text}</p>
                </div>
              </div>

              {isAdmin && user && suggestion.status === 'pending' && (
                <div className="flex flex-wrap gap-2 mt-4">
                  <Button onClick={() => updateSuggestionStatus(suggestion.id, 'approved')} size="sm" className="bg-green-600 hover:bg-green-700 text-white break-words"><CheckCircle className="w-4 h-4 mr-1 flex-shrink-0" />Aprovar</Button>
                  <Button onClick={() => updateSuggestionStatus(suggestion.id, 'rejected')} size="sm" variant="outline" className="text-red-600 hover:text-red-700 break-words"><XCircle className="w-4 h-4 mr-1 flex-shrink-0" />Rejeitar</Button>
                  <Button onClick={() => updateSuggestionStatus(suggestion.id, 'implemented')} size="sm" className="bg-blue-600 hover:bg-blue-700 text-white break-words"><CheckCircle className="w-4 h-4 mr-1 flex-shrink-0" />Implementar</Button>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SuggestionsManager;
