'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Field, FieldLabel, FieldGroup } from '@/components/ui/field';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

interface FormField {
  name: string;
  label: string;
  type: 'text' | 'email' | 'number' | 'select' | 'textarea' | 'date';
  placeholder?: string;
  required?: boolean;
  options?: { value: string; label: string }[];
}

interface FormProps {
  fields: FormField[];
  onSubmit: (data: Record<string, string>) => void;
  submitLabel?: string;
  initialData?: Record<string, string>;
}

export function DynamicForm({ fields, onSubmit, submitLabel = 'Save', initialData = {} }: FormProps) {
  const [formData, setFormData] = useState<Record<string, string>>(initialData);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    fields.forEach(field => {
      if (field.required && !formData[field.name]) {
        newErrors[field.name] = `${field.label} is required`;
      }
    });

    if (Object.keys(newErrors).length === 0) {
      onSubmit(formData);
      setFormData({});
    } else {
      setErrors(newErrors);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {fields.map(field => (
        <FieldGroup key={field.name}>
          <FieldLabel htmlFor={field.name}>{field.label}</FieldLabel>
          {field.type === 'select' ? (
            <Select value={formData[field.name] || ''} onValueChange={(value) => handleChange(field.name, value)}>
              <SelectTrigger className="bg-input border-border text-foreground">
                <SelectValue placeholder={field.placeholder || `Select ${field.label.toLowerCase()}`} />
              </SelectTrigger>
              <SelectContent className="bg-card border-border">
                {field.options?.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : field.type === 'textarea' ? (
            <Textarea
              id={field.name}
              value={formData[field.name] || ''}
              onChange={(e) => handleChange(field.name, e.target.value)}
              placeholder={field.placeholder}
              className="bg-input border-border text-foreground"
            />
          ) : (
            <Input
              id={field.name}
              type={field.type}
              value={formData[field.name] || ''}
              onChange={(e) => handleChange(field.name, e.target.value)}
              placeholder={field.placeholder}
              className="bg-input border-border text-foreground"
            />
          )}
          {errors[field.name] && <p className="text-destructive text-sm">{errors[field.name]}</p>}
        </FieldGroup>
      ))}
      <Button type="submit" className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
        {submitLabel}
      </Button>
    </form>
  );
}

export function ProductForm({ onSubmit, initialData }: Omit<FormProps, 'fields'>) {
  const fields: FormField[] = [
    { name: 'sku', label: 'SKU', type: 'text', placeholder: 'e.g., PROD-001', required: true },
    { name: 'name', label: 'Product Name', type: 'text', placeholder: 'Enter product name', required: true },
    { name: 'category', label: 'Category', type: 'select', options: [
      { value: 'electronics', label: 'Electronics' },
      { value: 'clothing', label: 'Clothing' },
      { value: 'furniture', label: 'Furniture' },
      { value: 'other', label: 'Other' }
    ], required: true },
    { name: 'price', label: 'Price', type: 'number', placeholder: '0.00', required: true },
    { name: 'stock', label: 'Stock Quantity', type: 'number', placeholder: '0', required: true },
    { name: 'supplier', label: 'Supplier', type: 'text', placeholder: 'Supplier name', required: true },
    { name: 'description', label: 'Description', type: 'textarea', placeholder: 'Product details' }
  ];

  return <DynamicForm fields={fields} onSubmit={onSubmit} submitLabel="Save Product" initialData={initialData} />;
}

export function CustomerForm({ onSubmit, initialData }: Omit<FormProps, 'fields'>) {
  const fields: FormField[] = [
    { name: 'name', label: 'Full Name', type: 'text', placeholder: 'Enter customer name', required: true },
    { name: 'email', label: 'Email', type: 'email', placeholder: 'customer@example.com', required: true },
    { name: 'phone', label: 'Phone Number', type: 'text', placeholder: '+1 (555) 000-0000', required: true },
    { name: 'city', label: 'City', type: 'text', placeholder: 'New York', required: true },
    { name: 'segment', label: 'Customer Segment', type: 'select', options: [
      { value: 'retail', label: 'Retail' },
      { value: 'wholesale', label: 'Wholesale' },
      { value: 'corporate', label: 'Corporate' }
    ], required: true },
    { name: 'notes', label: 'Notes', type: 'textarea', placeholder: 'Customer notes' }
  ];

  return <DynamicForm fields={fields} onSubmit={onSubmit} submitLabel="Save Customer" initialData={initialData} />;
}

export function ImportForm({ onSubmit, initialData }: Omit<FormProps, 'fields'>) {
  const fields: FormField[] = [
    { name: 'supplier', label: 'Supplier Name', type: 'text', placeholder: 'Enter supplier name', required: true },
    { name: 'sku', label: 'Product SKU', type: 'text', placeholder: 'e.g., PROD-001', required: true },
    { name: 'quantity', label: 'Quantity', type: 'number', placeholder: '0', required: true },
    { name: 'cost', label: 'Unit Cost', type: 'number', placeholder: '0.00', required: true },
    { name: 'date', label: 'Import Date', type: 'date', required: true },
    { name: 'status', label: 'Status', type: 'select', options: [
      { value: 'pending', label: 'Pending' },
      { value: 'received', label: 'Received' },
      { value: 'verified', label: 'Verified' }
    ], required: true },
    { name: 'notes', label: 'Notes', type: 'textarea', placeholder: 'Import notes' }
  ];

  return <DynamicForm fields={fields} onSubmit={onSubmit} submitLabel="Save Import" initialData={initialData} />;
}
