import React from 'react';
import { motion } from 'framer-motion';
import { Users, Shield } from 'lucide-react';
import Logo from '@/components/Logo';

const WelcomeScreen = ({ onSelectRole }) => {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl w-full text-center"
      >
        <div className="glass-effect rounded-3xl p-6 md:p-12 shadow-2xl">
          <motion.div
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2 }}
            className="mb-8"
          >
            <Logo className="w-24 h-24 mx-auto mb-6" />
            <h1 className="text-4xl md:text-5xl font-bold gradient-text mb-4 break-words">
              Sistema de Condomínio<br/>Jardim dos Antúrios
            </h1>
            <p className="text-lg md:text-xl text-gray-600 max-w-2xl mx-auto break-words">
              Plataforma completa para gestão e comunicação do condomínio
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-6 mt-12">
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onSelectRole('admin')}
              className="admin-gradient p-6 md:p-8 rounded-2xl text-white cursor-pointer shadow-lg hover:shadow-xl transition-all duration-300"
            >
              <Shield className="w-12 h-12 md:w-16 md:h-16 mx-auto mb-4" />
              <h3 className="text-xl md:text-2xl font-bold mb-3 break-words">Área do Síndico</h3>
              <p className="text-green-100 break-words">
                Gerencie documentos, comunicados e interaja com os moradores
              </p>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onSelectRole('resident')}
              className="resident-gradient p-6 md:p-8 rounded-2xl text-white cursor-pointer shadow-lg hover:shadow-xl transition-all duration-300"
            >
              <Users className="w-12 h-12 md:w-16 md:h-16 mx-auto mb-4" />
              <h3 className="text-xl md:text-2xl font-bold mb-3 break-words">Portal do Morador</h3>
              <p className="text-emerald-100 break-words">
                Acesse documentos, faça sugestões e tire suas dúvidas
              </p>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default WelcomeScreen;