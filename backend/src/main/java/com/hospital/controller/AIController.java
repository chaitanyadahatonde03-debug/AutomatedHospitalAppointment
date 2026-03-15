package com.hospital.controller;

import com.hospital.dto.AIDTO.*;
import com.hospital.dto.ApiResponse;
import com.hospital.service.AIService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ai")
public class AIController {

    private final AIService aiService;

    public AIController(AIService aiService) {
        this.aiService = aiService;
    }

    @PostMapping("/symptom-checker")
    public ResponseEntity<ApiResponse<SymptomCheckerResponse>> checkSymptoms(
            @RequestBody SymptomCheckerRequest request) {
        return ResponseEntity.ok(ApiResponse.success(aiService.checkSymptoms(request)));
    }

    @PostMapping("/doctor-recommendation")
    public ResponseEntity<ApiResponse<List<DoctorRecommendation>>> recommendDoctors(
            @RequestBody DoctorRecommendationRequest request) {
        return ResponseEntity.ok(ApiResponse.success(aiService.recommendDoctors(request)));
    }
}
