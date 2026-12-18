import { NextResponse } from 'next/server';
import { Resend } from 'resend';

// Initialize Resend only when API key is available
const getResendClient = () => {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new Resend(apiKey);
};

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, message } = body;

    // Validate inputs
    if (!name || !email || !message) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      );
    }

    // Email configuration
    const recipientEmail = 'jainbipul435@gmail.com';
    
    // Get Resend client
    const resend = getResendClient();
    
    if (!resend) {
      console.error('RESEND_API_KEY is not configured');
      return NextResponse.json(
        { error: 'Email service is not configured. Please contact the administrator.' },
        { status: 500 }
      );
    }
    
    // Send email using Resend
    try {
      await resend.emails.send({
        from: 'Harbor Estates <onboarding@resend.dev>',
        to: recipientEmail,
        replyTo: email,
        subject: `Website Contact: ${name}`,
        text: `New contact from Harbor Estates website\n\nName: ${name}\nEmail: ${email}\n\nMessage:\n${message}\n\nSubmitted: ${new Date().toLocaleString()}`,
        html: `
          <!DOCTYPE html>
          <html lang="en">
            <head>
              <meta charset="UTF-8">
              <meta name="viewport" content="width=device-width, initial-scale=1.0">
              <title>New Contact Form</title>
            </head>
            <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif; background-color: #f3f4f6;">
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; padding: 20px;">
                <tr>
                  <td align="center">
                    <table width="600" cellpadding="0" cellspacing="0" style="background-color: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                      <!-- Header -->
                      <tr>
                        <td style="background: linear-gradient(135deg, #10b981, #059669); padding: 30px; text-align: center;">
                          <h1 style="margin: 0; color: white; font-size: 24px;">Harbor Estates</h1>
                          <p style="margin: 8px 0 0 0; color: rgba(255,255,255,0.9); font-size: 14px;">New Website Contact</p>
                        </td>
                      </tr>
                      <!-- Content -->
                      <tr>
                        <td style="padding: 30px;">
                          <table width="100%" cellpadding="0" cellspacing="0">
                            <tr>
                              <td style="padding-bottom: 20px;">
                                <strong style="color: #059669;">Name:</strong>
                                <div style="margin-top: 5px; padding: 12px; background: #f9fafb; border-radius: 6px;">${name}</div>
                              </td>
                            </tr>
                            <tr>
                              <td style="padding-bottom: 20px;">
                                <strong style="color: #059669;">Email:</strong>
                                <div style="margin-top: 5px; padding: 12px; background: #f9fafb; border-radius: 6px;">
                                  <a href="mailto:${email}" style="color: #10b981; text-decoration: none;">${email}</a>
                                </div>
                              </td>
                            </tr>
                            <tr>
                              <td style="padding-bottom: 20px;">
                                <strong style="color: #059669;">Message:</strong>
                                <div style="margin-top: 5px; padding: 12px; background: #f9fafb; border-radius: 6px; white-space: pre-wrap;">${message}</div>
                              </td>
                            </tr>
                            <tr>
                              <td>
                                <p style="color: #6b7280; font-size: 12px; margin: 0;">Submitted: ${new Date().toLocaleString()}</p>
                              </td>
                            </tr>
                          </table>
                        </td>
                      </tr>
                      <!-- Footer -->
                      <tr>
                        <td style="background: #f9fafb; padding: 20px; text-align: center; border-top: 1px solid #e5e7eb;">
                          <p style="margin: 0; color: #6b7280; font-size: 12px;">Harbor Estates Contact Form</p>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </body>
          </html>
        `,
      });

      console.log('Email sent successfully to:', recipientEmail);

      return NextResponse.json({
        success: true,
        message: 'Thank you! We will contact you within 24 hours.',
      });
    } catch (emailError) {
      console.error('Email sending failed:', emailError);
      
      // Log the form data even if email fails
      console.log('Contact Form Data (email failed):', {
        to: recipientEmail,
        from: email,
        name,
        message,
        timestamp: new Date().toISOString(),
      });

      // Return error to user
      return NextResponse.json(
        { error: 'Failed to send email. Please try again or contact us directly.' },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('Contact form error:', error);
    return NextResponse.json(
      { error: 'Failed to submit form. Please try again.' },
      { status: 500 }
    );
  }
}


