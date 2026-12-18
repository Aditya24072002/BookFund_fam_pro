import MyButton from '@/components/common/MyButton'
import MyInput from '@/components/common/MyInput'
import MyTextArea from '@/components/common/MyTextArea'
import useFamilyFundStore from '@/store/useFamilyFundStore'
import React, { useState } from 'react'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import { X } from 'lucide-react'

const FamilyCreateBookFund = () => {
  const navigate = useNavigate()
  const createFamilyFund = useFamilyFundStore((s) => s.createFamilyFund)

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    familyName: '',
    message: '',
  })
  const [children, setChildren] = useState([{ firstName: '', grade: '' }])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleChildChange = (index, value) => {
    setChildren((prev) => {
      const next = [...prev]
      next[index] = { ...next[index], firstName: value }
      return next
    })
  }

  const addChild = () => {
    setChildren((prev) => [...prev, { firstName: '', grade: '' }])
  }

  const removeChild = (index) => {
    if (children.length <= 1) return
    setChildren((prev) => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = () => {
    if (!formData.name.trim()) return toast.error('Please enter your name')
    if (!formData.email.trim()) return toast.error('Please enter your email')
    if (!formData.password) return toast.error('Please enter a password')
    if (formData.password !== formData.confirmPassword) {
      return toast.error('Passwords do not match')
    }
    if (!formData.familyName.trim()) return toast.error('Please enter family name')
    const validChildren = children.filter((c) => c.firstName?.trim())
    if (validChildren.length === 0) return toast.error('Please add at least one child')

    createFamilyFund({
      name: formData.name.trim(),
      email: formData.email.trim(),
      password: formData.password,
      familyName: formData.familyName.trim(),
      children: validChildren,
      message: formData.message.trim(),
    })

    toast.success('Family BookFund created!')
    navigate('/family-dashboard')
  }

  return (
    <div className='flex items-center justify-center my-6 lg:my-11 container mx-auto px-2 lg:px-4'>
      <div className='border border-solid rounded-xl border-gray-200 pt-[24px] px-[24px] lg:px-[48px] pb-[32px] bg-white shadow-[0_12px_40px_rgba(0,0,0,0.12)] w-full max-w-[560px]'>
        <p className='text-gray-800 text-[28px] lg:text-[32px] font-poppins font-bold mb-2'>
          Create a Family BookFund
        </p>
        <p className='text-leading-heading font-poppins text-sm lg:text-base mb-6'>
          Raise book money for your kids. Family and friends can give to each child, and they
          spend it at the Bookworm Central Book Fair or the Online Bookstore.
        </p>

        <div className='flex flex-col gap-4 mb-4'>
          <div className='grid grid-cols-1 lg:grid-cols-2 gap-4'>
            <MyInput
              forId='yourName'
              type='text'
              name='name'
              placeholder='Ana Reyes'
              value={formData.name}
              onChange={handleChange}
              label={<>Your name<span className="text-red-500">*</span></>}
              labelStyle='font-semibold'
            />
            <MyInput
              forId='email'
              type='email'
              name='email'
              placeholder='ana.reyes@email.com'
              value={formData.email}
              onChange={handleChange}
              label={<>Email<span className="text-red-500">*</span></>}
              labelStyle='font-semibold'
            />
          </div>
          <div className='grid grid-cols-1 lg:grid-cols-2 gap-4'>
            <MyInput
              forId='password'
              type='password'
              name='password'
              placeholder='••••••••'
              value={formData.password}
              onChange={handleChange}
              label={<>Password<span className="text-red-500">*</span></>}
              labelStyle='font-semibold'
            />
            <MyInput
              forId='confirmPassword'
              type='password'
              name='confirmPassword'
              placeholder='••••••••'
              value={formData.confirmPassword}
              onChange={handleChange}
              label={<>Confirm Password<span className="text-red-500">*</span></>}
              labelStyle='font-semibold'
            />
          </div>
          <MyInput
            forId='familyName'
            type='text'
            name='familyName'
            placeholder='The Reyes Family'
            value={formData.familyName}
            onChange={handleChange}
            label={<>Family name (shown to donors)<span className="text-red-500">*</span></>}
            labelStyle='font-semibold'
          />
        </div>

        <div className='border-t border-gray-200 my-5' />

        <div className='mb-4'>
          <p className='font-poppins font-bold text-base text-black mb-3'>
            Your children<span className="text-red-500">  *</span>
          </p>
          <p className='font-poppins font-semibold text-sm text-black mb-2'>
            Child&apos;s first name
          </p>

          {/* Fixed height + scroll after ~4 children */}
          <div className='max-h-[220px] overflow-y-auto pr-1 flex flex-col gap-3'>
            {children.map((child, index) => (
              <div key={index} className='flex items-center gap-2'>
                <div className='flex-1'>
                  <MyInput
                    forId={`child-${index}`}
                    type='text'
                    name={`child-${index}`}
                    placeholder={index === 0 ? 'Mateo' : ''}
                    value={child.firstName}
                    onChange={(e) => handleChildChange(index, e.target.value)}
                    inputStyle='w-full'
                  />
                </div>
                {children.length > 1 && (
                  <button
                    type='button'
                    onClick={() => removeChild(index)}
                    className='text-gray-400 hover:text-gray-700 p-1 shrink-0'
                    aria-label='Remove child'
                  >
                    <X size={18} />
                  </button>
                )}
              </div>
            ))}
          </div>

          <button
            type='button'
            onClick={addChild}
            className='text-primary-color font-poppins font-semibold text-sm mt-3 hover:underline'
          >
            + Add another child
          </button>
        </div>

        <div className='mb-6'>
          <p className='font-poppins font-semibold text-base text-black mb-1'>
            Message to donors <span className='font-normal text-gray-500'>(optional)</span>
          </p>
          <MyTextArea
            name='message'
            placeholder='Help our kids pick out books they love at their book fair!'
            value={formData.message}
            onChange={handleChange}
            style='border border-solid border-gray-300 rounded-md text-gray-500 font-inter font-normal text-base px-4 py-3 min-h-[80px] bg-white w-full'
          />
        </div>

        <MyButton
          variant='primary'
          text='Create BookFund'
          onClick={handleSubmit}
          style='w-full'
        />

        <p className='text-center text-sm text-gray-500 mt-4 font-poppins'>
          Already have an account?{' '}
          <button
            type='button'
            onClick={() => navigate('/log-in')}
            className='text-primary-color font-semibold hover:underline'
          >
            Log in
          </button>
        </p>
      </div>
    </div>
  )
}

export default FamilyCreateBookFund