package com.hospital.repository;

import com.hospital.entity.TimeSlot;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface TimeSlotRepository extends JpaRepository<TimeSlot, Long> {
    List<TimeSlot> findByDoctorIdAndIsActiveTrue(Long doctorId);
    List<TimeSlot> findByDoctorIdAndDayOfWeekAndIsActiveTrue(Long doctorId, TimeSlot.DayOfWeek dayOfWeek);
    void deleteByDoctorId(Long doctorId);
}
