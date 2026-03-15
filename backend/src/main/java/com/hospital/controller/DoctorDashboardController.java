package com.hospital.controller;

import com.hospital.dto.ApiResponse;
import com.hospital.dto.AppointmentDTO.AppointmentResponse;
import com.hospital.security.JwtAuthenticationFilter.CustomUserDetails;
import com.hospital.service.AppointmentService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/doctor")
public class DoctorDashboardController {

    private final AppointmentService appointmentService;

    public DoctorDashboardController(AppointmentService appointmentService) {
        this.appointmentService = appointmentService;
    }

    @GetMapping("/appointments")
    public ResponseEntity<ApiResponse<List<AppointmentResponse>>> getMyAppointments(Authentication auth) {
        CustomUserDetails user = (CustomUserDetails) auth.getDetails();
        return ResponseEntity.ok(ApiResponse.success(
                appointmentService.getDoctorAppointments(user.userId())));
    }

    @GetMapping("/appointments/today")
    public ResponseEntity<ApiResponse<List<AppointmentResponse>>> getTodayAppointments(Authentication auth) {
        CustomUserDetails user = (CustomUserDetails) auth.getDetails();
        return ResponseEntity.ok(ApiResponse.success(
                appointmentService.getDoctorAppointmentsForDate(user.userId(), LocalDate.now())));
    }
}
