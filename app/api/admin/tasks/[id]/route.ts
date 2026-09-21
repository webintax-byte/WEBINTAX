import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabaseClient } from "@/lib/supabase/admin";
import { computeDeadlineStatus } from "../route";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = getAdminSupabaseClient();

    const { data: task, error } = await supabase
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
        client:clients(id, legal_name, primary_contact_name, primary_contact_email, gstin, phone),
        service_request:service_requests(
          id,
          status,
          priority,
          target_completion_date,
          service:services(id, name, slug)
        ),
        assignments:task_assignments(
          id,
          assigned_at,
          staff:profiles(id, full_name, email)
        ),
        comments:task_comments(
          id,
          comment,
          is_internal,
          created_at,
          author:profiles(id, full_name, email)
        )
      `)
      .eq("id", id)
      .single();

    if (error || !task) {
      return NextResponse.json(
        { success: false, error: "Task not found" },
        { status: 404 }
      );
    }

    const deadlineInfo = computeDeadlineStatus(task.due_date, task.status);

    return NextResponse.json({
      success: true,
      task: {
        ...task,
        deadline_status: deadlineInfo.classification,
        days_difference: deadlineInfo.daysDifference,
      },
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { status, priority, due_date, title, description, staff_ids } = body;

    const supabase = getAdminSupabaseClient();

    const updates: Record<string, any> = {
      updated_at: new Date().toISOString(),
    };

    if (status !== undefined) {
      updates.status = status;
      if (status === "COMPLETED") {
        updates.completed_at = new Date().toISOString();
      } else {
        updates.completed_at = null;
      }
    }
    if (priority !== undefined) updates.priority = priority;
    if (due_date !== undefined) updates.due_date = due_date;
    if (title !== undefined) updates.title = title;
    if (description !== undefined) updates.description = description;

    // 1. Update Task
    const { data: updatedTask, error } = await supabase
      .from("tasks")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    // 2. Update staff assignments if provided
    if (staff_ids && Array.isArray(staff_ids)) {
      // Remove old assignments
      await supabase.from("task_assignments").delete().eq("task_id", id);
      // Insert new
      if (staff_ids.length > 0) {
        const assignments = staff_ids.map((sId: string) => ({
          task_id: id,
          staff_id: sId,
          assigned_at: new Date().toISOString(),
        }));
        await supabase.from("task_assignments").insert(assignments);
      }
    }

    // 3. Record Audit Log
    await supabase.from("audit_logs").insert({
      action: "UPDATE_TASK",
      entity_name: "tasks",
      entity_id: id,
      new_values: updates,
      created_at: new Date().toISOString(),
    });

    return NextResponse.json({ success: true, task: updatedTask });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = getAdminSupabaseClient();

    const { error } = await supabase.from("tasks").delete().eq("id", id);
    if (error) throw error;

    await supabase.from("audit_logs").insert({
      action: "DELETE_TASK",
      entity_name: "tasks",
      entity_id: id,
      created_at: new Date().toISOString(),
    });

    return NextResponse.json({ success: true, message: "Task deleted successfully" });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
