import { useState } from "react";
import taskService from "../services/taskService";

function TaskCard({ task, loadTasks }) {
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [title, setTitle] = useState(task.title ?? "");
  const [description, setDescription] = useState(task.description ?? "");

  const handleDelete = async () => {
    if (!window.confirm("Delete this task?")) return;
    try {
      await taskService.deleteTask(task.id);
      await loadTasks();
    } catch (error) {
      console.error("Task deletion failed:", error);
      alert(error.response?.data?.message || "Task could not be deleted.");
    }
  };

  const handleUpdate = async () => {
    if (!title.trim()) {
      alert("Task title is required.");
      return;
    }

    setIsSaving(true);
    try {
      await taskService.updateTask(task.id, {
        title: title.trim(),
        description: description.trim(),
        priority: task.priority,
        status: task.status,
        dueDate: task.dueDate || null,
      });
      setIsEditing(false);
      await loadTasks();
    } catch (error) {
      console.error("Task update failed:", error);
      alert(error.response?.data?.message || "Task could not be updated.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="bg-white shadow-md rounded-xl p-5 border border-gray-200">
      {isEditing ? (
        <>
          <input
            aria-label="Task title"
            className="w-full border p-2 rounded mb-3"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
          <textarea
            aria-label="Task description"
            className="w-full border p-2 rounded mb-3"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </>
      ) : (
        <>
          <h3 className="text-2xl font-semibold">{task.title}</h3>
          <p className="mt-2 text-gray-600">{task.description}</p>
          <p className="mt-2">Priority: <span className="ml-2 bg-red-100 text-red-600 px-2 py-1 rounded">{task.priority}</span></p>
          <p className="mt-2">Status: {task.status}</p>
          <p className="mt-2">Due Date: {task.dueDate || "Not set"}</p>
        </>
      )}

      <div className="flex gap-3 mt-4">
        {isEditing ? (
          <>
            <button
              onClick={handleUpdate}
              disabled={isSaving}
              className="bg-green-500 hover:bg-green-600 disabled:opacity-50 text-white px-4 py-2 rounded-lg"
            >
              {isSaving ? "Saving..." : "Save"}
            </button>
            <button
              onClick={() => {
                setTitle(task.title ?? "");
                setDescription(task.description ?? "");
                setIsEditing(false);
              }}
              disabled={isSaving}
              className="bg-gray-500 text-white px-4 py-2 rounded-lg"
            >
              Cancel
            </button>
          </>
        ) : (
          <button
            onClick={() => setIsEditing(true)}
            className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-lg"
          >
            Update
          </button>
        )}

        <button
          onClick={handleDelete}
          className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg"
        >
          Delete
        </button>
      </div>
    </div>
  );
}

export default TaskCard;
