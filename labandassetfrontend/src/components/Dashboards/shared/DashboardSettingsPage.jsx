import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import {
  FaCamera,
  FaLock,
  FaMoon,
  FaPalette,
  FaReact,
  FaShieldAlt,
  FaSun,
  FaUserCircle,
} from "react-icons/fa";
import { toast } from "react-toastify";

const getDisplayName = (user) => user?.fullName || user?.name || "User";
const getDisplaySubtext = (user, roleLabel) =>
  user?.branch || user?.department || roleLabel;

const getRoleConfig = (variant) => {
  if (variant === "admin") {
    return {
      title: "Admin Settings",
      description:
        "Preview admin profile tools, security controls, and theme preferences.",
      roleLabel: "System Admin",
      primaryButton: "bg-gradient-to-r from-fuchsia-500 to-violet-500",
      accentTextLight: "text-fuchsia-600",
      accentSoftLight: "bg-fuchsia-50 text-fuchsia-700",
      accentRingLight: "ring-fuchsia-200",
      accentSoftDark: "bg-fuchsia-500/15 text-fuchsia-200",
    };
  }

  if (variant === "faculty") {
    return {
      title: "Faculty Settings",
      description:
        "Preview faculty profile updates, password controls, and dashboard appearance.",
      roleLabel: "Faculty",
      primaryButton: "bg-gradient-to-r from-sky-500 to-cyan-400",
      accentTextLight: "text-sky-600",
      accentSoftLight: "bg-sky-50 text-sky-700",
      accentRingLight: "ring-sky-200",
      accentSoftDark: "bg-sky-500/15 text-sky-100",
    };
  }

  return {
    title: "Student Settings",
    description:
      "Preview student profile updates, password controls, and dashboard appearance.",
    roleLabel: "Student",
    primaryButton: "bg-gradient-to-r from-violet-500 to-purple-500",
    accentTextLight: "text-violet-600",
    accentSoftLight: "bg-violet-50 text-violet-700",
    accentRingLight: "ring-violet-200",
    accentSoftDark: "bg-violet-500/15 text-violet-100",
  };
};

const DashboardSettingsPage = ({ variant = "student", showHelp = false }) => {
  const roleConfig = getRoleConfig(variant);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(variant !== "admin");
  const [photoPreview, setPhotoPreview] = useState("");
  const [helpOpen, setHelpOpen] = useState(false);
  const [appearanceMode, setAppearanceMode] = useState("light");
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (variant === "admin") {
      setCurrentUser({
        fullName: "Admin",
        email: "admin@gmail.com",
        department: "System Admin",
      });
      setLoading(false);
      return;
    }

    let isMounted = true;
    const token = localStorage.getItem("token");

    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const id = token.split("_")[1];

      if (!id || id === "admin") {
        setLoading(false);
        return;
      }

      axios
        .get(`http://localhost:5000/users/${id}`)
        .then((res) => {
          if (isMounted) {
            setCurrentUser(res.data || null);
          }
        })
        .catch((error) => {
          console.error("Fetch settings user failed:", error);
          if (isMounted) {
            setCurrentUser(null);
          }
        })
        .finally(() => {
          if (isMounted) {
            setLoading(false);
          }
        });
    } catch (error) {
      console.error("Parse token failed:", error);
      setLoading(false);
    }

    return () => {
      isMounted = false;
    };
  }, [variant]);

  useEffect(() => {
    return () => {
      if (photoPreview.startsWith("blob:")) {
        URL.revokeObjectURL(photoPreview);
      }
    };
  }, [photoPreview]);

  const isDark = appearanceMode === "dark";
  const pageClass = `app-page min-h-screen p-4 sm:p-6 ${isDark ? "text-white" : "text-gray-800"}`;
  const cardClass = `app-card rounded-3xl p-6 ${isDark ? "text-white" : "text-gray-800"}`;
  const subtextClass = isDark ? "text-slate-300" : "text-gray-500";
  const mutedClass = isDark ? "text-slate-400" : "text-gray-400";
  const secondarySurfaceClass = isDark
    ? "border border-white/10 bg-[#0f0823]"
    : "border border-slate-200 bg-slate-50";
  const inputClass = isDark
    ? "w-full rounded-2xl border border-white/10 bg-[#0f0823] px-4 py-3 text-white outline-none transition focus:border-white/20"
    : "w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-gray-800 outline-none transition focus:border-slate-300";

  const displayName = getDisplayName(currentUser);
  const displaySubtext = getDisplaySubtext(currentUser, roleConfig.roleLabel);
  const avatarSource =
    photoPreview ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(
      displayName || roleConfig.roleLabel
    )}&background=${
      variant === "student" ? "7c3aed" : variant === "faculty" ? "0ea5e9" : "8b5cf6"
    }&color=fff&size=256`;

  const handlePhotoPick = () => {
    fileInputRef.current?.click();
  };

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const nextPreview = URL.createObjectURL(file);

    setPhotoPreview((previous) => {
      if (previous.startsWith("blob:")) {
        URL.revokeObjectURL(previous);
      }

      return nextPreview;
    });

    toast.success("Profile photo preview updated locally.");
  };

  const handlePasswordChange = () => {
    const currentPassword = passwordForm.currentPassword.trim();
    const newPassword = passwordForm.newPassword.trim();
    const confirmPassword = passwordForm.confirmPassword.trim();

    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error("Fill all password fields first.");
      return;
    }

    if (newPassword.length < 6) {
      toast.error("New password must be at least 6 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("New password and confirm password must match.");
      return;
    }

    setPasswordForm({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
    toast.success("Password UI updated locally.");
  };

  const handlePasswordInput = (field, value) => {
    setPasswordForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  if (loading) {
    return (
      <div className={pageClass}>
        <div className={`${cardClass} animate-pulse`}>
          <div className="h-8 w-52 rounded-xl bg-white/10" />
          <div className="mt-4 h-4 w-80 rounded-xl bg-white/10" />
          <div className="mt-8 grid gap-6 xl:grid-cols-3">
            <div className="h-72 rounded-3xl bg-white/10" />
            <div className="h-72 rounded-3xl bg-white/10" />
            <div className="h-72 rounded-3xl bg-white/10" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={pageClass}>
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold">{roleConfig.title}</h1>
          <p className={`mt-2 text-sm ${subtextClass}`}>{roleConfig.description}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {showHelp ? (
            <button
              type="button"
              onClick={() => setHelpOpen((prev) => !prev)}
              className={`${cardClass} flex items-center gap-3 px-5 py-3 !p-4`}
            >
              <FaReact className="text-lg" />
              <span className="font-medium">
                {helpOpen ? "Hide Help" : "Help & Support"}
              </span>
            </button>
          ) : null}

          <div
            className={`inline-flex rounded-2xl p-1 ${
              isDark
                ? "border border-white/10 bg-white/5"
                : "border border-slate-200 bg-white shadow-sm"
            }`}
          >
            {[
              { key: "light", label: "Light Mode", icon: <FaSun /> },
              { key: "dark", label: "Dark Mode", icon: <FaMoon /> },
            ].map((option) => {
              const active = appearanceMode === option.key;

              return (
                <button
                  key={option.key}
                  type="button"
                  onClick={() => setAppearanceMode(option.key)}
                  className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
                    active
                      ? isDark
                        ? `${roleConfig.primaryButton} text-white`
                        : `${roleConfig.primaryButton} text-white shadow-sm`
                      : isDark
                      ? "text-slate-300"
                      : "text-slate-600"
                  }`}
                >
                  {option.icon}
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {showHelp && helpOpen ? (
        <div className={`${cardClass} mb-6`}>
          <div className="flex items-center gap-3">
            <div
              className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
                isDark ? roleConfig.accentSoftDark : roleConfig.accentSoftLight
              }`}
            >
              <FaReact className="text-xl" />
            </div>
            <div>
              <h2 className="text-lg font-semibold">Help & Support</h2>
              <p className={`text-sm ${subtextClass}`}>
                Quick UI help for profile, password, and dashboard preferences.
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-3">
            <div className={`${secondarySurfaceClass} rounded-2xl p-4`}>
              <h3 className="font-semibold">Profile Photo</h3>
              <p className={`mt-2 text-sm ${subtextClass}`}>
                Use the update button to preview a new profile image before you
                connect backend upload.
              </p>
            </div>
            <div className={`${secondarySurfaceClass} rounded-2xl p-4`}>
              <h3 className="font-semibold">Password Help</h3>
              <p className={`mt-2 text-sm ${subtextClass}`}>
                Enter current, new, and confirm password fields to preview the
                change-password interface.
              </p>
            </div>
            <div className={`${secondarySurfaceClass} rounded-2xl p-4`}>
              <h3 className="font-semibold">Theme Toggle</h3>
              <p className={`mt-2 text-sm ${subtextClass}`}>
                Switch between light and dark mode to preview the settings page UI.
              </p>
            </div>
          </div>
        </div>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-3">
        <div className={cardClass}>
          <div className="flex items-center gap-3">
            <div
              className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
                isDark ? roleConfig.accentSoftDark : roleConfig.accentSoftLight
              }`}
            >
              <FaUserCircle className="text-xl" />
            </div>
            <div>
              <h2 className="text-lg font-semibold">Profile Picture</h2>
              <p className={`text-sm ${subtextClass}`}>
                Preview how your avatar looks inside the dashboard.
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-col items-center text-center">
            <img
              src={avatarSource}
              alt={displayName}
              className="h-28 w-28 rounded-full border-4 border-white/20 object-cover shadow-lg"
            />
            <h3 className="mt-4 text-xl font-semibold">{displayName}</h3>
            <p className={`mt-1 text-sm ${subtextClass}`}>{displaySubtext}</p>
            <p className={`mt-1 text-xs ${mutedClass}`}>
              {currentUser?.email || "profile@example.com"}
            </p>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handlePhotoChange}
            />

            <button
              type="button"
              onClick={handlePhotoPick}
              className={`mt-5 inline-flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold text-white shadow-md ${roleConfig.primaryButton}`}
            >
              <FaCamera />
              Update Profile Photo
            </button>

            <p className={`mt-3 text-xs ${mutedClass}`}>
              UI preview only. Connect upload storage when you want persistence.
            </p>
          </div>
        </div>

        <div className={cardClass}>
          <div className="flex items-center gap-3">
            <div
              className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
                isDark ? roleConfig.accentSoftDark : roleConfig.accentSoftLight
              }`}
            >
              <FaPalette className="text-xl" />
            </div>
            <div>
              <h2 className="text-lg font-semibold">Appearance</h2>
              <p className={`text-sm ${subtextClass}`}>
                Choose the look you want to preview in settings.
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            <button
              type="button"
              onClick={() => setAppearanceMode("light")}
              className={`w-full rounded-2xl p-4 text-left transition ${
                appearanceMode === "light"
                  ? `ring-2 ${roleConfig.accentRingLight} bg-white text-gray-800 shadow-sm`
                  : secondarySurfaceClass
              }`}
            >
              <div className="flex items-center gap-3">
                <FaSun
                  className={
                    appearanceMode === "light"
                      ? roleConfig.accentTextLight
                      : mutedClass
                  }
                />
                <div>
                  <p className="font-semibold">Light Mode</p>
                  <p className={`text-sm ${subtextClass}`}>
                    Clean layout with soft cards and bright workspace colors.
                  </p>
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setAppearanceMode("dark")}
              className={`w-full rounded-2xl p-4 text-left transition ${
                appearanceMode === "dark"
                  ? "ring-2 ring-white/20 bg-[#0f0823] text-white shadow-sm"
                  : secondarySurfaceClass
              }`}
            >
              <div className="flex items-center gap-3">
                <FaMoon className={appearanceMode === "dark" ? "text-white" : mutedClass} />
                <div>
                  <p className="font-semibold">Dark Mode</p>
                  <p className={`text-sm ${subtextClass}`}>
                    Rich contrast for focus-heavy sessions and low-light use.
                  </p>
                </div>
              </div>
            </button>
          </div>

          <div className={`${secondarySurfaceClass} mt-5 rounded-2xl p-4`}>
            <p className="text-sm font-semibold">Preview State</p>
            <div className="mt-4 flex items-center justify-between rounded-2xl bg-black/10 px-4 py-3">
              <div>
                <p className="font-semibold">
                  {appearanceMode === "dark" ? "Dark Mode Active" : "Light Mode Active"}
                </p>
                <p className={`text-sm ${subtextClass}`}>
                  This preview stays inside the settings page only.
                </p>
              </div>
              <div className="flex gap-2">
                <span className="h-3 w-3 rounded-full bg-sky-400" />
                <span className="h-3 w-3 rounded-full bg-fuchsia-400" />
                <span className="h-3 w-3 rounded-full bg-emerald-400" />
              </div>
            </div>
          </div>
        </div>

        <div className={cardClass}>
          <div className="flex items-center gap-3">
            <div
              className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
                isDark ? roleConfig.accentSoftDark : roleConfig.accentSoftLight
              }`}
            >
              {showHelp ? <FaReact className="text-xl" /> : <FaShieldAlt className="text-xl" />}
            </div>
            <div>
              <h2 className="text-lg font-semibold">
                {showHelp ? "Need Help?" : "Security Notes"}
              </h2>
              <p className={`text-sm ${subtextClass}`}>
                {showHelp
                  ? "Open quick guidance for profile and security actions."
                  : "Preview-only reminders for admin security controls."}
              </p>
            </div>
          </div>

          {showHelp ? (
            <div className="mt-6">
              <button
                type="button"
                onClick={() => setHelpOpen((prev) => !prev)}
                className={`inline-flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold text-white shadow-md ${roleConfig.primaryButton}`}
              >
                <FaReact />
                {helpOpen ? "Hide Help Section" : "Open Help Section"}
              </button>

              <div className={`${secondarySurfaceClass} mt-5 rounded-2xl p-4`}>
                <p className="font-semibold">Quick Actions</p>
                <p className={`mt-2 text-sm ${subtextClass}`}>
                  Use help to guide students or faculty through password reset,
                  dashboard look, and profile image preview flows.
                </p>
              </div>
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              <div className={`${secondarySurfaceClass} rounded-2xl p-4`}>
                <p className="font-semibold">Profile Preview</p>
                <p className={`mt-2 text-sm ${subtextClass}`}>
                  Admin avatar updates are visual only in this screen until you
                  connect storage and DB save.
                </p>
              </div>
              <div className={`${secondarySurfaceClass} rounded-2xl p-4`}>
                <p className="font-semibold">Password Form</p>
                <p className={`mt-2 text-sm ${subtextClass}`}>
                  Password controls below validate UI flow but do not update the
                  database yet.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className={`${cardClass} mt-6`}>
        <div className="flex items-center gap-3">
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
              isDark ? roleConfig.accentSoftDark : roleConfig.accentSoftLight
            }`}
          >
            <FaLock className="text-xl" />
          </div>
          <div>
            <h2 className="text-lg font-semibold">Change Password</h2>
            <p className={`text-sm ${subtextClass}`}>
              UI-ready password form for secure account changes.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <input
            type="password"
            value={passwordForm.currentPassword}
            onChange={(event) =>
              handlePasswordInput("currentPassword", event.target.value)
            }
            placeholder="Current password"
            className={inputClass}
          />
          <input
            type="password"
            value={passwordForm.newPassword}
            onChange={(event) =>
              handlePasswordInput("newPassword", event.target.value)
            }
            placeholder="New password"
            className={inputClass}
          />
          <input
            type="password"
            value={passwordForm.confirmPassword}
            onChange={(event) =>
              handlePasswordInput("confirmPassword", event.target.value)
            }
            placeholder="Confirm new password"
            className={inputClass}
          />
        </div>

        <div className="mt-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <p className={`text-sm ${subtextClass}`}>
            This page is UI-only right now, so password actions stay local.
          </p>

          <button
            type="button"
            onClick={handlePasswordChange}
            className={`inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-semibold text-white shadow-md ${roleConfig.primaryButton}`}
          >
            <FaLock />
            Update Password
          </button>
        </div>
      </div>
    </div>
  );
};

export default DashboardSettingsPage;
