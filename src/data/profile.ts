// Edit this file to change the page content. Empty values are hidden.
// The name and description are also in index.html (tab title and meta tag).
export const profile = {
  name: 'Vilaikham Sidthidlad',
  nameLao: 'ວິໄລຄຳ ສິດທີລາດ',
  shortName: 'Vilaikham',
  role: 'Frontend Developer',
  intro: 'React + TypeScript. Now learning Go + PostgreSQL.',
  // Put your photo in public/ and write its path here, e.g. '/me.jpg'
  photo: `${import.meta.env.BASE_URL}me.jpg`,
  // Words shown on the split-flap board.
  heroWords: ['VILAIKHAM', 'SIDTHIDLAD'],
  highlights: [
    { mark: '{ }', title: 'React & TypeScript', text: 'Web interfaces built with typed components.' },
    { mark: 'N', title: 'Next.js apps', text: 'Admin panels and business tools.' },
    { mark: '~', title: 'Tailwind CSS', text: 'Responsive layouts, with shadcn/ui.' },
    { mark: 'Go', title: 'Learning backend', text: 'Go and PostgreSQL.' },
  ],
  projects: [
    {
      name: 'HR & Payroll',
      headline: 'Employees and payroll in one place',
      summary: 'A web app for managing employees and payroll, with staff sign-in and a Lao-language interface.',
      stack: ['Next.js', 'TypeScript', 'SQLite', 'Tailwind CSS'],
      theme: 'light' as const,
      image: '',
      link: '',
    },
    {
      name: 'Mall Admin Panel',
      headline: 'Running a shopping mall from one dashboard',
      summary: 'An admin panel for a shopping mall system, built with the Next.js App Router.',
      stack: ['Next.js', 'TypeScript', 'Redux Toolkit', 'TanStack Query'],
      theme: 'blue' as const,
      image: '',
      link: '',
    },
  ],
  skills: ['React', 'TypeScript', 'Next.js', 'Tailwind CSS', 'Redux Toolkit', 'shadcn/ui', 'Go (learning)', 'PostgreSQL (learning)'],
  contact: { email: '', github: '', linkedin: '' },
}
