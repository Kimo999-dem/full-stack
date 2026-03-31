import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function Home() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-700">
      <div className="text-center px-6">
        <h1 className="text-6xl font-bold text-white mb-4">
          Feedback Board
        </h1>
        <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
          Share your ideas, report bugs, and help us improve. Your feedback matters.
        </p>
        <div className="flex gap-4 justify-center">
          <Link href="/dashboard">
            <Button size="lg" variant="secondary">
              View Feedback
            </Button>
          </Link>
          <Link href="/login">
            <Button size="lg" variant="outline" className="bg-white/10 text-white border-white/20 hover:bg-white/20">
              Sign In
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
