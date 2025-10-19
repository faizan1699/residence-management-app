import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import { toast } from "sonner";
import { format } from "date-fns";
import { CheckCircle2, XCircle } from "lucide-react";

interface Student {
  id: string;
  roll_number: string;
  full_name: string;
}

interface Attendance {
  id: string;
  student_id: string;
  check_in: string;
  check_out: string | null;
  date: string;
}

const AttendanceManagement = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStudents();
  }, []);

  useEffect(() => {
    if (selectedDate) {
      fetchAttendance();
    }
  }, [selectedDate]);

  const fetchStudents = async () => {
    try {
      const { data, error } = await supabase
        .from("students")
        .select("id, roll_number, full_name")
        .order("roll_number");

      if (error) throw error;
      setStudents(data || []);
    } catch (error: any) {
      toast.error("Failed to fetch students");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAttendance = async () => {
    if (!selectedDate) return;

    try {
      const dateStr = format(selectedDate, "yyyy-MM-dd");
      const { data, error } = await supabase
        .from("attendance")
        .select("*")
        .eq("date", dateStr);

      if (error) throw error;
      setAttendance(data || []);
    } catch (error: any) {
      toast.error("Failed to fetch attendance");
      console.error(error);
    }
  };

  const markCheckIn = async (studentId: string) => {
    if (!selectedDate) return;

    try {
      const dateStr = format(selectedDate, "yyyy-MM-dd");
      const existing = attendance.find(
        (a) => a.student_id === studentId && a.date === dateStr
      );

      if (existing) {
        toast.info("Student already checked in");
        return;
      }

      const { error } = await supabase.from("attendance").insert([{
        student_id: studentId,
        date: dateStr,
        check_in: new Date().toISOString(),
      }]);

      if (error) throw error;
      toast.success("Check-in recorded");
      fetchAttendance();
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const markCheckOut = async (attendanceId: string) => {
    try {
      const { error } = await supabase
        .from("attendance")
        .update({ check_out: new Date().toISOString() })
        .eq("id", attendanceId);

      if (error) throw error;
      toast.success("Check-out recorded");
      fetchAttendance();
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const getAttendanceForStudent = (studentId: string) => {
    if (!selectedDate) return null;
    const dateStr = format(selectedDate, "yyyy-MM-dd");
    return attendance.find(
      (a) => a.student_id === studentId && a.date === dateStr
    );
  };

  if (loading) {
    return <div className="flex justify-center p-8">Loading attendance...</div>;
  }

  return (
    <div className="grid gap-6 md:grid-cols-[300px_1fr]">
      <Card>
        <CardHeader>
          <CardTitle>Select Date</CardTitle>
          <CardDescription>Choose a date to view attendance</CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center">
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={setSelectedDate}
            className="rounded-md border"
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Attendance Records</CardTitle>
          <CardDescription>
            {selectedDate && format(selectedDate, "MMMM dd, yyyy")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Roll No</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Check-in</TableHead>
                  <TableHead>Check-out</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {students.map((student) => {
                  const record = getAttendanceForStudent(student.id);
                  return (
                    <TableRow key={student.id}>
                      <TableCell className="font-medium">{student.roll_number}</TableCell>
                      <TableCell>{student.full_name}</TableCell>
                      <TableCell>
                        {record ? (
                          <Badge className="bg-success text-success-foreground">
                            {format(new Date(record.check_in), "hh:mm a")}
                          </Badge>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {record?.check_out ? (
                          <Badge className="bg-primary text-primary-foreground">
                            {format(new Date(record.check_out), "hh:mm a")}
                          </Badge>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          {!record && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => markCheckIn(student.id)}
                            >
                              <CheckCircle2 className="w-3 h-3 mr-1" />
                              Check In
                            </Button>
                          )}
                          {record && !record.check_out && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => markCheckOut(record.id)}
                            >
                              <XCircle className="w-3 h-3 mr-1" />
                              Check Out
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
          {students.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              No students found. Add students first.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AttendanceManagement;
