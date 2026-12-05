
package com.example.demo.Service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.demo.DAO.CourseDAO;
import com.example.demo.Model.CourseEntity;

@Service
public class CourseService {

    CourseDAO cd;

    public CourseService(CourseDAO cd) {
        this.cd = cd;
    }

    // INSERT COURSE
    public CourseEntity insertCourse(CourseEntity c) {
        return cd.insertCourse(c);
    }

    // GET ALL COURSES
    public List<CourseEntity> getAllCourses() {
        return cd.getAllCourses();
    }

    // GET COURSE BY ID
    public CourseEntity getCourseById(Long id) {
        return cd.getCourseById(id);
    }

    // DELETE COURSE
    public void deleteCourse(Long id) {
        cd.deleteCourse(id);
    }

    // UPDATE COURSE
    public CourseEntity updateCourse(Long id, CourseEntity c) {
        return cd.updateCourse(id, c);
    }
}
