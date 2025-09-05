
import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { toast } from '@/components/ui/use-toast';
import { MessageSquare, Plus, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/SupabaseAuthContext';

const QAManager = ({ isAdmin }) => {
  const [questions, setQuestions] = useState([]);
  const [newQuestion, setNewQuestion] = useState('');
  const [newAnswer, setNewAnswer] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchQuestions = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('questions')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      toast({ title: "Erro ao buscar FAQ", description: error.message, variant: "destructive" });
    } else {
      setQuestions(data);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if(supabase) fetchQuestions();
  }, [fetchQuestions, supabase]);

  const handleSubmitFAQ = async (e) => {
    e.preventDefault();
    if (!newQuestion.trim() || !newAnswer.trim() || !user) {
      toast({
        title: "Campos obrigatórios",
        description: "Por favor, preencha a pergunta e a resposta.",
        variant: "destructive",
      });
      return;
    }

    const { error } = await supabase
      .from('questions')
      .insert({
        question: newQuestion,
        answer: newAnswer,
        author: user.email,
        user_id: user.id
      });
    
    if (error) {
      toast({ title: "Erro ao adicionar FAQ", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "FAQ adicionado!", description: "A nova pergunta foi adicionada." });
      setNewQuestion('');
      setNewAnswer('');
      fetchQuestions();
    }
  };

  const handleDeleteFAQ = async (id) => {
    const { error } = await supabase
      .from('questions')
      .delete()
      .eq('id', id);

    if (error) {
      toast({ title: "Erro ao excluir FAQ", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "FAQ removido", description: "A entrada foi excluída." });
      fetchQuestions();
    }
  };
  
  const filteredQuestions = questions.filter(faq => {
    const questionMatch = faq.question && faq.question.toLowerCase().includes(searchTerm.toLowerCase());
    const answerMatch = faq.answer && faq.answer.toLowerCase().includes(searchTerm.toLowerCase());
    return questionMatch || answerMatch;
  });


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
          <h2 className="text-2xl font-bold gradient-text break-words">
            {isAdmin ? 'Gerenciar FAQ' : 'Perguntas Frequentes'}
          </h2>
          <p className="text-gray-600 break-words">
            {isAdmin ? 'Adicione e edite as perguntas e respostas do FAQ' : 'Tire suas dúvidas sobre o condomínio'}
          </p>
        </div>
      </div>

      {isAdmin && user && (
        <Card className="glass-effect p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center break-words">
            <Plus className="w-5 h-5 mr-2 flex-shrink-0" />
            Adicionar Nova FAQ
          </h3>
          <form onSubmit={handleSubmitFAQ} className="space-y-4">
            <div>
              <label htmlFor="faq-question" className="block text-sm font-medium text-gray-700 mb-1 break-words">Pergunta</label>
              <Textarea
                id="faq-question"
                placeholder="Digite a pergunta frequente aqui..."
                value={newQuestion}
                onChange={(e) => setNewQuestion(e.target.value)}
                className="min-h-[80px]"
              />
            </div>
            <div>
              <label htmlFor="faq-answer" className="block text-sm font-medium text-gray-700 mb-1 break-words">Resposta</label>
              <Textarea
                id="faq-answer"
                placeholder="Digite a resposta para a pergunta..."
                value={newAnswer}
                onChange={(e) => setNewAnswer(e.target.value)}
                className="min-h-[120px]"
              />
            </div>
            <Button type="submit" className="admin-gradient text-white break-words">
              <MessageSquare className="w-4 h-4 mr-2 flex-shrink-0" />
              Adicionar FAQ
            </Button>
          </form>
        </Card>
      )}

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
        <Input
          type="text"
          placeholder="Buscar por pergunta ou resposta..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10"
        />
      </div>

      {loading ? (
        <p>Carregando FAQ...</p>
      ) : filteredQuestions.length === 0 ? (
        <Card className="p-12 text-center">
          <MessageSquare className="w-16 h-16 mx-auto mb-4 text-gray-400" />
          <h3 className="text-xl font-semibold text-gray-600 mb-2 break-words">
            {searchTerm ? 'Nenhum resultado encontrado' : 'Nenhuma pergunta frequente ainda'}
          </h3>
          <p className="text-gray-500 break-words">
            {searchTerm ? 'Tente uma busca diferente.' : (isAdmin ? 'Adicione a primeira pergunta frequente para os moradores' : 'Nenhuma pergunta frequente foi adicionada pelo síndico.')}
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredQuestions.map((faq) => (
            <motion.div
              key={faq.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-effect rounded-lg p-6"
            >
              <p className="font-bold text-lg text-gray-800 break-words">{faq.question}</p>
              <p className="text-gray-700 mt-2 break-words">{faq.answer}</p>
              {isAdmin && user && (
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleDeleteFAQ(faq.id)}
                  className="mt-4"
                >
                  Excluir FAQ
                </Button>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default QAManager;
