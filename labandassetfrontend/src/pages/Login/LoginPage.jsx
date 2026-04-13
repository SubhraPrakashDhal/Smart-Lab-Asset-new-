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

const LoginPage = () => {

  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const { isDark } = useTheme()

  // ✅ AUTO LOGIN FIXED (ROLE BASED)
  useEffect(() => {
    const token = localStorage.getItem("token")

    if (token) {
      const id = token.split("_")[1]

      if (id === "admin") {
        navigate("/admin-dashboard")
      } else {
        axios.get("http://localhost:5000/users")
          .then(res => {
            const user = res.data.find(u => u.id === id)

            if (!user) return

            if (user.role === "student") {
              navigate("/student-dashboard")
            } else if (user.role === "faculty") {
              navigate("/faculty-dashboard")
            }
          })
      }
    }
  }, [])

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

          localStorage.setItem("token", token)

          toast.success("Admin login successful 👑")

          setTimeout(() => {
            navigate('/admin-dashboard')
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

        const token = `jwt_${user.id}`
        localStorage.setItem("token", token)

        toast.success("Login successful 🎉")

        // ✅ ROLE BASED REDIRECT
        setTimeout(() => {
          if (user.role === "student") {
            navigate("/student-dashboard")
          } else if (user.role === "faculty") {
            navigate("/faculty-dashboard")
          } else if (user.role === "admin") {
            navigate("/admin-dashboard")
          }
        }, 500)

      } catch (error) {
        toast.error("Server error ❌")
      }
    }
  })

  return (
    <div className='relative flex items-center justify-center overflow-hidden px-4 py-8'>
      <Iridescence color={[0.3, 0.5, 1]} speed={0.7} amplitude={0.05} mouseReact/>

      <div className='absolute inset-0 bg-black/40 backdrop-blur-sm'></div>

      <div className='z-10 flex h-[60%] w-[70%] flex-col overflow-hidden rounded-3xl shadow-2xl lg:flex-row'>

        {/* LEFT */}
        <div className='flex min-h-[220px] w-full items-start bg-gradient-to-br from-blue-600 to-cyan-400 p-6 sm:p-10 lg:min-h-[640px] lg:w-[58%]'>
          <h2 className='flex items-center gap-2 rounded-lg bg-gradient-to-br from-cyan-300 to-blue-500 p-4 text-xl font-semibold capitalize tracking-wide text-white opacity-90 shadow-[0_5px_10px_-1px_rgba(255,255,255,0.35)] sm:text-2xl'>
            Welcome Back <p className='font-bold '><LiaSmileBeamSolid size={35}/></p>
          </h2>
        </div>

        {/* RIGHT */}
        <div className={`flex w-full flex-col justify-center p-6 sm:p-10 lg:w-[42%] ${isDark ? "bg-slate-950/95 text-white" : "bg-white text-slate-900"}`}>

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
              className='w-full h-11 bg-gradient-to-r from-blue-500 to-cyan-400 text-white rounded-full font-semibold tracking-wide shadow-md hover:scale-105 hover:shadow-lg transition-all duration-300'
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
