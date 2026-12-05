
package com.example.demo.Repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.example.demo.Model.CourseEntity;

public interface CourseRepository
        extends JpaRepository<CourseEntity, Long> {

}
