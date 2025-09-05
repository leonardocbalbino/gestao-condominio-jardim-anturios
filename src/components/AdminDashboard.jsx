
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { LogOut, Upload, MessageSquare, Users, FileText, Settings, Clock, Wrench, Megaphone } from 'lucide-react';
import FileManager from '@/components/FileManager';
import QAManager from '@/components/QAManager';
import SuggestionsManager from '@/components/SuggestionsManager';
import CommunicationCenter from '@/components/CommunicationCenter';
import Schedules from '@/components/Schedules';
import ProvidersManager from '@/components/ProvidersManager';
import NoticeBoard from '@/components/NoticeBoard';

const AdminDashboard = ({ onLogout }) => {
  const [activeTab, setActiveTab] = useState('files');

  const tabs = [
    { value: 'files', label: 'Arquivos', icon: FileText },
    { value: 'qa', label: 'FAQ', icon: MessageSquare },
    { value: 'suggestions', label: 'Sugestões', icon: Users },
    { value: 'schedules', label: 'Horários', icon: Clock },
    { value: 'providers', label: 'Prestadores', icon: Wrench },
    { value: 'communication', label: 'Comunicação', icon: Upload },
    { value: 'noticeboard', label: 'Avisos', icon: Megaphone }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <header className="glass-effect border-b border-white/30 p-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="admin-gradient p-2 rounded-lg">
              <Settings className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold gradient-text break-words">Painel do Síndico</h1>
              <p className="text-gray-600 text-sm md:text-base break-words">Gestão completa do condomínio</p>
            </div>
          </div>
          <Button
            onClick={onLogout}
            variant="outline"
            className="flex items-center space-x-2 flex-shrink-0"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Sair</span>
          </Button>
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

            <TabsContent value="files">
              <FileManager isAdmin={true} />
            </TabsContent>

            <TabsContent value="qa">
              <QAManager isAdmin={true} />
            </TabsContent>

            <TabsContent value="suggestions">
              <SuggestionsManager isAdmin={true} />
            </TabsContent>
            
            <TabsContent value="schedules">
              <Schedules isAdmin={true} />
            </TabsContent>

            <TabsContent value="providers">
              <ProvidersManager isAdmin={true} />
            </TabsContent>

            <TabsContent value="communication">
              <CommunicationCenter isAdmin={true} />
            </TabsContent>
            
            <TabsContent value="noticeboard">
              <NoticeBoard isAdmin={true} />
            </TabsContent>
          </Tabs>
        </motion.div>
      </main>
    </div>
  );
};

export default AdminDashboard;
