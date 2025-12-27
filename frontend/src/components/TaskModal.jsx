import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "../api/axios";
import TaskModal from "../components/TaskModal";

const ProjectDetailsPage = () => {
  const { projectId } = useParams();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [showTaskModal, setShowTaskModal] = useState(false);

  useEffect(() => {
    fetchProject();
    fetchTasks();
  }, [projectId]);

  const fetchProject = async () => {
    const res = await axios.get(`/api/projects/${projectId}`);
    setProject(res.data.data);
  };

  const fetchTasks = async () => {
    const res = await axios.get(`/api/projects/${projectId}/tasks`);
    setTasks(res.data.data.tasks);
  };

  return (
    <div>
      {project && (
        <header>
          <h1>{project.name}</h1>
          <span>{project.status}</span>
          <p>{project.description}</p>
          {/* Edit/Delete buttons */}
        </header>
      )}

      <section>
        <button onClick={() => setShowTaskModal(true)}>Add Task</button>
        <ul>
          {tasks.map(task => (
            <li key={task.id}>
              {task.title} - {task.status} - {task.priority}
            </li>
          ))}
        </ul>
      </section>

      {showTaskModal && (
        <TaskModal
          projectId={projectId}
          onClose={() => setShowTaskModal(false)}
          onTaskCreated={fetchTasks}
        />
      )}
    </div>
  );
};

export default ProjectDetailsPage;