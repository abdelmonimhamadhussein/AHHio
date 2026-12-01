import { useState } from "react"
import { Link } from "react-router-dom"
import { supabase } from "../../lib/supabase"

export default function ForgotPassword() {
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState("")
  const [error, setError] = useState("")

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMsg("")
    setError("")

    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: window.location.origin + "/reset-password",
      })
      if (resetError) throw resetError
      setMsg("Check your email for reset link")
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4" dir="rtl">
      <div className="w-full max-w-md bg-white rounded-2xl shadow p-8">
        <h1 className="text-3xl font-bold mb-8 text-center text-gray-800">إعادة تعيين كلمة السر</h1>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="reset-email">الايميل</label>
            <input
              id="reset-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl text-black bg-blue focus:border-blue-500 outline-none"
            />
          </div>
          {msg && <p role="status" className="text-sm text-center text-green-700 bg-green-50 py-2 rounded">{msg}</p>}
          {error && <p role="alert" className="text-sm text-center text-red-500 bg-red-50 py-2 rounded">{error}</p>}
          <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold text-lg disabled:opacity-60">
            {loading ? "جاري..." : "Send Reset Link"}
          </button>
        </form>
        <div className="text-center mt-6 text-sm">
          <Link to="/login" className="text-blue-600 font-bold">العودة لتسجيل الدخول</Link>
        </div>
      </div>
    </div>
  )
}
