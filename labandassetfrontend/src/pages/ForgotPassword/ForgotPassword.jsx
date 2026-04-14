import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import axios from "axios";
import {
  FaArrowLeft,
  FaCheckCircle,
  FaEnvelopeOpenText,
  FaLink,
  FaShieldAlt,
} from "react-icons/fa";
import { toast } from "react-toastify";
import Iridescence from "../../components/BgAnimation/Iridescence";
import { useTheme } from "../../theme/ThemeContext";

const recoverySteps = [
  "Use the email address connected to your account.",
  "Open the generated reset link and choose a new password.",
  "Use the link once to complete your password recovery.",
];

const ForgotPassword = () => {
  const { isDark } = useTheme();
  const [resetLink, setResetLink] = useState("");
  const [isSending, setIsSending] = useState(false);

  const formik = useFormik({
    initialValues: {
      email: "",
    },
    validationSchema: Yup.object({
      email: Yup.string().email("Invalid email").required("Email is required"),
    }),
    onSubmit: async (values) => {
      const normalizedEmail = values.email.trim().toLowerCase();

      try {
        setIsSending(true);

        const res = await axios.get("http://localhost:5000/users");
        const users = Array.isArray(res.data) ? res.data : [];
        const user = users.find(
          (item) => String(item.email || "").toLowerCase() === normalizedEmail
        );

        if (!user) {
          toast.error("Email not found.");
          return;
        }

        const token = Math.random().toString(36).slice(2);

        await axios.patch(`http://localhost:5000/users/${user.id}`, {
          resetToken: token,
        });

        const link = `${window.location.origin}/reset-password/${token}`;
        setResetLink(link);
        toast.success("Reset link generated.");
      } catch (error) {
        toast.error("Something went wrong.");
      } finally {
        setIsSending(false);
      }
    },
  });

  return (
    <div className="relative min-h-screen overflow-hidden">
      <Iridescence color={[0.2, 0.55, 1]} speed={0.7} amplitude={0.05} mouseReact />
      <div className="absolute inset-0 bg-slate-950/45 backdrop-blur-sm" />

      <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-8">
        <div className="flex w-full max-w-6xl flex-col overflow-hidden rounded-[32px] border border-white/20 shadow-2xl lg:min-h-[680px] lg:flex-row">
          <div className="hidden w-[44%] flex-col justify-between bg-gradient-to-br from-sky-600 via-cyan-500 to-blue-700 p-10 text-white lg:flex">
            <div>
              <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-sm font-medium">
                <FaShieldAlt />
                Account Recovery
              </div>

              <h1 className="max-w-sm text-4xl font-semibold leading-tight">
                Recover access without the clutter.
              </h1>
              <p className="mt-4 max-w-md text-sm leading-6 text-white/85">
                We will help you generate a reset link and guide you back to your
                account in just a few steps.
              </p>
            </div>

            <div className="space-y-4">
              {recoverySteps.map((step) => (
                <div
                  key={step}
                  className="flex items-start gap-3 rounded-2xl bg-white/10 p-4 backdrop-blur-sm"
                >
                  <div className="mt-1 flex h-8 w-8 items-center justify-center rounded-full bg-white/15">
                    <FaCheckCircle size={14} />
                  </div>
                  <p className="text-sm leading-6 text-white/90">{step}</p>
                </div>
              ))}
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
                <FaEnvelopeOpenText size={22} />
              </div>

              <h2 className="text-3xl font-semibold text-[#0092e7]">
                Forgot Password
              </h2>
              <p
                className={`mt-3 max-w-xl text-sm leading-6 ${
                  isDark ? "text-slate-300" : "text-slate-500"
                }`}
              >
                Enter your registered email address and we will generate a secure
                reset link for your account.
              </p>
            </div>

            <form onSubmit={formik.handleSubmit} className="space-y-6">
              <div>
                <label className="mb-2 block text-sm font-medium">Email Address</label>
                <input
                  type="email"
                  name="email"
                  placeholder="name@example.com"
                  value={formik.values.email}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className="app-input h-12 w-full rounded-2xl px-4 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
                <div className="mt-2 min-h-[20px]">
                  {formik.touched.email && formik.errors.email ? (
                    <p className="text-xs text-red-500">{formik.errors.email}</p>
                  ) : (
                    <p className={isDark ? "text-xs text-slate-400" : "text-xs text-slate-500"}>
                      Use the same email you used during registration.
                    </p>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={isSending}
                className={`flex h-12 w-full items-center justify-center rounded-2xl bg-gradient-to-r from-blue-500 to-cyan-400 text-sm font-semibold text-white shadow-md transition-all duration-300 ${
                  isSending
                    ? "cursor-not-allowed opacity-80"
                    : "hover:-translate-y-0.5 hover:shadow-lg"
                }`}
              >
                {isSending ? "Generating Link..." : "Send Reset Link"}
              </button>
            </form>

            {resetLink ? (
              <div className="mt-8 rounded-3xl border border-emerald-200 bg-emerald-50/90 p-5 text-sm shadow-sm">
                <div className="mb-3 flex items-center gap-3 text-emerald-700">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-100">
                    <FaLink />
                  </div>
                  <div>
                    <p className="font-semibold">Reset link ready</p>
                    <p className="text-xs text-emerald-600">
                      Open the link below to continue resetting your password.
                    </p>
                  </div>
                </div>

                <a
                  href={resetLink}
                  className="block break-all rounded-2xl border border-emerald-200 bg-white px-4 py-3 font-medium text-sky-600 underline-offset-4 hover:underline"
                >
                  {resetLink}
                </a>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
