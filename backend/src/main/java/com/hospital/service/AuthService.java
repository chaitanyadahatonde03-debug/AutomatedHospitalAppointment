package com.hospital.service;

import com.hospital.dto.AuthDTO.*;
import com.hospital.entity.Doctor;
import com.hospital.entity.User;
import com.hospital.exception.BadRequestException;
import com.hospital.exception.ConflictException;
import com.hospital.repository.DepartmentRepository;
import com.hospital.repository.DoctorRepository;
import com.hospital.repository.UserRepository;
import com.hospital.security.JwtTokenProvider;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.math.BigDecimal;
import java.time.LocalDate;

@Service
@Transactional
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);

    private final UserRepository userRepository;
    private final DoctorRepository doctorRepository;
    private final DepartmentRepository departmentRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;

    public AuthService(UserRepository userRepository, DoctorRepository doctorRepository,
                       DepartmentRepository departmentRepository, PasswordEncoder passwordEncoder,
                       JwtTokenProvider tokenProvider) {
        this.userRepository = userRepository;
        this.doctorRepository = doctorRepository;
        this.departmentRepository = departmentRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenProvider = tokenProvider;
    }

    public AuthResponse registerPatient(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new ConflictException("Email is already registered");
        }

        User user = User.builder()
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .phone(request.getPhone())
                .role(User.Role.PATIENT)
                .isActive(true)
                .emailVerified(false)
                .build();

        if (request.getDateOfBirth() != null) {
            user.setDateOfBirth(LocalDate.parse(request.getDateOfBirth()));
        }
        if (request.getGender() != null) {
            user.setGender(User.Gender.valueOf(request.getGender().toUpperCase()));
        }
        if (request.getBloodGroup() != null) user.setBloodGroup(request.getBloodGroup());
        if (request.getAddress() != null) user.setAddress(request.getAddress());
        if (request.getCity() != null) user.setCity(request.getCity());
        if (request.getState() != null) user.setState(request.getState());
        if (request.getZipCode() != null) user.setZipCode(request.getZipCode());

        user = userRepository.save(user);
        log.info("New patient registered: {}", user.getEmail());

        String token = tokenProvider.generateToken(user.getEmail(), user.getRole().name(), user.getId());
        return buildAuthResponse(token, user.getId(), user.getEmail(),
                user.getFirstName(), user.getLastName(), user.getRole().name(), null);
    }

    public AuthResponse registerDoctor(DoctorRegisterRequest request) {
        if (doctorRepository.existsByEmail(request.getEmail())) {
            throw new ConflictException("Email is already registered");
        }

        Doctor doctor = Doctor.builder()
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .phone(request.getPhone())
                .specialization(request.getSpecialization())
                .qualification(request.getQualification())
                .experienceYears(request.getExperienceYears() != null ? request.getExperienceYears() : 0)
                .bio(request.getBio())
                .consultationFee(request.getConsultationFee() != null ?
                        BigDecimal.valueOf(request.getConsultationFee()) : BigDecimal.ZERO)
                .rating(BigDecimal.ZERO)
                .totalReviews(0)
                .availableForVideo(request.getAvailableForVideo() != null ? request.getAvailableForVideo() : false)
                .isActive(true)
                .build();

        if (request.getDepartmentId() != null) {
            departmentRepository.findById(request.getDepartmentId())
                    .ifPresent(doctor::setDepartment);
        }

        doctor = doctorRepository.save(doctor);
        log.info("New doctor registered: {}", doctor.getEmail());

        String token = tokenProvider.generateToken(doctor.getEmail(), "DOCTOR", doctor.getId());
        return buildAuthResponse(token, doctor.getId(), doctor.getEmail(),
                doctor.getFirstName(), doctor.getLastName(), "DOCTOR", null);
    }

    public AuthResponse login(LoginRequest request) {
        String role = request.getRole() != null ? request.getRole().toUpperCase() : "PATIENT";

        if ("DOCTOR".equals(role)) {
            Doctor doctor = doctorRepository.findByEmail(request.getEmail())
                    .orElseThrow(() -> new BadRequestException("Invalid email or password"));

            if (!passwordEncoder.matches(request.getPassword(), doctor.getPassword())) {
                throw new BadRequestException("Invalid email or password");
            }

            if (!doctor.getIsActive()) {
                throw new BadRequestException("Account is deactivated. Contact admin.");
            }

            String token = tokenProvider.generateToken(doctor.getEmail(), "DOCTOR", doctor.getId());
            return buildAuthResponse(token, doctor.getId(), doctor.getEmail(),
                    doctor.getFirstName(), doctor.getLastName(), "DOCTOR", doctor.getProfileImage());
        } else {
            User user = userRepository.findByEmail(request.getEmail())
                    .orElseThrow(() -> new BadRequestException("Invalid email or password"));

            if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
                throw new BadRequestException("Invalid email or password");
            }

            if (!user.getIsActive()) {
                throw new BadRequestException("Account is deactivated. Contact admin.");
            }

            String token = tokenProvider.generateToken(user.getEmail(), user.getRole().name(), user.getId());
            return buildAuthResponse(token, user.getId(), user.getEmail(),
                    user.getFirstName(), user.getLastName(), user.getRole().name(), user.getProfileImage());
        }
    }

    private AuthResponse buildAuthResponse(String token, Long id, String email,
                                           String firstName, String lastName, String role, String profileImage) {
        return AuthResponse.builder()
                .token(token)
                .type("Bearer")
                .id(id)
                .email(email)
                .firstName(firstName)
                .lastName(lastName)
                .role(role)
                .profileImage(profileImage)
                .build();
    }
}
