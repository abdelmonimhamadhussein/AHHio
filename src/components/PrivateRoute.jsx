import { Navigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export default function PrivateRoute({ children, allowedRoles }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState(null);
  const location = useLocation();

  useEffect(() => {
    let active = true;
    let requestId = 0;
    const checkUser = async (authUser) => {
      const currentRequestId = ++requestId;
      if (!authUser) {
        if (active) {
          setUser(null);
          setRole(null);
          setLoading(false);
        }
        return;
      }

      if (active) setLoading(true);
      try {
        const { data: profile, error: profileError } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", authUser.id)
          .maybeSingle();
        if (profileError) throw profileError;

        if (active && currentRequestId === requestId) {
          setUser(authUser);
          setRole(profile?.role ?? null);
        }
      } catch (error) {
        console.error("Failed to verify route access:", error);
        if (active && currentRequestId === requestId) {
          setUser(null);
          setRole(null);
        }
      } finally {
        if (active && currentRequestId === requestId) setLoading(false);
      }
    };

    const initialRequestId = ++requestId;
    supabase.auth.getUser().then(({ data: { user: authUser }, error }) => {
      if (error) throw error;
      if (active && initialRequestId === requestId) return checkUser(authUser);
    }).catch((error) => {
      console.error("Failed to verify authentication:", error);
      if (active && initialRequestId === requestId) {
        setUser(null);
        setRole(null);
        setLoading(false);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session?.user) {
        checkUser(null);
        return;
      }
      requestId += 1;
      setUser(null);
      setRole(null);
      setLoading(true);
      const sessionRequestId = requestId;
      setTimeout(() => {
        if (active && sessionRequestId === requestId) checkUser(session.user);
      }, 0);
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  if (loading) return <div className="p-8 text-center">...جاري التحقق من صلاحية الوصول</div>;

  if (!user) {
    // كل الناس بتمشي لـ /login واحد بس، مع حفظ الصفحة الكان ماشي ليها
    return <Navigate to={`/login?next=${encodeURIComponent(location.pathname)}`} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    if (allowedRoles.includes("admin")) {
      return <Navigate to="/login" replace />;
    }
    return <Navigate to="/" replace />;
  }

  return children;
}

