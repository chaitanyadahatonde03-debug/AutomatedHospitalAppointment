package com.hospital.controller;

import com.hospital.dto.ApiResponse;
import com.hospital.dto.AppointmentDTO.*;
import com.hospital.security.JwtAuthenticationFilter.CustomUserDetails;
import com.hospital.service.AppointmentService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/appointments")
public class AppointmentController {

    private final AppointmentService appointmentService;

    public AppointmentController(AppointmentService appointmentService) {
        this.appointmentService = appointmentService;
    }

    @PostMapping("/book")
    public ResponseEntity<ApiResponse<AppointmentResponse>> bookAppointment(
            @RequestBody BookRequest request, Authentication auth) {
        CustomUserDetails user = (CustomUserDetails) auth.getDetails();
        AppointmentResponse response = appointmentService.bookAppointment(user.userId(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Appointment booked successfully", response));
    }

    @PutMapping("/reschedule")
    public ResponseEntity<ApiResponse<AppointmentResponse>> rescheduleAppointment(
            @RequestBody RescheduleRequest request, Authentication auth) {
        CustomUserDetails user = (CustomUserDetails) auth.getDetails();
        AppointmentResponse response = appointmentService.rescheduleAppointment(user.userId(), request);
        return ResponseEntity.ok(ApiResponse.success("Appointment rescheduled", response));
    }

    @DeleteMapping("/cancel")
    public ResponseEntity<ApiResponse<Void>> cancelAppointment(
            @RequestBody CancelRequest request, Authentication auth) {
        CustomUserDetails user = (CustomUserDetails) auth.getDetails();
        appointmentService.cancelAppointment(user.userId(), request);
        return ResponseEntity.ok(ApiResponse.success("Appointment cancelled", null));
    }

    @GetMapping("/history")
    public ResponseEntity<ApiResponse<List<AppointmentResponse>>> getHistory(Authentication auth) {
        CustomUserDetails user = (CustomUserDetails) auth.getDetails();
        return ResponseEntity.ok(ApiResponse.success(
                appointmentService.getPatientAppointments(user.userId())));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<AppointmentResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(appointmentService.getById(id)));
    }

    @PutMapping("/status")
    public ResponseEntity<ApiResponse<AppointmentResponse>> updateStatus(
            @RequestBody StatusUpdateRequest request) {
        return ResponseEntity.ok(ApiResponse.success(appointmentService.updateStatus(request)));
    }
}
