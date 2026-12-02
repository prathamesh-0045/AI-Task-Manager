import { useState } from "react";
import taskService from "../services/taskService";

function TaskForm({ loadTasks }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("MEDIUM");
  const [status, setStatus] = useState("TODO");
  const [dueDate, setDueDate] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleGenerateAI = async () => {
    if (!title.trim()) {
      alert("Enter a task title or short prompt first.");
      return;
    }

    setIsGenerating(true);
    try {
      const suggestion = await taskService.generateAITask(title.trim());
      if (suggestion?.description) setDescription(suggestion.description);
      if (["LOW", "MEDIUM", "HIGH"].includes(suggestion?.priority)) {
        setPriority(suggestion.priority);
      }
    } catch (error) {
      console.error("Task suggestion failed:", error);
      alert(error.response?.data?.message || "Could not generate a task suggestion.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!title.trim()) {
      alert("Task title is required.");
      return;
    }

    setIsSaving(true);
    try {
      await taskService.createTask({
        title: title.trim(),
        description: description.trim(),
        priority,
        status,
        dueDate: dueDate || null,
      });

      await loadTasks();
      setTitle("");
      setDescription("");
      setPriority("MEDIUM");
      setStatus("TODO");
      setDueDate("");
    } catch (error) {
      console.error("Task creation failed:", error);
      alert(error.response?.data?.message || "Task could not be created.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white shadow-lg rounded-xl p-6">
      <input
        type="text"
        placeholder="Task Title"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        required
        className="w-full border border-gray-300 rounded-lg p-3 mb-4"
      />

      <textarea
        placeholder="Task Description"
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        className="w-full border border-gray-300 rounded-lg p-3 mb-4 h-32"
      />

      <div className="flex flex-wrap gap-3 mb-4">
        <button
          type="button"
          onClick={handleGenerateAI}
          disabled={isGenerating || !title.trim()}
          className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white px-5 py-3 rounded-lg"
        >
          {isGenerating ? "Generating..." : "Suggest Description"}
        </button>

        <button
          type="submit"
          disabled={isSaving}
          className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-5 py-3 rounded-lg"
        >
          {isSaving ? "Saving..." : "Add Task"}
        </button>
      </div>

      <label className="block mb-2 font-medium" htmlFor="task-priority">Priority</label>
      <select
        id="task-priority"
        value={priority}
        onChange={(event) => setPriority(event.target.value)}
        className="w-full border rounded-lg p-3 mb-4"
      >
        <option value="LOW">LOW</option>
        <option value="MEDIUM">MEDIUM</option>
        <option value="HIGH">HIGH</option>
      </select>

      <label className="block mb-2 font-medium" htmlFor="task-due-date">Due date</label>
      <input
        id="task-due-date"
        type="date"
        value={dueDate}
        onChange={(event) => setDueDate(event.target.value)}
        className="w-full border rounded-lg p-3 mb-4"
      />

      <label className="block mb-2 font-medium" htmlFor="task-status">Status</label>
      <select
        id="task-status"
        value={status}
        onChange={(event) => setStatus(event.target.value)}
        className="w-full border rounded-lg p-3"
      >
        <option value="TODO">TODO</option>
        <option value="IN_PROGRESS">IN_PROGRESS</option>
        <option value="DONE">DONE</option>
      </select>
    </form>
  );
}

export default TaskForm;
