import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, Users, DollarSign, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface StatsData {
  totalRooms: number;
  availableRooms: number;
  totalStudents: number;
  pendingFees: number;
  pendingComplaints: number;
}

const DashboardStats = ({ userRole }: { userRole: string }) => {
  const [stats, setStats] = useState<StatsData>({
    totalRooms: 0,
    availableRooms: 0,
    totalStudents: 0,
    pendingFees: 0,
    pendingComplaints: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [roomsData, studentsData, feesData, complaintsData] = await Promise.all([
          supabase.from("rooms").select("*"),
          supabase.from("students").select("*"),
          supabase.from("fee_payments").select("*").eq("status", "pending"),
          supabase.from("complaints").select("*").eq("status", "pending"),
        ]);

        setStats({
          totalRooms: roomsData.data?.length || 0,
          availableRooms: roomsData.data?.filter((r) => r.status === "available").length || 0,
          totalStudents: studentsData.data?.length || 0,
          pendingFees: feesData.data?.length || 0,
          pendingComplaints: complaintsData.data?.length || 0,
        });
      } catch (error) {
        console.error("Error fetching stats:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="pb-2">
              <div className="h-4 bg-muted rounded w-24"></div>
            </CardHeader>
            <CardContent>
              <div className="h-8 bg-muted rounded w-16"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-foreground">Welcome to HostelHub</h2>
        <p className="text-muted-foreground">Your hostel management dashboard overview</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Rooms</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalRooms}</div>
            <p className="text-xs text-success mt-1">
              {stats.availableRooms} available
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Students</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalStudents}</div>
            <p className="text-xs text-muted-foreground mt-1">Active residents</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Fees</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pendingFees}</div>
            {stats.pendingFees > 0 && (
              <Badge variant="outline" className="mt-1 text-warning border-warning">
                Requires attention
              </Badge>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Open Complaints</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pendingComplaints}</div>
            {stats.pendingComplaints > 0 && (
              <Badge variant="outline" className="mt-1 text-danger border-danger">
                Needs action
              </Badge>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default DashboardStats;
