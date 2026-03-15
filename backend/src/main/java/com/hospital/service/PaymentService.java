package com.hospital.service;

import com.hospital.entity.Payment;
import com.hospital.entity.Payment.PaymentStatus;
import com.hospital.exception.ResourceNotFoundException;
import com.hospital.repository.PaymentRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

@Service
@Transactional
public class PaymentService {

    private static final Logger log = LoggerFactory.getLogger(PaymentService.class);
    private final PaymentRepository paymentRepository;

    public PaymentService(PaymentRepository paymentRepository) {
        this.paymentRepository = paymentRepository;
    }

    /**
     * Create a payment intent (Stripe stub)
     * In production, integrate with Stripe API:
     *   PaymentIntentCreateParams params = PaymentIntentCreateParams.builder()
     *       .setAmount(amount.multiply(new BigDecimal(100)).longValue())
     *       .setCurrency("usd")
     *       .build();
     *   PaymentIntent intent = PaymentIntent.create(params);
     */
    public Map<String, Object> createPaymentIntent(Long appointmentId, Long patientId, BigDecimal amount) {
        String mockTransactionId = "txn_" + UUID.randomUUID().toString().replace("-", "").substring(0, 16);

        Payment payment = Payment.builder()
                .amount(amount)
                .transactionId(mockTransactionId)
                .status(PaymentStatus.PENDING)
                .build();

        payment = paymentRepository.save(payment);

        Map<String, Object> response = new HashMap<>();
        response.put("paymentId", payment.getId());
        response.put("transactionId", mockTransactionId);
        response.put("amount", amount);
        response.put("status", "PENDING");
        response.put("clientSecret", "pi_mock_" + mockTransactionId); // Stripe client secret stub

        log.info("Payment intent created: amount={}, txn={}", amount, mockTransactionId);
        return response;
    }

    public Payment confirmPayment(String transactionId) {
        Payment payment = paymentRepository.findByTransactionId(transactionId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found: " + transactionId));

        payment.setStatus(PaymentStatus.COMPLETED);
        payment.setPaymentDate(LocalDateTime.now());
        return paymentRepository.save(payment);
    }

    public List<Payment> getPatientPayments(Long patientId) {
        return paymentRepository.findByPatientIdOrderByCreatedAtDesc(patientId);
    }
}
