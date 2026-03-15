package com.hospital.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
public class NotificationService {

    private static final Logger log = LoggerFactory.getLogger(NotificationService.class);
    private final JavaMailSender mailSender;

    @Value("${spring.mail.username:noreply@hospital.com}")
    private String fromEmail;

    public NotificationService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    @Async
    public void sendAppointmentConfirmation(String toEmail, String patientName, String doctorName,
                                            String date, String time) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail);
            message.setSubject("Appointment Confirmed - Smart Hospital");
            message.setText(String.format(
                "Dear %s,\n\n" +
                "Your appointment has been confirmed:\n\n" +
                "Doctor: %s\n" +
                "Date: %s\n" +
                "Time: %s\n\n" +
                "Please arrive 15 minutes before your appointment.\n\n" +
                "Thank you,\nSmart Hospital Team", patientName, doctorName, date, time));
            mailSender.send(message);
            log.info("Confirmation email sent to: {}", toEmail);
        } catch (Exception e) {
            log.warn("Failed to send email to {}: {}", toEmail, e.getMessage());
        }
    }

    @Async
    public void sendCancellationNotification(String toEmail, String patientName, String doctorName,
                                             String date) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail);
            message.setSubject("Appointment Cancelled - Smart Hospital");
            message.setText(String.format(
                "Dear %s,\n\n" +
                "Your appointment with %s on %s has been cancelled.\n\n" +
                "If you need to rebook, please visit our website.\n\n" +
                "Thank you,\nSmart Hospital Team", patientName, doctorName, date));
            mailSender.send(message);
            log.info("Cancellation email sent to: {}", toEmail);
        } catch (Exception e) {
            log.warn("Failed to send cancellation email to {}: {}", toEmail, e.getMessage());
        }
    }

    /**
     * SMS notification stub - integrate Twilio here
     * Example:
     * Twilio.init(accountSid, authToken);
     * Message.creator(new PhoneNumber(to), new PhoneNumber(from), body).create();
     */
    public void sendSMS(String phoneNumber, String message) {
        log.info("[SMS STUB] To: {}, Message: {}", phoneNumber, message);
        // TODO: Integrate Twilio SDK
    }
}
