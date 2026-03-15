package com.hospital.dto;

import lombok.*;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public class AppointmentDTO {

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class BookRequest {
        private Long doctorId;
        private String appointmentDate;
        private String startTime;
        private String endTime;
        private String type; // IN_PERSON, VIDEO
        private String reason;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class RescheduleRequest {
        private Long appointmentId;
        private String newDate;
        private String newStartTime;
        private String newEndTime;
        private String reason;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class CancelRequest {
        private Long appointmentId;
        private String reason;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class AppointmentResponse {
        private Long id;
        private Long patientId;
        private String patientName;
        private Long doctorId;
        private String doctorName;
        private String specialization;
        private String appointmentDate;
        private String startTime;
        private String endTime;
        private String status;
        private String type;
        private String reason;
        private String notes;
        private Integer queueNumber;
        private String qrCode;
        private BigDecimal consultationFee;
        private String createdAt;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class StatusUpdateRequest {
        private Long appointmentId;
        private String status;
        private String notes;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class DoctorResponse {
        private Long id;
        private String firstName;
        private String lastName;
        private String email;
        private String specialization;
        private String qualification;
        private Integer experienceYears;
        private String departmentName;
        private Long departmentId;
        private String bio;
        private String profileImage;
        private BigDecimal consultationFee;
        private BigDecimal rating;
        private Integer totalReviews;
        private Boolean availableForVideo;
        private List<TimeSlotResponse> timeSlots;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class TimeSlotResponse {
        private Long id;
        private String dayOfWeek;
        private String startTime;
        private String endTime;
        private Integer maxPatients;
        private Boolean isActive;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class DashboardStats {
        private long totalAppointments;
        private long todayAppointments;
        private long totalPatients;
        private long totalDoctors;
        private long pendingAppointments;
        private long completedAppointments;
        private long cancelledAppointments;
        private BigDecimal totalRevenue;
        private BigDecimal monthlyRevenue;
        private List<Map<String, Object>> appointmentTrends;
        private List<Map<String, Object>> departmentStats;
        private List<Map<String, Object>> revenueData;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class QueueStatus {
        private Long appointmentId;
        private String patientName;
        private Integer queueNumber;
        private String estimatedWaitTime;
        private String status;
        private String doctorName;
    }
}
