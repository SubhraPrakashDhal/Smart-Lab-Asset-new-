import React, { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import axios from 'axios'
import { FaEye, FaEyeSlash } from 'react-icons/fa'
import { toast } from 'react-toastify'
import { useTheme } from '../../theme/ThemeContext'

const ResetPassword = () => {
  const { token } = useParams()
  const navigate = useNavigate()
  const { isDark } = useTheme()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const formik = useFormik({
    initialValues: {
      password: '',
      confirmPassword: ''
    },

    validationSchema: Yup.object({
      password: Yup.string()
        .min(6, 'Minimum 6 characters')
        .matches(/[A-Z]/, 'One uppercase required')
        .matches(/[!@#$%^&*]/, 'One special character required')
        .required('Password required'),

      confirmPassword: Yup.string()
        .oneOf([Yup.ref('password')], 'Passwords must match')
        .required('Confirm password')
    }),

    onSubmit: async (values) => {
      try {
        const res = await axios.get('http://localhost:5000/users')

        const user = res.data.find((u) => u.resetToken === token)

        if (!user) {
          toast.error("Invalid or expired link ❌")
          return
        }

        await axios.patch(`http://localhost:5000/users/${user.id}`, {
          password: values.password,
          resetToken: null
        })

        toast.success("Password updated successfully 🎉")

        setTimeout(() => {
          navigate('/')
        }, 1500)
      } catch (error) {
        toast.error("Something went wrong ❌")
      }
    }
  })

  return (
    <div className='app-page relative flex min-h-screen items-center justify-center bg-[url("https://www.gildashlar.com/wp-content/uploads/2015/11/wildlife4_lg.jpg")] bg-cover bg-center bg-no-repeat px-4 py-8'>

      <div className='absolute inset-0 bg-black/40 backdrop-blur-sm'></div>

      <div className={`z-10 flex w-full max-w-xl flex-col items-center justify-center rounded-3xl p-6 shadow-2xl sm:p-10 ${isDark ? "bg-slate-950/95 text-white" : "bg-white text-slate-900"}`}>

        <h1 className='text-2xl font-semibold text-[#0092e7] mb-6'>
          Reset Password
        </h1>

        <form onSubmit={formik.handleSubmit} className='w-full flex flex-col gap-y-6'>

          {/* Password */}
          <div className='relative'>
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder='New Password'
              value={formik.values.password}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className='app-input w-full h-11 rounded-full px-4 pr-10 text-sm'
            />
            <span
              onClick={() => setShowPassword((current) => !current)}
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

          {/* Confirm Password */}
          <div className='relative'>
            <input
              type={showConfirmPassword ? "text" : "password"}
              name="confirmPassword"
              placeholder='Confirm Password'
              value={formik.values.confirmPassword}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className='app-input w-full h-11 rounded-full px-4 pr-10 text-sm'
            />
            <span
              onClick={() => setShowConfirmPassword((current) => !current)}
              className={`absolute right-4 top-3 cursor-pointer ${isDark ? "text-slate-400" : "text-gray-500"}`}
            >
              {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
            </span>
            <div className='absolute -bottom-5 left-2 h-4'>
              {formik.touched.confirmPassword && formik.errors.confirmPassword && (
                <p className="text-red-500 text-xs">{formik.errors.confirmPassword}</p>
              )}
            </div>
          </div>

          <button
            type="submit"
            className='w-full h-11 bg-gradient-to-r from-blue-500 to-cyan-400 text-white rounded-full font-semibold shadow-md hover:scale-105 transition-all'
          >
            Update Password
          </button>

        </form>

      </div>
    </div>
  )
}

export default ResetPassword
