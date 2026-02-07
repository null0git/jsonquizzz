import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Upload, FileJson, AlertCircle, CheckCircle2 } from 'lucide-react';
import { validateQuizJson, parseQuiz } from '@/lib/quiz-validator';
import type { Quiz } from '@/types/quiz';

interface FileUploadProps {
  onQuizLoad: (quiz: Quiz) => void;
}

export function FileUpload({ onQuizLoad }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [isSuccess, setIsSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = (file: File) => {
    if (!file.name.endsWith('.json')) {
      setErrors(['Please upload a JSON file (.json extension)']);
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      
      try {
        const validation = validateQuizJson(content);
        
        if (!validation.isValid) {
          setErrors(validation.errors);
          setIsSuccess(false);
          return;
        }

        const quiz = parseQuiz(content);
        setErrors([]);
        setFileName(file.name);
        setIsSuccess(true);
        
        setTimeout(() => {
          onQuizLoad(quiz);
        }, 500);
      } catch {
        setErrors(['Failed to parse quiz JSON. Please check the file format.']);
        setIsSuccess(false);
      }
    };
    
    reader.onerror = () => {
      setErrors(['Failed to read the file. Please try again.']);
    };
    
    reader.readAsText(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      processFile(files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="space-y-4">
      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        onChange={handleFileSelect}
        className="hidden"
      />
      
      <Card
        className={`border-2 border-dashed transition-colors cursor-pointer ${
          isDragging 
            ? 'border-primary bg-primary/5' 
            : isSuccess 
              ? 'border-green-500 bg-green-50 dark:bg-green-950/20' 
              : 'border-muted-foreground/25 hover:border-primary/50'
        }`}
        onClick={handleClick}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <CardContent className="flex flex-col items-center justify-center py-8 text-center">
          {isSuccess ? (
            <>
              <CheckCircle2 className="h-12 w-12 text-green-500 mb-4" />
              <p className="font-medium text-green-700 dark:text-green-400">
                {fileName} loaded successfully!
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                Starting quiz...
              </p>
            </>
          ) : (
            <>
              <div className="p-3 bg-primary/10 rounded-full mb-4">
                {isDragging ? (
                  <Upload className="h-8 w-8 text-primary animate-bounce" />
                ) : (
                  <FileJson className="h-8 w-8 text-primary" />
                )}
              </div>
              <p className="font-medium mb-1">
                {isDragging ? 'Drop your file here' : 'Drag & drop your quiz JSON file'}
              </p>
              <p className="text-sm text-muted-foreground mb-4">
                or click to browse files
              </p>
              <Button variant="outline" size="sm" type="button">
                <Upload className="h-4 w-4 mr-2" />
                Choose File
              </Button>
            </>
          )}
        </CardContent>
      </Card>

      {errors.length > 0 && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            <ul className="list-disc list-inside space-y-1">
              {errors.map((error, idx) => (
                <li key={idx}>{error}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
