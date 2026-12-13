package org.example.basicsofmockito;

import org.example.basicsofmockito.entity.Student;
import org.example.basicsofmockito.repository.StudentRepository;
import org.example.basicsofmockito.service.StudentService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.boot.test.context.SpringBootTest;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

//@SpringBootTest
@ExtendWith(MockitoExtension.class)
class BasicsOfMockitoApplicationTests {
    @Mock
    StudentRepository studentRepository;
    @InjectMocks
    StudentService studentService;

    @Test
    public void TestaddStudent(){
        Student student=new Student(101,"Anshul Verma","anshul@gmail.com");
        when(studentRepository.existsByEmail("anshul@gmail.com"))
                .thenReturn(Optional.empty());

        when(studentRepository.save(student)).thenReturn(student);

        Student result=studentService.save(student);
        assertEquals(101,result.getId());
        assertEquals("Anshul Verma",result.getName());
        assertEquals("anshul@gmail.com",result.getEmail());
        verify(studentRepository).existsByEmail("anshul@gmail.com");
        verify(studentRepository).save(student);
    }

}
