// HITRO Email Notification Service
// Supports SendGrid, AWS SES, and Resend

// Choose your email provider by setting EMAI L_PROVIDER env variable
const EMAIL_PROVIDER = Deno.env.get('EMAIL_PROVIDER') || 'sendgrid'

/**
 * Send email using configured provider
 */
async function sendEmail(to: string, subject: string, html: string) {
  const provider = EMAIL_PROVIDER.toLowerCase()
  
  switch (provider) {
    case 'sendgrid':
      return await sendViaSendGrid(to, subject, html)
    case 'resend':
      return await sendViaResend(to, subject, html)
    case 'aws-ses':
      return await sendViaAWSSES(to, subject, html)
    default:
      console.log('📧 Email (mock):', { to, subject })
      return { success: true, provider: 'mock' }
  }
}

/**
 * SendGrid implementation
 */
async function sendViaSendGrid(to: string, subject: string, html: string) {
  const apiKey = Deno.env.get('SENDGRID_API_KEY')
  if (!apiKey) {
    throw new Error('SENDGRID_API_KEY not configured')
  }
  
  const response = await fetch('https://api.sendgrid.com/v3/mail/send', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      personalizations: [{
        to: [{ email: to }]
      }],
      from: {
        email: 'noreply@hitro.app',
        name: 'HITRO'
      },
      subject,
      content: [{
        type: 'text/html',
        value: html
      }]
    })
  })
  
  if (!response.ok) {
    const error = await response.text()
    throw new Error(`SendGrid error: ${error}`)
  }
  
  return { success: true, provider: 'sendgrid' }
}

/**
 * Resend implementation
 */
async function sendViaResend(to: string, subject: string, html: string) {
  const apiKey = Deno.env.get('RESEND_API_KEY')
  if (!apiKey) {
    throw new Error('RESEND_API_KEY not configured')
  }
  
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from: 'HITRO <noreply@hitro.app>',
      to: [to],
      subject,
      html
    })
  })
  
  if (!response.ok) {
    const error = await response.text()
    throw new Error(`Resend error: ${error}`)
  }
  
  return { success: true, provider: 'resend' }
}

/**
 * AWS SES implementation
 */
async function sendViaAWSSES(to: string, subject: string, html: string) {
  // Note: Requires AWS SDK - simplified version
  console.warn('AWS SES not fully implemented - using mock')
  return { success: true, provider: 'aws-ses-mock' }
}

/**
 * GDPR Data Export Ready Email
 */
export async function sendDataExportReadyEmail(
  to: string,
  downloadUrl: string,
  expiresAt: string
) {
  const subject = '🔒 Your HITRO data export is ready'
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #DC2626 0%, #EA580C 100%); color: white; padding: 30px; border-radius: 8px 8px 0 0; text-align: center; }
        .content { background: white; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 8px 8px; }
        .button { display: inline-block; background: #DC2626; color: white !important; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: 600; margin: 20px 0; }
        .button:hover { background: #B91C1C; }
        .warning { background: #FEF3C7; border-left: 4px solid #F59E0B; padding: 15px; margin: 20px 0; border-radius: 4px; }
        .info { background: #DBEAFE; border-left: 4px solid #3B82F6; padding: 15px; margin: 20px 0; border-radius: 4px; }
        .footer { text-align: center; color: #6B7280; font-size: 12px; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb; }
        ul { padding-left: 20px; }
        code { background: #F3F4F6; padding: 2px 6px; border-radius: 3px; font-family: monospace; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1 style="margin: 0; font-size: 28px;">🔒 Your Data Export is Ready</h1>
        </div>
        
        <div class="content">
          <p>Hello,</p>
          
          <p>Your HITRO data export has been successfully generated and is ready for download.</p>
          
          <div style="text-align: center;">
            <a href="${downloadUrl}" class="button">Download Encrypted Export</a>
          </div>
          
          <div class="warning">
            <strong>⚠️ Important Security Information:</strong>
            <ul>
              <li>This download link expires on <strong>${new Date(expiresAt).toLocaleString('en-US', { dateStyle: 'full', timeStyle: 'short' })}</strong></li>
              <li>The file is encrypted with <strong>AES-256-GCM</strong> using your password</li>
              <li>We <strong>cannot recover</strong> your password if you forget it</li>
              <li>This is a <strong>single-use link</strong> for security</li>
            </ul>
          </div>
          
          <div class="info">
            <strong>📦 What's included in your export:</strong>
            <ul>
              <li><strong>export.json</strong> - Your complete data in JSON format</li>
              <li><strong>README.txt</strong> - Instructions for decryption</li>
              <li>Additional CSV files (if applicable)</li>
            </ul>
          </div>
          
          <h3>🔓 How to decrypt your export:</h3>
          <ol>
            <li>Download the encrypted ZIP file</li>
            <li>Use the password you provided when requesting the export</li>
            <li>Extract the files using your favorite ZIP tool</li>
          </ol>
          
          <p style="font-size: 14px; color: #6B7280; margin-top: 30px;">
            This export was generated in compliance with <strong>GDPR Article 20 (Data Portability)</strong>.<br>
            Your data is encrypted and will be automatically deleted from our servers after the expiration date.
          </p>
        </div>
        
        <div class="footer">
          <p>Questions or need help?<br>
          Contact our Data Protection Officer: <a href="mailto:dpo@hitro.app">dpo@hitro.app</a></p>
          
          <p style="margin-top: 15px;">
            © ${new Date().getFullYear()} HITRO. All rights reserved.<br>
            🛡️ <strong>Secure by Design</strong>
          </p>
        </div>
      </div>
    </body>
    </html>
  `
  
  return await sendEmail(to, subject, html)
}

/**
 * Account Deletion Confirmation Email
 */
export async function sendAccountDeletionConfirmation(
  to: string,
  pseudonym: string,
  deletedAt: string
) {
  const subject = '✅ Your HITRO account has been deleted'
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #DC2626 0%, #EA580C 100%); color: white; padding: 30px; border-radius: 8px 8px 0 0; text-align: center; }
        .content { background: white; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 8px 8px; }
        .info-box { background: #DBEAFE; border-left: 4px solid #3B82F6; padding: 15px; margin: 20px 0; border-radius: 4px; }
        .footer { text-align: center; color: #6B7280; font-size: 12px; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb; }
        code { background: #F3F4F6; padding: 2px 6px; border-radius: 3px; font-family: monospace; font-weight: 600; }
        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        th, td { padding: 12px; text-align: left; border-bottom: 1px solid #e5e7eb; }
        th { background: #F9FAFB; font-weight: 600; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1 style="margin: 0; font-size: 28px;">✅ Account Deletion Confirmed</h1>
        </div>
        
        <div class="content">
          <p>Your HITRO account has been successfully deleted as requested.</p>
          
          <div class="info-box">
            <strong>🔐 Deletion Details:</strong><br>
            <ul>
              <li>Deleted on: <strong>${new Date(deletedAt).toLocaleString('en-US', { dateStyle: 'full', timeStyle: 'short' })}</strong></li>
              <li>Account pseudonymized as: <code>${pseudonym}</code></li>
              <li>Status: All personal data removed</li>
            </ul>
          </div>
          
          <h3>✅ What has been deleted:</h3>
          <ul>
            <li>Your name, email, phone number, date of birth</li>
            <li>Avatar and profile photo</li>
            <li>Address, company details, tax ID, bank information</li>
            <li>Social media links, bio, portfolio</li>
            <li>All personally identifiable information (PII)</li>
          </ul>
          
          <h3>⚠️ What has been preserved:</h3>
          <p>For legal and business continuity reasons, the following data is retained (in anonymized form):</p>
          
          <table>
            <tr>
              <th>Data Type</th>
              <th>Retention Period</th>
              <th>Reason</th>
            </tr>
            <tr>
              <td>Financial records & invoices</td>
              <td>7 years</td>
              <td>Legal requirement (tax law)</td>
            </tr>
            <tr>
              <td>Project records & orders</td>
              <td>3 years</td>
              <td>Business continuity</td>
            </tr>
            <tr>
              <td>Audit logs</td>
              <td>5 years</td>
              <td>Security compliance</td>
            </tr>
          </table>
          
          <p>All preserved records show your identity as <code>${pseudonym}</code> instead of your personal information.</p>
          
          <h3>🚫 What you can no longer do:</h3>
          <ul>
            <li>Log in to your HITRO account</li>
            <li>Access any services or features</li>
            <li>Create a new account with the same email for 30 days</li>
          </ul>
          
          <div class="info-box">
            <strong>📞 Need to contact us?</strong><br>
            If you have questions about this deletion or need to discuss retained data, please contact our Data Protection Officer:
            <a href="mailto:dpo@hitro.app">dpo@hitro.app</a>
          </div>
          
          <p style="font-size: 14px; color: #6B7280; margin-top: 30px;">
            This deletion was performed in compliance with <strong>GDPR Article 17 (Right to Erasure)</strong>.<br>
            Your privacy and data protection rights are important to us.
          </p>
        </div>
        
        <div class="footer">
          <p>
            © ${new Date().getFullYear()} HITRO. All rights reserved.<br>
            🛡️ <strong>GDPR Compliant</strong>
          </p>
        </div>
      </div>
    </body>
    </html>
  `
  
  return await sendEmail(to, subject, html)
}

/**
 * Security Alert Email (for suspicious activity)
 */
export async function sendSecurityAlert(
  to: string,
  alertType: string,
  details: string
) {
  const subject = `🚨 Security Alert: ${alertType}`
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #DC2626; color: white; padding: 30px; border-radius: 8px 8px 0 0; text-align: center; }
        .content { background: white; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 8px 8px; }
        .alert { background: #FEE2E2; border: 2px solid #DC2626; padding: 20px; margin: 20px 0; border-radius: 8px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1 style="margin: 0; font-size: 28px;">🚨 Security Alert</h1>
        </div>
        
        <div class="content">
          <div class="alert">
            <h3 style="margin-top: 0; color: #DC2626;">${alertType}</h3>
            <p>${details}</p>
          </div>
          
          <p>If you did not authorize this action, please contact us immediately at <a href="mailto:security@hitro.app">security@hitro.app</a></p>
        </div>
      </div>
    </body>
    </html>
  `
  
  return await sendEmail(to, subject, html)
}
