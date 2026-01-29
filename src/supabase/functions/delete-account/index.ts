// HITRO Account Deletion Handler - Supabase Edge Function
// Complies with GDPR Article 17 (Right to Erasure)

import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { sendAccountDeletionConfirmation } from '../_shared/email.ts'

serve(async (req) => {
  try {
    const { userId, deletionReason } = await req.json()
    
    console.log(`🗑️ Account deletion requested for user: ${userId}`)
    console.log(`Reason: ${deletionReason}`)
    
    // Get auth token from request
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      throw new Error('Missing authorization header')
    }
    
    const token = authHeader.replace('Bearer ', '')
    
    // Initialize Supabase client with user's auth
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { 
        global: { 
          headers: { Authorization: authHeader } 
        } 
      }
    )
    
    // Initialize admin client for privileged operations
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )
    
    // 1. Verify user is deleting their own account
    const { data: { user }, error: authError } = await supabase.auth.getUser(token)
    
    if (authError || !user) {
      console.error('Auth verification failed:', authError)
      throw new Error('Invalid authentication')
    }
    
    if (user.id !== userId) {
      console.error(`Authorization failed: ${user.id} tried to delete ${userId}`)
      throw new Error('Unauthorized: You can only delete your own account')
    }
    
    console.log(`✅ User verified: ${user.email}`)
    
    // 2. Fetch user data before deletion (for email)
    const { data: userData, error: userError } = await supabaseAdmin
      .from('users')
      .select('*, tenant_id')
      .eq('id', userId)
      .single()
    
    if (userError) {
      console.error('Failed to fetch user data:', userError)
      throw userError
    }
    
    if (userData.is_deleted) {
      console.warn('User already deleted')
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: 'Account already deleted' 
        }),
        { 
          status: 400, 
          headers: { "Content-Type": "application/json" } 
        }
      )
    }
    
    console.log(`📋 User data: ${userData.first_name} ${userData.last_name} (${userData.email})`)
    console.log(`Type: ${userData.type}, Tenant: ${userData.tenant_id}`)
    
    // 3. Check for active orders (clients) or tasks (talents)
    if (userData.type === 'client') {
      const { count: activeOrders } = await supabaseAdmin
        .from('orders')
        .select('*', { count: 'exact', head: true })
        .eq('client_id', userId)
        .in('status', ['pending', 'confirmed', 'in-progress'])
      
      if (activeOrders && activeOrders > 0) {
        console.warn(`User has ${activeOrders} active orders`)
        // Note: In production, you might want to prevent deletion or require order cancellation first
      }
    }
    
    if (userData.type === 'talent') {
      const { count: activeTasks } = await supabaseAdmin
        .from('order_tasks')
        .select('*', { count: 'exact', head: true })
        .eq('assigned_to', userId)
        .in('status', ['pending', 'in-progress'])
      
      if (activeTasks && activeTasks > 0) {
        console.warn(`Talent has ${activeTasks} active tasks`)
        // Note: In production, you might want to require task completion or reassignment
      }
    }
    
    // 4. Call database function for pseudonymization
    console.log('🔄 Starting pseudonymization process...')
    
    const { data: deletionResult, error: deletionError } = await supabaseAdmin.rpc('delete_user_account', {
      target_user_id: userId,
      deletion_reason_param: deletionReason
    })
    
    if (deletionError) {
      console.error('Deletion function failed:', deletionError)
      throw new Error(`Account deletion failed: ${deletionError.message}`)
    }
    
    console.log(`✅ Pseudonymization completed:`, deletionResult)
    console.log(`Pseudonym: ${deletionResult.pseudonym}`)
    console.log(`Affected orders: ${deletionResult.affected_records?.orders || 0}`)
    console.log(`Affected tasks: ${deletionResult.affected_records?.tasks || 0}`)
    
    // 5. Delete auth user from Supabase Auth
    // Note: This removes the ability to log in
    const { error: authDeleteError } = await supabaseAdmin.auth.admin.deleteUser(userId)
    
    if (authDeleteError) {
      console.error('Auth deletion failed:', authDeleteError)
      // Don't throw - user data is already pseudonymized, this is just cleanup
    } else {
      console.log(`✅ Auth user deleted from Supabase Auth`)
    }
    
    // 6. Delete user-specific files from storage (optional)
    // Note: Depends on your storage structure
    try {
      const { data: files } = await supabaseAdmin
        .storage
        .from('user-uploads')
        .list(`${userId}/`)
      
      if (files && files.length > 0) {
        const filePaths = files.map(file => `${userId}/${file.name}`)
        await supabaseAdmin
          .storage
          .from('user-uploads')
          .remove(filePaths)
        
        console.log(`🗑️ Deleted ${files.length} user files from storage`)
      }
    } catch (storageError) {
      console.error('Storage cleanup failed:', storageError)
      // Don't throw - not critical
    }
    
    // 7. Send confirmation email
    try {
      await sendAccountDeletionConfirmation(
        userData.email,
        deletionResult.pseudonym,
        deletionResult.deleted_at
      )
      console.log(`📧 Confirmation email sent to: ${userData.email}`)
    } catch (emailError) {
      console.error('Email sending failed:', emailError)
      // Don't fail the deletion if email fails
    }
    
    // 8. Log final audit event (using admin client since user is deleted)
    await supabaseAdmin
      .from('audit_log')
      .insert({
        tenant_id: userData.tenant_id,
        user_id: userId, // Will be NULL after user deletion
        action: 'user.account_deleted',
        resource_type: 'user',
        resource_id: userId,
        details: {
          deletion_reason: deletionReason,
          pseudonym: deletionResult.pseudonym,
          affected_orders: deletionResult.affected_records?.orders || 0,
          affected_tasks: deletionResult.affected_records?.tasks || 0,
          original_email: userData.email,
          user_type: userData.type
        },
        severity: 'critical'
      })
    
    console.log(`✅ Audit log recorded`)
    
    // 9. Sign out user (cleanup)
    await supabase.auth.signOut()
    
    console.log(`✅ Account deletion completed successfully for: ${deletionResult.pseudonym}`)
    
    return new Response(
      JSON.stringify({ 
        success: true,
        message: 'Account deleted successfully',
        data: {
          pseudonym: deletionResult.pseudonym,
          deleted_at: deletionResult.deleted_at,
          affected_records: deletionResult.affected_records
        }
      }),
      { 
        headers: { "Content-Type": "application/json" },
        status: 200
      }
    )
    
  } catch (error) {
    console.error('❌ Account deletion failed:', error)
    
    return new Response(
      JSON.stringify({ 
        success: false,
        error: error.message,
        details: 'Account deletion failed. Please contact support@hitro.app'
      }),
      { 
        status: 400, 
        headers: { "Content-Type": "application/json" } 
      }
    )
  }
})
