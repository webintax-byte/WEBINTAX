export type TaskPriority = "low" | "medium" | "high" | "urgent";

export type TaskStatus = 
  | "pending_documents" 
  | "documents_under_review" 
  | "drafting" 
  | "client_approval" 
  | "filing_in_progress" 
  | "govt_processing" 
  | "completed" 
  | "query_raised";

export interface ServiceOrderTask {
  id: string;
  orderId: string;
  clientId: string;
  serviceId: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignedCAId?: string;
  assignedCSId?: string;
  reviewerId?: string;
  govtAckNumber?: string;
  dueDate: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}
