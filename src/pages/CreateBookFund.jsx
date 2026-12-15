import MyButton from '@/components/common/MyButton'
import MyCalendarRange from '@/components/common/MyCalenderRange'
import  MyCalendarRange1  from '@/components/common/MyCalenderRange1'
import MyInput from '@/components/common/MyInput'
import MyRadioButton from '@/components/common/MyRadioButton'
import MyTextArea from '@/components/common/MyTextArea'
import Toaster from '@/components/common/Toaster'
import { Avatar, VisuallyHidden } from '@/components/styles/StyledComponent'
import { server } from '@/constatnts/config'
import useWhoFundValue from '@/store/useWhoFundValue'
import { formatMySQLDate } from '@/utils/feature'
import axios from 'axios'
import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast';
import { FaCamera } from "react-icons/fa";
import { useNavigate } from 'react-router-dom'
import Select from 'react-select'

const CreateBookFund = () => {
    const [avatartFile, setAvatartFile] = useState(null)
    const [avatarPreview, setAvatarPreview] = useState(null);
    const [loding, setLoding] = useState(false)
    const [schools, setSchools] = useState([]);
    const [schoolsLoading, setSchoolsLoading] = useState(false);

    // Load the school list for the searchable dropdown
    useEffect(() => {
        const fetchSchools = async () => {
            try {
                setSchoolsLoading(true);
                const res = await axios.get(`${server}api/v1/fund/get-school`, { withCredentials: true });
                if (res.data.success) {
                    setSchools(res.data.user);
                } else {
                    toast.error("Failed to load schools");
                }
            } catch (error) {
                console.error("Failed to fetch schools:", error.response?.data || error.message);
                toast.error(error.response?.data?.message || "Failed to load schools");
            } finally {
                setSchoolsLoading(false);
            }
        };
        fetchSchools();
    }, []);

    const initialState = {
        schoolName: "",
        fundName: "",
        role: "",
        teacherName: "",
        teacherEmail: "",
        password: "",
        message: ""
    }
    const [formData, setFormData] = useState(initialState);
    const [date, setDate] = useState(undefined);
    const [selectedGoal, setSelectedGoal] = useState("")

    const radioGroupData = [
        {
            label: "My Class",
            value: "class"
        },
        {
            label: "School Wide",
            value: "school"
        }
    ]

    const { radioBtnValue, setRadioBtnValue } = useWhoFundValue()

    const navigate = useNavigate()

    const handleChange = (e) => {
        const { name, value } = e.target;
        // Goal: digits only, up to 4 digits, no leading zero
        if (name === "goalAmount" && (!/^\d{0,4}$/.test(value) || value.startsWith("0"))) return;
        setFormData((prev) => ({
            ...prev,
            [name]: value
        }))
    }

    const dasbordLauncHandle = async () => {
        setLoding(true);
        if (avatartFile) toast.loading("Uploading Avatar, please wait...")

        const fromDate = date?.from ? formatMySQLDate(date.from) : "";
        const toDate = date?.to ? formatMySQLDate(date.to) : "";

        const data = new FormData();
        data.append("avatar", avatartFile);
        data.append("role", radioBtnValue);
        data.append("schoolId", formData.schoolId);
        data.append("schoolName", formData.schoolName);
        data.append("fundName", formData.fundName);
        data.append("startDate", fromDate);
        data.append("endDate", toDate);
        data.append("teacherName", formData.teacherName);
        data.append("teacherEmail", formData.teacherEmail);
        data.append("password", formData.password);
        data.append("goal", formData.goalAmount);
        data.append("message", formData.message);

        try {
            const res = await axios.post(`${server}api/v1/fund/create-fund`,
                data,
                {
                    withCredentials: true,
                    headers: {
                        "Content-Type": "multipart/form-data",
                    },
                });
            toast(<Toaster message={res.data?.message} />)
            if (res.data.data.success) {
                navigate(`/`)
            }
        } catch (error) {
            console.log(error.response.data);
            toast.error(error.response.data.message);
        }
    }

    const handleAvatarChange = (e) => {
        const file = e.target.files?.[0];
        console.log("file", file);

        if (!file) return;
        setAvatartFile(file);
        const previewUrl = URL.createObjectURL(file)
        setAvatarPreview(previewUrl)
    }

    return (
        <div className='flex items-center justify-center my-6 lg:my-11 container mx-auto px-2 lg:px-4'>
            <div className='border border-solid rounded-xl border-black pt-[19px] px-[27px] lg:px-[71px] pb-[29px] bg-card-border shadow-[0_12px_40px_rgba(0,0,0,0.12)] w-full lg:w-fit'>
                <p className='text-gray-800 text-[32px] font-poppins font-bold lg:text-center mb-2'>Create a BookFund</p>
                <div className='flex items-center justify-center'>
                    <div className='w-fit relative rounded-full'>
                        <Avatar size='lg' src={avatarPreview} />
                        <label htmlFor="avatar-upload" className='border h-8 w-8 absolute -right-2 bottom-0 flex items-center justify-center rounded-full cursor-pointer bg-gray-500 text-gray-900 hover:opacity-80'>
                            <FaCamera size={16} />
                        </label>
                        <VisuallyHidden id="avatar-upload" accept="image/*" onChange={handleAvatarChange} />
                    </div>
                </div>
                <div className='mb-[13px]'>
                    <p className='font-poppins font-semibold text-base text-black mb-1'>Who is this fund for?</p>
                    <MyRadioButton radioGroupData={radioGroupData} labelStyle="text-gray-800 font-poppins text-base font-normal" setRadioBtnValue={setRadioBtnValue} />
                </div>
                <div className='flex flex-col gap-[13px] mb-[26px]'>
                    <div className='flex flex-col gap-1'>
                        <label htmlFor="schoolName" className='font-semibold lg:min-w-[450px] text-base'>
                            School <span className='text-red-600'>*</span>
                        </label>
                        <Select
                            inputId="schoolName"
                            name="schoolName"
                            isLoading={schoolsLoading}
                            isDisabled={schoolsLoading}
                            isClearable
                            isSearchable
                            placeholder="Search or select a school..."
                            options={schools.map((school) => ({
                                value: school.bwc_orgid,
                                label: school.bwc_orgname?.trim() || "",
                            }))}
                            value={
                                schools
                                    .filter((school) => String(school.bwc_orgid) === String(formData.schoolId))
                                    .map((school) => ({
                                        value: school.bwc_orgid,
                                        label: school.bwc_orgname?.trim() || "",
                                    }))[0] || null
                            }
                            onChange={(option) => {
                                setFormData((prev) => ({
                                    ...prev,
                                    schoolId: option?.value || "",
                                    schoolName: option?.label || "",
                                }));
                            }}
                            noOptionsMessage={({ inputValue }) =>
                                inputValue ? "No matching school found" : "No schools available"
                            }
                            styles={{
                                control: (base) => ({
                                    ...base,
                                    minHeight: "48px",
                                    borderColor: "#000",
                                    borderRadius: "6px",
                                    boxShadow: "none",
                                    "&:hover": {
                                        borderColor: "#000",
                                    },
                                }),
                                menu: (base) => ({
                                    ...base,
                                    zIndex: 50,
                                }),
                            }}
                        />
                    </div>
                    <MyInput forId="NameOfFund" type="text" name="fundName" placeholder="Name your campaign" value={formData.fundName} onChange={handleChange} label="Name of Fund" labelStyle="font-semibold lg:min-w-[450px] gap-0" star='yes' />
                </div>
                <div className='mb-[21px]'>
                    <p className='font-poppins font-semibold text-base text-black mb-1'>Enter start and end date<span className='text-blood-red text-base font-semibold'>*</span></p>
                    <MyCalendarRange date={date} setDate={setDate} />
                </div>

                <div className='mb-[26px]'>
                    <MyInput
                        forId="TeacherName"
                        type="text"
                        name="teacherName"
                        placeholder={radioBtnValue === "class" ? "Teacher Name" : "Organizers Name"}
                        value={formData.teacherName}
                        onChange={handleChange}
                        label={radioBtnValue === "class" ? "Teacher Name" : "Organizers Name"}
                        labelStyle="font-semibold lg:min-w-[450px] gap-0"
                        star="yes"
                    />
                </div>
                <div className='mb-[19px]'>
                    <MyInput
                        forId="TeacherEmail"
                        type="email"
                        name="teacherEmail"
                        placeholder={radioBtnValue === "class" ? "Teacher Email" : "Organizers Email"}
                        value={formData.teacherEmail}
                        onChange={handleChange}
                        label={radioBtnValue === "class" ? "Teacher Email" : "Organizers Email"}
                        labelStyle="font-semibold lg:min-w-[450px] gap-0"
                        star="yes"
                    />
                </div>
                <div className='mb-4'>
                    <MyInput forId="CreatePassword" type="password" name="password" placeholder="*******" value={formData.password} onChange={handleChange} label="Create Password" labelStyle="font-semibold lg:min-w-[450px] gap-0" star='yes' />
                </div>

                <div className='mb-[28px]'>
                    <MyInput
                        forId="GoalFund"
                        type="text"
                        inputMode="numeric"
                        name="goalAmount"
                        placeholder="Goal Amount"
                        value={formData.goalAmount}
                        onChange={handleChange}
                        label="Goal ($)"
                        labelStyle="font-semibold lg:min-w-[450px] gap-0"
                        star="yes"
                        min="1"
                        max="9999"
                        step="1"
                    />
                </div>
                <div className='mb-[21px]'>
                    <p className='font-poppins font-semibold text-base text-black mb-1'>Message (optional)</p>
                    <MyTextArea style="p-4 bg-white border border-solid border-black !outline-0 focus:!ring-0 focus:ring-primary-color/40 focus:border-primary-color transition-all min-h-[100px] text-base text-gray-500" placeholder="Enter Your Message" name="message" value={formData.message} onChange={handleChange} />
                </div>
                <MyButton variant="primary" text="Launch Dashboard" style="!px-6 !py-4 w-full" onClick={dasbordLauncHandle} />
            </div>
        </div>
    )
}

export default CreateBookFund
