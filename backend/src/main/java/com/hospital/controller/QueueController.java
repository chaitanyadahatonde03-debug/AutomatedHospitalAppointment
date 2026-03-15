package com.hospital.controller;

import com.hospital.dto.ApiResponse;
import com.hospital.dto.AppointmentDTO.QueueStatus;
import com.hospital.service.QueueService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/queue")
public class QueueController {

    private final QueueService queueService;

    public QueueController(QueueService queueService) {
        this.queueService = queueService;
    }

    @GetMapping("/doctor/{doctorId}")
    public ResponseEntity<ApiResponse<List<QueueStatus>>> getDoctorQueue(@PathVariable Long doctorId) {
        return ResponseEntity.ok(ApiResponse.success(queueService.getDoctorQueue(doctorId)));
    }
}
