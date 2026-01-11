"use client";

import { useState } from "react";
import Image from "next/image";
import React from 'react';

export default function AccountHeader({ user }: { user: any }) {
    const [preview, setPreview] = useState(user.image);
    const [uploading, setUploading] = useState(false);

    async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (!file) return;

        const formData = new FormData();
        formData.append("file", file);
        setPreview(URL.createObjectURL(file));
        setUploading(true);

        try {
            const res = await fetch("/api/user/upload-profile", {
                method: "POST",
                body: formData,
            });

            if (!res.ok) throw new Error("Upload failed");

            const data = await res.json();
            setPreview(data.path);
        } catch (err) {
            console.error(err);
            alert("Failed to upload profile picture");
        } finally {
            setUploading(false);
        }
    }

    return (
        <div className="flex flex-col items-center text-center mb-10">
            <div className="relative group">
                {/* Increased size from 96x96 to 128x128 */}
                <Image
                    src={preview || "/uploads/profiles/default-avatar.png"}
                    alt="Profile picture"
                    width={128}
                    height={128}
                    className="rounded-full object-cover border border-light-300"
                />

                {/* Upload button overlay */}
                <label
                    htmlFor="profile-upload"
                    className="absolute bottom-0 right-0 bg-dark-900 text-light-100 rounded-full p-2 cursor-pointer transition hover:bg-dark-700"
                    title="Upload new profile picture"
                >
                    <input
                        id="profile-upload"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleUpload}
                        disabled={uploading}
                    />
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        className="w-5 h-5"
                    >
                        <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20ZM11 10v4h2v-4h3l-4-4-4 4h3Z" />
                    </svg>
                </label>
            </div>

            <h2 className="mt-4 text-heading-3 text-dark-900">{user.name}</h2>
            <p className="text-caption text-dark-700">{user.email}</p>
        </div>
    );
}