import { cn } from '@/lib/utils';
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

const Accordion = ({ children, type = 'single', collapsible = true, value, onValueChange }) => {
  const [openItem, setOpenItem] = useState(value || null);

  const handleItemClick = (itemValue) => {
    if (type === 'single') {
      if (openItem === itemValue && collapsible) {
        setOpenItem(null);
        onValueChange && onValueChange(null);
      } else {
        setOpenItem(itemValue);
        onValueChange && onValueChange(itemValue);
      }
    }
    // For 'multiple' type, more complex state management would be needed
    // For this FAQ, 'single' type is sufficient.
  };

  const childrenWithProps = React.Children.map(children, child => {
    if (React.isValidElement(child) && child.type === AccordionItem) {
      return React.cloneElement(child, {
        isOpen: openItem === child.props.value,
        onToggle: () => handleItemClick(child.props.value),
      });
    }
    return child;
  });

  return <div className="space-y-2">{childrenWithProps}</div>;
};

const AccordionItem = ({ children, value, isOpen, onToggle, className, ...props }) => (
  <div className={cn("border-b border-gray-200", className)} {...props}>
    {children}
  </div>
);

const AccordionTrigger = React.forwardRef(({ className, children, ...props }, ref) => (
  <button
    ref={ref}
    className={cn(
      "flex flex-1 items-center justify-between py-4 font-medium transition-all hover:underline [&[data-state=open]>svg]:rotate-180",
      className
    )}
    onClick={props.onToggle}
    data-state={props.isOpen ? "open" : "closed"}
    {...props}
  >
    {children}
    <ChevronDown className="h-4 w-4 shrink-0 transition-transform duration-200" />
  </button>
));
AccordionTrigger.displayName = "AccordionTrigger";

const AccordionContent = React.forwardRef(({ className, children, ...props }, ref) => (
  <AnimatePresence>
    {props.isOpen && (
      <motion.div
        ref={ref}
        initial={{ height: 0, opacity: 0 }}
        animate={{ height: "auto", opacity: 1 }}
        exit={{ height: 0, opacity: 0 }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className={cn("overflow-hidden text-sm pb-4", className)}
        {...props}
      >
        <div className="pt-0">{children}</div>
      </motion.div>
    )}
  </AnimatePresence>
));
AccordionContent.displayName = "AccordionContent";

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent };