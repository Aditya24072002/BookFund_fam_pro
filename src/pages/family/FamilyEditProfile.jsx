import MyButton from '@/components/common/MyButton'
import useFamilyFundStore from '@/store/useFamilyFundStore'
import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import { ArrowBigLeft } from 'lucide-react'

const FamilyEditProfile = () => {
  const navigate = useNavigate()
  const { organizer, updateOrganizer } = useFamilyFundStore()

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    familyName: '',
  })

  useEffect(() => {
    if (organizer) {
      setForm({
        name: organizer.name || '',
        email: organizer.email || '',
        phone: organizer.phone || '',
        familyName: organizer.familyName || '',
      })
    }
  }, [organizer])

  if (!organizer) {
    return (
      <div className="container mx-auto px-2 lg:px-4 py-16 flex flex-col items-center gap-4">
        <p className="text-gray-800 font-poppins text-xl">No family profile found.</p>
        <MyButton
          variant="primary"
          text="Create a Family BookFund"
          onClick={() => navigate('/create-family-bookfund')}
        />
      </div>
    )
  }

  const isValidEmail = (email) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim())

  const handleChange = (e) => {
    const { name, value } = e.target

    // Phone: digits only, max 10
    if (name === 'phone') {
      const digitsOnly = value.replace(/\D/g, '').slice(0, 10)
      setForm((prev) => ({ ...prev, phone: digitsOnly }))
      return
    }

    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSave = () => {
    if (!form.name.trim()) return toast.error('Please enter your name')
    if (!form.email.trim()) return toast.error('Please enter your email')
    if (!isValidEmail(form.email)) {
      return toast.error('Please enter a valid email (example@domain.com)')
    }
    if (form.phone && form.phone.length !== 10) {
      return toast.error('Phone number must be 10 digits')
    }
    if (!form.familyName.trim()) return toast.error('Please enter family name')

    updateOrganizer({
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      familyName: form.familyName.trim(),
    })
    toast.success('Profile saved!')
    navigate('/family-dashboard')
  }

  return (
    <div className="w-full">
      <div className="container mx-auto px-2 lg:px-4 pt-6">
        <p
          onClick={() => navigate('/family-dashboard')}
          className="group flex items-center gap-2 cursor-pointer w-fit font-poppins font-semibold text-[13px] transition-all duration-300 ease-in-out active:translate-y-0.5 relative z-50"
        >
          <span className="bg-primary-color group-hover:bg-primary-color-dark rounded-full p-2 flex items-center justify-center transition-all duration-300 ease-in-out">
            <ArrowBigLeft color="#FFF" fill="#FFF" size={20} />
          </span>
          <span className="text-purple-purple-500 group-hover:text-primary-color-dark transition-all duration-300 ease-in-out">
            Back
          </span>
        </p>
      </div>
      <div className="flex items-center justify-center my-6 lg:my-11 container mx-auto px-2 lg:px-4">
        <div className="border border-solid rounded-[20px] border-gray-200 pt-[24px] px-[24px] lg:px-[40px] pb-[32px] bg-white shadow-[0_12px_40px_rgba(0,0,0,0.10)] w-full max-w-[460px]">
          <p className="text-gray-800 text-[22px] font-poppins font-bold mb-6">
            Edit Your Profile
          </p>

          <div className="flex flex-col gap-4 mb-6">
            <div>
              <label className="font-poppins font-semibold text-sm text-black mb-1.5 block">
                Your name
              </label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Ana Reyes"
                className="w-full border border-solid border-gray-300 rounded-md outline-none text-gray-700 font-inter text-base px-4 py-3 bg-white"
              />
            </div>

            <div>
              <label className="font-poppins font-semibold text-sm text-black mb-1.5 block">
                Email
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="ana.reyes@email.com"
                className="w-full border border-solid border-gray-300 rounded-md outline-none text-gray-700 font-inter text-base px-4 py-3 bg-white"
              />
            </div>

            <div>
              <label className="font-poppins font-semibold text-sm text-black mb-1.5 block">
                Phone <span className="font-normal text-gray-500">(optional)</span>
              </label>
              <input
                type="text"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="(703) 555-0142"
                className="w-full border border-solid border-gray-300 rounded-md outline-none text-gray-700 font-inter text-base px-4 py-3 bg-white"
              />
            </div>

            <div>
              <label className="font-poppins font-semibold text-sm text-black mb-1.5 block">
                Family name
              </label>
              <input
                type="text"
                name="familyName"
                value={form.familyName}
                onChange={handleChange}
                placeholder="The Reyes Family"
                className="w-full border border-solid border-gray-300 rounded-md outline-none text-gray-700 font-inter text-base px-4 py-3 bg-white"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleSave}
            className="w-full rounded-md py-3 font-poppins font-semibold text-base text-white bg-primary-color hover:bg-primary-color-dark transition"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  )
}

export default FamilyEditProfile
