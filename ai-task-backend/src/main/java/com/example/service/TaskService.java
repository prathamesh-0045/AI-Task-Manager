package com.example.service;

import java.util.List;

import com.example.entity.Task;

public interface TaskService {

    Task createTask(Task task, String ownerEmail);

    List<Task> getAllTasks(String ownerEmail);

    Task updateTask(Long id, Task task, String ownerEmail);

    void deleteTask(Long id, String ownerEmail);
}
