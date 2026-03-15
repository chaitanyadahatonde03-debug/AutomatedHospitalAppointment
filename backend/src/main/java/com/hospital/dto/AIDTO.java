package com.hospital.dto;

import lombok.*;
import java.util.List;

public class AIDTO {

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class SymptomCheckerRequest {
        private List<String> symptoms;
        private String description;
        private Integer age;
        private String gender;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class SymptomCheckerResponse {
        private List<String> possibleConditions;
        private List<String> recommendedSpecializations;
        private String severity; // LOW, MODERATE, HIGH, CRITICAL
        private String advice;
        private List<DoctorRecommendation> recommendedDoctors;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class DoctorRecommendationRequest {
        private List<String> symptoms;
        private String specialization;
        private String preferredDate;
        private Double maxFee;
        private Double minRating;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class DoctorRecommendation {
        private Long doctorId;
        private String doctorName;
        private String specialization;
        private Double rating;
        private Double fee;
        private Double matchScore;
        private Boolean isAvailable;
        private String nextAvailableSlot;
    }
}
