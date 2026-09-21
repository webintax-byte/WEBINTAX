import { ExpertAppointment, ConsultationType } from "@/types/appointments";
import { AppointmentType } from "@/lib/constants/appointments-config";

export interface IAppointmentsService {
  bookConsultation(params: {
    clientId: string;
    expertId: string;
    consultationType: ConsultationType | AppointmentType;
    requestedDateTime: string;
    notes?: string;
  }): Promise<{ success: boolean; appointmentId?: string }>;
  getUpcomingAppointments(userId: string): Promise<ExpertAppointment[]>;
}

export class AppointmentsService implements IAppointmentsService {
  async bookConsultation(params: {
    clientId: string;
    expertId: string;
    consultationType: ConsultationType | AppointmentType;
    requestedDateTime: string;
    notes?: string;
  }): Promise<{ success: boolean; appointmentId?: string }> {
    console.log("[AppointmentsService] Booking consultation:", params);
    return {
      success: true,
      appointmentId: `appt_${Date.now()}`,
    };
  }

  async getUpcomingAppointments(_userId: string): Promise<ExpertAppointment[]> {
    return [];
  }
}

export const appointmentsService = new AppointmentsService();
