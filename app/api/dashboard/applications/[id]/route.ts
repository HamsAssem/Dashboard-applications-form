import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Supabase environment variables not configured');
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    if (!supabaseUrl || !supabaseAnonKey) {
      return NextResponse.json(
        { error: 'Supabase environment variables not configured' },
        { status: 500 }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey);
    const { id } = await params;
    const body = await request.json();
    let { field, value } = body;

    console.log('API received RAW:', { field, value, type: typeof value, stringValue: String(value), isNaN: typeof value === 'number' ? isNaN(value) : 'N/A' });

    if (!field) {
      return NextResponse.json(
        { error: 'Field is required' },
        { status: 400 }
      );
    }

    // CRITICAL FIRST CHECK: Handle NaN in all its forms BEFORE any processing
    // JSON.stringify(NaN) produces the string "NaN", so we need to check for both
    const valueStr = String(value).trim();
    if (value === null || value === undefined) {
      // Keep as null
      value = null;
    } else if (typeof value === 'number' && isNaN(value)) {
      console.warn('NaN number detected, converting to null');
      value = null;
    } else if (valueStr === 'NaN' || valueStr.toLowerCase() === 'nan' || valueStr === '"NaN"') {
      console.warn('String "NaN" detected (valueStr:', valueStr, '), converting to null');
      value = null;
    } else if (field === 'rating' && (valueStr === '' || valueStr === 'undefined' || valueStr === 'null')) {
      // For rating field, empty/undefined/null strings should be null
      console.warn('Empty/invalid rating value detected, converting to null');
      value = null;
    }

    console.log('API after NaN check:', { field, value, type: typeof value });

    // Prepare the value to update
    let updateValue: any = value;
    
    // Handle rating field specifically
    if (field === 'rating') {
      // If value is null, undefined, empty string, or any form of NaN, set to null
      if (value === null || value === undefined || value === '') {
        updateValue = null;
      } else {
        // Convert to string first to avoid any number issues
        const valueStr = String(value).trim();
        
        // Check if it's NaN string
        if (valueStr === 'NaN' || valueStr.toLowerCase() === 'nan') {
          console.error('NaN string detected in rating, converting to null');
          updateValue = null;
        } else {
          // Try to parse as integer for validation
          const rating = parseInt(valueStr, 10);
          // Validate the parsed value
          if (isNaN(rating) || rating < 1 || rating > 10) {
            console.error('Invalid rating value:', { original: value, valueStr, parsed: rating });
            return NextResponse.json(
              { error: 'Rating must be between 1 and 10' },
              { status: 400 }
            );
          }
          // ALWAYS store as string to avoid bigint issues (even if column is still integer, this helps)
          updateValue = String(rating);
        }
      }
    } else if (field === 'status') {
      // Status is now free text - just trim and store as string
      if (value !== null && value !== undefined && value !== '') {
        updateValue = String(value).trim();
      } else {
        updateValue = null;
      }
    } else if (field === 'comment') {
      // Comment is text - ensure it's a string
      if (value !== null && value !== undefined && value !== '') {
        updateValue = String(value).trim();
      } else {
        updateValue = null;
      }
    } else {
      // For other fields, convert empty string to null
      if (value === '' || value === undefined) {
        updateValue = null;
      } else {
        updateValue = value;
      }
    }

    // Final safety check: ensure updateValue is never NaN
    if (typeof updateValue === 'number' && isNaN(updateValue)) {
      console.error('updateValue is NaN, converting to null');
      updateValue = null;
    } else if (String(updateValue) === 'NaN' || String(updateValue).toLowerCase() === 'nan') {
      console.error('updateValue stringifies to NaN, converting to null');
      updateValue = null;
    }
    
    // CRITICAL: For rating, comment, and status, ALWAYS ensure they're strings (not numbers) before database update
    // This prevents bigint errors even if the column types haven't been changed yet
    if ((field === 'rating' || field === 'comment' || field === 'status') && updateValue !== null && updateValue !== undefined) {
      updateValue = String(updateValue);
      console.log(`${field} converted to string before DB update:`, updateValue);
    }

    console.log('API final updateValue:', { field, updateValue, type: typeof updateValue });

    // Prepare update object - ensure all values are safe
    const updateData: Record<string, any> = {};
    
    // CRITICAL: Handle the field value with extreme care
    if (field === 'rating' || field === 'comment' || field === 'status') {
      // For these fields, we MUST ensure it's either null or a valid string
      if (updateValue === null || updateValue === undefined) {
        updateData[field] = null;
      } else {
        // Convert to string and validate it's not NaN
        const finalStr = String(updateValue).trim();
        if (finalStr === '' || finalStr === 'NaN' || finalStr.toLowerCase() === 'nan') {
          updateData[field] = null;
        } else {
          updateData[field] = finalStr;
        }
      }
    } else {
      // For other fields
      if (updateValue === null || updateValue === undefined) {
        updateData[field] = null;
      } else {
        updateData[field] = updateValue;
      }
    }
    
    // Add updated_at
    updateData.updated_at = new Date().toISOString();

    // FINAL VALIDATION: Check the updateData object for any NaN values
    for (const [key, val] of Object.entries(updateData)) {
      if (val !== null && val !== undefined) {
        const valStr = String(val);
        if (valStr === 'NaN' || valStr.toLowerCase() === 'nan') {
          console.error(`Found NaN in updateData[${key}], converting to null`);
          updateData[key] = null;
        }
      }
    }

    console.log('API updateData BEFORE Supabase:', JSON.stringify(updateData, null, 2));
    console.log('API updateData field value:', updateData[field], 'type:', typeof updateData[field]);
    
    // One more check: stringify and check for "NaN"
    const stringified = JSON.stringify(updateData);
    if (stringified.includes('"NaN"') || stringified.includes('NaN')) {
      console.error('WARNING: updateData contains NaN after stringify!', stringified);
      // Replace any NaN with null
      const cleaned = JSON.parse(stringified.replace(/"NaN"/g, 'null').replace(/NaN/g, 'null'));
      Object.assign(updateData, cleaned);
      console.log('Cleaned updateData:', JSON.stringify(updateData, null, 2));
    }

    // Validate id is a valid number
    const applicationId = parseInt(id, 10);
    if (isNaN(applicationId)) {
      console.error('Invalid application ID:', id);
      return NextResponse.json(
        { error: 'Invalid application ID' },
        { status: 400 }
      );
    }

    console.log('About to update Supabase with:', {
      id: applicationId,
      updateData: JSON.stringify(updateData),
      fieldValue: updateData[field],
      fieldValueType: typeof updateData[field],
      updateDataKeys: Object.keys(updateData)
    });

    // Update the application
    // Use .maybeSingle() instead of .single() to handle cases where row might not exist
    console.log('Executing Supabase update with:', {
      id: applicationId,
      updateData: JSON.stringify(updateData, null, 2)
    });
    
    const { data, error } = await supabase
      .from('telesales_applications')
      .update(updateData)
      .eq('id', applicationId)
      .select()
      .maybeSingle();
    
    console.log('Supabase update result:', {
      hasData: !!data,
      hasError: !!error,
      error: error ? error.message : null,
      dataPreview: data ? { id: data.id, [field]: data[field] } : null
    });

    if (error) {
      console.error('Supabase update error:', error);
      console.error('Error details:', JSON.stringify(error, null, 2));
      console.error('Update data sent:', JSON.stringify(updateData, null, 2));
      console.error('Original field:', field, 'Original value:', value, 'Type:', typeof value);
      console.error('Final updateValue:', updateValue, 'Type:', typeof updateValue);
      console.error('Application ID used:', applicationId);
      
      // If it's a bigint error, provide helpful message
      if (error.message && error.message.includes('bigint')) {
        return NextResponse.json(
          { 
            error: `Database column type issue: The ${field} column is still INTEGER/BIGINT. Please run the SQL script to change it to TEXT. Error: ${error.message}` 
          },
          { status: 500 }
        );
      }
      
      return NextResponse.json(
        { error: `Failed to update application: ${error.message}` },
        { status: 500 }
      );
    }

    // Check if data was returned (might be null if row doesn't exist)
    if (!data) {
      console.warn('Update succeeded but no data returned. Verifying update...');
      
      // Verify the update actually worked by fetching the row
      const { data: verifyData, error: verifyError } = await supabase
        .from('telesales_applications')
        .select()
        .eq('id', applicationId)
        .maybeSingle();
      
      if (verifyError) {
        console.error('Error verifying update:', verifyError);
        return NextResponse.json(
          { error: `Update may have failed: ${verifyError.message}` },
          { status: 500 }
        );
      }
      
      if (!verifyData) {
        console.error('Application not found after update. ID:', applicationId);
        return NextResponse.json(
          { error: 'Application not found' },
          { status: 404 }
        );
      }
      
      console.log('Update verified. New value:', verifyData[field]);
      console.log('Full verified data:', JSON.stringify(verifyData, null, 2));
      return NextResponse.json({ 
        success: true, 
        message: 'Update completed successfully',
        data: verifyData 
      });
    }

    console.log('Update successful. Returned data:', {
      id: data.id,
      [field]: data[field],
      updated_at: data.updated_at
    });
    console.log('Full returned data:', JSON.stringify(data, null, 2));

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error('Error updating application:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
