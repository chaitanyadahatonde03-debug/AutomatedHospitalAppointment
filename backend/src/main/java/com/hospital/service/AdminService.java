package com.hospital.service;

import com.hospital.dto.AppointmentDTO.*;
import com.hospital.entity.Appointment.AppointmentStatus;
import com.hospital.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@Service
@Transactional(readOnly = true)
public class AdminService {

    private final AppointmentRepository appointmentRepository;
    private final UserRepository userRepository;
    private final DoctorRepository doctorRepository;
    private final PaymentRepository paymentRepository;
    private final DepartmentRepository departmentRepository;

    public AdminService(AppointmentRepository appointmentRepository, UserRepository userRepository,
                        DoctorRepository doctorRepository, PaymentRepository paymentRepository,
                        DepartmentRepository departmentRepository) {
        this.appointmentRepository = appointmentRepository;
        this.userRepository = userRepository;
        this.doctorRepository = doctorRepository;
        this.paymentRepository = paymentRepository;
        this.departmentRepository = departmentRepository;
    }

    public DashboardStats getDashboardStats() {
        long totalAppointments = appointmentRepository.count();
        long todayAppointments = appointmentRepository.countTodayAppointments();
        long totalPatients = userRepository.countPatients();
        long totalDoctors = doctorRepository.countActiveDoctors();
        long pending = appointmentRepository.countByStatus(AppointmentStatus.PENDING);
        long completed = appointmentRepository.countByStatus(AppointmentStatus.COMPLETED);
        long cancelled = appointmentRepository.countByStatus(AppointmentStatus.CANCELLED);
        BigDecimal totalRevenue = paymentRepository.getTotalRevenue();

        // Monthly revenue
        LocalDateTime monthStart = LocalDate.now().withDayOfMonth(1).atStartOfDay();
        LocalDateTime monthEnd = LocalDateTime.now();
        BigDecimal monthlyRevenue = paymentRepository.getRevenueByDateRange(monthStart, monthEnd);

        // Appointment trends (last 7 days)
        List<Map<String, Object>> trends = new ArrayList<>();
        for (int i = 6; i >= 0; i--) {
            LocalDate date = LocalDate.now().minusDays(i);
            long count = appointmentRepository.countByDate(date);
            Map<String, Object> entry = new HashMap<>();
            entry.put("date", date.toString());
            entry.put("count", count);
            trends.add(entry);
        }

        // Department stats
        List<Map<String, Object>> deptStats = new ArrayList<>();
        departmentRepository.findByIsActiveTrue().forEach(dept -> {
            Map<String, Object> stat = new HashMap<>();
            stat.put("department", dept.getName());
            stat.put("doctorCount", doctorRepository.findByDepartmentId(dept.getId()).size());
            deptStats.add(stat);
        });

        return DashboardStats.builder()
                .totalAppointments(totalAppointments)
                .todayAppointments(todayAppointments)
                .totalPatients(totalPatients)
                .totalDoctors(totalDoctors)
                .pendingAppointments(pending)
                .completedAppointments(completed)
                .cancelledAppointments(cancelled)
                .totalRevenue(totalRevenue)
                .monthlyRevenue(monthlyRevenue)
                .appointmentTrends(trends)
                .departmentStats(deptStats)
                .build();
    }
}
