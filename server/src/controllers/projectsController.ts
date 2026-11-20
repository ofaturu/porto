import { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECTS_FILE = path.resolve(__dirname, '../../data/projects.json');

function loadProjects(): any[] {
  if (!fs.existsSync(PROJECTS_FILE)) {
    return [];
  }
  return JSON.parse(fs.readFileSync(PROJECTS_FILE, 'utf-8'));
}

function saveProjects(projects: any[]): void {
  fs.writeFileSync(PROJECTS_FILE, JSON.stringify(projects, null, 2), 'utf-8');
}

export function getAllProjects(_req: Request, res: Response) {
  try {
    const projects = loadProjects();
    res.status(200).json(projects);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to read projects', message: err.message });
  }
}

export function getProjectById(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const projects = loadProjects();
    const project = projects.find((p) => p.id === id);

    if (!project) {
      return res.status(404).json({
        success: false,
        error: 'Not Found',
        message: `Project with ID '${id}' was not found.`,
      });
    }

    res.status(200).json(project);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to retrieve project', message: err.message });
  }
}

export function createProject(req: Request, res: Response) {
  try {
    const newProject = req.body;
    if (!newProject || !newProject.title) {
      return res.status(400).json({ error: 'Project title is required' });
    }

    const projects = loadProjects();
    if (!newProject.id) {
      newProject.id = 'project-' + Date.now().toString(36);
    }

    projects.unshift(newProject);
    saveProjects(projects);

    res.status(201).json({
      success: true,
      message: 'Project created successfully.',
      project: newProject,
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to create project', message: err.message });
  }
}

export function updateProject(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const updatedData = req.body;
    const projects = loadProjects();
    const index = projects.findIndex((p) => p.id === id);

    if (index === -1) {
      return res.status(404).json({ error: `Project '${id}' not found` });
    }

    projects[index] = { ...projects[index], ...updatedData, id };
    saveProjects(projects);

    res.status(200).json({
      success: true,
      message: `Project '${id}' updated successfully.`,
      project: projects[index],
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to update project', message: err.message });
  }
}

export function deleteProject(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const projects = loadProjects();
    const filtered = projects.filter((p) => p.id !== id);

    if (filtered.length === projects.length) {
      return res.status(404).json({ error: `Project '${id}' not found` });
    }

    saveProjects(filtered);

    res.status(200).json({
      success: true,
      message: `Project '${id}' deleted successfully.`,
      projects: filtered,
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to delete project', message: err.message });
  }
}
