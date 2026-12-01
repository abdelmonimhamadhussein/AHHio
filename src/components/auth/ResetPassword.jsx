import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { supabase } from "../../lib/supabase"

export default function ResetPassword() {
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")

    if (password !== confirmPassword) {
      setError("كلمتا المرور غير متطابقتين")
      return
    }

    setLoading(true)
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password })
      if (updateError) throw updateError
      navigate("/login", { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4" dir="rtl">
      <div className="w-full max-w-md bg-white rounded-2xl shadow p-8">
        <h1 className="text-3xl font-bold mb-8 text-center text-gray-800">تعيين كلمة سر جديدة</h1>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="new-password">كلمة السر الجديدة</label>
            <input
              id="new-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl text-black bg-blue focus:border-blue-500 outline-none"
            />
          </div>
          <div>
            <label htmlFor="confirm-password">تأكيد كلمة السر</label>
            <input
              id="confirm-password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              minLength={6}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl text-black bg-blue focus:border-blue-500 outline-none"
            />
          </div>
          {error && <p role="alert" className="text-sm text-center text-red-500 bg-red-50 py-2 rounded">{error}</p>}
          <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold text-lg disabled:opacity-60">
            {loading ? "جاري..." : "تحديث كلمة السر"}
          </button>
        </form>
      </div>
    </div>
  )
}
