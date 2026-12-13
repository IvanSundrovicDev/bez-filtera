import { ArrowLeft } from 'lucide-react'
import { Link, Route, Routes } from 'react-router-dom'
import { HomePage } from './pages/HomePage'
import { RoomPage } from './pages/RoomPage'
import { ToastProvider } from './components/Toast'
import { Logo } from './components/Logo'

function NotFoundPage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-5 text-center">
      <Logo size="lg" />
      <p className="eyebrow mt-10">404</p>
      <h1 className="display-lg mt-3 text-4xl sm:text-5xl">Ova soba ne postoji.</h1>
      <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">
        Možda je poveznica kriva, možda je soba izbrisana, a možda si upravo otkrio novu dimenziju.
        Vrati se na početnu i napravi svoju.
      </p>
      <Link
        to="/"
        className="mt-7 inline-flex h-11 items-center gap-2 rounded-full bg-lime px-5 text-sm font-semibold text-ink transition hover:bg-lime-dark"
      >
        <ArrowLeft className="size-4" />
        Natrag na početnu
      </Link>
    </main>
  )
}

export default function App() {
  return (
    <ToastProvider>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/soba/:code" element={<RoomPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </ToastProvider>
  )
}
