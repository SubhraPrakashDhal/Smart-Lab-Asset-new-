import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import axios from 'axios'
import { toast } from 'react-toastify'
import { FaEye, FaEyeSlash } from "react-icons/fa";
import Iridescence from '../../components/BgAnimation/Iridescence'
import { useTheme } from '../../theme/ThemeContext'

const RegisterPage = () => {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const { isDark } = useTheme()

  const formik = useFormik({
    initialValues: {
      fullName: '',
      email: '',
      mobile: '',
      role: '',
      password: '',
      confirmPassword: '',
      branch: '',
      agreeTerms: false
    },

    validationSchema: Yup.object({
      fullName: Yup.string().required('Full name is required'),
      email: Yup.string().email('Invalid email format').required('Email is required'),
      mobile: Yup.string()
        .matches(/^[6-9][0-9]{9}$/, 'Mobile must start with 6, 7, 8, or 9 and be 10 digits')
        .required('Mobile number is required'),
      role: Yup.string().required('Please select a role'),
      password: Yup.string()
        .min(6, 'Minimum 6 characters required')
        .matches(/[A-Z]/, 'One uppercase required')
        .matches(/[!@#$%^&*]/, 'One special character required')
        .required('Password is required'),
      confirmPassword: Yup.string()
        .oneOf([Yup.ref('password'), null], 'Passwords must match')
        .required('Confirm your password'),
      branch: Yup.string().required('Branch is required'),
      agreeTerms: Yup.boolean().oneOf([true], 'Accept terms')
    }),

    onSubmit: async (values, { resetForm }) => {
      try {
        const { confirmPassword, ...dataToSend } = values
        const isFacultyRegistration = dataToSend.role === "faculty"
        const payload = {
          ...dataToSend,
          ...(isFacultyRegistration
            ? {
                name: dataToSend.fullName,
                department: dataToSend.branch,
                status: "pending",
              }
            : {
                status: "approved",
              }),
        }

        await axios.post('http://localhost:5000/users', payload)
        toast.success("Registered Successfully 🎉")
        resetForm()
        setTimeout(() => {
          navigate("/")
        }, 1200)
      } catch (error) {
        toast.error("Registration failed ❌")
      }
    }
  })

  const handleMobileChange = (e) => {
    const mobileOnly = e.target.value.replace(/\D/g, "").slice(0, 10)
    formik.setFieldValue("mobile", mobileOnly)
  }

  return (
    <div>
      <div className='relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-8'>
        
        <Iridescence color={[0.3, 0.5, 1]} speed={0.7} amplitude={0.05} mouseReact/>

        <div className='absolute inset-0 bg-black/40 backdrop-blur-sm'></div>

        {/* MAIN CONTAINER */}
        <div className='z-10 flex h-auto w-full max-w-6xl flex-col overflow-hidden rounded-3xl shadow-2xl lg:flex-row'>

          {/* LEFT FORM */}
          <div className={`flex w-full flex-col justify-center p-6 sm:p-8 lg:w-[58%] lg:p-10 ${isDark ? "bg-slate-950/95 text-white" : "bg-white text-slate-900"}`}>
            
            <h1 className='text-2xl sm:text-3xl font-semibold text-[#0092e7] pb-6 pl-2'>
              Create Account
            </h1>

            <form onSubmit={formik.handleSubmit} className='mx-auto flex w-full max-w-2xl flex-col gap-y-5'>

              {/* Full Name */}
              <div className='relative w-full'>
                <input
                  type="text"
                  name="fullName"
                  placeholder='Full name'
                  value={formik.values.fullName}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className='app-input w-full h-11 rounded-full px-4 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400'
                />
                <div className='absolute -bottom-5 left-2 h-5'>
                  {formik.touched.fullName && formik.errors.fullName && (
                    <p className="text-red-500 text-xs">{formik.errors.fullName}</p>
                  )}
                </div>
              </div>

              {/* Email */}
              <div className='relative w-full'>
                <input
                  type="email"
                  name="email"
                  placeholder='Email'
                  value={formik.values.email}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className='app-input w-full h-11 rounded-full px-4 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400'
                />
                <div className='absolute -bottom-5 left-2 h-5'>
                  {formik.touched.email && formik.errors.email && (
                    <p className="text-red-500 text-xs">{formik.errors.email}</p>
                  )}
                </div>
              </div>

              {/* ROW FIELDS */}
              <div className='grid w-full grid-cols-1 gap-6 sm:grid-cols-2'>

                {/* Mobile */}
                <div className='relative w-full'>
                  <input
                    type="tel"
                    name="mobile"
                    placeholder='Mobile no'
                    value={formik.values.mobile}
                    onChange={handleMobileChange}
                    onBlur={formik.handleBlur}
                    inputMode="numeric"
                    maxLength={10}
                    className='app-input w-full h-11 rounded-full px-4 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400'
                  />
                  <div className='absolute -bottom-5 left-2 h-5'>
                    {formik.touched.mobile && formik.errors.mobile && (
                      <p className="text-red-500 text-xs">{formik.errors.mobile}</p>
                    )}
                  </div>
                </div>

                {/* Role */}
                <div className='relative w-full'>
                  <select
                    name="role"
                    value={formik.values.role}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    className='app-input w-full h-11 rounded-full px-4 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400'
                  >
                    <option value="">Select Role</option>
                    <option value="student">Student</option>
                    <option value="faculty">Faculty</option>
                  </select>
                  <div className='absolute -bottom-5 left-2 h-5'>
                    {formik.touched.role && formik.errors.role && (
                      <p className="text-red-500 text-xs">{formik.errors.role}</p>
                    )}
                  </div>
                </div>

                {/* Password */}
                <div className='relative w-full'>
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
                  <div className='absolute -bottom-5 left-2 h-5'>
                    {formik.touched.password && formik.errors.password && (
                      <p className="text-red-500 text-xs">{formik.errors.password}</p>
                    )}
                  </div>
                </div>

                {/* Confirm Password */}
                <div className='relative w-full'>
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    placeholder='Confirm Password'
                    value={formik.values.confirmPassword}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    className='app-input w-full h-11 rounded-full px-4 pr-10 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400'
                  />
                  <span
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className={`absolute right-4 top-3 cursor-pointer ${isDark ? "text-slate-400" : "text-gray-500"}`}
                  >
                    {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                  </span>
                  <div className='absolute -bottom-5 left-2 h-5'>
                    {formik.touched.confirmPassword && formik.errors.confirmPassword && (
                      <p className="text-red-500 text-xs">{formik.errors.confirmPassword}</p>
                    )}
                  </div>
                </div>

              </div>

              {/* Branch */}
              <div className='relative w-full'>
                <input
                  type="text"
                  name="branch"
                  placeholder='Branch'
                  value={formik.values.branch}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className='app-input w-full h-11 rounded-full px-4 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400'
                />
                <div className='absolute -bottom-5 left-2 h-5'>
                  {formik.touched.branch && formik.errors.branch && (
                    <p className="text-red-500 text-xs">{formik.errors.branch}</p>
                  )}
                </div>
              </div>

              {/* Checkbox */}
              <div className={`flex w-full flex-col gap-1 text-sm ${isDark ? "text-slate-300" : "text-gray-600"}`}>
                <div className='flex items-start gap-2'>
                  <input
                    type="checkbox"
                    name="agreeTerms"
                    checked={formik.values.agreeTerms}
                    onChange={formik.handleChange}
                    className='mt-1 accent-blue-500 cursor-pointer'
                  />
                  <p className='text-xs sm:text-sm'>I agree to all the conditions and privacy policy</p>
                </div>
                {formik.touched.agreeTerms && formik.errors.agreeTerms && (
                  <p className="text-red-500 text-xs">{formik.errors.agreeTerms}</p>
                )}
              </div>

              {/* Links */}
              <div className='flex w-full flex-col justify-between gap-2 text-center text-sm sm:flex-row sm:text-left'>
                <p className={isDark ? 'text-slate-300' : 'text-gray-500'}>
                  Already have an account? <Link className='text-blue-500 hover:underline font-medium' to='/'> Sign in </Link>
                </p>
              </div>

              {/* Button */}
              <button
                type="submit"
                className='h-11 w-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 font-semibold tracking-wide text-white shadow-md transition-all duration-300 hover:scale-[1.02] hover:shadow-lg sm:w-auto sm:min-w-[220px] sm:self-center'
              >
                Register
              </button>

            </form>
          </div>

          {/* RIGHT SIDE */}
          <div className='hidden w-[42%] items-center justify-center bg-gradient-to-br from-blue-600 to-cyan-400 lg:flex'>
            <h2 className='text-white text-xl lg:text-2xl font-semibold tracking-wide opacity-80'>
              Welcome 🎉
            </h2>
          </div>

        </div>
      </div>
    </div>
  )
}

export default RegisterPage
