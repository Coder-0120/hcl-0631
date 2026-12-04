package com.college.collegeErp.user.repository;

import com.college.collegeErp.user.entity.User;
import com.college.collegeErp.user.enums.Role;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    Optional<User> findByEmailAndEnabledTrue(String email);

    long countByRole(Role role);

}