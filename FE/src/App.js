import React, { useState, useEffect } from 'react';
import Dashboard from './components/Dashboard';
import ProjectForm from './components/ProjectForm';
import { fetchProjects, createProject, updateProject, deleteProject } from './api/projectApi';
import './App.css';

export default function App() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingProject, setEditingProject] = useState(null);

  const loadProjects = async () => {
    try {
      const data = await fetchProjects();
      setProjects(data);
    } catch (err) {
      console.error('Lỗi tải dữ liệu:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadProjects(); }, []);

  const handleCreate = async (data) => {
    await createProject(data);
    await loadProjects();
    setShowForm(false);
  };

  const handleUpdate = async (id, data) => {
    await updateProject(id, data);
    await loadProjects();
    setEditingProject(null);
    setShowForm(false);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Xóa dự án này?')) {
      await deleteProject(id);
      await loadProjects();
    }
  };

  const openCreate = () => {
    setEditingProject(null);
    setShowForm(true);
  };

  const openEdit = (project) => {
    setEditingProject(project);
    setShowForm(true);
  };

  return (
    <div className="app">
      {showForm && (
        <ProjectForm
          project={editingProject}
          onSave={(data) => editingProject ? handleUpdate(editingProject.id, data) : handleCreate(data)}
          onCancel={() => { setShowForm(false); setEditingProject(null); }}
        />
      )}
      <Dashboard
        projects={projects}
        loading={loading}
        onRefresh={loadProjects}
        onCreate={openCreate}
        onEdit={openEdit}
        onDelete={handleDelete}
      />
    </div>
  );
}
