import React, { useEffect, useState } from 'react'
import book from "@/assets/Book.svg"
import MyInput from '@/components/common/MyInput'
import MyCheckbox from '@/components/common/MyCheckbox'
import MyButton from '@/components/common/MyButton'
import { useNavigate, useSearchParams } from 'react-router-dom'
import axios from 'axios'
import toast from 'react-hot-toast'
import { server } from '@/constatnts/config'
import { useDispatch } from 'react-redux'
import { userExist } from '@/redux/slices/authSlices'
import Toaster from '@/components/common/Toaster'
import { Eye, EyeOff } from 'lucide-react'

const LoginPage = () => {
    const [searchParams] = useSearchParams();
    const [Email, setEmail] = useState("");
    const [Password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    // Prefill from the URL (?email=...&password=...), as in the live build
    useEffect(() => {
        const emailParam = searchParams.get("email");
        const passwordParam = searchParams.get("password");
        if (emailParam) setEmail(emailParam);
        if (passwordParam) setPassword(passwordParam);
    }, [searchParams]);

    useEffect(() => {
        const now = new Date();

        console.log("Timezone:", "America/New_York");

        console.log(
            "New York Date & Time:",
            now.toLocaleString("en-US", {
            timeZone: "America/New_York",
            dateStyle: "full",
            timeStyle: "long"
            })
        );

        console.log(
            "ISO Date:",
            now.toISOString()
        );
        }, []);

    const signinHandler = async () => {
        const config = {
            withCredentials: true,
            headers: {
                "Content-Type": "application/json"
            }
        }
        try {
            const res = await axios.post(`${server}api/v1/user/sign-in`, { email: Email, password: Password }, config)

            console.log(res.data.message);
            dispatch(userExist(res.data.user))

            if (res.data.user.reset_flag === 0) {
                toast(<Toaster message="Please reset your password before continuing." />)
                navigate("/forgot-pass");
            } else {
                toast(<Toaster message={res.data.message} />)
                navigate("/dashboard");
            }
        } catch (error) {
            toast.error(error.response?.data?.message)
            console.log(error.response);
        }
    }

    return (
        <div className='flex items-center justify-center container mx-auto px-2 lg:px-4'>
            <div className='border border-solid rounded-xl border-black pt-4 px-[24px] lg:px-[42px] pb-4 flex flex-col items-center justify-center bg-card-border shadow-[0_12px_40px_rgba(0,0,0,0.12)] w-full lg:w-fit'>
                <img src={book} alt={book} className='w-25 h-25 mb-[15px]' />
                <p className='font-poppins text-back text-4xl font-bold mb-[8px] text-center'>Welcome Back!</p>
                <p className='font-poppins text-black text-[15px] font-normal mb-[24px] text-center'>Log in to manage your book fund.</p>
                <div className='flex flex-col items-center gap-[12px] w-full mb-[18px]'>
                    <MyInput forId="Emal" type="email" placeholder="teacher@school.edu" value={Email} onChange={(e) => setEmail(e.target.value)} label="Email Address" />

                    <div className='w-full'>
                        <label htmlFor="password" className='block mb-1 text-sm font-medium text-black'>Password</label>
                        <div className='relative w-full'>
                            <input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                placeholder="Enter Your Password"
                                value={Password}
                                onChange={(e) => setPassword(e.target.value)}
                                className='w-full rounded-md border border-gray-300 bg-white px-4 py-3 pr-12 text-black outline-none focus:border-purple-500'
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((prev) => !prev)}
                                className='absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-800'
                                aria-label={showPassword ? "Hide password" : "Show password"}
                            >
                                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                            </button>
                        </div>
                    </div>

                    <div className='flex items-center justify-between w-full'>
                        <MyCheckbox label="Remember me" forId="rememberMe" />
                        <p><a href="/forgot-pass" className='text-purple-purple-500 text-sm font-bold font-poppins'>Forgot Password?</a></p>
                    </div>
                </div>
                <MyButton variant="primary" text="Log In" style="bg-primary-color-dark w-full lg:w-[90%]" onClick={signinHandler} />
            </div>
        </div>
    )
}

export default LoginPage
