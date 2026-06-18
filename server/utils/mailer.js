const { Resend } = require('resend');
require('dotenv').config();

const resend = new Resend(process.env.RESEND_API_KEY);

const sendOTP = async (email, otp, purpose = "verification") => {
  const isSetup = !!process.env.RESEND_API_KEY;
  
  const subject = purpose === "verification" 
    ? "Welcome to humanOS! Verify your email." 
    : "Your password reset code";

  // Terminal fallback if API key isn't provided yet
  if (!isSetup) {
    console.log(`\n================= OTP GENERATED =================`);
    console.log(`To: ${email}`);
    console.log(`Subject: ${subject}`);
    console.log(`CODE: ${otp}`);
    console.log(`=================================================\n`);
    return true; 
  }

  try {
    const { data, error } = await resend.emails.send({
      // Until you buy your own domain name (e.g. yourname.com), Resend only allows 
      // you to send messages to yourself using this onboarding email address.
      from: 'onboarding@resend.dev', 
      to: email, 
      subject,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
          <h2 style="color: #6b9e1f;">humanOS Verification</h2>
          <p>You requested a code for ${purpose}. Please use the code below:</p>
          <div style="font-size: 24px; font-weight: bold; padding: 10px 20px; background: #edf5d8; display: inline-block; border-radius: 8px; margin: 15px 0;">
            ${otp}
          </div>
          <p style="font-size: 12px; color: #777;">This code will expire in 15 minutes. If you did not request this, please ignore this email.</p>
        </div>
      `
    });

    if (error) {
      console.error("Resend API Error:", error);
      return false;
    }
    
    return true;
  } catch (error) {
    console.error("Error sending email via Resend:", error);
    return false;
  }
};

module.exports = { sendOTP };
