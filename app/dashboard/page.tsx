'use client';

import { useState, useEffect } from 'react';
import { DashboardTable } from '@/components/dashboard-table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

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

export default function DashboardPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [filteredApplications, setFilteredApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [selectedJobTitle, setSelectedJobTitle] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [columnFilters, setColumnFilters] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchApplications();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [applications, selectedJobTitle, searchTerm, columnFilters]);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch('/api/dashboard/applications');
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Failed to fetch applications: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      setApplications(data);
      setFilteredApplications(data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load applications';
      setError(errorMessage);
      console.error('Error fetching applications:', err);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...applications];

    if (selectedJobTitle !== 'all') {
      filtered = filtered.filter(app => app.job_title === selectedJobTitle);
    }

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(app => 
        app.full_name?.toLowerCase().includes(term) ||
        app.email?.toLowerCase().includes(term) ||
        app.phone?.includes(term)
      );
    }

    Object.entries(columnFilters).forEach(([column, value]) => {
      // Only apply filter if value is not empty
      if (value && value.trim() !== '') {
        filtered = filtered.filter(app => {
          const appValue = app[column];
          
          // Special handling for date fields (submitted_at)
          if (column === 'submitted_at') {
            try {
              if (!appValue) return false;
              
              // Convert app value to date string (YYYY-MM-DD)
              const appDate = new Date(appValue);
              if (isNaN(appDate.getTime())) return false;
              
              const appDateStr = appDate.toISOString().split('T')[0];
              const filterDate = value.trim();
              
              // Only filter if filterDate is a valid date string (YYYY-MM-DD format)
              // Date input type always returns YYYY-MM-DD format when filled
              if (!filterDate || filterDate.length !== 10) {
                // If invalid or empty, don't filter (show all)
                return true;
              }
              
              // Exact match - compare date strings
              return appDateStr === filterDate;
            } catch (error) {
              console.error('Date filter error:', error, { appValue, value });
              // On error, don't filter (show the item)
              return true;
            }
          }
          
          if (typeof appValue === 'string') {
            return appValue.toLowerCase().includes(value.toLowerCase());
          }
          if (Array.isArray(appValue)) {
            return JSON.stringify(appValue).toLowerCase().includes(value.toLowerCase());
          }
          return String(appValue).toLowerCase().includes(value.toLowerCase());
        });
      }
    });

    setFilteredApplications(filtered);
  };

  const handleColumnFilterChange = (column: string, value: string) => {
    setColumnFilters(prev => {
      const newFilters = { ...prev };
      // Remove the filter key if value is empty, otherwise set it
      if (!value || value.trim() === '') {
        delete newFilters[column];
      } else {
        newFilters[column] = value;
      }
      return newFilters;
    });
  };

  const handleApplicationUpdate = async (id: number, field: string, value: any) => {
    try {
      console.log('handleApplicationUpdate START - field:', field, 'value:', value, 'type:', typeof value);
      
      // Ensure we never send NaN - convert to null
      let safeValue = value;
      
      // FIRST: Check for NaN in all forms BEFORE any processing
      if (value === null || value === undefined || value === '') {
        safeValue = null;
      } else if (typeof value === 'number' && isNaN(value)) {
        console.warn('NaN number detected, converting to null');
        safeValue = null;
      } else if (String(value).toLowerCase() === 'nan' || String(value) === 'NaN') {
        console.warn('String "NaN" detected, converting to null');
        safeValue = null;
      } else if (field === 'rating') {
        // For rating, validate and convert to string
        const valueStr = String(value).trim();
        if (valueStr === '' || valueStr === 'NaN' || valueStr.toLowerCase() === 'nan') {
          safeValue = null;
        } else {
          const numValue = parseInt(valueStr, 10);
          if (isNaN(numValue) || numValue < 1 || numValue > 10) {
            console.warn('Invalid rating value, converting to null');
            safeValue = null;
          } else {
            // Convert to string to avoid bigint issues
            safeValue = String(numValue);
          }
        }
      } else if (field === 'comment' || field === 'status') {
        // For comment and status, ensure they're strings
        const valueStr = String(value).trim();
        safeValue = valueStr === '' ? null : valueStr;
      }
      
      // FINAL CHECK: Never send NaN in any form
      if (safeValue !== null && safeValue !== undefined) {
        const safeValueStr = String(safeValue);
        if (safeValueStr === 'NaN' || safeValueStr.toLowerCase() === 'nan') {
          console.error('Final NaN check failed, converting to null');
          safeValue = null;
        } else if (typeof safeValue === 'number' && isNaN(safeValue)) {
          console.error('Final NaN number check failed, converting to null');
          safeValue = null;
        }
      }
      
      console.log('handleApplicationUpdate - sending:', { field, value: safeValue, type: typeof safeValue });
      
      // Final check: JSON.stringify converts NaN to "NaN" string
      const testStringified = JSON.stringify({ field, value: safeValue });
      if (testStringified.includes('"NaN"')) {
        console.error('NaN detected in JSON stringify, converting to null');
        safeValue = null;
      }
      
      // ABSOLUTE FINAL CHECK: Before sending, verify the value one more time
      if (safeValue !== null && safeValue !== undefined) {
        const finalCheck = String(safeValue);
        if (finalCheck === 'NaN' || finalCheck.toLowerCase() === 'nan') {
          console.error('FINAL NaN check failed, forcing to null');
          safeValue = null;
        }
      }
      
      // Create the request body manually to avoid any JSON.stringify NaN issues
      const requestBody = {
        field,
        value: safeValue === null || safeValue === undefined ? null : safeValue
      };
      
      // One more check on the request body
      if (requestBody.value !== null && String(requestBody.value).toLowerCase() === 'nan') {
        console.error('Request body contains NaN, forcing to null');
        requestBody.value = null;
      }
      
      console.log('FINAL REQUEST:', requestBody);
      
      const response = await fetch(`/api/dashboard/applications/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to update application');
      }

      // Get the response data
      const responseData = await response.json();
      console.log('Update response:', responseData);

      // Update local state with the data from the server
      if (responseData.data) {
        // Use the data returned from the server (most accurate)
        setApplications(prev => 
          prev.map(app => 
            app.id === id 
              ? { ...app, ...responseData.data }
              : app
          )
        );
      } else {
        // Fallback: update with the value we sent
        setApplications(prev => 
          prev.map(app => 
            app.id === id 
              ? { ...app, [field]: safeValue, updated_at: new Date().toISOString() }
              : app
          )
        );
      }
    } catch (error) {
      console.error('Error updating application:', error);
      throw error;
    }
  };

  const jobTitles = Array.from(new Set(applications.map(app => app.job_title).filter(Boolean))).filter(title => title.toLowerCase() !== 'test');

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading applications...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-red-600 mb-4">{error}</p>
              <button
                onClick={fetchApplications}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Retry
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Applications Dashboard</h1>
          <p className="text-gray-600">View and filter all job applications</p>
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Filters</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="job-title-filter">Job Title</Label>
                <Select value={selectedJobTitle} onValueChange={setSelectedJobTitle}>
                  <SelectTrigger id="job-title-filter">
                    <SelectValue placeholder="All Job Titles" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Job Titles</SelectItem>
                    {jobTitles.map(title => (
                      <SelectItem key={title} value={title}>
                        {title.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="search">Search (Name, Email, Phone)</Label>
                <Input
                  id="search"
                  type="text"
                  placeholder="Search applications..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <div className="flex items-end">
                <div className="text-sm text-gray-600">
                  Showing {filteredApplications.length} of {applications.length} applications
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <DashboardTable
          applications={filteredApplications}
          selectedJobTitle={selectedJobTitle}
          columnFilters={columnFilters}
          onColumnFilterChange={handleColumnFilterChange}
          onApplicationUpdate={handleApplicationUpdate}
        />
      </div>
    </div>
  );
}
