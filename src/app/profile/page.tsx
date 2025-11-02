"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { LogOut, Edit3, Clock, AlertTriangle } from "lucide-react";
import type { User } from "@supabase/supabase-js";

// List of Indian States and Union Territories
const indianStates = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Andaman and Nicobar Islands",
  "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Lakshadweep",
  "Puducherry",
  "Jammu & Kashmir",
  "Ladakh",
];

export default function DashboardPage() {
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState({
    full_name: "",
    email: "",
    phone: "",
    house_no: "",
    building_name: "",
    road_name: "",
    area: "",
    city: "",
    state: "",
    pincode: "",
    updated_at: "",
  });
  const [loading, setLoading] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [validationErrors, setValidationErrors] = useState<{
    [key: string]: string;
  }>({});

  // --- Validation logic ---
  const validateField = useCallback((name: string, value: string): string => {
    if (name === "pincode" && !/^\d{6}$/.test(value))
      return "Pincode must be a 6-digit number.";
    if (name === "phone" && !/^\d{10}$/.test(value))
      return "Phone must be a 10-digit number.";
    if (name === "email" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
      return "Invalid email format.";
    return "";
  }, []);

  const validateProfile = useCallback((): boolean => {
    const errors: { [key: string]: string } = {};
    const fieldsToValidate = [
      "full_name",
      "email",
      "phone",
      "house_no",
      "city",
      "state",
      "pincode",
    ];
    let isValid = true;

    for (const key of fieldsToValidate) {
      const value = profile[key as keyof typeof profile] || "";
      if (!value.trim()) {
        errors[key] = `${key.replace(/_/g, " ")} is required.`;
        isValid = false;
      }
      const formatError = validateField(key, value);
      if (formatError) {
        errors[key] = formatError;
        isValid = false;
      }
    }
    setValidationErrors(errors);
    return isValid;
  }, [profile, validateField]);

  // --- Fetch profile data ---
  useEffect(() => {
    const checkProfile = async () => {
      const { data } = await supabase.auth.getSession();
      if (!data?.session) {
        router.push("/login");
        return;
      }
      const currentUser = data.session.user;
      setUser(currentUser);

      const { data: profileData } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", currentUser.id)
        .single();

      if (!profileData) {
        router.push("/profile");
        return;
      }

      setProfile((prev) => ({ ...prev, ...profileData }));
    };
    checkProfile();
  }, [router]);

  // --- Field change handler ---
  const handleChange = (key: keyof typeof profile, value: string) => {
    setProfile((prev) => ({ ...prev, [key]: value }));
    setValidationErrors((prev) => {
      const updated = { ...prev };
      const err = validateField(key, value);
      if (err) updated[key] = err;
      else delete updated[key];
      return updated;
    });
  };

  // --- Save handler ---
  const handleSave = async () => {
    if (!validateProfile()) {
      alert("Please fix the validation errors before saving.");
      return;
    }
    setLoading(true);
    const updates = {
      ...profile,
      id: user?.id,
      updated_at: new Date().toISOString(),
      building_name: profile.building_name || null,
      road_name: profile.road_name || null,
      area: profile.area || null,
    };

    const { error } = await supabase
      .from("profiles")
      .upsert(updates, { onConflict: "id" });
    if (!error) setEditMode(false);
    else alert(`Failed to save: ${error.message}`);
    setLoading(false);
  };

  const profileCompletion = Math.round(
    ([
      "full_name",
      "email",
      "phone",
      "house_no",
      "building_name",
      "road_name",
      "area",
      "city",
      "state",
      "pincode",
    ].filter((f) => profile[f as keyof typeof profile]).length /
      10) *
      100
  );

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4 sm:px-8">
      <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-xl p-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 border-b pb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              {profile.full_name || "Your Name"}
            </h1>
            <p className="text-gray-500 text-base">{profile.email}</p>
          </div>
          <button
            onClick={() => {
              setEditMode(!editMode);
              setValidationErrors({});
            }}
            className="mt-4 sm:mt-0 inline-flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white font-medium rounded-lg shadow-md hover:bg-blue-700 transition"
          >
            <Edit3 className="w-5 h-5" />
            {editMode ? "Cancel Edit" : "Edit Profile"}
          </button>
        </div>

        {/* Profile Fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8 text-black">
          <ProfileField
            label="Full Name"
            value={profile.full_name}
            editable={editMode}
            onChange={(val) => handleChange("full_name", val)}
            placeholder="Enter your full name"
            validationError={validationErrors.full_name}
          />
          <ProfileField
            label="Email"
            value={profile.email}
            editable={editMode}
            onChange={(val) => handleChange("email", val)}
            placeholder="Enter your email"
            validationError={validationErrors.email}
          />
          <ProfileField
            label="Phone Number"
            value={profile.phone}
            editable={editMode}
            onChange={(val) => handleChange("phone", val)}
            type="tel"
            maxLength={10}
            placeholder="e.g., 9876543210"
            validationError={validationErrors.phone}
          />
          <ProfileField
            label="House/Flat No (Required)"
            value={profile.house_no}
            editable={editMode}
            onChange={(val) => handleChange("house_no", val)}
            placeholder="e.g., 123, 45A"
            validationError={validationErrors.house_no}
          />
          <ProfileField
            label="Building/Apartment Name"
            value={profile.building_name}
            editable={editMode}
            onChange={(val) => handleChange("building_name", val)}
            placeholder="e.g., Green Residency"
            validationError={validationErrors.building_name}
          />
          <ProfileField
            label="Road/Street Name"
            value={profile.road_name}
            editable={editMode}
            onChange={(val) => handleChange("road_name", val)}
            placeholder="e.g., MG Road, Sector 21"
            validationError={validationErrors.road_name}
          />
          <ProfileField
            label="Area/Locality/Colony"
            value={profile.area}
            editable={editMode}
            onChange={(val) => handleChange("area", val)}
            placeholder="e.g., Lajpat Nagar"
            validationError={validationErrors.area}
          />
          <ProfileField
            label="City (Required)"
            value={profile.city}
            editable={editMode}
            onChange={(val) => handleChange("city", val)}
            placeholder="e.g., New Delhi"
            validationError={validationErrors.city}
          />
          <ProfileSelect
            label="State (Required)"
            value={profile.state}
            editable={editMode}
            options={indianStates}
            onChange={(val) => handleChange("state", val)}
            validationError={validationErrors.state}
          />
          <ProfileField
            label="Pincode (6 digits, Required)"
            value={profile.pincode}
            editable={editMode}
            onChange={(val) => handleChange("pincode", val)}
            type="number"
            maxLength={6}
            placeholder="e.g., 110001"
            validationError={validationErrors.pincode}
          />
        </div>

        {editMode && (
          <button
            onClick={handleSave}
            disabled={loading || Object.keys(validationErrors).length > 0}
            className={`w-full sm:w-auto font-bold px-8 py-3 rounded-xl shadow-lg transition 
              ${
                loading || Object.keys(validationErrors).length > 0
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-green-600 hover:bg-green-700 text-white"
              }`}
          >
            {loading
              ? "Saving..."
              : Object.keys(validationErrors).length > 0
              ? "Fix Errors to Save"
              : "Save Changes"}
          </button>
        )}

        {/* Profile completion bar */}
        <div className="mt-10">
          <div className="flex justify-between text-sm text-gray-500 mb-2">
            <span>Profile Completion</span>
            <span>{profileCompletion}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2.5">
            <div
              className={`h-2.5 rounded-full transition-all ${
                profileCompletion < 50
                  ? "bg-red-500"
                  : profileCompletion < 100
                  ? "bg-yellow-500"
                  : "bg-blue-600"
              }`}
              style={{ width: `${profileCompletion}%` }}
            ></div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 flex flex-col sm:flex-row justify-between items-center border-t pt-6">
          <p className="flex items-center text-gray-500 text-sm mb-4 sm:mb-0">
            <Clock className="w-4 h-4 mr-2" />
            Last updated:{" "}
            {profile.updated_at
              ? new Date(profile.updated_at).toLocaleString()
              : "Not available"}
          </p>
          <button
            onClick={async () => {
              await supabase.auth.signOut();
              router.push("/login");
            }}
            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-medium px-6 py-2.5 rounded-lg shadow-md transition"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}

// --- ProfileField Component with Placeholder ---
function ProfileField({
  label,
  value,
  editable,
  onChange,
  textarea = false,
  type = "text",
  maxLength,
  placeholder = "",
  validationError,
}: {
  label: string;
  value: string;
  editable: boolean;
  onChange: (v: string) => void;
  textarea?: boolean;
  type?: string;
  maxLength?: number;
  placeholder?: string;
  validationError?: string;
}) {
  return (
    <div>
      <label className="block text-gray-700 font-medium mb-1">{label}</label>
      {editable ? (
        <>
          {textarea ? (
            <textarea
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder={placeholder}
              rows={2}
              className={`w-full p-3 border rounded-lg bg-gray-50 focus:outline-none resize-none ${
                validationError
                  ? "border-red-500 focus:ring-red-300"
                  : "border-gray-300 focus:ring-blue-300 focus:ring"
              }`}
            />
          ) : (
            <input
              type={type}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder={placeholder}
              maxLength={maxLength}
              onKeyPress={(e) => {
                if (
                  (type === "number" || type === "tel") &&
                  !/[0-9]/.test(e.key)
                )
                  e.preventDefault();
              }}
              className={`w-full p-3 border rounded-lg bg-gray-50 focus:outline-none ${
                validationError
                  ? "border-red-500 focus:ring-red-300"
                  : "border-gray-300 focus:ring-blue-300 focus:ring"
              }`}
            />
          )}
          {validationError && (
            <p className="text-red-600 text-sm mt-1 flex items-center">
              <AlertTriangle className="w-4 h-4 mr-1" />
              {validationError}
            </p>
          )}
        </>
      ) : (
        <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-700">
          {value || "Not provided"}
        </div>
      )}
    </div>
  );
}

// --- ProfileSelect Component ---
function ProfileSelect({
  label,
  value,
  editable,
  options,
  onChange,
  validationError,
}: {
  label: string;
  value: string;
  editable: boolean;
  options: string[];
  onChange: (v: string) => void;
  validationError?: string;
}) {
  return (
    <div>
      <label className="block text-gray-700 font-medium mb-1">{label}</label>
      {editable ? (
        <>
          <select
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className={`w-full p-3 border rounded-lg bg-gray-50 focus:outline-none ${
              validationError
                ? "border-red-500 focus:ring-red-300"
                : "border-gray-300 focus:ring-blue-300 focus:ring"
            }`}
          >
            <option value="">Select State</option>
            {options.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
          {validationError && (
            <p className="text-red-600 text-sm mt-1 flex items-center">
              <AlertTriangle className="w-4 h-4 mr-1" />
              {validationError}
            </p>
          )}
        </>
      ) : (
        <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-700">
          {value || "Not provided"}
        </div>
      )}
    </div>
  );
}
