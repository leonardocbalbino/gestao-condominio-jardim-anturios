import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

const ProviderForm = ({ isOpen, onOpenChange, provider, onSave }) => {
  const [formData, setFormData] = useState({
    name: '',
    contact: '',
    website: '',
    app_name: '',
    description: '',
    logo: ''
  });

  useEffect(() => {
    if (provider) {
      setFormData({
        id: provider.id,
        name: provider.name || '',
        contact: provider.contact || '',
        website: provider.website || '',
        app_name: provider.app_name || '',
        description: provider.description || '',
        logo: provider.logo_description || ''
      });
    } else {
      setFormData({
        name: '',
        contact: '',
        website: '',
        app_name: '',
        description: '',
        logo: ''
      });
    }
  }, [provider, isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{provider ? 'Editar Prestador' : 'Adicionar Novo Prestador'}</DialogTitle>
          <DialogDescription>
            {provider ? 'Altere as informações abaixo.' : 'Preencha as informações do novo prestador.'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-right">
              Nome
            </Label>
            <Input
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="col-span-3"
              required
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="logo" className="text-right">
              Logo
            </Label>
            <Input
              id="logo"
              name="logo"
              value={formData.logo}
              onChange={handleChange}
              className="col-span-3"
              placeholder="Descreva a logo para a IA"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="contact" className="text-right">
              Contato
            </Label>
            <Input
              id="contact"
              name="contact"
              value={formData.contact}
              onChange={handleChange}
              className="col-span-3"
              required
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="website" className="text-right">
              Site
            </Label>
            <Input
              id="website"
              name="website"
              value={formData.website}
              onChange={handleChange}
              className="col-span-3"
              placeholder="https://exemplo.com"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="app_name" className="text-right">
              App
            </Label>
            <Input
              id="app_name"
              name="app_name"
              value={formData.app_name}
              onChange={handleChange}
              className="col-span-3"
              placeholder="Nome do App"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="description" className="text-right">
              Descrição
            </Label>
            <Textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              className="col-span-3"
            />
          </div>
          <DialogFooter>
            <Button type="submit">Salvar</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default ProviderForm;