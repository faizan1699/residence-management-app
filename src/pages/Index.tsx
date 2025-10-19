import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Building2, Users, Shield, Clock, DollarSign, AlertCircle, BarChart, CheckCircle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const Index = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      navigate("/dashboard");
    }
  }, [user, navigate]);

  const features = [
    {
      icon: Users,
      title: "Student Management",
      description: "Manage student records, room assignments, and profiles with ease",
    },
    {
      icon: Building2,
      title: "Room Management",
      description: "Track room availability, occupancy, and maintenance status",
    },
    {
      icon: DollarSign,
      title: "Fee Management",
      description: "Handle fee payments, generate receipts, and track pending payments",
    },
    {
      icon: AlertCircle,
      title: "Complaints System",
      description: "Efficient complaint tracking and resolution management",
    },
    {
      icon: Clock,
      title: "Attendance Tracking",
      description: "Monitor student check-ins and check-outs with detailed logs",
    },
    {
      icon: Shield,
      title: "Role-Based Access",
      description: "Secure access control for Admin, Warden, and Student roles",
    },
    {
      icon: BarChart,
      title: "Analytics Dashboard",
      description: "Comprehensive insights and statistics at a glance",
    },
    {
      icon: CheckCircle,
      title: "Auto Notifications",
      description: "Stay updated with alerts for important events and deadlines",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <header className="border-b border-border">
        <div className="container mx-auto px-4 py-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center">
              <Building2 className="w-7 h-7 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">HostelHub</h1>
              <p className="text-sm text-muted-foreground">Complete Hostel Management</p>
            </div>
          </div>
          <Button onClick={() => navigate("/auth")}>
            Get Started
          </Button>
        </div>
      </header>

      {/* Hero Content */}
      <section className="container mx-auto px-4 py-20 text-center">
        <div className="max-w-3xl mx-auto space-y-6">
          <h1 className="text-5xl md:text-6xl font-bold text-foreground">
            Modern Hostel Management
            <span className="block text-primary mt-2">Made Simple</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            A comprehensive solution for managing students, rooms, fees, and complaints. 
            Built for administrators, wardens, and students.
          </p>
          <div className="flex gap-4 justify-center pt-4">
            <Button size="lg" onClick={() => navigate("/auth")}>
              Sign In
            </Button>
            <Button size="lg" variant="outline" onClick={() => navigate("/auth")}>
              Create Account
            </Button>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="container mx-auto px-4 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-foreground mb-4">
            Everything You Need
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Powerful features designed to streamline hostel operations and improve management efficiency
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {features.map((feature, index) => (
            <Card key={index} className="border-border hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-primary-light flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="text-lg">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>{feature.description}</CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20">
        <Card className="bg-primary text-primary-foreground">
          <CardContent className="p-12 text-center">
            <h2 className="text-3xl font-bold mb-4">
              Ready to Get Started?
            </h2>
            <p className="text-xl mb-8 opacity-90">
              Join us today and experience seamless hostel management
            </p>
            <Button size="lg" variant="secondary" onClick={() => navigate("/auth")}>
              Start Managing Now
            </Button>
          </CardContent>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t border-border mt-20">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center gap-2 text-muted-foreground">
            <Building2 className="w-5 h-5" />
            <span>© 2025 HostelHub. All rights reserved.</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
