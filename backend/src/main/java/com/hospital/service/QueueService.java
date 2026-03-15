package com.hospital.service;

import com.hospital.dto.AppointmentDTO.QueueStatus;
import com.hospital.entity.Appointment;
import com.hospital.repository.AppointmentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class QueueService {

    private final AppointmentRepository appointmentRepository;

    public QueueService(AppointmentRepository appointmentRepository) {
        this.appointmentRepository = appointmentRepository;
    }

    public List<QueueStatus> getDoctorQueue(Long doctorId) {
        List<Appointment> queue = appointmentRepository.findDoctorQueueForDate(doctorId, LocalDate.now());

        return queue.stream().map(a -> {
            int position = queue.indexOf(a);
            int estimatedMinutes = position * 20; // avg 20 min per patient

            return QueueStatus.builder()
                    .appointmentId(a.getId())
                    .patientName(a.getPatient().getFirstName() + " " + a.getPatient().getLastName())
                    .queueNumber(a.getQueueNumber())
                    .estimatedWaitTime(estimatedMinutes + " minutes")
                    .status(a.getStatus().name())
                    .doctorName(a.getDoctor().getFullName())
                    .build();
        }).collect(Collectors.toList());
    }
}
