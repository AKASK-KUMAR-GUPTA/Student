'use client';

import { useState } from 'react';
import { BookMarked, PlusCircle } from 'lucide-react';

import type { Student } from '@/lib/types';
import { useStudents } from '@/hooks/use-students';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { StudentTable } from '@/components/student-table';
import { StudentForm } from '@/components/student-form';

export default function Home() {
  const { students, addStudent, updateStudent, deleteStudent, loading } = useStudents();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [studentToEdit, setStudentToEdit] = useState<Student | undefined>(undefined);

  const handleOpenAddForm = () => {
    setStudentToEdit(undefined);
    setIsFormOpen(true);
  };

  const handleOpenEditForm = (student: Student) => {
    setStudentToEdit(student);
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (data: Omit<Student, 'id'>) => {
    try {
      if (studentToEdit) {
        await updateStudent(studentToEdit.id, data);
      } else {
        await addStudent(data);
      }
      setIsFormOpen(false);
      setStudentToEdit(undefined);
      return true;
    } catch (error) {
      // Errors are handled by toast in the hook
      return false;
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-background dark:bg-neutral-950">
      <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur-sm">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
          <div className="flex items-center gap-3">
            <BookMarked className="h-7 w-7 text-primary" />
            <h1 className="text-2xl font-bold tracking-tight text-foreground font-headline">
              GradeEase
            </h1>
          </div>
          <Button onClick={handleOpenAddForm}>
            <PlusCircle className="mr-2 h-4 w-4" /> Add Student
          </Button>
        </div>
      </header>

      <main className="flex-1 container mx-auto p-4 md:p-6 lg:p-8">
        <StudentForm
          key={studentToEdit?.id ?? 'new'}
          open={isFormOpen}
          onOpenChange={setIsFormOpen}
          student={studentToEdit}
          onSubmit={handleFormSubmit}
        />
        {loading ? (
          <div className="space-y-4">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        ) : (
          <StudentTable
            students={students}
            onEdit={handleOpenEditForm}
            onDelete={deleteStudent}
          />
        )}
      </main>
      <footer className="py-6 md:px-8 md:py-0 border-t">
        <div className="container flex flex-col items-center justify-center gap-4 md:h-24 md:flex-row">
            <p className="text-balance text-center text-sm leading-loose text-muted-foreground">
                Built by an extremely competent senior engineer and designer.
            </p>
        </div>
      </footer>
    </div>
  );
}
