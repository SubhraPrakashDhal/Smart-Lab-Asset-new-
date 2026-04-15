import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import axios from 'axios'
import { LiaSmileBeamSolid } from "react-icons/lia";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { toast } from 'react-toastify'
import Iridescence from '../../components/BgAnimation/Iridescence'
import { useTheme } from '../../theme/ThemeContext'
import {
  clearAuthSession,
  getAuthToken,
  getDefaultDashboardRoute,
  setAuthSession,
} from '../../utils/auth'

const LoginPage = () => {

  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const { isDark } = useTheme()

  // ✅ AUTO LOGIN FIXED (ROLE BASED)
  useEffect(() => {
    const token = getAuthToken()

    if (!token) {
      return
    }

    const id = token.split("_")[1]

    if (id === "admin") {
      setAuthSession({ token, role: "admin", status: "approved" })
      navigate("/admin-dashboard", { replace: true })
      return
    }

    axios.get("http://localhost:5000/users")
      .then(res => {
        const user = res.data.find(u => u.id === id)

        if (!user) {
          clearAuthSession()
          return
        }

        if (user.role === "faculty" && user.status !== "approved") {
          clearAuthSession()
          return
        }

        setAuthSession({ token, role: user.role, status: user.status || "approved" })
        navigate(getDefaultDashboardRoute(user.role), { replace: true })
      })
      .catch(() => {
        clearAuthSession()
      })
  }, [navigate])

  // 🔥 ADMIN FIXED CREDENTIAL
  const ADMIN = {
    email: "admin@gmail.com",
    password: "Admin@123"
  }

  const formik = useFormik({
    initialValues: {
      email: '',
      password: ''
    },

    validationSchema: Yup.object({
      email: Yup.string()
        .email('Invalid email')
        .required('Email is required'),

      password: Yup.string()
        .required('Password is required')
    }),

    onSubmit: async (values) => {
      try {

        // ✅ ADMIN LOGIN
        if (
          values.email === ADMIN.email &&
          values.password === ADMIN.password
        ) {
          const token = `jwt_admin`

          setAuthSession({ token, role: "admin", status: "approved" })

          toast.success("Admin login successful 👑")

          setTimeout(() => {
            navigate('/admin-dashboard', { replace: true })
          }, 1500)

          return
        }

        // ✅ USER LOGIN
        const res = await axios.get('http://localhost:5000/users')

        const user = res.data.find(
          (u) =>
            u.email === values.email &&
            u.password === values.password
        )

        if (!user) {
          toast.error("Invalid credentials ❌")
          return
        }

        if (user.role === "faculty" && user.status !== "approved") {
          clearAuthSession()
          toast.error("Your account is not approved yet")
          return
        }

        const token = `jwt_${user.id}`
        setAuthSession({ token, role: user.role, status: user.status || "approved" })

        toast.success("Login successful 🎉")

        // ✅ ROLE BASED REDIRECT
        setTimeout(() => {
          navigate(getDefaultDashboardRoute(user.role), { replace: true })
        }, 500)

      } catch (error) {
        toast.error("Server error ❌")
      }
    }
  })

  return (
    <div className='relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-6 sm:py-8'>
      <Iridescence color={[0.3, 0.5, 1]} speed={0.7} amplitude={0.05} mouseReact/>

      <div className='absolute inset-0 bg-black/40 backdrop-blur-sm'></div>

      <div className='z-10 flex w-full max-w-6xl flex-col overflow-hidden rounded-3xl shadow-2xl lg:min-h-[640px] lg:flex-row'>

        {/* LEFT */}
        <div className='flex min-h-[180px] w-full items-start bg-gradient-to-br from-blue-600 to-cyan-400 p-6 sm:min-h-[220px] sm:p-10 lg:min-h-[640px] lg:w-[58%]'>
          <div className='max-w-md rounded-2xl bg-white/15 p-4 shadow-[0_5px_10px_-1px_rgba(255,255,255,0.35)] backdrop-blur-sm sm:p-5'>
            <h2 className='flex items-center gap-2 text-xl font-semibold capitalize tracking-wide text-white sm:text-2xl'>
              <span>Welcome Back</span>
              <span className='font-bold'><LiaSmileBeamSolid size={35}/></span>
            </h2>
            <p className='mt-3 text-sm text-white/90 sm:text-base'>
              Access your dashboard, review requests, and manage lab activity from any screen size.
            </p>
          </div>
        </div>

        {/* RIGHT */}
        <div className={`flex w-full flex-col justify-center p-6 sm:p-8 lg:w-[42%] lg:p-10 ${isDark ? "bg-slate-950/95 text-white" : "bg-white text-slate-900"}`}>

          <h1 className='pb-2 text-3xl font-semibold text-[#0092e7]'>
            Log In
          </h1>

          <p className={`pb-1 text-sm ${isDark ? "text-slate-300" : "text-gray-500"}`}>
            Don't have an account? <Link className='text-blue-500 hover:underline font-medium' to='/register'> Sign up </Link>
          </p>

          <p className={`pb-4 text-sm ${isDark ? "text-slate-400" : "text-gray-400"}`}>
            It will take less than a minute.
          </p>

          <form onSubmit={formik.handleSubmit} className='flex flex-col gap-y-6'>

            {/* EMAIL */}
            <div className='relative'>
              <input
                type="email"
                name="email"
                placeholder='Email'
                value={formik.values.email}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className='app-input w-full h-11 rounded-full px-4 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400'
              />
              <div className='absolute -bottom-5 left-2 h-4'>
                {formik.touched.email && formik.errors.email && (
                  <p className="text-red-500 text-xs">{formik.errors.email}</p>
                )}
              </div>
            </div>

            {/* PASSWORD */}
            <div className='relative'>
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder='Password'
                value={formik.values.password}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className='app-input w-full h-11 rounded-full px-4 pr-10 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400'
              />

              <span
                onClick={() => setShowPassword(!showPassword)}
                className={`absolute right-4 top-3 cursor-pointer ${isDark ? "text-slate-400" : "text-gray-500"}`}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </span>

              <div className='absolute -bottom-5 left-2 h-4'>
                {formik.touched.password && formik.errors.password && (
                  <p className="text-red-500 text-xs">{formik.errors.password}</p>
                )}
              </div>
            </div>

            <Link to='/forgot-password' className='text-blue-500 hover:underline cursor-pointer text-sm font-medium'>
              Forgot password?
            </Link>

            <button
              type="submit"
              className='h-11 w-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 font-semibold tracking-wide text-white shadow-md transition-all duration-300 hover:scale-[1.02] hover:shadow-lg'
            >
              Log In
            </button>

          </form>

        </div>
      </div>
    </div>
  )
}

export default LoginPage;
