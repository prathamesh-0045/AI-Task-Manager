import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import taskService from "../services/taskService";
import Navbar from "../components/Navbar";
import StatsCards from "../components/StatsCards";
import SearchBar from "../components/SearchBar";
import FilterBar from "../components/FilterBar";
import Charts from "../components/Charts";
import CalendarView from "../components/CalendarView";
import DarkModeToggle from "../components/DarkModeToggle";
import TaskCard from "../components/TaskCard";
import TaskForm from "./TaskForm";

function Dashboard() {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const loadTasks = async () => {
    try {
      const data = await taskService.getTasks();
      setTasks(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Task loading failed:", error);
      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/");
        return;
      }
      alert(error.response?.data?.message || "Could not load tasks.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((task) => task.status === "DONE").length;
  const pendingTasks = tasks.filter((task) => task.status !== "DONE").length;
  const highPriorityTasks = tasks.filter((task) => task.priority === "HIGH").length;

  const filteredTasks = tasks.filter((task) => {
    const title = (task.title ?? "").toLowerCase();
    const description = (task.description ?? "").toLowerCase();
    const searchMatch = title.includes(search.toLowerCase())
      || description.includes(search.toLowerCase());
    const statusMatch = !statusFilter || task.status === statusFilter;
    const priorityMatch = !priorityFilter || task.priority === priorityFilter;
    return searchMatch && statusMatch && priorityMatch;
  });

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar logout={logout} />
      <div className="max-w-7xl mx-auto p-6">
        <div className="flex justify-end mb-6">
          <DarkModeToggle />
        </div>

        <StatsCards
          total={totalTasks}
          completed={completedTasks}
          pending={pendingTasks}
          high={highPriorityTasks}
        />

        <div className="my-8"><Charts tasks={tasks} /></div>
        <div className="my-8"><CalendarView tasks={tasks} /></div>

        <div className="mb-5">
          <SearchBar search={search} setSearch={setSearch} />
        </div>

        <div className="mb-6">
          <FilterBar
            statusFilter={statusFilter}
            setStatusFilter={setStatusFilter}
            priorityFilter={priorityFilter}
            setPriorityFilter={setPriorityFilter}
          />
        </div>

        <div className="mb-8"><TaskForm loadTasks={loadTasks} /></div>

        {isLoading ? (
          <p className="text-center py-10">Loading tasks...</p>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTasks.length > 0 ? (
              filteredTasks.map((task) => (
                <TaskCard key={task.id} task={task} loadTasks={loadTasks} />
              ))
            ) : (
              <div className="col-span-full text-center py-10">
                <h2 className="text-2xl font-bold text-gray-600">No Tasks Found</h2>
                <p className="text-gray-500 mt-2">Try changing the search or filter.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
