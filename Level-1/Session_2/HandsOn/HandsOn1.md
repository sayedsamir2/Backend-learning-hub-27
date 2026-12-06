# Hands-on 1: TypeScript Types — Student Management

Start with this JavaScript code:

```ts
function createStudent(id, name, email, status) {
  return { id, name, email, status };
}

function updateStudentEmail(student, newEmail) {
  return { ...student, email: newEmail };
}

function getStudentsByStatus(students, status) {
  return students.filter((student) => student.status === status);
}

const student1 = createStudent(1, "Ahmed", "ahmed@example.com", "active");
const student2 = createStudent(2, "Sara", "sara@example.com", "inactive");
const student3 = createStudent(3, "Mona", "mona@example.com", "active");

const updatedStudent2 = updateStudentEmail(student2, "sara.new@example.com");
const students = [student1, updatedStudent2, student3];
const activeStudents = getStudentsByStatus(students, "active");

console.log(activeStudents);
```

## Your Tasks

1. Create a `StudentStatus` union type that allows `"active"` or `"inactive"`.
2. Create a `Student` interface with:
   - `id: number`
   - `name: string`
   - `email: string`
   - `status: StudentStatus`
3. Add type annotations to all function parameters and return types.
4. Use the functions to create students, update a student's email, and get students by status.
5. Make sure the code is type-safe, then run it and print the active students.