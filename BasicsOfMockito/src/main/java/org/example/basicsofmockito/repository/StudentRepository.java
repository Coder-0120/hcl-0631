package org.example.basicsofmockito.repository;

import org.example.basicsofmockito.entity.Student;

import java.util.Optional;

public interface StudentRepository  {
        Student save (Student student);
        Optional<Student> existsByEmail(String email);
        boolean deleteById(int id);
        Optional<Student> findById(int id);
}
