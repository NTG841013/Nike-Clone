"use client";

import React, { useState, useRef } from "react";
import { User, Mail, Lock, Save, Upload, Camera, Eye, EyeOff } from "lucide-react";
import { updateUserProfile } from "@/lib/actions/user";
import Image from "next/image";

interface MyDetailsProps {
    user: {
        id: string;
        name: string | null;
        email: string;
        image?: string | null;
    };
}

// Helper function to upload image to server
const uploadToServer = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('file', file);

    try {
        const response = await fetch('/api/upload', {
            method: 'POST',
            body: formData,
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Upload failed');
        }

        const data = await response.json();
        return data.url;
    } catch (error) {
        console.error('Upload error:', error);
        throw error;
    }
};

export default function MyDetails({ user }: MyDetailsProps) {
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [profileImage, setProfileImage] = useState(user.image || "");
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [uploadError, setUploadError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Password change state
    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [passwordForm, setPasswordForm] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
    });
    const [showPasswords, setShowPasswords] = useState({
        current: false,
        new: false,
        confirm: false,
    });
    const [passwordError, setPasswordError] = useState<string | null>(null);
    const [isChangingPassword, setIsChangingPassword] = useState(false);

    const [formData, setFormData] = useState({
        name: user.name || "",
        email: user.email,
    });

    const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploadError(null);

        // Check file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            setUploadError("Image size must be less than 5MB");
            return;
        }

        // Check file type
        if (!file.type.startsWith("image/")) {
            setUploadError("Please upload an image file");
            return;
        }

        // Upload immediately when file is selected
        setIsUploading(true);
        setImageFile(file);

        try {
            // Upload to server
            const imageUrl = await uploadToServer(file);
            setProfileImage(imageUrl);
            setUploadError(null);
        } catch (error) {
            setUploadError("Failed to upload image. Please try again.");
            setImageFile(null);
        } finally {
            setIsUploading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        setUploadError(null);

        try {
            const result = await updateUserProfile(user.id, {
                name: formData.name,
                image: profileImage || user.image || "",
            });

            if (result.success) {
                setIsEditing(false);
                setImageFile(null);
                // Refresh the page to show updated info
                window.location.reload();
            } else {
                alert(result.message || "Failed to update profile");
            }
        } catch (error) {
            console.error("Error updating profile:", error);
            alert("An error occurred. Please try again.");
        } finally {
            setIsSaving(false);
        }
    };

    const handleCancel = () => {
        setIsEditing(false);
        setFormData({ name: user.name || "", email: user.email });
        setProfileImage(user.image || "");
        setImageFile(null);
        setUploadError(null);
    };

    const handlePasswordChange = async (e: React.FormEvent) => {
        e.preventDefault();
        setPasswordError(null);

        // Validation
        if (passwordForm.newPassword.length < 8) {
            setPasswordError("New password must be at least 8 characters long");
            return;
        }

        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            setPasswordError("New passwords do not match");
            return;
        }

        if (passwordForm.currentPassword === passwordForm.newPassword) {
            setPasswordError("New password must be different from current password");
            return;
        }

        setIsChangingPassword(true);

        try {
            // Call the API to change password
            const response = await fetch('/api/auth/change-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    currentPassword: passwordForm.currentPassword,
                    newPassword: passwordForm.newPassword,
                }),
            });

            const data = await response.json();

            if (response.ok) {
                alert("Password changed successfully!");
                setShowPasswordModal(false);
                setPasswordForm({
                    currentPassword: "",
                    newPassword: "",
                    confirmPassword: "",
                });
            } else {
                setPasswordError(data.message || "Failed to change password");
            }
        } catch (error) {
            console.error("Error changing password:", error);
            setPasswordError("An error occurred. Please try again.");
        } finally {
            setIsChangingPassword(false);
        }
    };

    return (
        <div className="space-y-6">
            {/* Profile Picture */}
            <div className="rounded-xl border border-light-300 bg-light-100 p-6">
                <h3 className="mb-4 text-heading-3 text-dark-900">Profile Picture</h3>
                <div className="flex items-center gap-6">
                    <div className="relative">
                        <div className="relative h-24 w-24 overflow-hidden rounded-full bg-light-200 ring-2 ring-light-300">
                            {profileImage ? (
                                <Image
                                    src={profileImage}
                                    alt={user.name || "User"}
                                    fill
                                    sizes="96px"
                                    className="object-cover"
                                />
                            ) : (
                                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-dark-700 to-dark-900 text-heading-2 font-bold text-light-100">
                                    {(formData.name || user.email || "U")[0].toUpperCase()}
                                </div>
                            )}
                        </div>
                        {isEditing && (
                            <>
                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full bg-dark-900 text-light-100 transition hover:bg-dark-700"
                                    aria-label="Change profile picture"
                                >
                                    <Camera className="h-4 w-4" />
                                </button>
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    onChange={handleImageChange}
                                    className="hidden"
                                />
                            </>
                        )}
                    </div>

                    <div className="flex-1">
                        <p className="text-body-medium text-dark-900">
                            {isUploading ? "Uploading..." : "Upload a new profile picture"}
                        </p>
                        <p className="mt-1 text-caption text-dark-700">
                            JPG, PNG or GIF. Max size 5MB.
                        </p>
                        {uploadError && (
                            <p className="mt-2 text-caption text-[--color-red]">{uploadError}</p>
                        )}
                        {isEditing && (
                            <div className="mt-3">
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    onChange={handleImageChange}
                                    disabled={isUploading}
                                    className="hidden"
                                />
                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    disabled={isUploading}
                                    className="inline-flex items-center gap-2 rounded-full border border-light-300 px-4 py-2 text-body-medium text-dark-900 transition hover:border-dark-500 disabled:opacity-50"
                                >
                                    <Upload className="h-4 w-4" />
                                    {isUploading ? "Uploading..." : "Choose File"}
                                </button>
                                {imageFile && !isUploading && (
                                    <span className="ml-3 text-caption text-dark-700">{imageFile.name}</span>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Profile Information */}
            <div className="rounded-xl border border-light-300 bg-light-100 p-6">
                <div className="mb-6 flex items-center justify-between">
                    <h3 className="text-heading-3 text-dark-900">Profile Information</h3>
                    {!isEditing && (
                        <button
                            onClick={() => setIsEditing(true)}
                            className="rounded-full border border-light-300 px-4 py-2 text-body-medium text-dark-900 transition hover:border-dark-500"
                        >
                            Edit Profile
                        </button>
                    )}
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="name" className="mb-2 flex items-center gap-2 text-caption text-dark-900">
                            <User className="h-4 w-4" />
                            Full Name
                        </label>
                        <input
                            id="name"
                            type="text"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            disabled={!isEditing}
                            className="w-full rounded-xl border border-light-300 bg-light-200 px-4 py-3 text-body text-dark-900 focus:outline-none focus:ring-2 focus:ring-dark-900/10 disabled:opacity-60"
                            placeholder="Enter your full name"
                        />
                    </div>

                    <div>
                        <label htmlFor="email" className="mb-2 flex items-center gap-2 text-caption text-dark-900">
                            <Mail className="h-4 w-4" />
                            Email Address
                        </label>
                        <input
                            id="email"
                            type="email"
                            value={formData.email}
                            disabled
                            className="w-full rounded-xl border border-light-300 bg-light-200 px-4 py-3 text-body text-dark-700 opacity-60"
                        />
                        <p className="mt-1 text-caption text-dark-700">
                            Email cannot be changed. Contact support if you need assistance.
                        </p>
                    </div>

                    {isEditing && (
                        <div className="flex gap-3 pt-4">
                            <button
                                type="submit"
                                disabled={isSaving || isUploading}
                                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-dark-900 px-6 py-3 text-body-medium text-light-100 transition hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <Save className="h-5 w-5" />
                                {isSaving ? (isUploading ? "Uploading..." : "Saving...") : "Save Changes"}
                            </button>
                            <button
                                type="button"
                                onClick={handleCancel}
                                disabled={isSaving || isUploading}
                                className="flex-1 rounded-full border border-light-300 px-6 py-3 text-body-medium text-dark-900 transition hover:border-dark-500 disabled:opacity-50"
                            >
                                Cancel
                            </button>
                        </div>
                    )}
                </form>
            </div>

            {/* Account Security */}
            <div className="rounded-xl border border-light-300 bg-light-100 p-6">
                <h3 className="mb-4 text-heading-3 text-dark-900">Account Security</h3>
                <div className="flex items-center justify-between rounded-lg border border-light-300 p-4">
                    <div className="flex items-center gap-3">
                        <Lock className="h-5 w-5 text-dark-700" />
                        <div>
                            <p className="text-body-medium text-dark-900">Password</p>
                            <p className="text-caption text-dark-700">••••••••</p>
                        </div>
                    </div>
                    <button
                        onClick={() => setShowPasswordModal(true)}
                        className="rounded-full border border-light-300 px-4 py-2 text-body-medium text-dark-900 transition hover:border-dark-500"
                    >
                        Change Password
                    </button>
                </div>
                <p className="mt-4 text-caption text-dark-700">
                    Password changes require email verification for security.
                </p>
            </div>

            {/* Account Preferences */}
            <div className="rounded-xl border border-light-300 bg-light-100 p-6">
                <h3 className="mb-4 text-heading-3 text-dark-900">Email Preferences</h3>
                <div className="space-y-3">
                    <label className="flex items-center gap-3">
                        <input type="checkbox" defaultChecked className="h-4 w-4 accent-dark-900" />
                        <span className="text-body text-dark-900">Order updates and shipping notifications</span>
                    </label>
                    <label className="flex items-center gap-3">
                        <input type="checkbox" defaultChecked className="h-4 w-4 accent-dark-900" />
                        <span className="text-body text-dark-900">Promotional emails and special offers</span>
                    </label>
                    <label className="flex items-center gap-3">
                        <input type="checkbox" className="h-4 w-4 accent-dark-900" />
                        <span className="text-body text-dark-900">New product launches and restocks</span>
                    </label>
                </div>
            </div>

            {/* Change Password Modal */}
            {showPasswordModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md rounded-xl bg-light-100 p-6 shadow-xl">
                        <div className="mb-6 flex items-center justify-between">
                            <h3 className="text-heading-3 text-dark-900">Change Password</h3>
                            <button
                                onClick={() => {
                                    setShowPasswordModal(false);
                                    setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
                                    setPasswordError(null);
                                }}
                                className="rounded-full p-2 transition hover:bg-light-200"
                                aria-label="Close"
                            >
                                ✕
                            </button>
                        </div>

                        <form onSubmit={handlePasswordChange} className="space-y-4">
                            {/* Current Password */}
                            <div>
                                <label htmlFor="currentPassword" className="mb-2 block text-caption text-dark-900">
                                    Current Password *
                                </label>
                                <div className="relative">
                                    <input
                                        id="currentPassword"
                                        type={showPasswords.current ? "text" : "password"}
                                        required
                                        value={passwordForm.currentPassword}
                                        onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                                        className="w-full rounded-xl border border-light-300 bg-light-200 px-4 py-3 pr-12 text-body text-dark-900 focus:outline-none focus:ring-2 focus:ring-dark-900/10"
                                        placeholder="Enter current password"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPasswords({ ...showPasswords, current: !showPasswords.current })}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-700"
                                    >
                                        {showPasswords.current ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                                    </button>
                                </div>
                            </div>

                            {/* New Password */}
                            <div>
                                <label htmlFor="newPassword" className="mb-2 block text-caption text-dark-900">
                                    New Password *
                                </label>
                                <div className="relative">
                                    <input
                                        id="newPassword"
                                        type={showPasswords.new ? "text" : "password"}
                                        required
                                        minLength={8}
                                        value={passwordForm.newPassword}
                                        onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                                        className="w-full rounded-xl border border-light-300 bg-light-200 px-4 py-3 pr-12 text-body text-dark-900 focus:outline-none focus:ring-2 focus:ring-dark-900/10"
                                        placeholder="Minimum 8 characters"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPasswords({ ...showPasswords, new: !showPasswords.new })}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-700"
                                    >
                                        {showPasswords.new ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                                    </button>
                                </div>
                            </div>

                            {/* Confirm Password */}
                            <div>
                                <label htmlFor="confirmPassword" className="mb-2 block text-caption text-dark-900">
                                    Confirm New Password *
                                </label>
                                <div className="relative">
                                    <input
                                        id="confirmPassword"
                                        type={showPasswords.confirm ? "text" : "password"}
                                        required
                                        minLength={8}
                                        value={passwordForm.confirmPassword}
                                        onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                                        className="w-full rounded-xl border border-light-300 bg-light-200 px-4 py-3 pr-12 text-body text-dark-900 focus:outline-none focus:ring-2 focus:ring-dark-900/10"
                                        placeholder="Re-enter new password"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPasswords({ ...showPasswords, confirm: !showPasswords.confirm })}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-700"
                                    >
                                        {showPasswords.confirm ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                                    </button>
                                </div>
                            </div>

                            {passwordError && (
                                <div className="rounded-lg bg-red-50 p-4">
                                    <p className="text-caption text-[--color-red]">{passwordError}</p>
                                </div>
                            )}

                            <div className="flex gap-3 pt-2">
                                <button
                                    type="submit"
                                    disabled={isChangingPassword}
                                    className="flex-1 rounded-full bg-dark-900 px-6 py-3 text-body-medium text-light-100 transition hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {isChangingPassword ? "Changing..." : "Change Password"}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowPasswordModal(false);
                                        setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
                                        setPasswordError(null);
                                    }}
                                    disabled={isChangingPassword}
                                    className="flex-1 rounded-full border border-light-300 px-6 py-3 text-body-medium text-dark-900 transition hover:border-dark-500"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}