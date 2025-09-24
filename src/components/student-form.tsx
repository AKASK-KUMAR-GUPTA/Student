'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, Sparkles } from 'lucide-react';

import type { Student } from '@/lib/types';
import { suggestGrades } from '@/ai/flows/suggest-grades';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';

const formSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  rollNumber: z.string().min(1, { message: 'Roll number cannot be empty.' }),
  grade: z.string().min(1, { message: 'Grade cannot be empty.' }),
});

type StudentFormValues = z.infer<typeof formSchema>;

interface StudentFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  student?: Student;
  onSubmit: (data: StudentFormValues) => Promise<boolean>;
}

export function StudentForm({
  open,
  onOpenChange,
  student,
  onSubmit,
}: StudentFormProps) {
  const { toast } = useToast();
  const [isSuggesting, setIsSuggesting] = useState(false);
  const isEditMode = !!student;

  const form = useForm<StudentFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      rollNumber: '',
      grade: '',
    },
  });

  useEffect(() => {
    if (student) {
      form.reset(student);
    } else {
      form.reset({ name: '', rollNumber: '', grade: '' });
    }
  }, [student, form, open]);

  const handleFormSubmit = async (data: StudentFormValues) => {
    const success = await onSubmit(data);
    if (success) {
      form.reset();
    }
  };

  const handleSuggestGrade = async () => {
    const studentName = form.getValues('name');
    if (!studentName) {
      toast({
        variant: 'destructive',
        title: 'Missing Name',
        description: 'Please enter a student name before suggesting a grade.',
      });
      return;
    }
    setIsSuggesting(true);
    try {
      const result = await suggestGrades({
        studentName,
        classInfo: 'General Studies 101',
      });
      form.setValue('grade', result.suggestedGrade, { shouldValidate: true });
      toast({
        title: 'AI Suggestion',
        description: `Suggested grade "${result.suggestedGrade}" has been filled.`,
      });
    } catch (error) {
      console.error('Failed to suggest grade:', error);
      toast({
        variant: 'destructive',
        title: 'AI Error',
        description: 'Could not get a grade suggestion.',
      });
    } finally {
      setIsSuggesting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{isEditMode ? 'Edit Student' : 'Add New Student'}</DialogTitle>
          <DialogDescription>
            {isEditMode
              ? "Update the student's details below."
              : 'Enter the details for the new student.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-4 py-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Student Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Jane Doe" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="rollNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Roll Number</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., 101" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="grade"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Grade</FormLabel>
                  <div className="flex gap-2">
                    <FormControl>
                      <Input placeholder="e.g., A+" {...field} />
                    </FormControl>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleSuggestGrade}
                      disabled={isSuggesting}
                      className="whitespace-nowrap"
                    >
                      {isSuggesting ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <Sparkles className="mr-2 h-4 w-4 text-yellow-400" />
                      )}
                      Suggest
                    </Button>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
             <DialogFooter className="pt-4">
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : null}
                {isEditMode ? 'Save Changes' : 'Add Student'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
