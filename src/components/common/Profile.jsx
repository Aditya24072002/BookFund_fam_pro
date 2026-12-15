import Logout from '@/pages/Logout'
import { server } from '@/constatnts/config'
import { UserPen, UserRoundCog } from 'lucide-react'
import React, { useState } from 'react'
import { useSelector } from 'react-redux'
import { useLocation, useNavigate } from 'react-router-dom'

const Profile = () => {
    const navigate = useNavigate()
    const [showEditProfile, setShowEditProfile] = useState(false);
    const user = useSelector((state) => state.auth.user);
    const moreStyle = useLocation()?.pathname === "/dashboard" ? 'bg-page-background pb-2 z-50 px-2 lg:px-4' : null;

    const getAvatarUrl = (avatar) =>
        avatar
            ? avatar.startsWith("http://") || avatar.startsWith("https://")
                ? avatar
                : `${server}server/uploads/avatars/${avatar}`
            : null;
    const avatarUrl = getAvatarUrl(user?.avatar);

    return (
        <>
        <div className={`relative flex flex-col-reverse lg:flex-row justify-between pt-[27px] sticky top-[35.5px] container mx-auto px-2 lg:px-4 bg-white z-[100]  ${moreStyle}`}>
            <p className="text-gray-800 text-[32px] lg:text-[40px] font-poppins font-semibold mb-1.5">
                {user?.role === "school" ? user?.school_name?.toUpperCase() : user?.school_name?.toUpperCase()}
            </p>

            <div className='flex items-center gap-2.5 justify-end lg:justify-center'>
                <div className='flex flex-col items-end'>
                    <p className='text-[15px] text-black font-poppins font-bold'>
                        {user?.full_name?.toUpperCase()}
                    </p>

                    <p className='text-[12px] text-black font-poppins'>
                        {user?.role == "school" ? "School Wide" : "Teacher"}
                    </p>
                </div>

                <div
                    onClick={() => setShowEditProfile(!showEditProfile)}
                    className="cursor-pointer active:scale-95 transition-transform duration-150"
                >
                    <span className="
                            bg-primary-color
                            hover:bg-primary-color-dark
                            rounded-full
                            w-[46px]
                            h-[46px]
                            overflow-hidden
                            flex
                            items-center
                            justify-center
                            transition-colors
                            duration-300
                        ">
                        {avatarUrl ? (
                            <img
                                src={avatarUrl}
                                alt={user?.full_name || "Profile"}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                    e.currentTarget.style.display = "none";
                                    e.currentTarget.nextElementSibling.style.display = "flex";
                                }}
                            />
                        ) : null}
                        <span className={`
                                ${avatarUrl ? "hidden" : "flex"}
                                w-full
                                h-full
                                items-center
                                justify-center
                            `}>
                            <UserRoundCog color="#FFF" size={30} />
                        </span>
                    </span>
                </div>
            </div>

            {/* Smooth Animated Dropdown */}
            <div
                className={`
                    absolute top-20 right-2 lg:right-4
                    bg-cloud-gray
                    py-2 px-2
                    rounded-[8px]
                    shadow-lg
                    flex flex-col gap-1
                    min-w-[150px]
                    transform-gpu
                    transition-all
                    duration-300
                    ease-[cubic-bezier(0.22,1,0.36,1)]
                    ${showEditProfile
                        ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto'
                        : 'opacity-0 -translate-y-3 scale-95 pointer-events-none'
                    }
                `}
            >
                <div
                    onClick={() => navigate("/edit-profile")}
                    className="
                        flex items-center gap-2
                        cursor-pointer
                        px-2 py-1.5
                        rounded-[8px]
                        hover:bg-gray-200
                        transition-all
                        duration-200
                        group
                    "
                >
                    <span className="bg-charcoal-gray group-hover:bg-gray-800 rounded-full p-2 flex items-center justify-center">
                        <UserPen color="#FFF" size={16} />
                    </span>
                    <p className="
                        text-charcoal-gray
                        group-hover:text-gray-800
                        text-[11px]
                        font-poppins
                        font-medium
                    ">
                        Edit Profile
                    </p>
                </div>

                <div className="
                        flex items-center gap-2
                        cursor-pointer
                        px-2 py-1.5
                        rounded-[8px]
                        hover:bg-gray-200
                        transition-all
                        duration-200
                        group
                    ">
                    <Logout />
                </div>
            </div>
        </div>
        </>
    )
}

export default Profile
