import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Printer, FileDown, FileText, Download } from 'lucide-react';
import type { Quiz } from '@/types/quiz';
import { printExam, downloadExamDocx, downloadExamHTML } from '@/lib/exam-export';

interface ExamExportDialogProps {
  quiz: Quiz;
  trigger?: React.ReactNode;
}

export function ExamExportDialog({ quiz, trigger }: ExamExportDialogProps) {
  const [open, setOpen] = useState(false);
  const [includeAnswerKey, setIncludeAnswerKey] = useState(false);
  const [studentNameField, setStudentNameField] = useState(true);

  const opts = { quiz, includeAnswerKey, studentNameField };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button variant="ghost" size="icon" className="rounded-full h-8 w-8 sm:h-9 sm:w-9" title="Export as Exam">
            <FileText className="h-4 w-4 sm:h-5 sm:w-5" />
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Export as Printable Exam</DialogTitle>
          <DialogDescription>
            Generate a clean, paper-friendly exam ready to print and distribute to students.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="flex items-center justify-between rounded-lg border p-3">
            <div className="space-y-0.5">
              <Label htmlFor="name-field">Name / Date / Score header</Label>
              <p className="text-xs text-muted-foreground">Blank lines for student info</p>
            </div>
            <Switch id="name-field" checked={studentNameField} onCheckedChange={setStudentNameField} />
          </div>

          <div className="flex items-center justify-between rounded-lg border p-3">
            <div className="space-y-0.5">
              <Label htmlFor="ans-key">Include answer key</Label>
              <p className="text-xs text-muted-foreground">Adds correct answers under each question</p>
            </div>
            <Switch id="ans-key" checked={includeAnswerKey} onCheckedChange={setIncludeAnswerKey} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2">
            <Button onClick={() => { printExam(opts); setOpen(false); }} className="gap-2">
              <Printer className="h-4 w-4" /> Print / PDF
            </Button>
            <Button variant="outline" onClick={() => { downloadExamDocx(opts); setOpen(false); }} className="gap-2">
              <FileDown className="h-4 w-4" /> Word (.doc)
            </Button>
            <Button variant="outline" onClick={() => { downloadExamHTML(opts); setOpen(false); }} className="gap-2">
              <Download className="h-4 w-4" /> HTML
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Tip: Use "Print / PDF" then choose "Save as PDF" in your browser's print dialog for a polished PDF.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
