import { SEO } from "@/components/SEO";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";

export default function CourseDetail() {
  return (
    <>
      <SEO title="Course" description="Course details" canonicalUrl="/learn" />
      <div className="min-h-screen bg-background">
        <div className="max-w-3xl mx-auto px-4 py-6">
          <Button asChild variant="ghost" size="sm" className="mb-4">
            <Link to="/learn"><ArrowLeft className="h-4 w-4 mr-1" /> Back to Learn</Link>
          </Button>
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              Course detail and lesson player ship in the next update.
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
