
package org.example.basicsofmockito.service;

import org.example.basicsofmockito.entity.Student;
import org.example.basicsofmockito.repository.StudentRepository;

import java.util.Optional;

public class StudentService {

    private final StudentRepository studentRepository;

    public StudentService(StudentRepository studentRepository) {
        this.studentRepository = studentRepository;
    }

    // Save student
    public Student save(Student student) {

        Optional<Student> existing =
                studentRepository.existsByEmail(student.getEmail());

        if (existing.isPresent()) {
            throw new IllegalArgumentException("Email already exists");
        }

        return studentRepository.save(student);
    }

    // Find student by email
    public Optional<Student> existsByEmail(String email) {
        return studentRepository.existsByEmail(email);
    }

    // Find student by ID
    public Optional<Student> findById(int id) {
        return studentRepository.findById(id);
    }

    // Delete student by ID
    public boolean deleteById(int id) {
        return studentRepository.deleteById(id);
    }
}
