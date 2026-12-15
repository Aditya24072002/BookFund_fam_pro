import MyButton from '@/components/common/MyButton'
import MyInput from '@/components/common/MyInput'
import Profile from '@/components/common/Profile'
import Toaster from '@/components/common/Toaster'
import { Avatar, VisuallyHidden } from '@/components/styles/StyledComponent'
import { server } from '@/constatnts/config'
import axios from 'axios'
import { ArrowBigLeft } from 'lucide-react'
import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast';
import { FaCamera } from 'react-icons/fa'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'

const EditProfile = () => {
    const navigate = useNavigate();
    const user = useSelector((state) => state.auth.user);

    const [avatarFile, setAvatarFile] = useState(null);
    const [avatarPreview, setAvatarPreview] = useState(null);
    const [password, setPassword] = useState("");
    const [formdata, setFormData] = useState({
        fullName: "",
        email: "",
        avatar: "",
    });
    const [saving, setSaving] = useState(false);

    const nameLabel = user?.role === "class" ? 'Teacher Name' : 'Organizer Name';
    const nameForId = user?.role === "class" ? 'TeacherName' : 'OrganizerName';
    const emailLabel = user?.role === "class" ? 'Teacher Email' : 'Organizer Email';
    const emailForId = user?.role === "class" ? 'TeacherEmail' : 'OrganizerEmail';

    useEffect(() => {
        if (user) {
            setFormData({
                fullName: user?.full_name || "",
                email: user?.email || "",
                avatar: user?.avatar || "",
            });
        }
    }, [user]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleAvatarChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (!file.type.startsWith("image/")) {
            toast.error("Please select an image");
            return;
        }
        setAvatarFile(file);
        setAvatarPreview(URL.createObjectURL(file));
    };

    useEffect(() => {
        return () => {
            if (avatarPreview) {
                URL.revokeObjectURL(avatarPreview);
            }
        };
    }, [avatarPreview]);

    const getAvatarUrl = (avatar) =>
        avatar
            ? avatar.startsWith("http://") || avatar.startsWith("https://")
                ? avatar
                : `${server}server/uploads/avatars/${avatar}`
            : null;

    const avatarUrl = getAvatarUrl(formdata?.avatar);
    console.log("avatar from user:", formdata?.avatar);
    console.log("final avatar URL:", avatarUrl);

    return (
        <div className='mb-8 w-full'>
            <Profile />
            <div className='flex flex-col gap-[76px] container mx-auto px-2 lg:px-4'>
                <p
                    onClick={() => navigate("/dashboard")}
                    className="
                        group
                        flex
                        items-center
                        gap-2
                        cursor-pointer
                        w-fit
                        font-poppins
                        font-semibold
                        text-[13px]
                        transition-all
                        duration-300
                        active:translate-y-0.5
                        relative
                        z-50
                    "
                >
                    <span className="
                            bg-primary-color
                            group-hover:bg-primary-color-dark
                            rounded-full
                            p-2
                            flex
                            items-center
                            justify-center
                        ">
                        <ArrowBigLeft color="#FFF" fill="#FFF" size={20} />
                    </span>
                    <span>Back</span>
                </p>

                <div className="
                        border-[0.5px]
                        border-solid
                        border-black
                        px-[24px]
                        lg:px-[71px]
                        pt-[19px]
                        pb-10
                        rounded-[20px]
                        lg:max-w-[600px]
                        lg:mx-auto
                        bg-card-border
                        relative
                        z-50
                        w-full
                    ">
                    <p className="
                            text-center
                            font-poppins
                            font-bold
                            text-[32px]
                            text-gray-800
                            mb-[35px]
                        ">
                        Edit Your Profile
                    </p>

                    <div className='flex items-center justify-center mb-8'>
                        <div className='w-fit relative rounded-full'>
                            <Avatar size='lg' src={avatarPreview || avatarUrl} />
                            <label
                                htmlFor="avatar-upload"
                                className="
                                    border
                                    h-8
                                    w-8
                                    absolute
                                    -right-2
                                    bottom-0
                                    flex
                                    items-center
                                    justify-center
                                    rounded-full
                                    cursor-pointer
                                    bg-gray-500
                                    text-gray-900
                                    hover:opacity-80
                                "
                            >
                                <FaCamera size={16} />
                            </label>
                            <VisuallyHidden id="avatar-upload" type="file" accept="image/*" onChange={handleAvatarChange} />
                        </div>
                    </div>

                    <div className='mb-[24px]'>
                        <MyInput
                            forId={nameForId}
                            type="text"
                            placeholder={nameLabel}
                            name="fullName"
                            value={formdata?.fullName || ""}
                            onChange={handleChange}
                            label={nameLabel}
                            labelStyle="
                                font-semibold
                                lg:min-w-[450px]
                                gap-0
                            "
                        />
                    </div>

                    <div className='mb-[24px]'>
                        <MyInput
                            forId={emailForId}
                            type="email"
                            placeholder={emailLabel}
                            name="email"
                            value={formdata?.email || ""}
                            readOnly
                            label={emailLabel}
                            labelStyle="
                                font-semibold
                                lg:min-w-[450px]
                                gap-0
                            "
                            inputStyle="
                                bg-gray-100
                                cursor-not-allowed
                            "
                        />
                    </div>

                    <div className='mb-[36px]'>
                        <MyInput
                            forId="UpdatePassword"
                            type="password"
                            placeholder="******"
                            name="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            label="Update Password"
                            labelStyle="
                                font-semibold
                                lg:min-w-[450px]
                                gap-0
                            "
                        />
                    </div>

                    <MyButton
                        variant="primary"
                        text={saving ? "Saving..." : "Save"}
                        style="
                            !px-6
                            !py-4
                            w-full
                        "
                        onClick={async () => {
                            try {
                                if (!formdata?.fullName?.trim()) {
                                    toast.error("Full name is required");
                                    return;
                                }
                                setSaving(true);

                                const data = new FormData();
                                data.append("fullName", formdata.fullName.trim());
                                if (password.trim()) data.append("password", password);
                                if (avatarFile) data.append("avatar", avatarFile);

                                console.log("FORM DATA:");
                                for (const [key, value] of data.entries()) console.log(key, value);

                                const res = await axios.put(`${server}api/v1/user/update-profile`, data, {
                                    withCredentials: true,
                                });

                                console.log("UPDATE RESPONSE:", res.data);
                                toast(<Toaster message={res.data.message} />);
                                setPassword("");
                                setAvatarFile(null);
                                setTimeout(() => {
                                    window.location.reload();
                                }, 700);
                            } catch (error) {
                                console.log("UPDATE PROFILE ERROR:", error.response?.data || error);
                                toast.error(error.response?.data?.message || "Unable to update profile");
                            } finally {
                                setSaving(false);
                            }
                        }}
                        disabled={saving}
                    />
                </div>
            </div>
        </div>
    )
}

export default EditProfile
