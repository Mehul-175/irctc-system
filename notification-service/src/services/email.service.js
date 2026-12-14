const nodemailer = require('nodemailer');
const logger = require('../config/logger');
const config = require('../config');
const { getOtpTemplate, getWelcomeTemplate } = require('../templates');

const transporter = nodemailer.createTransport({
     service: 'gmail',
     auth: {
          user: config.EMAIL_USER,
          pass: config.EMAIL_PASS,
     },
});

class EmailService {
     constructor() {
          this.from = `"${config.APP_NAME}" <${config.EMAIL_USER}>`;
          this.maxRetries = 3;
     }

     async sendWithRetry(msg, attempt = 1) {
          try {
               await transporter.sendMail(msg);
               logger.info(`Email sent successfully to ${msg.to}`, {
                    subject: msg.subject,
                    attempt,
               });
               return { success: true };
          } catch (error) {
               logger.error(`Email sending failed (attempt ${attempt}/${this.maxRetries})`, {
                    to: msg.to,
                    error: error.message,
                    code: error.code,
               });

               if (attempt >= this.maxRetries) throw error;

               const delay = 2 ** (attempt - 1) * 1000;
               await new Promise((resolve) => setTimeout(resolve, delay));
               return this.sendWithRetry(msg, attempt + 1);
          }
     }

     async sendOtpEmail(email, otp, ttlMinutes) {
          return this.sendWithRetry({
               to: email,
               from: this.from,
               subject: `Your ${config.APP_NAME} verification code`,
               html: getOtpTemplate(otp, ttlMinutes),
          });
     }

     async sendWelcomeEmail(email, firstName) {
          return this.sendWithRetry({
               to: email,
               from: this.from,
               subject: `Welcome to ${config.APP_NAME} - Email Verified`,
               html: getWelcomeTemplate(firstName),
          });
     }
}

module.exports = new EmailService();