'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface Application {
  id: number;
  job_title: string;
  full_name: string;
  email: string;
  phone: string;
  city: string;
  country: string;
  currently_employed: string;
  submitted_at: string;
  [key: string]: any;
}

interface DashboardTableProps {
  applications: Application[];
  selectedJobTitle: string;
  columnFilters: Record<string, string>;
  onColumnFilterChange: (column: string, value: string) => void;
  onApplicationUpdate?: (id: number, field: string, value: any) => void;
}

// Define columns for each job title
const columnDefinitions: Record<string, Array<{ key: string; label: string; type: 'text' | 'select' | 'date' | 'rating' | 'comment' }>> = {
  // Common columns for all
  common: [
    { key: 'id', label: 'ID', type: 'text' },
    { key: 'full_name', label: 'Name', type: 'text' },
    { key: 'email', label: 'Email', type: 'text' },
    { key: 'phone', label: 'Phone', type: 'text' },
    { key: 'submitted_at', label: 'Submitted At', type: 'date' },
    { key: 'city', label: 'City', type: 'text' },
    { key: 'country', label: 'Country', type: 'text' },
    { key: 'currently_employed', label: 'Currently Employed', type: 'select' },
    { key: 'work_availability', label: 'Work Availability', type: 'select' },
    { key: 'when_can_start', label: 'When Can Start', type: 'text' },
    { key: 'rating', label: 'Rating', type: 'rating' },
    { key: 'comment', label: 'Comment', type: 'comment' },
    { key: 'status', label: 'Status', type: 'select' },
  ],
  
  // Receptionist columns
  receptionist: [
    { key: 'receptionist_experience', label: 'Experience', type: 'select' },
    { key: 'receptionist_years', label: 'Years of Experience', type: 'select' },
    { key: 'receptionist_tasks', label: 'Tasks Performed', type: 'text' },
    { key: 'booking_systems', label: 'Booking Systems', type: 'text' },
    { key: 'handle_difficult_client', label: 'Handles Difficult Clients', type: 'text' },
    { key: 'handle_multiple_tasks', label: 'Handles Multiple Tasks', type: 'select' },
  ],
  
  // Content Creator columns
  'marketing-content-creator': [
    { key: 'content_creator_experience', label: 'Experience Level', type: 'select' },
    { key: 'content_creator_years', label: 'Years of Experience', type: 'select' },
    { key: 'professional_experience', label: 'Professional Experience', type: 'text' },
    { key: 'active_platforms', label: 'Active Platforms', type: 'text' },
    { key: 'content_specialization', label: 'Content Specialization', type: 'text' },
    { key: 'tools_software', label: 'Tools/Software', type: 'text' },
    { key: 'portfolio_links', label: 'Portfolio Links', type: 'text' },
  ],
  
  // Telesales columns
  telesales: [
    { key: 'telesales_experience_new', label: 'Telesales Experience', type: 'select' },
    { key: 'telesales_years', label: 'Years of Experience', type: 'select' },
    { key: 'telesales_experience_description', label: 'Experience Description', type: 'text' },
    { key: 'languages', label: 'Languages', type: 'text' },
    { key: 'other_language', label: 'Other Language', type: 'text' },
    { key: 'phone_communication_rating', label: 'Phone Communication Rating', type: 'select' },
    { key: 'most_important_skill', label: 'Most Important Skill', type: 'text' },
  ],
  
  // HR columns
  'human-resources': [
    { key: 'hr_experience', label: 'HR Experience', type: 'select' },
    { key: 'hr_years', label: 'Years of Experience', type: 'select' },
    { key: 'hr_tasks', label: 'HR Tasks', type: 'text' },
    { key: 'handle_confidential', label: 'Handles Confidential Info', type: 'text' },
  ],
  
  // Finance columns
  'finance-accounting': [
    { key: 'finance_experience', label: 'Finance Experience', type: 'select' },
    { key: 'finance_years', label: 'Years of Experience', type: 'select' },
    { key: 'finance_tasks', label: 'Finance Tasks', type: 'text' },
  ],
  
  // Doctor columns
  doctor: [
    { key: 'licensed_to_practice', label: 'Licensed to Practice', type: 'select' },
    { key: 'medical_specialty', label: 'Medical Specialty', type: 'text' },
    { key: 'clinical_experience', label: 'Clinical Experience', type: 'select' },
    { key: 'work_experience_type', label: 'Work Experience Type', type: 'select' },
    { key: 'procedures_performed', label: 'Procedures Performed', type: 'text' },
    { key: 'certifications', label: 'Certifications', type: 'text' },
    { key: 'patient_safety', label: 'Patient Safety Approach', type: 'text' },
  ],
  
  // Telesales & Operations columns
  'telesales-operations': [
    { key: 'telesales_ops_experience', label: 'Experience', type: 'select' },
    { key: 'telesales_ops_years', label: 'Years of Experience', type: 'select' },
    { key: 'telesales_ops_tasks', label: 'Tasks Performed', type: 'text' },
    { key: 'crm_experience', label: 'CRM Experience', type: 'select' },
    { key: 'handle_unhappy_customer', label: 'Handles Unhappy Customers', type: 'text' },
    { key: 'comfortable_sales_ops', label: 'Comfortable with Sales & Ops', type: 'select' },
  ],
  
  // Operations Manager columns
  'operations-manager': [
    { key: 'ops_manager_experience', label: 'Operations Experience', type: 'select' },
    { key: 'ops_manager_years', label: 'Years of Experience', type: 'select' },
    { key: 'ops_manager_tasks', label: 'Operations Tasks', type: 'text' },
    { key: 'operations_systems', label: 'Operations Systems', type: 'text' },
    { key: 'handle_conflicts', label: 'Handles Conflicts', type: 'text' },
    { key: 'ops_manager_motivation', label: 'Motivation', type: 'text' },
    { key: 'comfortable_decisions', label: 'Comfortable Making Decisions', type: 'select' },
  ],
  
  // Other role columns
  other: [
    { key: 'other_position_name', label: 'Position Name', type: 'text' },
    { key: 'other_field_experience', label: 'Field Experience', type: 'select' },
    { key: 'other_years', label: 'Years of Experience', type: 'select' },
    { key: 'other_experience_description', label: 'Experience Description', type: 'text' },
    { key: 'comfortable_multiple_tasks', label: 'Comfortable with Multiple Tasks', type: 'select' },
  ],
};

export function DashboardTable({
  applications,
  selectedJobTitle,
  columnFilters,
  onColumnFilterChange,
  onApplicationUpdate,
}: DashboardTableProps) {
  const [expandedRow, setExpandedRow] = useState<number | null>(null);
  const [editingCell, setEditingCell] = useState<{ id: number; field: string } | null>(null);
  const [editValues, setEditValues] = useState<Record<string, any>>({});
  const [saving, setSaving] = useState<Record<string, boolean>>({});

  // Handle cell edit
  const handleCellEdit = (id: number, field: string, currentValue: any) => {
    setEditingCell({ id, field });
    // For rating, if it's a number, convert to string. Otherwise use empty string
    let editValue = currentValue || '';
    if (field === 'rating' && typeof currentValue === 'number') {
      editValue = String(currentValue);
    } else if (field === 'rating' && currentValue === null) {
      editValue = '';
    }
    setEditValues({ [`${id}-${field}`]: editValue });
  };

  // Handle cell save
  const handleCellSave = async (id: number, field: string) => {
    const key = `${id}-${field}`;
    let newValue = editValues[key];
    
    console.log('handleCellSave START - field:', field, 'raw value:', newValue, 'type:', typeof newValue);
    
    // Handle rating field specifically
    if (field === 'rating') {
      // If empty, undefined, null, set to null
      if (newValue === '' || newValue === undefined || newValue === null) {
        newValue = null;
      } else {
        // Convert to string first to avoid any number/NaN issues
        const valueStr = String(newValue).trim();
        
        // Check for NaN string
        if (valueStr === 'NaN' || valueStr.toLowerCase() === 'nan' || valueStr === '') {
          newValue = null;
        } else {
          // Try to parse as integer for validation
          const parsed = parseInt(valueStr, 10);
          // If parsing fails or value is out of range, show error
          if (isNaN(parsed) || parsed < 1 || parsed > 10) {
            alert('Rating must be between 1 and 10');
            return;
          }
          // ALWAYS store as string to avoid bigint issues
          newValue = String(parsed);
        }
      }
    } else if (field === 'comment' || field === 'status') {
      // For comment and status, convert empty string to null, otherwise keep as string
      if (newValue === '' || newValue === undefined || newValue === null) {
        newValue = null;
      } else {
        // Ensure it's a string
        newValue = String(newValue).trim();
        // If it's empty after trim, set to null
        if (newValue === '') {
          newValue = null;
        }
      }
    } else {
      // For other fields, convert empty string to null
      if (newValue === '' || newValue === undefined || newValue === null) {
        newValue = null;
      }
    }
    
    // Final safety check: never send NaN (as number or string) to the API
    if (typeof newValue === 'number' && isNaN(newValue)) {
      console.warn('NaN number detected in handleCellSave, converting to null');
      newValue = null;
    } else if (newValue !== null && String(newValue).toLowerCase() === 'nan') {
      console.warn('NaN string detected in handleCellSave, converting to null');
      newValue = null;
    }
    
    console.log('handleCellSave END - field:', field, 'final value:', newValue, 'type:', typeof newValue);
    
    setSaving(prev => ({ ...prev, [key]: true }));
    
    try {
      if (onApplicationUpdate) {
        await onApplicationUpdate(id, field, newValue);
        setEditingCell(null);
        setEditValues(prev => {
          const updated = { ...prev };
          delete updated[key];
          return updated;
        });
      }
    } catch (error: any) {
      console.error('Error saving:', error);
      const errorMessage = error?.message || 'Failed to save. Please try again.';
      alert(errorMessage);
    } finally {
      setSaving(prev => {
        const updated = { ...prev };
        delete updated[key];
        return updated;
      });
    }
  };

  // Handle cell cancel
  const handleCellCancel = (id: number, field: string) => {
    const key = `${id}-${field}`;
    setEditingCell(null);
    setEditValues(prev => {
      const updated = { ...prev };
      delete updated[key];
      return updated;
    });
  };

  // Get columns to display based on selected job title
  const getColumns = () => {
    const common = columnDefinitions.common;
    if (selectedJobTitle === 'all') {
      return common;
    }
    const roleColumns = columnDefinitions[selectedJobTitle] || [];
    return [...common, ...roleColumns];
  };

  const columns = getColumns();

  const formatValue = (value: any, type: string): string => {
    if (value === null || value === undefined || value === '') {
      return '-';
    }
    
    if (type === 'date') {
      try {
        const date = new Date(value);
        if (isNaN(date.getTime())) return String(value);
        // Format as date only (no time)
        return date.toLocaleDateString();
      } catch {
        return String(value);
      }
    }
    
    
    if (type === 'rating') {
      return value ? `${value}/10` : '-';
    }
    
    // Format status values
    const statusLabels: Record<string, string> = {
      'interview1': 'Interview 1',
      'interview2': 'Interview 2',
      'accepted': 'Accepted',
      'rejected': 'Rejected',
      'processing': 'Processing',
    };
    const valueStr = String(value).toLowerCase().trim();
    if (statusLabels[valueStr]) {
      return statusLabels[valueStr];
    }
    
    if (Array.isArray(value)) {
      return value.join(', ');
    }
    
    if (typeof value === 'object') {
      return JSON.stringify(value);
    }
    
    return String(value);
  };

  // Define all valid options for select fields based on form options
  const getSelectOptions = (columnKey: string): string[] => {
    // Status options
    if (columnKey === 'status') {
      return ['interview1', 'interview2', 'accepted', 'rejected', 'processing'];
    }
    const optionMap: Record<string, string[]> = {
      'currently_employed': ['yes-fulltime', 'yes-parttime', 'no'],
      'work_availability': ['full-time', 'part-time', 'flexible'],
      'when_can_start': ['immediately', '2-weeks', '1-month'],
      'receptionist_experience': ['yes', 'no'],
      'receptionist_years': ['less-than-1', '1-2', '2-5', 'more-than-5'],
      'handle_multiple_tasks': ['yes', 'no'],
      'content_creator_experience': ['professional', 'entry-level', 'other'],
      'content_creator_years': ['less-than-1', '1-2', '3-5', 'more-than-5'],
      'telesales_experience_new': ['yes', 'no'],
      'telesales_years': ['less-than-1', '1-2', '3-5', 'more-than-5', 'no experience'],
      'phone_communication_rating': ['1', '2', '3', '4', '5'],
      'hr_experience': ['yes', 'no'],
      'hr_years': ['less-than-1', '1-2', '2-5', 'more-than-5'],
      'finance_experience': ['yes', 'no'],
      'finance_years': ['less-than-1', '1-2', '2-5', 'more-than-5'],
      'licensed_to_practice': ['yes', 'no'],
      'clinical_experience': ['less-than-1', '1-3', '3-5', 'more-than-5'],
      'work_experience_type': ['clinics', 'hospitals', 'both', 'no-experience'],
      'telesales_ops_experience': ['yes', 'no'],
      'telesales_ops_years': ['less-than-1', '1-2', '2-5', 'more-than-5'],
      'crm_experience': ['yes', 'no'],
      'comfortable_sales_ops': ['yes', 'no'],
      'ops_manager_experience': ['yes', 'no'],
      'ops_manager_years': ['less-than-1', '1-2', '3-5', 'more-than-5'],
      'comfortable_decisions': ['yes', 'no'],
      'other_field_experience': ['yes', 'no'],
      'other_years': ['less-than-1', '1-2', '3-5', 'more-than-5'],
      'comfortable_multiple_tasks': ['yes', 'no'],
    };
    
    return optionMap[columnKey] || [];
  };

  const getUniqueValues = (columnKey: string): string[] => {
    // For select fields, use predefined options from form
    const selectOptions = getSelectOptions(columnKey);
    if (selectOptions.length > 0) {
      // Get actual values from data and filter to only include valid options
      const actualValues = applications
        .map(app => app[columnKey])
        .filter(val => val !== null && val !== undefined && val !== '')
        .map(val => String(val).toLowerCase().trim());
      
      // Return intersection of form options and actual values
      const validValues = selectOptions.filter(opt => 
        actualValues.some(val => val === opt.toLowerCase() || val.includes(opt.toLowerCase()))
      );
      
      // If we have valid values, return them; otherwise return all form options
      return validValues.length > 0 ? validValues : selectOptions;
    }
    
    // For non-select fields, get unique values from data
    const values = applications
      .map(app => app[columnKey])
      .filter(val => val !== null && val !== undefined && val !== '')
      .map(val => Array.isArray(val) ? val.join(', ') : String(val));
    
    return Array.from(new Set(values)).sort();
  };

  const exportToCSV = () => {
    if (applications.length === 0) return;
    
    const headers = columns.map(col => col.label);
    const rows = applications.map(app => 
      columns.map(col => {
        const value = app[col.key];
        if (Array.isArray(value)) return value.join('; ');
        if (typeof value === 'object' && value !== null) return JSON.stringify(value);
        return value || '';
      })
    );
    
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `applications-${selectedJobTitle}-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (applications.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-center text-gray-500">No applications found.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>
            Applications ({applications.length})
          </CardTitle>
          <button
            onClick={exportToCSV}
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-sm font-medium"
          >
            Export to CSV
          </button>
        </div>
      </CardHeader>
      <CardContent>
        {/* Column Filters */}
        <div className="mb-4 p-4 bg-gray-50 rounded-lg">
          <h3 className="text-sm font-semibold mb-3">Column Filters</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {columns.map(column => {
              // Skip name, email, and phone from column filters (already in main search)
              if (column.key === 'full_name' || column.key === 'email' || column.key === 'phone') {
                return null;
              }
              
              const uniqueValues = getUniqueValues(column.key);
              
              if (column.type === 'select') {
                // Get form options for this field
                const formOptions = getSelectOptions(column.key);
                const optionsToShow = formOptions.length > 0 ? formOptions : uniqueValues;
                
                // Only show filter if there are options and not too many (max 20)
                if (optionsToShow.length > 0 && optionsToShow.length <= 20) {
                  // Format option labels for display
                  const formatOptionLabel = (value: string): string => {
                    const labelMap: Record<string, string> = {
                      'yes-fulltime': 'Yes (Full-time)',
                      'yes-parttime': 'Yes (Part-time)',
                      'no': 'No',
                      'full-time': 'Full-time',
                      'part-time': 'Part-time',
                      'flexible': 'Flexible',
                      'immediately': 'Immediately',
                      '2-weeks': 'Within 2 weeks',
                      '1-month': 'Within 1 month',
                      'less-than-1': 'Less than 1 year',
                      '1-2': '1-2 years',
                      '2-5': '2-5 years',
                      '3-5': '3-5 years',
                      'more-than-5': 'More than 5 years',
                      '1-3': '1-3 years',
                      'no experience': 'No experience',
                      'yes': 'Yes',
                      'professional': 'Professional',
                      'entry-level': 'Entry-level',
                      'other': 'Other',
                      'clinics': 'Clinics',
                      'hospitals': 'Hospitals',
                      'both': 'Both',
                      'no-experience': 'No experience',
                      '1': '1 - Basic',
                      '2': '2',
                      '3': '3',
                      '4': '4',
                      '5': '5 - Excellent',
                      'interview1': 'Interview 1',
                      'interview2': 'Interview 2',
                      'accepted': 'Accepted',
                      'rejected': 'Rejected',
                      'processing': 'Processing',
                    };
                    return labelMap[value] || value.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
                  };
                  
                  return (
                    <div key={column.key}>
                      <Label htmlFor={`filter-${column.key}`} className="text-xs">
                        {column.label}
                      </Label>
                      <Select
                        value={columnFilters[column.key] || '__all__'}
                        onValueChange={(value) => onColumnFilterChange(column.key, value === '__all__' ? '' : value)}
                      >
                        <SelectTrigger id={`filter-${column.key}`} className="h-8 text-xs">
                          <SelectValue placeholder={`All ${column.label}`} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="__all__">All {column.label}</SelectItem>
                          {optionsToShow.map(value => (
                            <SelectItem key={value} value={value}>
                              {formatOptionLabel(value)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  );
                }
              }
              
              // Special input for date fields
              if (column.type === 'date') {
                return (
                  <div key={column.key}>
                    <Label htmlFor={`filter-${column.key}`} className="text-xs">
                      {column.label}
                    </Label>
                    <div className="flex gap-2">
                      <Input
                        id={`filter-${column.key}`}
                        type="date"
                        placeholder="Select date"
                        value={columnFilters[column.key] || ''}
                        onChange={(e) => {
                          // Update filter with the date value (empty string if cleared)
                          const dateValue = e.target.value;
                          onColumnFilterChange(column.key, dateValue);
                        }}
                        className="h-8 text-xs flex-1"
                      />
                      {columnFilters[column.key] && (
                        <button
                          type="button"
                          onClick={() => onColumnFilterChange(column.key, '')}
                          className="px-2 py-1 text-xs bg-gray-200 hover:bg-gray-300 rounded text-gray-700"
                          title="Clear date filter"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  </div>
                );
              }
              
              return (
                <div key={column.key}>
                  <Label htmlFor={`filter-${column.key}`} className="text-xs">
                    {column.label}
                  </Label>
                  <Input
                    id={`filter-${column.key}`}
                    type="text"
                    placeholder={`Filter by ${column.label}...`}
                    value={columnFilters[column.key] || ''}
                    onChange={(e) => onColumnFilterChange(column.key, e.target.value)}
                    className="h-8 text-xs"
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                {columns.map(column => (
                  <TableHead key={column.key} className="min-w-[120px]">
                    {column.label}
                  </TableHead>
                ))}
                <TableHead className="w-[100px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {applications.map((app) => (
                <TableRow key={app.id}>
                  {columns.map(column => {
                    const isEditing = editingCell?.id === app.id && editingCell?.field === column.key;
                    const editKey = `${app.id}-${column.key}`;
                    const currentValue = app[column.key];
                    
                    // Render editable cells for rating, comment, and status
                    if (column.type === 'rating' || column.type === 'comment' || column.key === 'status') {
                      return (
                        <TableCell key={column.key} className="text-sm">
                          {isEditing ? (
                            <div className="flex items-center gap-2">
                              {column.type === 'rating' && (
                                <Input
                                  type="number"
                                  min="1"
                                  max="10"
                                  value={editValues[editKey] !== undefined && editValues[editKey] !== null ? editValues[editKey] : ''}
                                  onChange={(e) => {
                                    const inputValue = e.target.value;
                                    // If empty, set to empty string (will be converted to null on save)
                                    if (inputValue === '' || inputValue === null || inputValue === undefined) {
                                      setEditValues({ ...editValues, [editKey]: '' });
                                    } else {
                                      // Try to parse as integer for validation
                                      const parsed = parseInt(inputValue, 10);
                                      // Only update if it's a valid number (not NaN)
                                      if (!isNaN(parsed)) {
                                        // ALWAYS store as string to avoid NaN/number issues
                                        setEditValues({ ...editValues, [editKey]: String(parsed) });
                                      }
                                      // If NaN, don't update the state (keep previous value)
                                    }
                                  }}
                                  className="w-20 h-8 text-xs"
                                  autoFocus
                                />
                              )}
                              {column.type === 'comment' && (
                                <Input
                                  type="text"
                                  value={editValues[editKey] || ''}
                                  onChange={(e) => setEditValues({ ...editValues, [editKey]: e.target.value })}
                                  className="w-48 h-8 text-xs"
                                  autoFocus
                                />
                              )}
                              {column.key === 'status' && (
                                <Select
                                  value={editValues[editKey] || ''}
                                  onValueChange={(value) => setEditValues({ ...editValues, [editKey]: value })}
                                >
                                  <SelectTrigger className="w-48 h-8 text-xs">
                                    <SelectValue placeholder="Select status" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="interview1">Interview 1</SelectItem>
                                    <SelectItem value="interview2">Interview 2</SelectItem>
                                    <SelectItem value="accepted">Accepted</SelectItem>
                                    <SelectItem value="rejected">Rejected</SelectItem>
                                    <SelectItem value="processing">Processing</SelectItem>
                                  </SelectContent>
                                </Select>
                              )}
                              <button
                                onClick={() => handleCellSave(app.id, column.key)}
                                disabled={saving[editKey]}
                                className="px-2 py-1 bg-green-600 text-white rounded hover:bg-green-700 text-xs disabled:opacity-50"
                                title="Save"
                              >
                                {saving[editKey] ? '...' : '✓'}
                              </button>
                              <button
                                onClick={() => handleCellCancel(app.id, column.key)}
                                className="px-2 py-1 bg-gray-400 text-white rounded hover:bg-gray-500 text-xs"
                                title="Cancel"
                              >
                                ✕
                              </button>
                            </div>
                          ) : (
                            <div
                              className="max-w-[200px] truncate cursor-pointer hover:bg-gray-100 p-1 rounded"
                              onClick={() => handleCellEdit(app.id, column.key, currentValue)}
                              title={`Click to edit. Current: ${formatValue(currentValue, column.type)}`}
                            >
                              {formatValue(currentValue, column.type)}
                            </div>
                          )}
                        </TableCell>
                      );
                    }
                    
                    // Regular non-editable cells
                    return (
                      <TableCell key={column.key} className="text-sm">
                        <div className="max-w-[200px] truncate" title={formatValue(app[column.key], column.type)}>
                          {formatValue(app[column.key], column.type)}
                        </div>
                      </TableCell>
                    );
                  })}
                  <TableCell>
                    <button
                      onClick={() => setExpandedRow(expandedRow === app.id ? null : app.id)}
                      className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm font-medium transition-colors"
                    >
                      {expandedRow === app.id ? 'Hide Details' : 'View Details'}
                    </button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Expanded Row Details */}
        {expandedRow && (() => {
          const selectedApp = applications.find(app => app.id === expandedRow);
          if (!selectedApp) return null;

          const formatFieldName = (key: string): string => {
            return key
              .replace(/_/g, ' ')
              .replace(/\b\w/g, l => l.toUpperCase());
          };

          const isUrl = (value: any): boolean => {
            if (typeof value !== 'string') return false;
            return value.startsWith('http://') || value.startsWith('https://');
          };

          const formatFieldValue = (value: any): React.ReactNode => {
            if (value === null || value === undefined || value === '') {
              return <span className="text-gray-400 italic">Not provided</span>;
            }

            if (isUrl(value)) {
              return (
                <a
                  href={value}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:text-blue-800 underline break-all"
                >
                  {value.length > 60 ? `${value.substring(0, 60)}...` : value}
                </a>
              );
            }

            if (Array.isArray(value)) {
              return <span className="text-gray-600">{value.join(', ')}</span>;
            }

            if (typeof value === 'object') {
              return <span className="text-gray-600 font-mono text-xs">{JSON.stringify(value, null, 2)}</span>;
            }

            if (typeof value === 'string' && value.match(/^\d{4}-\d{2}-\d{2}/)) {
              try {
                return <span className="text-gray-600">{new Date(value).toLocaleString()}</span>;
              } catch {
                return <span className="text-gray-600">{value}</span>;
              }
            }

            return <span className="text-gray-600">{String(value)}</span>;
          };

          // Filter out empty values and organize fields
          const fields = Object.entries(selectedApp)
            .filter(([key, value]) => {
              if (key === 'id') return false;
              if (value === null || value === undefined || value === '') return false;
              if (Array.isArray(value) && value.length === 0) return false;
              return true;
            })
            .sort(([a], [b]) => {
              // Prioritize important fields
              const priority: Record<string, number> = {
                'job_title': 1,
                'full_name': 2,
                'email': 3,
                'phone': 4,
                'city': 5,
                'country': 6,
                'submitted_at': 7,
              };
              return (priority[a] || 99) - (priority[b] || 99);
            });

          return (
            <div className="mt-4 p-6 bg-gray-50 rounded-lg border border-gray-200">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Full Details - Application #{expandedRow}
                </h3>
                <button
                  onClick={() => setExpandedRow(null)}
                  className="text-gray-500 hover:text-gray-700 text-sm"
                >
                  ✕ Close
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                {fields.map(([key, value]) => (
                  <div key={key} className="border-b border-gray-200 pb-2">
                    <div className="font-semibold text-gray-700 mb-1">
                      {formatFieldName(key)}
                    </div>
                    <div className="text-gray-600 break-words">
                      {formatFieldValue(value)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })()}
      </CardContent>
    </Card>
  );
}
