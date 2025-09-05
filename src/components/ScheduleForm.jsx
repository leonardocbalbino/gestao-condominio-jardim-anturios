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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Hammer, Truck, Waves, Sun, Moon } from 'lucide-react';

const icons = [
  { name: 'Hammer', component: <Hammer className="w-4 h-4 mr-2" /> },
  { name: 'Truck', component: <Truck className="w-4 h-4 mr-2" /> },
  { name: 'Waves', component: <Waves className="w-4 h-4 mr-2" /> },
  { name: 'Sun', component: <Sun className="w-4 h-4 mr-2" /> },
  { name: 'Moon', component: <Moon className="w-4 h-4 mr-2" /> },
];

const colors = [
    { name: 'Amarelo', value: 'bg-yellow-100 text-yellow-700' },
    { name: 'Azul', value: 'bg-blue-100 text-blue-700' },
    { name: 'Ciano', value: 'bg-cyan-100 text-cyan-700' },
    { name: 'Laranja', value: 'bg-orange-100 text-orange-700' },
    { name: 'Índigo', value: 'bg-indigo-100 text-indigo-700' },
];

const ScheduleForm = ({ isOpen, onOpenChange, schedule, onSave }) => {
  const [formData, setFormData] = useState({
    title: '',
    schedule: '',
    details: '',
    icon_name: 'Hammer',
    color: 'bg-yellow-100 text-yellow-700',
  });

  useEffect(() => {
    if (schedule) {
      setFormData({
        id: schedule.id,
        title: schedule.title || '',
        schedule: schedule.schedule || '',
        details: schedule.details || '',
        icon_name: schedule.icon_name || 'Hammer',
        color: schedule.color || 'bg-yellow-100 text-yellow-700',
      });
    } else {
      setFormData({
        title: '',
        schedule: '',
        details: '',
        icon_name: 'Hammer',
        color: 'bg-yellow-100 text-yellow-700',
      });
    }
  }, [schedule, isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name, value) => {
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
          <DialogTitle>{schedule ? 'Editar Horário' : 'Adicionar Novo Horário'}</DialogTitle>
          <DialogDescription>
            {schedule ? 'Altere as informações abaixo.' : 'Preencha as informações do novo horário.'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="title" className="text-right">
              Título
            </Label>
            <Input
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className="col-span-3"
              required
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="schedule" className="text-right">
              Horário
            </Label>
            <Input
              id="schedule"
              name="schedule"
              value={formData.schedule}
              onChange={handleChange}
              className="col-span-3"
              required
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="details" className="text-right">
              Detalhes
            </Label>
            <Textarea
              id="details"
              name="details"
              value={formData.details}
              onChange={handleChange}
              className="col-span-3"
              required
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="icon_name" className="text-right">
              Ícone
            </Label>
            <Select
              value={formData.icon_name}
              onValueChange={(value) => handleSelectChange('icon_name', value)}
            >
              <SelectTrigger className="col-span-3">
                <SelectValue placeholder="Selecione um ícone" />
              </SelectTrigger>
              <SelectContent>
                {icons.map((icon) => (
                  <SelectItem key={icon.name} value={icon.name}>
                    <div className="flex items-center">
                      {icon.component}
                      {icon.name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="color" className="text-right">
              Cor
            </Label>
            <Select
              value={formData.color}
              onValueChange={(value) => handleSelectChange('color', value)}
            >
              <SelectTrigger className="col-span-3">
                <SelectValue placeholder="Selecione uma cor" />
              </SelectTrigger>
              <SelectContent>
                {colors.map((color) => (
                  <SelectItem key={color.value} value={color.value}>
                    <div className="flex items-center">
                      <div className={`w-4 h-4 rounded-full mr-2 ${color.value.split(' ')[0]}`}></div>
                      {color.name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button type="submit">Salvar</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default ScheduleForm;