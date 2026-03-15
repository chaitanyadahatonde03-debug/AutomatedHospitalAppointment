package com.hospital.service;

import com.hospital.dto.AppointmentDTO.*;
import com.hospital.entity.Doctor;
import com.hospital.entity.TimeSlot;
import com.hospital.exception.ResourceNotFoundException;
import com.hospital.repository.DoctorRepository;
import com.hospital.repository.TimeSlotRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class DoctorService {

    private final DoctorRepository doctorRepository;
    private final TimeSlotRepository timeSlotRepository;

    public DoctorService(DoctorRepository doctorRepository, TimeSlotRepository timeSlotRepository) {
        this.doctorRepository = doctorRepository;
        this.timeSlotRepository = timeSlotRepository;
    }

    public List<DoctorResponse> getAllDoctors() {
        return doctorRepository.findByIsActiveTrue()
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    public DoctorResponse getDoctorById(Long id) {
        Doctor doctor = doctorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor", id));
        return mapToResponse(doctor);
    }

    public List<DoctorResponse> searchDoctors(String specialization, Integer minExperience, Double minRating) {
        return doctorRepository.searchDoctors(specialization, minExperience, minRating)
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    public List<DoctorResponse> getDoctorsBySpecialization(String specialization) {
        return doctorRepository.findBySpecializationIgnoreCase(specialization)
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    public List<DoctorResponse> getDoctorsByDepartment(Long departmentId) {
        return doctorRepository.findByDepartmentId(departmentId)
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    public List<String> getAllSpecializations() {
        return doctorRepository.findAllSpecializations();
    }

    public List<TimeSlotResponse> getDoctorTimeSlots(Long doctorId) {
        return timeSlotRepository.findByDoctorIdAndIsActiveTrue(doctorId)
                .stream().map(this::mapSlotToResponse).collect(Collectors.toList());
    }

    private DoctorResponse mapToResponse(Doctor d) {
        List<TimeSlotResponse> slots = timeSlotRepository.findByDoctorIdAndIsActiveTrue(d.getId())
                .stream().map(this::mapSlotToResponse).collect(Collectors.toList());

        return DoctorResponse.builder()
                .id(d.getId())
                .firstName(d.getFirstName())
                .lastName(d.getLastName())
                .email(d.getEmail())
                .specialization(d.getSpecialization())
                .qualification(d.getQualification())
                .experienceYears(d.getExperienceYears())
                .departmentName(d.getDepartment() != null ? d.getDepartment().getName() : null)
                .departmentId(d.getDepartment() != null ? d.getDepartment().getId() : null)
                .bio(d.getBio())
                .profileImage(d.getProfileImage())
                .consultationFee(d.getConsultationFee())
                .rating(d.getRating())
                .totalReviews(d.getTotalReviews())
                .availableForVideo(d.getAvailableForVideo())
                .timeSlots(slots)
                .build();
    }

    private TimeSlotResponse mapSlotToResponse(TimeSlot s) {
        return TimeSlotResponse.builder()
                .id(s.getId())
                .dayOfWeek(s.getDayOfWeek().name())
                .startTime(s.getStartTime().toString())
                .endTime(s.getEndTime().toString())
                .maxPatients(s.getMaxPatients())
                .isActive(s.getIsActive())
                .build();
    }
}
