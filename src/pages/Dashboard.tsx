import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Building2, Users, DollarSign, AlertCircle, Calendar, LogOut, Home, UserCog } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import RoomsManagement from "@/components/dashboard/RoomsManagement";
import StudentsManagement from "@/components/dashboard/StudentsManagement";
import FeesManagement from "@/components/dashboard/FeesManagement";
import ComplaintsManagement from "@/components/dashboard/ComplaintsManagement";
import AttendanceManagement from "@/components/dashboard/AttendanceManagement";
import DashboardStats from "@/components/dashboard/DashboardStats";

const Dashboard = () => {
  const { user, userRole, loading, signOut } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!user || !userRole) {
    return null;
  }

  const isAdmin = userRole.role === "admin";
  const isWarden = userRole.role === "warden";
  const isStudent = userRole.role === "student";
  const canManage = isAdmin || isWarden;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
              <Building2 className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">HostelHub</h1>
              <p className="text-xs text-muted-foreground capitalize">{userRole.role} Dashboard</p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={signOut}>
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="bg-muted">
            <TabsTrigger value="overview">
              <Home className="w-4 h-4 mr-2" />
              Overview
            </TabsTrigger>
            {canManage && (
              <>
                <TabsTrigger value="rooms">
                  <Building2 className="w-4 h-4 mr-2" />
                  Rooms
                </TabsTrigger>
                <TabsTrigger value="students">
                  <Users className="w-4 h-4 mr-2" />
                  Students
                </TabsTrigger>
                <TabsTrigger value="fees">
                  <DollarSign className="w-4 h-4 mr-2" />
                  Fees
                </TabsTrigger>
                <TabsTrigger value="attendance">
                  <Calendar className="w-4 h-4 mr-2" />
                  Attendance
                </TabsTrigger>
              </>
            )}
            <TabsTrigger value="complaints">
              <AlertCircle className="w-4 h-4 mr-2" />
              Complaints
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <DashboardStats userRole={userRole.role} />
          </TabsContent>

          {canManage && (
            <>
              <TabsContent value="rooms">
                <RoomsManagement />
              </TabsContent>

              <TabsContent value="students">
                <StudentsManagement />
              </TabsContent>

              <TabsContent value="fees">
                <FeesManagement />
              </TabsContent>

              <TabsContent value="attendance">
                <AttendanceManagement />
              </TabsContent>
            </>
          )}

          <TabsContent value="complaints">
            <ComplaintsManagement userRole={userRole.role} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default Dashboard;
