import MyButton from '@/components/common/MyButton'
import useFamilyFundStore from '@/store/useFamilyFundStore'
import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import { ArrowBigLeft, X } from 'lucide-react'

const GRADE_OPTIONS = [
  'Pre-K', 'K', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th', '11th', '12th',
]

const FamilyEditCampaign = () => {
  const navigate = useNavigate()
  const { campaign, organizer, updateCampaign } = useFamilyFundStore()

  const [campaignName, setCampaignName] = useState('')
  const [message, setMessage] = useState('')
  const [children, setChildren] = useState([{ firstName: '', grade: '' }])

  // Delete confirmation dialog state
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [childToDeleteIndex, setChildToDeleteIndex] = useState(null)

  useEffect(() => {
    if (campaign) {
      setCampaignName(campaign.name || '')
      setMessage(campaign.message || '')
      setChildren(
        (campaign.children || []).map((c) => ({
          id: c.id,
          firstName: c.firstName || '',
          grade: c.grade || '',
          balance: c.balance || 0,
          color: c.color,
        }))
      )
    }
  }, [campaign])

  if (!campaign || !organizer) {
    return (
      <div className='container mx-auto px-2 lg:px-4 py-16 flex flex-col items-center gap-4'>
        <p className='text-gray-800 font-poppins text-xl'>No family campaign found.</p>
        <MyButton
          variant='primary'
          text='Create a Family BookFund'
          onClick={() => navigate('/create-family-bookfund')}
        />
      </div>
    )
  }

  const handleChildName = (index, value) => {
    setChildren((prev) => {
      const next = [...prev]
      next[index] = { ...next[index], firstName: value }
      return next
    })
  }

  const handleChildGrade = (index, value) => {
    setChildren((prev) => {
      const next = [...prev]
      next[index] = { ...next[index], grade: value }
      return next
    })
  }

  const addChild = () => {
    setChildren((prev) => [...prev, { firstName: '', grade: '' }])
  }

  // Open confirmation dialog instead of removing directly
  const openDeleteConfirm = (index) => {
    if (children.length <= 1) return
    setChildToDeleteIndex(index)
    setShowDeleteConfirm(true)
  }

  const closeDeleteConfirm = () => {
    setShowDeleteConfirm(false)
    setChildToDeleteIndex(null)
  }

  const confirmRemoveChild = () => {
    if (childToDeleteIndex === null) return
    setChildren((prev) => prev.filter((_, i) => i !== childToDeleteIndex))
    closeDeleteConfirm()
  }

  const handleSave = () => {
    if (!campaignName.trim()) return toast.error('Please enter a campaign name')
    const validChildren = children.filter((c) => c.firstName?.trim())
    if (validChildren.length === 0) return toast.error('Please add at least one child')

    const colors = ['#00B94A', '#F44336', '#FF9800', '#2196F3', '#9C27B0', '#00BCD4']
    const updatedChildren = validChildren.map((c, i) => ({
      id: c.id || `child-${Date.now()}-${i}`,
      firstName: c.firstName.trim(),
      grade: c.grade || '',
      balance: c.balance || 0,
      color: c.color || colors[i % colors.length],
    }))

    updateCampaign({
      name: campaignName.trim(),
      message: message.trim(),
      children: updatedChildren,
    })

    toast.success('Campaign updated!')
    navigate('/family-dashboard')
  }

  const childNameToDelete =
    childToDeleteIndex !== null && children[childToDeleteIndex]
      ? children[childToDeleteIndex].firstName?.trim() || 'this child'
      : 'this child'

  return (
    <div className='w-full'>
      <div className='container mx-auto px-2 lg:px-4 pt-2'>
        <p
          onClick={() => navigate('/family-dashboard')}
          className='group flex items-center gap-2 cursor-pointer w-fit font-poppins font-semibold text-[13px] transition-all duration-300 ease-in-out active:translate-y-0.5 relative z-50'
        >
          <span className='bg-primary-color group-hover:bg-primary-color-dark rounded-full p-2 flex items-center justify-center transition-all duration-300 ease-in-out'>
            <ArrowBigLeft color='#FFF' fill='#FFF' size={20} />
          </span>
          <span className='text-purple-purple-500 group-hover:text-primary-color-dark transition-all duration-300 ease-in-out'>
            Back
          </span>
        </p>
      </div>
      <div className='flex items-center justify-center my-6 lg:my-11 container mx-auto px-2 lg:px-4'>
        <div className='border border-solid rounded-[20px] border-gray-200 pt-[24px] px-[24px] lg:px-[40px] pb-[32px] bg-white shadow-[0_12px_40px_rgba(0,0,0,0.10)] w-full max-w-[460px]'>
          <p className='text-gray-800 text-[22px] font-poppins font-bold mb-6'>
            Edit Your Campaign
          </p>

          {/* Campaign name */}
          <div className='mb-5'>
            <label className='font-poppins font-semibold text-sm text-black mb-1.5 block'>
              Campaign name <span className="text-red-500">*</span>
            </label>
            <input
              type='text'
              value={campaignName}
              onChange={(e) => setCampaignName(e.target.value)}
              placeholder='The Reyes Family BookFund'
              className='w-full border border-solid border-gray-300 rounded-md outline-none ring-0 focus:ring-0 text-gray-700 font-inter text-base px-4 py-3 bg-white'
            />
          </div>

          {/* Children */}
          <div className='mb-5'>
            <p className='font-poppins font-bold text-base text-black mb-3'>Your children <span className="text-red-500">*</span></p>
            <div className='grid grid-cols-[1fr_90px_24px] gap-2 mb-1.5'>
              <p className='font-poppins font-semibold text-xs text-gray-500'>Child&apos;s first name</p>
              <p className='font-poppins font-semibold text-xs text-gray-500'>Grade</p>
              <span />
            </div>
            <div className='flex flex-col gap-2.5'>
              {children.map((child, index) => (
                <div key={index} className='grid grid-cols-[1fr_90px_24px] gap-2 items-center'>
                  <input
                    type='text'
                    value={child.firstName}
                    onChange={(e) => handleChildName(index, e.target.value)}
                    placeholder='First name'
                    className='border border-solid border-gray-300 rounded-md outline-none text-gray-700 font-inter text-sm px-3 py-2.5 bg-white w-full'
                  />
                  <select
                    value={child.grade}
                    onChange={(e) => handleChildGrade(index, e.target.value)}
                    className='border border-solid border-gray-300 rounded-md outline-none text-gray-700 font-inter text-sm px-2 py-2.5 bg-white w-full'
                  >
                    <option value=''>Grade</option>
                    {GRADE_OPTIONS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                  <button
                    type='button'
                    onClick={() => openDeleteConfirm(index)}
                    className='text-gray-400 hover:text-gray-700 flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed'
                    aria-label='Remove child'
                    disabled={children.length <= 1}
                  >
                    <X size={16} />
                  </button>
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

          {/* Message */}
          <div className='mb-6'>
            <p className='font-poppins font-semibold text-sm text-black mb-1.5'>
              Message to donors <span className='font-normal text-gray-500'>(optional)</span>
            </p>
            <textarea
              name='message'
              placeholder='Help our kids pick out books they love at their book fair!'
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={3}
              className='border border-solid border-gray-300 rounded-md text-gray-600 font-inter font-normal text-sm px-4 py-3 bg-white w-full resize-none outline-none'
            />
          </div>

          {/* Actions */}
          <div className='flex gap-3'>
            <button
              type='button'
              onClick={() => navigate('/family-dashboard')}
              className='flex-1 border border-gray-300 rounded-md py-2.5 font-poppins font-semibold text-sm text-gray-700 bg-white hover:bg-gray-50 transition'
            >
              Cancel
            </button>
            <button
              type='button'
              onClick={handleSave}
              className='flex-1 rounded-md py-2.5 font-poppins font-semibold text-sm text-white bg-primary-color hover:bg-primary-color-dark transition'
            >
              Save
            </button>
          </div>
        </div>
      </div>

      {/* Delete confirmation dialog */}
      {showDeleteConfirm && (
        <div
          className='fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40'
          onClick={closeDeleteConfirm}
        >
          <div
            className='bg-white rounded-[20px] border border-gray-200 shadow-[0_12px_40px_rgba(0,0,0,0.15)] w-full max-w-[360px] pt-6 px-6 pb-6'
            onClick={(e) => e.stopPropagation()}
          >
            <p className='text-gray-800 text-lg font-poppins font-bold mb-2'>
              Remove child?
            </p>
            <p className='text-gray-600 font-inter text-sm mb-6 leading-relaxed'>
              Are you sure you want to remove{' '}
              <span className='font-semibold text-gray-800'>
                {childNameToDelete}
              </span>
              ? This will only take effect after you save the campaign.
            </p>
            <div className='flex gap-3'>
              <button
                type='button'
                onClick={closeDeleteConfirm}
                className='flex-1 border border-gray-300 rounded-md py-2.5 font-poppins font-semibold text-sm text-gray-700 bg-white hover:bg-gray-50 transition'
              >
                Cancel
              </button>
              <button
                type='button'
                onClick={confirmRemoveChild}
                className='flex-1 rounded-md py-2.5 font-poppins font-semibold text-sm text-white bg-red-500 hover:bg-red-600 transition'
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default FamilyEditCampaign