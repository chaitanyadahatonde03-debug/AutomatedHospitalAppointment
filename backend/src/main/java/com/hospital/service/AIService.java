package com.hospital.service;

import com.hospital.dto.AIDTO.*;
import com.hospital.entity.Doctor;
import com.hospital.repository.DoctorRepository;
import com.hospital.repository.TimeSlotRepository;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class AIService {

    private final DoctorRepository doctorRepository;
    private final TimeSlotRepository timeSlotRepository;

    // Symptom-to-specialization mapping (rule-based AI)
    private static final Map<String, List<String>> SYMPTOM_MAP = new HashMap<>();
    static {
        SYMPTOM_MAP.put("chest pain", List.of("Cardiologist", "General Medicine"));
        SYMPTOM_MAP.put("heart", List.of("Cardiologist"));
        SYMPTOM_MAP.put("palpitations", List.of("Cardiologist"));
        SYMPTOM_MAP.put("headache", List.of("Neurologist", "General Medicine"));
        SYMPTOM_MAP.put("migraine", List.of("Neurologist"));
        SYMPTOM_MAP.put("dizziness", List.of("Neurologist", "ENT"));
        SYMPTOM_MAP.put("seizure", List.of("Neurologist"));
        SYMPTOM_MAP.put("skin rash", List.of("Dermatologist"));
        SYMPTOM_MAP.put("acne", List.of("Dermatologist"));
        SYMPTOM_MAP.put("itching", List.of("Dermatologist"));
        SYMPTOM_MAP.put("joint pain", List.of("Orthopedic Surgeon", "General Medicine"));
        SYMPTOM_MAP.put("back pain", List.of("Orthopedic Surgeon"));
        SYMPTOM_MAP.put("fracture", List.of("Orthopedic Surgeon"));
        SYMPTOM_MAP.put("fever", List.of("General Medicine", "Pediatrician"));
        SYMPTOM_MAP.put("cold", List.of("General Medicine", "ENT"));
        SYMPTOM_MAP.put("cough", List.of("General Medicine", "ENT"));
        SYMPTOM_MAP.put("sore throat", List.of("ENT", "General Medicine"));
        SYMPTOM_MAP.put("ear pain", List.of("ENT"));
        SYMPTOM_MAP.put("eye pain", List.of("Ophthalmologist"));
        SYMPTOM_MAP.put("vision", List.of("Ophthalmologist"));
        SYMPTOM_MAP.put("anxiety", List.of("Psychiatry"));
        SYMPTOM_MAP.put("depression", List.of("Psychiatry"));
        SYMPTOM_MAP.put("insomnia", List.of("Psychiatry", "Neurologist"));
        SYMPTOM_MAP.put("pregnancy", List.of("Gynecologist"));
        SYMPTOM_MAP.put("menstrual", List.of("Gynecologist"));
        SYMPTOM_MAP.put("child", List.of("Pediatrician"));
        SYMPTOM_MAP.put("stomach", List.of("General Medicine", "Gastroenterologist"));
        SYMPTOM_MAP.put("breathing", List.of("Pulmonologist", "General Medicine"));
    }

    public AIService(DoctorRepository doctorRepository, TimeSlotRepository timeSlotRepository) {
        this.doctorRepository = doctorRepository;
        this.timeSlotRepository = timeSlotRepository;
    }

    public SymptomCheckerResponse checkSymptoms(SymptomCheckerRequest request) {
        Set<String> specializations = new LinkedHashSet<>();
        List<String> possibleConditions = new ArrayList<>();
        String severity = "LOW";

        // Match symptoms to specializations
        List<String> allSymptoms = new ArrayList<>(request.getSymptoms());
        if (request.getDescription() != null) {
            allSymptoms.add(request.getDescription().toLowerCase());
        }

        for (String symptom : allSymptoms) {
            String lower = symptom.toLowerCase().trim();
            for (Map.Entry<String, List<String>> entry : SYMPTOM_MAP.entrySet()) {
                if (lower.contains(entry.getKey())) {
                    specializations.addAll(entry.getValue());
                }
            }
        }

        // Determine severity based on symptom count and type
        if (allSymptoms.stream().anyMatch(s ->
                s.toLowerCase().contains("chest pain") || s.toLowerCase().contains("seizure") ||
                s.toLowerCase().contains("breathing difficulty") || s.toLowerCase().contains("unconscious"))) {
            severity = "CRITICAL";
        } else if (allSymptoms.size() >= 3) {
            severity = "HIGH";
        } else if (allSymptoms.size() >= 2) {
            severity = "MODERATE";
        }

        if (specializations.isEmpty()) {
            specializations.add("General Medicine");
        }

        // Generate advice
        String advice = switch (severity) {
            case "CRITICAL" -> "Please seek immediate medical attention or visit the emergency room.";
            case "HIGH" -> "We recommend scheduling an appointment as soon as possible.";
            case "MODERATE" -> "Please schedule an appointment at your earliest convenience.";
            default -> "You may book a routine appointment for a check-up.";
        };

        // Find recommended doctors
        List<DoctorRecommendation> recommendations = getRecommendedDoctors(
                new ArrayList<>(specializations), null, null);

        return SymptomCheckerResponse.builder()
                .possibleConditions(possibleConditions)
                .recommendedSpecializations(new ArrayList<>(specializations))
                .severity(severity)
                .advice(advice)
                .recommendedDoctors(recommendations)
                .build();
    }

    public List<DoctorRecommendation> recommendDoctors(DoctorRecommendationRequest request) {
        return getRecommendedDoctors(
                request.getSymptoms() != null ? request.getSymptoms() : List.of(),
                request.getMaxFee(),
                request.getMinRating()
        );
    }

    private List<DoctorRecommendation> getRecommendedDoctors(List<String> specializations,
                                                              Double maxFee, Double minRating) {
        List<Doctor> allDoctors = doctorRepository.findByIsActiveTrue();

        return allDoctors.stream()
                .filter(d -> specializations.isEmpty() || specializations.stream()
                        .anyMatch(s -> d.getSpecialization().toLowerCase().contains(s.toLowerCase())))
                .filter(d -> maxFee == null || (d.getConsultationFee() != null &&
                        d.getConsultationFee().doubleValue() <= maxFee))
                .filter(d -> minRating == null || (d.getRating() != null &&
                        d.getRating().doubleValue() >= minRating))
                .map(d -> {
                    double matchScore = calculateMatchScore(d, specializations);
                    boolean hasSlots = !timeSlotRepository.findByDoctorIdAndIsActiveTrue(d.getId()).isEmpty();

                    return DoctorRecommendation.builder()
                            .doctorId(d.getId())
                            .doctorName(d.getFullName())
                            .specialization(d.getSpecialization())
                            .rating(d.getRating() != null ? d.getRating().doubleValue() : 0.0)
                            .fee(d.getConsultationFee() != null ? d.getConsultationFee().doubleValue() : 0.0)
                            .matchScore(matchScore)
                            .isAvailable(hasSlots)
                            .build();
                })
                .sorted(Comparator.comparingDouble(DoctorRecommendation::getMatchScore).reversed())
                .limit(10)
                .collect(Collectors.toList());
    }

    private double calculateMatchScore(Doctor doctor, List<String> specializations) {
        double score = 0.0;

        // Rating weight: 40%
        if (doctor.getRating() != null) {
            score += doctor.getRating().doubleValue() * 8; // max 40 points
        }

        // Experience weight: 30%
        if (doctor.getExperienceYears() != null) {
            score += Math.min(doctor.getExperienceYears(), 30); // max 30 points
        }

        // Specialization match: 20%
        if (!specializations.isEmpty() && specializations.stream()
                .anyMatch(s -> doctor.getSpecialization().toLowerCase().contains(s.toLowerCase()))) {
            score += 20;
        }

        // Available for video: 10%
        if (doctor.getAvailableForVideo() != null && doctor.getAvailableForVideo()) {
            score += 10;
        }

        return Math.round(score * 10.0) / 10.0;
    }
}
