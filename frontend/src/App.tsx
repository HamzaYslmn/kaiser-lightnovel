import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import BookPage from '@/pages/BookPage';
import Library from '@/pages/Library';

const Reader = lazy(() => import('@/pages/Reader'));

export default function App() {
  return (
    <Router basename={import.meta.env.BASE_URL}>
      <Suspense>
        <Routes>
          <Route path="/reader/:bookSlug/:pageSlug" element={<Reader />} />
          <Route path="/reader/:bookSlug" element={<BookPage />} />
          <Route path="*" element={<Library />} />
        </Routes>
      </Suspense>
    </Router>
  );
}
