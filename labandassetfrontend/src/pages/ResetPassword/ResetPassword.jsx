import React, { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import axios from "axios";
import {
  FaArrowLeft,
  FaCheckCircle,
  FaEye,
  FaEyeSlash,
  FaKey,
  FaShieldAlt,
} from "react-icons/fa";
import { toast } from "react-toastify";
import Iridescence from "../../components/BgAnimation/Iridescence";
import { useTheme } from "../../theme/ThemeContext";

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const formik = useFormik({
    initialValues: {
      password: "",
      confirmPassword: "",
    },
    validationSchema: Yup.object({
      password: Yup.string()
        .min(6, "Minimum 6 characters")
        .matches(/[A-Z]/, "One uppercase required")
        .matches(/[!@#$%^&*]/, "One special character required")
        .required("Password required"),
      confirmPassword: Yup.string()
        .oneOf([Yup.ref("password")], "Passwords must match")
        .required("Confirm password"),
    }),
    onSubmit: async (values) => {
      try {
        setIsSaving(true);

        const res = await axios.get("http://localhost:5000/users");
        const users = Array.isArray(res.data) ? res.data : [];
        const user = users.find((item) => item.resetToken === token);

        if (!user) {
          toast.error("Invalid or expired link.");
          return;
        }

        await axios.patch(`http://localhost:5000/users/${user.id}`, {
          password: values.password,
          resetToken: null,
        });

        toast.success("Password updated successfully.");

        setTimeout(() => {
          navigate("/");
        }, 1500);
      } catch (error) {
        toast.error("Something went wrong.");
      } finally {
        setIsSaving(false);
      }
    },
  });

  const passwordChecks = useMemo(
    () => [
      {
        label: "At least 6 characters",
        passed: formik.values.password.length >= 6,
      },
      {
        label: "Contains one uppercase letter",
        passed: /[A-Z]/.test(formik.values.password),
      },
      {
        label: "Contains one special character",
        passed: /[!@#$%^&*]/.test(formik.values.password),
      },
    ],
    [formik.values.password]
  );

  return (
    <div className="relative min-h-screen overflow-hidden">
      <Iridescence color={[0.2, 0.55, 1]} speed={0.7} amplitude={0.05} mouseReact />
      <div className="absolute inset-0 bg-slate-950/45 backdrop-blur-sm" />

      <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-8">
        <div className="flex w-full max-w-6xl flex-col overflow-hidden rounded-[32px] border border-white/20 shadow-2xl lg:min-h-[680px] lg:flex-row">
          <div className="hidden w-[44%] flex-col justify-between bg-gradient-to-br from-[#0f6ddc] via-[#0092e7] to-cyan-400 p-10 text-white lg:flex">
            <div>
              <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-sm font-medium">
                <FaShieldAlt />
                Secure Reset
              </div>

              <h1 className="max-w-sm text-4xl font-semibold leading-tight">
                Create a fresh password with confidence.
              </h1>
              <p className="mt-4 max-w-md text-sm leading-6 text-white/85">
                Choose a strong password that is easy for you to remember and hard
                for anyone else to guess.
              </p>
            </div>

            <div className="space-y-4 rounded-3xl bg-white/10 p-6 backdrop-blur-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15">
                  <FaKey />
                </div>
                <div>
                  <p className="font-semibold">One-time password update</p>
                  <p className="text-sm text-white/80">
                    This reset link will stop working after a successful password change.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {passwordChecks.map((rule) => (
                  <div
                    key={rule.label}
                    className={`rounded-2xl border px-4 py-3 text-sm transition ${
                      rule.passed
                        ? "border-emerald-200 bg-emerald-400/15 text-white"
                        : "border-white/20 bg-white/5 text-white/80"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <FaCheckCircle className={rule.passed ? "text-emerald-200" : "text-white/40"} />
                      {rule.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div
            className={`w-full p-6 sm:p-10 lg:w-[56%] lg:p-12 ${
              isDark ? "bg-slate-950/92 text-white" : "bg-white/95 text-slate-900"
            }`}
          >
            <Link
              to="/"
              className={`mb-8 inline-flex items-center gap-2 text-sm font-medium transition ${
                isDark
                  ? "text-slate-300 hover:text-white"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              <FaArrowLeft size={12} />
              Back to login
            </Link>

            <div className="mb-8">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-cyan-400 text-white shadow-lg">
                <FaKey size={20} />
              </div>

              <h2 className="text-3xl font-semibold text-[#0092e7]">
                Reset Password
              </h2>
              <p
                className={`mt-3 max-w-xl text-sm leading-6 ${
                  isDark ? "text-slate-300" : "text-slate-500"
                }`}
              >
                Enter your new password below. Once updated, we will send you back
                to the login page.
              </p>
            </div>

            <div className="mb-6 rounded-3xl border border-sky-200 bg-sky-50/90 p-5 shadow-sm">
              <p className="text-sm font-semibold text-sky-700">Password rules</p>
              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                {passwordChecks.map((rule) => (
                  <div
                    key={rule.label}
                    className={`rounded-2xl px-3 py-2 text-xs font-medium transition ${
                      rule.passed
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-white text-slate-500"
                    }`}
                  >
                    {rule.label}
                  </div>
                ))}
              </div>
            </div>

            <form onSubmit={formik.handleSubmit} className="space-y-6">
              <div>
                <label className="mb-2 block text-sm font-medium">New Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Enter new password"
                    value={formik.values.password}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    className="app-input h-12 w-full rounded-2xl px-4 pr-12 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                  />
                  <span
                    onClick={() => setShowPassword((current) => !current)}
                    className={`absolute right-4 top-3.5 cursor-pointer ${
                      isDark ? "text-slate-400" : "text-gray-500"
                    }`}
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </span>
                </div>
                <div className="mt-2 min-h-[20px]">
                  {formik.touched.password && formik.errors.password ? (
                    <p className="text-xs text-red-500">{formik.errors.password}</p>
                  ) : null}
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">Confirm Password</label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    placeholder="Re-enter new password"
                    value={formik.values.confirmPassword}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    className="app-input h-12 w-full rounded-2xl px-4 pr-12 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                  />
                  <span
                    onClick={() => setShowConfirmPassword((current) => !current)}
                    className={`absolute right-4 top-3.5 cursor-pointer ${
                      isDark ? "text-slate-400" : "text-gray-500"
                    }`}
                  >
                    {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                  </span>
                </div>
                <div className="mt-2 min-h-[20px]">
                  {formik.touched.confirmPassword && formik.errors.confirmPassword ? (
                    <p className="text-xs text-red-500">{formik.errors.confirmPassword}</p>
                  ) : (
                    <p className={isDark ? "text-xs text-slate-400" : "text-xs text-slate-500"}>
                      Re-enter the same password to confirm the update.
                    </p>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={isSaving}
                className={`flex h-12 w-full items-center justify-center rounded-2xl bg-gradient-to-r from-blue-500 to-cyan-400 text-sm font-semibold text-white shadow-md transition-all duration-300 ${
                  isSaving
                    ? "cursor-not-allowed opacity-80"
                    : "hover:-translate-y-0.5 hover:shadow-lg"
                }`}
              >
                {isSaving ? "Updating Password..." : "Update Password"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
