
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { ArrowLeft, FileText, MessageSquare, Lightbulb, Phone, Clock, Wrench, Megaphone } from 'lucide-react';
import FileManager from '@/components/FileManager';
import QAManager from '@/components/QAManager';
import SuggestionsManager from '@/components/SuggestionsManager';
import CommunicationCenter from '@/components/CommunicationCenter';
import Schedules from '@/components/Schedules';
import ProvidersManager from '@/components/ProvidersManager';
import NoticeBoard from '@/components/NoticeBoard';

const ResidentPortal = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState('noticeboard');
  
  const tabs = [
    { value: 'noticeboard', label: 'Avisos', icon: Megaphone },
    { value: 'files', label: 'Documentos', icon: FileText },
    { value: 'qa', label: 'Perguntas', icon: MessageSquare },
    { value: 'suggestions', label: 'Sugestões', icon: Lightbulb },
    { value: 'schedules', label: 'Horários', icon: Clock },
    { value: 'providers', label: 'Prestadores', icon: Wrench },
    { value: 'communication', label: 'Contato', icon: Phone }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <header className="glass-effect border-b border-white/30 p-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={onBack}
              className="mr-2 flex-shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div className="resident-gradient p-2 rounded-lg flex-shrink-0">
              <FileText className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold gradient-text break-words">Portal do Morador</h1>
              <p className="text-gray-600 text-sm md:text-base break-words">Serviços do condomínio</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-2 sm:p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-effect rounded-2xl p-2 sm:p-6 shadow-xl"
        >
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-3 sm:grid-cols-4 md:grid-cols-7 mb-6 h-auto">
              {tabs.map(tab => (
                <TabsTrigger key={tab.value} value={tab.value} className="flex-col sm:flex-row h-14 sm:h-auto items-center space-x-0 sm:space-x-2 text-wrap">
                  <tab.icon className="w-4 h-4 mb-1 sm:mb-0" />
                  <span>{tab.label}</span>
                </TabsTrigger>
              ))}
            </TabsList>

            <TabsContent value="noticeboard">
              <NoticeBoard isAdmin={false} />
            </TabsContent>

            <TabsContent value="files">
              <FileManager isAdmin={false} />
            </TabsContent>

            <TabsContent value="qa">
              <QAManager isAdmin={false} />
            </TabsContent>

            <TabsContent value="suggestions">
              <SuggestionsManager isAdmin={false} />
            </TabsContent>

            <TabsContent value="schedules">
              <Schedules isAdmin={false} />
            </TabsContent>
            
            <TabsContent value="providers">
              <ProvidersManager isAdmin={false} />
            </TabsContent>

            <TabsContent value="communication">
              <CommunicationCenter isAdmin={false} />
            </TabsContent>
          </Tabs>
        </motion.div>
      </main>
    </div>
  );
};

export default ResidentPortal;
