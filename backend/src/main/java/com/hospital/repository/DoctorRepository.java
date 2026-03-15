package com.hospital.repository;

import com.hospital.entity.Doctor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface DoctorRepository extends JpaRepository<Doctor, Long> {
    Optional<Doctor> findByEmail(String email);
    boolean existsByEmail(String email);
    List<Doctor> findByIsActiveTrue();
    List<Doctor> findBySpecializationIgnoreCase(String specialization);
    List<Doctor> findByDepartmentId(Long departmentId);
    
    @Query("SELECT d FROM Doctor d WHERE d.isActive = true AND " +
           "(:specialization IS NULL OR LOWER(d.specialization) LIKE LOWER(CONCAT('%', :specialization, '%'))) AND " +
           "(:minExperience IS NULL OR d.experienceYears >= :minExperience) AND " +
           "(:minRating IS NULL OR d.rating >= :minRating)")
    List<Doctor> searchDoctors(
        @Param("specialization") String specialization,
        @Param("minExperience") Integer minExperience,
        @Param("minRating") Double minRating
    );

    @Query("SELECT DISTINCT d.specialization FROM Doctor d WHERE d.isActive = true ORDER BY d.specialization")
    List<String> findAllSpecializations();

    @Query("SELECT COUNT(d) FROM Doctor d WHERE d.isActive = true")
    long countActiveDoctors();
}
