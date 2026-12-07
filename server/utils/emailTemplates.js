export function generateForgetPasswordEmailTemplate(resetPasswordUrl) {
  return `
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Reset Your Password - APM System</title>
      </head>

      <body style="
        margin: 0;
        padding: 0;
        background-color: #f4f7fb;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif;
        color: #1f2937;
      ">

        <table
          width="100%"
          cellpadding="0"
          cellspacing="0"
          border="0"
          style="background-color: #f4f7fb; padding: 40px 15px;"
        >
          <tr>
            <td align="center">

              <!-- Main Container -->
              <table
                width="100%"
                cellpadding="0"
                cellspacing="0"
                border="0"
                style="
                  max-width: 620px;
                  background-color: #ffffff;
                  border-radius: 16px;
                  overflow: hidden;
                  box-shadow: 0 10px 35px rgba(15, 23, 42, 0.08);
                "
              >

                <!-- Header -->
                <tr>
                  <td style="
                    padding: 32px 40px;
                    background: linear-gradient(135deg, #111827, #1e3a8a);
                    text-align: center;
                  ">

                    <div style="
                      display: inline-block;
                      width: 58px;
                      height: 58px;
                      line-height: 58px;
                      background-color: rgba(255,255,255,0.12);
                      border: 1px solid rgba(255,255,255,0.2);
                      border-radius: 14px;
                      color: #ffffff;
                      font-size: 25px;
                      font-weight: 700;
                      margin-bottom: 14px;
                    ">
                      A
                    </div>

                    <h1 style="
                      margin: 0;
                      color: #ffffff;
                      font-size: 24px;
                      font-weight: 700;
                      letter-spacing: -0.5px;
                    ">
                      APM SYSTEM
                    </h1>

                    <p style="
                      margin: 8px 0 0;
                      color: rgba(255,255,255,0.75);
                      font-size: 13px;
                    ">
                      Project Management • Collaboration • Productivity
                    </p>

                  </td>
                </tr>

                <!-- Content -->
                <tr>
                  <td style="padding: 42px 40px 35px;">

                    <div style="
                      width: 52px;
                      height: 52px;
                      background-color: #eff6ff;
                      border-radius: 50%;
                      text-align: center;
                      line-height: 52px;
                      font-size: 24px;
                      margin-bottom: 22px;
                    ">
                      🔐
                    </div>

                    <h2 style="
                      margin: 0 0 14px;
                      color: #111827;
                      font-size: 26px;
                      line-height: 1.3;
                      font-weight: 700;
                    ">
                      Reset your password
                    </h2>

                    <p style="
                      margin: 0 0 18px;
                      color: #4b5563;
                      font-size: 15px;
                      line-height: 1.7;
                    ">
                      We received a request to reset the password associated
                      with your APM System account.
                    </p>

                    <p style="
                      margin: 0 0 28px;
                      color: #4b5563;
                      font-size: 15px;
                      line-height: 1.7;
                    ">
                      Click the button below to create a new password and
                      regain secure access to your account.
                    </p>

                    <!-- CTA -->
                    <table
                      cellpadding="0"
                      cellspacing="0"
                      border="0"
                      width="100%"
                    >
                      <tr>
                        <td align="center">

                          <a
                            href="${resetPasswordUrl}"
                            style="
                              display: inline-block;
                              padding: 14px 32px;
                              background-color: #2563eb;
                              color: #ffffff;
                              text-decoration: none;
                              font-size: 15px;
                              font-weight: 600;
                              border-radius: 9px;
                              box-shadow: 0 6px 16px rgba(37, 99, 235, 0.25);
                            "
                          >
                            Reset My Password →
                          </a>

                        </td>
                      </tr>
                    </table>

                    <!-- Expiry Notice -->
                    <table
                      width="100%"
                      cellpadding="0"
                      cellspacing="0"
                      border="0"
                      style="
                        margin-top: 30px;
                        background-color: #f8fafc;
                        border: 1px solid #e5e7eb;
                        border-radius: 10px;
                      "
                    >
                      <tr>
                        <td style="padding: 16px 18px;">

                          <p style="
                            margin: 0;
                            color: #374151;
                            font-size: 13px;
                            line-height: 1.6;
                          ">
                            <strong style="color: #111827;">
                              ⏱ Security notice
                            </strong>
                            <br />
                            This password reset link is temporary and should
                            only be used by you. For your security, please
                            complete the reset as soon as possible.
                          </p>

                        </td>
                      </tr>
                    </table>

                    <!-- Security Warning -->
                    <p style="
                      margin: 28px 0 0;
                      color: #6b7280;
                      font-size: 13px;
                      line-height: 1.7;
                    ">
                      If you did not request a password reset, you can safely
                      ignore this email. Your password will remain unchanged,
                      and no action is required.
                    </p>

                    <p style="
                      margin: 25px 0 0;
                      color: #374151;
                      font-size: 14px;
                      line-height: 1.6;
                    ">
                      Stay secure,<br />
                      <strong style="color: #111827;">
                        The APM System Team
                      </strong>
                    </p>

                  </td>
                </tr>

                <!-- Footer -->
                <tr>
                  <td style="
                    padding: 25px 40px;
                    background-color: #f8fafc;
                    border-top: 1px solid #eef2f7;
                    text-align: center;
                  ">

                    <p style="
                      margin: 0 0 8px;
                      color: #6b7280;
                      font-size: 12px;
                    ">
                      © ${new Date().getFullYear()} APM System. All rights reserved.
                    </p>

                    <p style="
                      margin: 0;
                      color: #9ca3af;
                      font-size: 11px;
                      line-height: 1.5;
                    ">
                      This is an automated security email. Please do not reply
                      directly to this message.
                    </p>

                  </td>
                </tr>

              </table>

              <!-- Bottom Text -->
              <p style="
                max-width: 620px;
                margin: 20px auto 0;
                text-align: center;
                color: #9ca3af;
                font-size: 11px;
                line-height: 1.5;
              ">
                APM System — Your workspace for smarter project management.
              </p>

            </td>
          </tr>
        </table>

      </body>
    </html>
  `;
}

export function generateRequestAcceptedTemplate(supervisorName){
  return `
    <div style="font-family: Arial; padding: 20px; background:#fff; border: 1px solid #ddd; border-radius:8px">
      <h2 style="color: #10b981;">✅ Supervisor Request Accepted</h2>
      <p>Your supervisor request has been accepted by <strong>${supervisorName}</strong>.</p>
      <p>You can now start working on your project and upload files.</p>
    </div>
  `;
}

export function generateRequestRejectedTemplate(supervisorName){
  return `
    <div style="font-family: Arial; padding: 20px; background:#fff; border: 1px solid #ddd; border-radius:8px">
      <h2 style="color: #10b981;">❌ Supervisor Request Rejected</h2>
      <p>Your supervisor request has been rejected by <strong>${supervisorName}</strong>.</p>
      <p>You can try requesting another supervisor.</p>
    </div>
  `;
}