import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

interface FeePayment {
  id: string;
  student_id: string;
  amount: number;
  status: "paid" | "pending" | "overdue";
  due_date: string;
  paid_date: string | null;
  payment_method: string | null;
  receipt_number: string | null;
  notes: string | null;
}

interface Student {
  id: string;
  roll_number: string;
  full_name: string;
}

const FeesManagement = () => {
  const [fees, setFees] = useState<FeePayment[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingFee, setEditingFee] = useState<FeePayment | null>(null);
  const [formData, setFormData] = useState({
    student_id: "",
    amount: "",
    status: "pending" as FeePayment["status"],
    due_date: "",
    paid_date: "",
    payment_method: "",
    receipt_number: "",
    notes: "",
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [feesData, studentsData] = await Promise.all([
        supabase
          .from("fee_payments")
          .select("*")
          .order("due_date", { ascending: false }),
        supabase
          .from("students")
          .select("id, roll_number, full_name")
          .order("roll_number"),
      ]);

      if (feesData.error) throw feesData.error;
      if (studentsData.error) throw studentsData.error;

      setFees(feesData.data || []);
      setStudents(studentsData.data || []);
    } catch (error: any) {
      toast.error("Failed to fetch data");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const dataToSubmit = {
        student_id: formData.student_id,
        amount: parseFloat(formData.amount),
        status: formData.status,
        due_date: formData.due_date,
        paid_date: formData.paid_date || null,
        payment_method: formData.payment_method || null,
        receipt_number: formData.receipt_number || null,
        notes: formData.notes || null,
      };

      if (editingFee) {
        const { error } = await supabase
          .from("fee_payments")
          .update(dataToSubmit)
          .eq("id", editingFee.id);
        if (error) throw error;
        toast.success("Fee record updated successfully");
      } else {
        const { error } = await supabase
          .from("fee_payments")
          .insert([dataToSubmit]);
        if (error) throw error;
        toast.success("Fee record created successfully");
      }
      setDialogOpen(false);
      setEditingFee(null);
      resetForm();
      fetchData();
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const resetForm = () => {
    setFormData({
      student_id: "",
      amount: "",
      status: "pending",
      due_date: "",
      paid_date: "",
      payment_method: "",
      receipt_number: "",
      notes: "",
    });
  };

  const getStudentName = (studentId: string) => {
    const student = students.find((s) => s.id === studentId);
    return student
      ? `${student.full_name} (${student.roll_number})`
      : "Unknown";
  };

  const getStatusColor = (status: FeePayment["status"]) => {
    switch (status) {
      case "paid":
        return "bg-success text-success-foreground";
      case "pending":
        return "bg-warning text-warning-foreground";
      case "overdue":
        return "bg-danger text-danger-foreground";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center p-8">Loading fee records...</div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Fee Management</CardTitle>
            <CardDescription>
              Track and manage student fee payments
            </CardDescription>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button
                onClick={() => {
                  setEditingFee(null);
                  resetForm();
                }}
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Fee Record
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>
                  {editingFee ? "Edit Fee Record" : "Add Fee Record"}
                </DialogTitle>
                <DialogDescription>
                  {editingFee
                    ? "Update fee payment details"
                    : "Create a new fee payment record"}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="student_id">Student</Label>
                  <Select
                    value={formData.student_id}
                    onValueChange={(value) =>
                      setFormData({ ...formData, student_id: value })
                    }
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select student" />
                    </SelectTrigger>
                    <SelectContent>
                      {students.map((student) => (
                        <SelectItem key={student.id} value={student.id}>
                          {student.full_name} ({student.roll_number})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="amount">Amount</Label>
                  <Input
                    id="amount"
                    type="number"
                    step="0.01"
                    value={formData.amount}
                    onChange={(e) =>
                      setFormData({ ...formData, amount: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="due_date">Due Date</Label>
                  <Input
                    id="due_date"
                    type="date"
                    value={formData.due_date}
                    onChange={(e) =>
                      setFormData({ ...formData, due_date: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value: FeePayment["status"]) =>
                      setFormData({ ...formData, status: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="paid">Paid</SelectItem>
                      <SelectItem value="overdue">Overdue</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {formData.status === "paid" && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="paid_date">Paid Date</Label>
                      <Input
                        id="paid_date"
                        type="date"
                        value={formData.paid_date}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            paid_date: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="payment_method">Payment Method</Label>
                      <Input
                        id="payment_method"
                        value={formData.payment_method}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            payment_method: e.target.value,
                          })
                        }
                        placeholder="Cash, Card, UPI, etc."
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="receipt_number">Receipt Number</Label>
                      <Input
                        id="receipt_number"
                        value={formData.receipt_number}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            receipt_number: e.target.value,
                          })
                        }
                      />
                    </div>
                  </>
                )}
                <div className="space-y-2">
                  <Label htmlFor="notes">Notes</Label>
                  <Input
                    id="notes"
                    value={formData.notes}
                    onChange={(e) =>
                      setFormData({ ...formData, notes: e.target.value })
                    }
                    placeholder="Additional notes"
                  />
                </div>
                <Button type="submit" className="w-full">
                  {editingFee ? "Update Record" : "Create Record"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Paid Date</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {fees.map((fee) => (
                <TableRow key={fee.id}>
                  <TableCell>{getStudentName(fee.student_id)}</TableCell>
                  <TableCell className="font-medium">
                    {fee.amount.toFixed(2)}
                  </TableCell>
                  <TableCell>
                    {format(new Date(fee.due_date), "dd mmm, yyyy")}
                  </TableCell>
                  <TableCell>
                    <Badge
                      className={getStatusColor(fee.status)}
                      variant="secondary"
                    >
                      {fee.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {fee.paid_date
                      ? format(new Date(fee.paid_date), "MMM dd, yyyy")
                      : "-"}
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setEditingFee(fee);
                        setFormData({
                          student_id: fee.student_id,
                          amount: fee.amount.toString(),
                          status: fee.status,
                          due_date: fee.due_date,
                          paid_date: fee.paid_date || "",
                          payment_method: fee.payment_method || "",
                          receipt_number: fee.receipt_number || "",
                          notes: fee.notes || "",
                        });
                        setDialogOpen(true);
                      }}
                    >
                      <Edit className="w-3 h-3" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        {fees.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            No fee records found. Add your first fee record to get started.
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default FeesManagement;
