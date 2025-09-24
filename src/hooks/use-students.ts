'use client';

import { useState, useEffect, useCallback } from 'react';
import type { Student } from '@/lib/types';
import { useToast } from "@/hooks/use-toast";

const STORAGE_KEY = 'gradeease_students';

export function useStudents() {
  const { toast } = useToast();
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const storedStudents = localStorage.getItem(STORAGE_KEY);
      if (storedStudents) {
        setStudents(JSON.parse(storedStudents));
      }
    } catch (error) {
      console.error("Failed to load students from localStorage", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not load student data.",
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const saveStudents = useCallback((updatedStudents: Student[]) => {
    try {
      const sortedStudents = [...updatedStudents].sort((a, b) => a.name.localeCompare(b.name));
      setStudents(sortedStudents);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sortedStudents));
    } catch (error) {
      console.error("Failed to save students to localStorage", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not save student data.",
      });
    }
  }, [toast]);

  const addStudent = useCallback(async (studentData: Omit<Student, 'id'>) => {
    const existingStudent = students.find(s => s.rollNumber === studentData.rollNumber);
    if (existingStudent) {
      toast({
        variant: "destructive",
        title: "Duplicate Student",
        description: `A student with roll number ${studentData.rollNumber} already exists.`,
      });
      throw new Error("Duplicate roll number");
    }
    const newStudent: Student = { ...studentData, id: crypto.randomUUID() };
    saveStudents([...students, newStudent]);
    toast({
        title: "Success",
        description: `Student ${newStudent.name} has been added.`,
    });
  }, [students, saveStudents, toast]);

  const updateStudent = useCallback(async (id: string, updatedData: Partial<Omit<Student, 'id'>>) => {
    if (updatedData.rollNumber) {
        const existingStudent = students.find(s => s.rollNumber === updatedData.rollNumber && s.id !== id);
        if (existingStudent) {
            toast({
                variant: "destructive",
                title: "Duplicate Student",
                description: `A student with roll number ${updatedData.rollNumber} already exists.`,
            });
            throw new Error("Duplicate roll number");
        }
    }

    const updatedStudents = students.map(s => 
      s.id === id ? { ...s, ...updatedData } : s
    );
    saveStudents(updatedStudents);
    toast({
        title: "Success",
        description: `Student record has been updated.`,
    });
  }, [students, saveStudents, toast]);
  
  const deleteStudent = useCallback(async (id: string) => {
    const studentToDelete = students.find(s => s.id === id);
    const updatedStudents = students.filter(s => s.id !== id);
    saveStudents(updatedStudents);
    if(studentToDelete) {
        toast({
            title: "Success",
            description: `Student ${studentToDelete.name} has been deleted.`,
            variant: "destructive"
        });
    }
  }, [students, saveStudents, toast]);

  return { students, loading, addStudent, updateStudent, deleteStudent };
}
