package com.hospital.service;

import com.hospital.dto.AppointmentDTO.*;
import com.hospital.entity.*;
import com.hospital.entity.Appointment.AppointmentStatus;
import com.hospital.entity.Appointment.AppointmentType;
import com.hospital.exception.*;
import com.hospital.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class AppointmentService {

    private static final Logger log = LoggerFactory.getLogger(AppointmentService.class);

    private final AppointmentRepository appointmentRepository;
    private final UserRepository userRepository;
    private final DoctorRepository doctorRepository;
    private final QRCodeService qrCodeService;

    public AppointmentService(AppointmentRepository appointmentRepository,
                              UserRepository userRepository, DoctorRepository doctorRepository,
                              QRCodeService qrCodeService) {
        this.appointmentRepository = appointmentRepository;
        this.userRepository = userRepository;
        this.doctorRepository = doctorRepository;
        this.qrCodeService = qrCodeService;
    }

    public AppointmentResponse bookAppointment(Long patientId, BookRequest request) {
        User patient = userRepository.findById(patientId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient", patientId));

        Doctor doctor = doctorRepository.findById(request.getDoctorId())
                .orElseThrow(() -> new ResourceNotFoundException("Doctor", request.getDoctorId()));

        LocalDate date = LocalDate.parse(request.getAppointmentDate());
        LocalTime startTime = LocalTime.parse(request.getStartTime());
        LocalTime endTime = LocalTime.parse(request.getEndTime());

        // Check for double booking
        List<Appointment> conflicts = appointmentRepository.findConflictingAppointments(
                doctor.getId(), date, startTime, endTime);
        if (!conflicts.isEmpty()) {
            throw new ConflictException("This time slot is already booked. Please choose another slot.");
        }

        // Calculate queue number
        long existingCount = appointmentRepository.countDoctorAppointmentsByDate(doctor.getId(), date);
        int queueNumber = (int) existingCount + 1;

        // Create appointment
        Appointment appointment = Appointment.builder()
                .patient(patient)
                .doctor(doctor)
                .appointmentDate(date)
                .startTime(startTime)
                .endTime(endTime)
                .status(AppointmentStatus.CONFIRMED)
                .type(request.getType() != null && request.getType().equals("VIDEO") ?
                        AppointmentType.VIDEO : AppointmentType.IN_PERSON)
                .reason(request.getReason())
                .queueNumber(queueNumber)
                .build();

        // Generate QR code
        String qrData = String.format("APPT-%d-%s-%s-%s",
                appointment.getQueueNumber(), date, doctor.getFullName(), patient.getFirstName());
        try {
            String qrCode = qrCodeService.generateQRCodeBase64(qrData);
            appointment.setQrCode(qrCode);
        } catch (Exception e) {
            log.warn("Failed to generate QR code: {}", e.getMessage());
        }

        appointment = appointmentRepository.save(appointment);
        log.info("Appointment booked: patient={}, doctor={}, date={}", patient.getEmail(), doctor.getEmail(), date);

        return mapToResponse(appointment);
    }

    public AppointmentResponse rescheduleAppointment(Long patientId, RescheduleRequest request) {
        Appointment appointment = appointmentRepository.findById(request.getAppointmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Appointment", request.getAppointmentId()));

        if (!appointment.getPatient().getId().equals(patientId)) {
            throw new BadRequestException("You can only reschedule your own appointments");
        }

        if (appointment.getStatus() == AppointmentStatus.CANCELLED ||
            appointment.getStatus() == AppointmentStatus.COMPLETED) {
            throw new BadRequestException("Cannot reschedule a " + appointment.getStatus() + " appointment");
        }

        LocalDate newDate = LocalDate.parse(request.getNewDate());
        LocalTime newStart = LocalTime.parse(request.getNewStartTime());
        LocalTime newEnd = LocalTime.parse(request.getNewEndTime());

        // Check conflicts
        List<Appointment> conflicts = appointmentRepository.findConflictingAppointments(
                appointment.getDoctor().getId(), newDate, newStart, newEnd);
        if (!conflicts.isEmpty()) {
            throw new ConflictException("The new time slot is already booked");
        }

        // Cancel old appointment
        appointment.setStatus(AppointmentStatus.CANCELLED);
        appointment.setCancellationReason("Rescheduled by patient");
        appointmentRepository.save(appointment);

        // Create new appointment
        Appointment newAppt = Appointment.builder()
                .patient(appointment.getPatient())
                .doctor(appointment.getDoctor())
                .appointmentDate(newDate)
                .startTime(newStart)
                .endTime(newEnd)
                .status(AppointmentStatus.CONFIRMED)
                .type(appointment.getType())
                .reason(appointment.getReason())
                .rescheduledFrom(appointment)
                .build();

        long count = appointmentRepository.countDoctorAppointmentsByDate(appointment.getDoctor().getId(), newDate);
        newAppt.setQueueNumber((int) count + 1);

        newAppt = appointmentRepository.save(newAppt);
        log.info("Appointment rescheduled: old={}, new={}", appointment.getId(), newAppt.getId());

        return mapToResponse(newAppt);
    }

    public void cancelAppointment(Long patientId, CancelRequest request) {
        Appointment appointment = appointmentRepository.findById(request.getAppointmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Appointment", request.getAppointmentId()));

        if (!appointment.getPatient().getId().equals(patientId)) {
            throw new BadRequestException("You can only cancel your own appointments");
        }

        if (appointment.getStatus() == AppointmentStatus.COMPLETED) {
            throw new BadRequestException("Cannot cancel a completed appointment");
        }

        appointment.setStatus(AppointmentStatus.CANCELLED);
        appointment.setCancellationReason(request.getReason());
        appointmentRepository.save(appointment);
        log.info("Appointment cancelled: id={}", appointment.getId());
    }

    public List<AppointmentResponse> getPatientAppointments(Long patientId) {
        return appointmentRepository.findByPatientIdOrderByAppointmentDateDesc(patientId)
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    public List<AppointmentResponse> getDoctorAppointments(Long doctorId) {
        return appointmentRepository.findByDoctorIdOrderByAppointmentDateDesc(doctorId)
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    public List<AppointmentResponse> getDoctorAppointmentsForDate(Long doctorId, LocalDate date) {
        return appointmentRepository.findByDoctorIdAndAppointmentDate(doctorId, date)
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    public AppointmentResponse updateStatus(StatusUpdateRequest request) {
        Appointment appointment = appointmentRepository.findById(request.getAppointmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Appointment", request.getAppointmentId()));

        appointment.setStatus(AppointmentStatus.valueOf(request.getStatus().toUpperCase()));
        if (request.getNotes() != null) {
            appointment.setNotes(request.getNotes());
        }
        appointment = appointmentRepository.save(appointment);
        return mapToResponse(appointment);
    }

    public AppointmentResponse getById(Long id) {
        return mapToResponse(appointmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment", id)));
    }

    private AppointmentResponse mapToResponse(Appointment a) {
        return AppointmentResponse.builder()
                .id(a.getId())
                .patientId(a.getPatient().getId())
                .patientName(a.getPatient().getFirstName() + " " + a.getPatient().getLastName())
                .doctorId(a.getDoctor().getId())
                .doctorName(a.getDoctor().getFullName())
                .specialization(a.getDoctor().getSpecialization())
                .appointmentDate(a.getAppointmentDate().toString())
                .startTime(a.getStartTime().toString())
                .endTime(a.getEndTime().toString())
                .status(a.getStatus().name())
                .type(a.getType().name())
                .reason(a.getReason())
                .notes(a.getNotes())
                .queueNumber(a.getQueueNumber())
                .qrCode(a.getQrCode())
                .consultationFee(a.getDoctor().getConsultationFee())
                .createdAt(a.getCreatedAt() != null ? a.getCreatedAt().toString() : null)
                .build();
    }
}
