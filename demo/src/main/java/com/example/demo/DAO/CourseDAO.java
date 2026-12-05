
package com.example.demo.DAO;

import java.util.List;

import org.springframework.stereotype.Component;

import com.example.demo.Model.CourseEntity;
import com.example.demo.Repository.CourseRepository;

@Component
public class CourseDAO {

    CourseRepository cr;

    public CourseDAO(CourseRepository cr) {
        this.cr = cr;
    }

    // INSERT COURSE
    public CourseEntity insertCourse(CourseEntity c) {
        return cr.save(c);
    }

    // GET ALL COURSES
    public List<CourseEntity> getAllCourses() {
        return cr.findAll();
    }

    // GET COURSE BY ID
    public CourseEntity getCourseById(Long id) {
        return cr.findById(id)
                .orElseThrow(() ->
                    new RuntimeException("Course not found with ID: " + id));
    }

    // DELETE COURSE
    public void deleteCourse(Long id) {

        if (!cr.existsById(id)) {
            throw new RuntimeException("Course not found with ID: " + id);
        }

        cr.deleteById(id);
    }

    // UPDATE COURSE
    public CourseEntity updateCourse(Long id, CourseEntity c) {

        CourseEntity old = getCourseById(id);

        old.setCourseName(c.getCourseName());
        old.setCourseCode(c.getCourseCode());
        old.setDuration(c.getDuration());
        old.setFees(c.getFees());
        old.setInstructorName(c.getInstructorName());
        old.setDescription(c.getDescription());

        return cr.save(old);
    }
}
