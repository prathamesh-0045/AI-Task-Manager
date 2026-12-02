package com.example.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.entity.Task;

@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {

    List<Task> findAllByOwner_EmailOrderByCreatedAtDesc(String email);

    Optional<Task> findByIdAndOwner_Email(Long id, String email);
}
