import React, { useState } from 'react'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import axios from 'axios'
import { toast } from 'react-toastify'
import { useTheme } from '../../theme/ThemeContext'

const ForgotPassword = () => {
  const { isDark } = useTheme()
  const [resetLink, setResetLink] = useState('')

  const formik = useFormik({
    initialValues: {
      email: ''
    },

    validationSchema: Yup.object({
      email: Yup.string()
        .email('Invalid email')
        .required('Email is required')
    }),

    onSubmit: async (values) => {
      try {
        const res = await axios.get('http://localhost:5000/users')

        const user = res.data.find((u) => u.email === values.email)

        if (!user) {
          toast.error("Email not found ❌")
          return
        }

        const token = Math.random().toString(36).substring(2)

        await axios.patch(`http://localhost:5000/users/${user.id}`, {
          resetToken: token
        })

        const link = `http://localhost:5173/reset-password/${token}`
        setResetLink(link)

        toast.success("Reset link generated 📩")
      } catch (error) {
        toast.error("Something went wrong ❌")
      }
    }
  })

  return (
    <div className='app-page relative flex min-h-screen items-center justify-center bg-[url("https://www.gildashlar.com/wp-content/uploads/2015/11/wildlife4_lg.jpg")] bg-cover bg-center bg-no-repeat px-4 py-8'>

      <div className='absolute inset-0 bg-black/40 backdrop-blur-sm'></div>

      <div className={`z-10 flex min-h-[55%] w-full max-w-xl flex-col items-center justify-center rounded-3xl p-6 shadow-2xl sm:p-10 ${isDark ? "bg-slate-950/95 text-white" : "bg-white text-slate-900"}`}>

        <h1 className='text-2xl font-semibold text-[#0092e7] mb-3'>
          Forgot Password
        </h1>

        <p className={`mb-3 text-sm capitalize ${isDark ? "text-slate-300" : "text-gray-500"}`}>
          Enter your email address we'll send you a link to reset your password.
        </p>

        <form onSubmit={formik.handleSubmit} className='w-full flex flex-col gap-y-6'>

          <div className='relative'>
            <input
              type="email"
              name="email"
              placeholder='Enter your email'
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

          <button
            type="submit"
            className='w-full h-11 bg-gradient-to-r from-blue-500 to-cyan-400 text-white rounded-full font-semibold shadow-md hover:scale-105 transition-all'
          >
            Send Reset Link
          </button>

        </form>

        {resetLink && (
          <div className='app-card-soft mt-6 w-full break-all rounded-lg p-3 text-sm'>
            <p className={`mb-1 ${isDark ? "text-slate-300" : "text-gray-600"}`}>Reset Link:</p>
            <a
              href={resetLink}
              className='text-blue-500 underline'
            >
              {resetLink}
            </a>
          </div>
        )}

      </div>
    </div>
  )
}

export default ForgotPassword
