
package com.example.demo.Controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import com.example.demo.Model.CourseEntity;
import com.example.demo.Service.CourseService;

@RestController
@RequestMapping("/api/courses")
@CrossOrigin(origins = "*")
public class CourseController {

    CourseService cs;

    public CourseController(CourseService cs) {
        this.cs = cs;
    }

    // POST - ADD COURSE
    @PostMapping
    public CourseEntity addCourse(@RequestBody CourseEntity c) {
        return cs.insertCourse(c);
    }

    // GET - DISPLAY ALL COURSES
    @GetMapping
    public List<CourseEntity> getAllCourses() {
        return cs.getAllCourses();
    }

    // GET - SEARCH COURSE BY ID
    @GetMapping("/{id}")
    public CourseEntity getCourseById(@PathVariable Long id) {
        return cs.getCourseById(id);
    }

    // DELETE - DELETE COURSE
    @DeleteMapping("/{id}")
    public String deleteCourse(@PathVariable Long id) {
        cs.deleteCourse(id);
        return "Course deleted successfully";
    }

    // PUT - UPDATE COURSE
    @PutMapping("/{id}")
    public CourseEntity updateCourse(
            @PathVariable Long id,
            @RequestBody CourseEntity c) {

        return cs.updateCourse(id, c);
    }
}
