import { Request, Response } from 'express';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function handleContactForm(req: Request, res: Response) {
  const { name, email, subject, message } = req.body;

  // Validation
  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    return res.status(400).json({
      success: false,
      error: 'Validation Error',
      message: 'Name is required.',
      field: 'name',
    });
  }

  if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    return res.status(400).json({
      success: false,
      error: 'Validation Error',
      message: 'A valid email address is required.',
      field: 'email',
    });
  }

  if (!message || typeof message !== 'string' || message.trim().length < 10) {
    return res.status(400).json({
      success: false,
      error: 'Validation Error',
      message: 'Message must be at least 10 characters long.',
      field: 'message',
    });
  }

  if (message.trim().length > 3000) {
    return res.status(400).json({
      success: false,
      error: 'Validation Error',
      message: 'Message exceeds the 3,000 character limit.',
      field: 'message',
    });
  }

  // Sanitized payload logged to server
  const sanitizedSubmission = {
    name: name.trim(),
    email: email.trim().toLowerCase(),
    subject: typeof subject === 'string' ? subject.trim() : 'Inquiry',
    message: message.trim(),
    receivedAt: new Date().toISOString(),
  };

  console.log('[Contact Submission Received]:', sanitizedSubmission);

  return res.status(200).json({
    success: true,
    message:
      'Inquiry validated and logged successfully. Note: Automated SMTP dispatch is unconfigured in development; please email directly for guaranteed immediate correspondence.',
    submission: {
      name: sanitizedSubmission.name,
      email: sanitizedSubmission.email,
      subject: sanitizedSubmission.subject,
      receivedAt: sanitizedSubmission.receivedAt,
    },
  });
}
