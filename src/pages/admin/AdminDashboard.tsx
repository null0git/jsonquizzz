import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { adminCall } from "@/lib/admin-client";
import { BookOpen, CheckCircle2, EyeOff, FileEdit } from "lucide-react";

interface Course {
  id: string;
  status: string;
}

export default function AdminDashboard() {
  const [courses, setCourses] = useState<Course[]>([]);

  useEffect(() => {
    adminCall<{ courses: Course[] }>("list_courses")
      .then((d) => setCourses(d.courses || []))
      .catch(() => {});
  }, []);

  const stats = [
    { label: "Total courses", value: courses.length, icon: BookOpen },
    { label: "Published", value: courses.filter((c) => c.status === "published").length, icon: CheckCircle2 },
    { label: "Drafts", value: courses.filter((c) => c.status === "draft").length, icon: FileEdit },
    { label: "Hidden", value: courses.filter((c) => c.status === "hidden").length, icon: EyeOff },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Overview of the learning platform.</p>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground">
                {s.label}
              </CardTitle>
              <s.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{s.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
