import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabaseClient } from "@/lib/supabase/admin";

interface PipelineStep {
  title: string;
  description: string;
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  daysFromNow: number;
}

const SERVICE_PIPELINES: Record<string, PipelineStep[]> = {
  DEFAULT: [
    {
      title: "Document Verification & Entity KYC Clearance",
      description: "Verify PAN, Aadhaar, Board Resolutions, Bank statements, and statutory eligibility documents.",
      priority: "HIGH",
      daysFromNow: 1,
    },
    {
      title: "Application Preparation & Statutory Drafting",
      description: "Compile statutory forms, tax schedules, declarations, and annexures on practice software.",
      priority: "HIGH",
      daysFromNow: 3,
    },
    {
      title: "Client Authorization & DSC Affixation",
      description: "Obtain client review sign-off and Class 3 Digital Signature Certificate (DSC) / EVC authorization.",
      priority: "URGENT",
      daysFromNow: 4,
    },
    {
      title: "Government Portal E-Filing & Challan Generation",
      description: "Submit filing on regulatory portal (GSTN / MCA V3 / Income Tax). Capture ARN / Acknowledgement slip.",
      priority: "URGENT",
      daysFromNow: 5,
    },
    {
      title: "Departmental Follow-up & Final Certificate Archive",
      description: "Track departmental processing, respond to statutory clarifications, and deliver certificate to client vault.",
      priority: "MEDIUM",
      daysFromNow: 8,
    },
  ],
};

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { service_request_id, client_id, service_name, staff_id } = body;

    if (!service_request_id || !client_id) {
      return NextResponse.json(
        { success: false, error: "Service Request ID and Client ID are required." },
        { status: 400 }
      );
    }

    const supabase = getAdminSupabaseClient();
    
    // Check if service_request_id actually exists in service_requests table
    let validSrId: string | null = null;
    if (service_request_id && service_request_id.length === 36) {
      const { data: srCheck } = await supabase
        .from("service_requests")
        .select("id")
        .eq("id", service_request_id)
        .maybeSingle();
      if (srCheck) validSrId = srCheck.id;
    }

    const steps = SERVICE_PIPELINES.DEFAULT;
    const now = new Date();
    const createdTasks = [];

    for (let i = 0; i < steps.length; i++) {
      const step = steps[i];
      const dueDate = new Date(now.getTime() + step.daysFromNow * 86400000)
        .toISOString()
        .slice(0, 10);
      const stepTitle = `${service_name ? `${service_name} - ` : ""}Stage ${i + 1}: ${step.title}`;

      const { data: task, error } = await supabase
        .from("tasks")
        .insert({
          title: stepTitle,
          description: step.description,
          client_id,
          service_request_id: validSrId,
          priority: step.priority,
          status: i === 0 ? "IN_PROGRESS" : "TODO",
          due_date: dueDate,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (!error && task) {
        createdTasks.push(task);

        // Assign staff if provided
        if (staff_id) {
          await supabase.from("task_assignments").insert({
            task_id: task.id,
            staff_id,
            assigned_at: new Date().toISOString(),
          });
        }
      }
    }

    // Record audit log
    await supabase.from("audit_logs").insert({
      action: "GENERATE_SERVICE_PIPELINE",
      entity_name: "tasks",
      entity_id: service_request_id,
      new_values: { count: createdTasks.length, service_name },
      created_at: new Date().toISOString(),
    });

    return NextResponse.json({
      success: true,
      message: `Generated ${createdTasks.length} sequential milestone workflow tasks.`,
      tasks: createdTasks,
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
