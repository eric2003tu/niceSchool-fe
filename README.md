# Nice High School

Demo website and student records system for Nice High School, built with Next.js and Tailwind CSS.

There is no backend. The sample school is created in the browser from
`src/lib/demo/seed.ts`, and anything you change is saved in that browser's
local storage.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Sign in

Choose a demo account on the sign-in page, or use any of these with the password `demo123`:

| Role              | Email                        |
| ----------------- | ---------------------------- |
| School admin      | admin@niceschool.demo        |
| Admissions office | admissions@niceschool.demo   |
| Teacher           | teacher@niceschool.demo      |
| Student           | student@niceschool.demo      |
| Parent            | parent@niceschool.demo       |
| Applicant         | applicant@niceschool.demo    |

To start over, open **My profile** in the dashboard and choose **Reset demo data**.

## From application to transcript

1. **Application**: a family applies at `/apply`, adds papers and gets a tracking code.
2. **Admission**: the office reviews the file, verifies papers and decides.
3. **Registration**: once every paper is verified, the office places the student in a class. The
   student gets a number and an account.
4. **Documents**: each student has one record with the papers on file and the documents the school
   issues: transcript, report cards, admission letter, student card and proof of enrolment. They
   print on one A4 page or save as PDF.
5. **Leaving**: the office records when and why a student leaves. The record stays and gets a
   leaving certificate.

Uploads are simulated: only the file name is saved, never the file.

## Where things are

- `src/lib/demo`: sample data, types and the store that saves changes
- `src/lib/demo/records.ts`: required papers, averages, grades and who may see what
- `src/app/globals.css`: the colours, the scarf stripe and print settings
- `src/components/school/OfficialDocument.tsx`: the printable documents
- `src/components/school/ui.tsx`: buttons, forms, cards and status labels
