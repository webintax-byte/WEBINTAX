import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabaseClient } from "@/lib/supabase/admin";

export type DeadlineClassification = "OVERDUE" | "DUE_SOON" | "ON_TRACK";

export function computeDeadlineStatus(dueDate: string | null | undefined, status: string): {
  classification: DeadlineClassification;
  daysDifference: number;
} {
  if (status === "COMPLETED" || status === "CANCELLED" || !dueDate) {
    return { classification: "ON_TRACK", daysDifference: 0 };
  }

  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const due = new Date(dueDate);
  due.setHours(0, 0, 0, 0);

  const diffTime = due.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return { classification: "OVERDUE", daysDifference: Math.abs(diffDays) };
  } else if (diffDays <= 2) {
    return { classification: "DUE_SOON", daysDifference: diffDays };
  } else {
    return { classification: "ON_TRACK", daysDifference: diffDays };
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const _view = searchParams.get("view") || "team"; // 'my' or 'team'
    const status = searchParams.get("status");
    const priority = searchParams.get("priority");
    const staffId = searchParams.get("staffId");
    const clientId = searchParams.get("clientId");
    const serviceRequestId = searchParams.get("serviceRequestId");
    const deadline = searchParams.get("deadline"); // 'overdue', 'due_soon', 'on_track'
    const search = searchParams.get("search");

    const supabase = getAdminSupabaseClient();

    let query = supabase
      .from("tasks")
      .select(`
        id,
        title,
        description,
        status,
        priority,
        due_date,
        estimated_hours,
        actual_hours,
        completed_at,
        created_at,
        updated_at,
        client:clients(id, legal_name, primary_contact_name, primary_contact_email),
        service_request:service_requests(
          id,
          status,
          priority,
          service:services(id, name, slug)
        ),
        assignments:task_assignments(
          id,
          staff:profiles(id, full_name, email)
        ),
        comments:task_comments(
          id,
          comment,
          created_at,
          author:profiles(id, full_name, email)
        )
      `)
      .order("created_at", { ascending: false });

    if (status && status !== "ALL") {
      query = query.eq("status", status);
    }
    if (priority && priority !== "ALL") {
      query = query.eq("priority", priority);
    }
    if (clientId) {
      query = query.eq("client_id", clientId);
    }
    if (serviceRequestId) {
      query = query.eq("service_request_id", serviceRequestId);
    }

    const { data: tasks, error } = await query;

    if (error) {
      console.warn("Supabase tasks fetch error:", error.message);
      return NextResponse.json({ success: true, tasks: [] });
    }

    let processed = (tasks || []).map((t: any) => {
      const deadlineInfo = computeDeadlineStatus(t.due_date, t.status);
      return {
        ...t,
        deadline_status: deadlineInfo.classification,
        days_difference: deadlineInfo.daysDifference,
      };
    });



    // Filter by staff if 'my' view or staffId specified
    if (staffId && staffId !== "ALL") {
      processed = processed.filter((t: any) =>
        t.assignments?.some((a: any) => a.staff?.id === staffId)
      );
    }

    // Filter by search query
    if (search) {
      const q = search.toLowerCase();
      processed = processed.filter(
        (t: any) =>
          t.title?.toLowerCase().includes(q) ||
          t.description?.toLowerCase().includes(q) ||
          t.client?.legal_name?.toLowerCase().includes(q) ||
          t.service_request?.service?.name?.toLowerCase().includes(q)
      );
    }

    // Filter by deadline status
    if (deadline && deadline !== "ALL") {
      processed = processed.filter((t: any) => t.deadline_status === deadline);
    }

    return NextResponse.json({ success: true, tasks: processed });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      title,
      description,
      client_id,
      service_request_id,
      priority = "MEDIUM",
      status = "TODO",
      due_date,
      estimated_hours,
      staff_ids = [],
    } = body;

    if (!title || !client_id) {
      return NextResponse.json(
        { success: false, error: "Task Title and Client are required." },
        { status: 400 }
      );
    }

    const supabase = getAdminSupabaseClient();

    // 1. Insert Task
    const { data: task, error: taskErr } = await supabase
      .from("tasks")
      .insert({
        title,
        description: description || null,
        client_id,
        service_request_id: service_request_id || null,
        priority,
        status,
        due_date: due_date || null,
        estimated_hours: estimated_hours ? Number(estimated_hours) : null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select(`
        id,
        title,
        description,
        status,
        priority,
        due_date,
        client:clients(id, legal_name)
      `)
      .single();

    if (taskErr) throw taskErr;

    // 2. Insert Staff Assignments
    if (staff_ids && staff_ids.length > 0) {
      const assignments = staff_ids.map((sId: string) => ({
        task_id: task.id,
        staff_id: sId,
        assigned_at: new Date().toISOString(),
      }));
      await supabase.from("task_assignments").insert(assignments);
    }

    // 3. Record Audit Log
    await supabase.from("audit_logs").insert({
      action: "CREATE_TASK",
      entity_name: "tasks",
      entity_id: task.id,
      new_values: { title, client_id, priority, status, due_date },
      created_at: new Date().toISOString(),
    });

    return NextResponse.json({ success: true, task }, { status: 201 });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}


