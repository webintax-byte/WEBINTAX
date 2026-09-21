import { ServiceOrderTask, TaskStatus } from "@/types/tasks";

export interface ITasksService {
  getTasksForClient(clientId: string): Promise<ServiceOrderTask[]>;
  getTasksForCA(caId: string): Promise<ServiceOrderTask[]>;
  updateTaskStatus(taskId: string, status: TaskStatus, govtAckNumber?: string): Promise<boolean>;
  createTask(task: Omit<ServiceOrderTask, "id" | "createdAt" | "updatedAt">): Promise<ServiceOrderTask>;
}

export class TasksService implements ITasksService {
  async getTasksForClient(_clientId: string): Promise<ServiceOrderTask[]> {
    return [];
  }

  async getTasksForCA(_caId: string): Promise<ServiceOrderTask[]> {
    return [];
  }

  async updateTaskStatus(_taskId: string, _status: TaskStatus, _govtAckNumber?: string): Promise<boolean> {
    return true;
  }

  async createTask(task: Omit<ServiceOrderTask, "id" | "createdAt" | "updatedAt">): Promise<ServiceOrderTask> {
    return {
      ...task,
      id: `task_${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }
}

export const tasksService = new TasksService();
