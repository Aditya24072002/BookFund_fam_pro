import MyButton from '@/components/common/MyButton'
import MyInput from '@/components/common/MyInput'
import useFamilyFundStore from '@/store/useFamilyFundStore'
import { ArrowBigLeft } from 'lucide-react'
import React, { useState } from 'react'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'

const PRESET_AMOUNTS = [10, 25, 50, 100]

const isValidEmail = (email) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim())

/** Allow only non-negative amount typing; normalize to 2 decimals on blur */
const sanitizeAmountInput = (raw) => {
    let v = String(raw || "");

  // Prevent 0 as the first digit
  if (v.startsWith("0")) {
    v = v.slice(1);
  }

  // Remove minus and non-numeric characters except one decimal point
  v = v.replace(/-/g, "");
  v = v.replace(/[^\d.]/g, "");

  const parts = v.split(".");
  if (parts.length > 2) {
    v = parts[0] + "." + parts.slice(1).join("");
  }

  // Prevent 0 as the first digit
  if (v.startsWith("0") && v.length > 1 && v[1] !== ".") {
    v = v.replace(/^0+/, "");
  }

  // Limit to 2 decimal places while typing
  const [whole, frac] = v.split(".");
  if (frac !== undefined) {
    v = `${whole}.${frac.slice(0, 2)}`;
  }

  return v;
};

const toTwoDecimals = (raw) => {
  if (raw === '' || raw === null || raw === undefined) return ''
  const n = Number(raw)
  if (Number.isNaN(n) || n < 0) return ''
  return n.toFixed(2)
}

const FamilyViewCampaign = () => {
  const navigate = useNavigate()
  const { organizer, campaign, addDonation } = useFamilyFundStore()

  const [selectedChildId, setSelectedChildId] = useState(
    campaign?.children?.[campaign.children.length - 1]?.id || campaign?.children?.[0]?.id || null
  )
  const [amount, setAmount] = useState(50)
  const [customAmount, setCustomAmount] = useState('')
  const [donorName, setDonorName] = useState('')
  const [donorEmail, setDonorEmail] = useState('')
  const [message, setMessage] = useState('')
  const [cardNumber, setCardNumber] = useState('')
  const [expiry, setExpiry] = useState('')
  const [cvv, setCvv] = useState('')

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

  const selectedChild = campaign.children?.find((c) => c.id === selectedChildId)
  const effectiveAmount = customAmount !== '' ? Number(customAmount) : amount

  const handleCardNumberChange = (e) => {
    // digits only, max 16
    const digits = e.target.value.replace(/\D/g, '').slice(0, 16)
    setCardNumber(digits)
  }

  const handleExpiryChange = (e) => {
    // MM/YY format
    let v = e.target.value.replace(/[^\d]/g, '')
    if (v.length > 2 && !v.includes('/')) {
      v = v.slice(0, 2) + '/' + v.slice(2)
    }
    v = v.slice(0, 5)
    setExpiry(v)
  }

  const handleCvvChange = (e) => {
    // 3–4 digits
    const digits = e.target.value.replace(/\D/g, '').slice(0, 4)
    setCvv(digits)
  }

  const handleCustomAmountChange = (e) => {
    setCustomAmount(sanitizeAmountInput(e.target.value))
  }

  const handleCustomAmountBlur = () => {
    if (customAmount === '') return
    setCustomAmount(toTwoDecimals(customAmount))
  }

  const handleDonate = () => {
    if (!selectedChildId) return toast.error('Please select a child to support')

    const finalAmount =
      customAmount !== '' ? Number(toTwoDecimals(customAmount) || 0) : Number(amount)

    if (!finalAmount || finalAmount <= 0) {
      return toast.error('Please enter a valid amount')
    }
    if (!donorName.trim()) return toast.error('Please enter your name')
    if (!donorEmail.trim()) return toast.error('Please enter your email')
    if (!isValidEmail(donorEmail)) {
      return toast.error('Please enter a valid email (example@domain.com)')
    }

    // Card validation
    if (!cardNumber || cardNumber.length < 13 || cardNumber.length > 16) {
      return toast.error('Please enter a valid card number (13–16 digits)')
    }
    if (!/^\d{2}\/\d{2}$/.test(expiry)) {
      return toast.error('Please enter expiry as MM/YY')
    }
    const [mm] = expiry.split('/').map(Number)
    if (mm < 1 || mm > 12) {
      return toast.error('Please enter a valid expiry month (01–12)')
    }
    if (!cvv || cvv.length < 3) {
      return toast.error('Please enter a valid CVV (3–4 digits)')
    }

    const normalizedAmount = Number(finalAmount.toFixed(2))

    addDonation({
      donor: donorName.trim(),
      donorEmail: donorEmail.trim(),
      childId: selectedChildId,
      amount: normalizedAmount,
      message: message.trim(),
    })

    // Reuse shared ThankForDonating page (teacher/school flow unchanged)
    navigate('/thank-you', {
      state: {
        familyFlow: true,
        donatedAmount: normalizedAmount,
        childName: selectedChild?.firstName,
        donorName: donorName.trim(),
        campaignName: campaign.name,
      },
    })
  }

  return (
    <div className='w-full'>
      <div className='container mx-auto px-2 lg:px-4 py-6 lg:py-10'>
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
      <div className='max-w-[900px] mx-auto grid grid-cols-1 lg:grid-cols-2 border border-gray-200 rounded-[20px] overflow-hidden shadow-[0_12px_40px_rgba(0,0,0,0.08)] bg-white'>
        {/* LEFT */}
        <div className='p-6 lg:p-8 bg-white'>
          <h1 className='text-gray-800 text-[22px] lg:text-[26px] font-poppins font-bold mb-1'>
            {campaign.name}
          </h1>
          <p className='text-sm text-leading-heading font-poppins mb-5'>
            Organized by {organizer.name}
          </p>

          {campaign.message && (
            <div className='bg-[#F3F0FF] rounded-xl p-4 mb-6'>
              <p className='text-xs font-poppins font-semibold text-gray-500 mb-1'>Message</p>
              <p className='text-sm font-poppins text-gray-700 leading-relaxed'>
                {campaign.message}
              </p>
            </div>
          )}

          <p className='font-poppins font-bold text-base text-gray-800 mb-3'>
            Who would you like to support?
          </p>
          <div className='flex flex-col gap-2.5'>
            {(campaign.children || []).map((child) => {
              const isSelected = selectedChildId === child.id
              return (
                <button
                  key={child.id}
                  type='button'
                  onClick={() => setSelectedChildId(child.id)}
                  className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl border transition text-left ${
                    isSelected
                      ? 'border-primary-color bg-[#F3F0FF]'
                      : 'border-gray-200 hover:border-gray-300 bg-white'
                  }`}
                >
                  <span
                    className='w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0'
                    style={{ backgroundColor: child.color || '#6D5DF6' }}
                  >
                    {child.firstName?.charAt(0)?.toUpperCase() || '?'}
                  </span>
                  <div className='flex-1 min-w-0'>
                    <p className='font-poppins font-semibold text-gray-800 text-sm'>
                      {child.firstName}
                    </p>
                    {child.grade && (
                      <p className='text-xs text-gray-500 font-poppins'>{child.grade} grade</p>
                    )}
                  </div>
                  <span
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                      isSelected ? 'border-primary-color' : 'border-gray-300'
                    }`}
                  >
                    {isSelected && (
                      <span className='w-2.5 h-2.5 rounded-full bg-primary-color' />
                    )}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* RIGHT – lavender panel */}
        <div className='p-6 lg:p-8 bg-[#F3F0FF]'>
          <h2 className='font-poppins font-bold text-lg text-gray-800 mb-4'>
            Donate to {selectedChild?.firstName || '…'}
          </h2>

          <div className='flex flex-wrap gap-2 mb-4'>
            {PRESET_AMOUNTS.map((amt) => {
              const active = !customAmount && amount === amt
              return (
                <button
                  key={amt}
                  type='button'
                  onClick={() => {
                    setAmount(amt)
                    setCustomAmount('')
                  }}
                  className={`min-w-[64px] px-4 py-2 rounded-md font-poppins font-semibold text-sm transition ${
                    active
                      ? 'bg-primary-color text-white shadow-sm'
                      : 'bg-white border border-gray-200 text-gray-700 hover:border-primary-color'
                  }`}
                >
                  ${amt}
                </button>
              )
            })}
          </div>

          <div className='mb-4'>
            <p className='font-poppins font-semibold text-sm text-black mb-1.5'>Other amount</p>
            <div className='relative'>
              <span className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-inter'>$</span>
              <input
                type='text'
                inputMode='decimal'
                placeholder='0.00'
                value={customAmount}
                onChange={handleCustomAmountChange}
                onBlur={handleCustomAmountBlur}
                className='w-full border border-solid border-gray-300 rounded-md outline-none ring-0 focus:ring-0 text-gray-700 font-inter text-base pl-7 pr-4 py-3 bg-white h-auto'
              />
            </div>
          </div>

          <div className='flex flex-col gap-3 mb-5'>
            <MyInput
              forId='donorName'
              type='text'
              name='donorName'
              placeholder='Lucy Reyes'
              value={donorName}
              onChange={(e) => setDonorName(e.target.value)}
              label={<>Your name<span className="text-red-500">*</span></>}
              labelStyle='font-semibold'
            />
            <MyInput
              forId='donorEmail'
              type='email'
              name='donorEmail'
              placeholder='lucy@email.com'
              value={donorEmail}
              onChange={(e) => setDonorEmail(e.target.value)}
              label={<>Email<span className="text-red-500">*</span></>}
              labelStyle='font-semibold'
            />
            <MyInput
              forId='donorMessage'
              type='text'
              name='message'
              placeholder='Find a great series!'
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              label={`Message for ${selectedChild?.firstName || 'child'} (optional)`}
              labelStyle='font-semibold'
            />
          </div>

          <div className='mb-5'>
            <p className='font-poppins font-bold text-sm text-gray-800 mb-0.5'>Checkout <span className="text-red-500">*</span></p>
            <p className='text-xs text-gray-500 font-poppins mb-3'>
              Confirm the details and enter your billing information.
            </p>
            <div className='flex flex-col gap-2'>
              <input
                type='text'
                inputMode='numeric'
                placeholder='Card number'
                value={cardNumber}
                onChange={handleCardNumberChange}
                className='w-full border border-solid border-gray-300 rounded-md outline-none text-gray-700 font-inter text-base px-4 py-3 bg-white'
              />
              <div className='grid grid-cols-2 gap-2'>
                <input
                  type='text'
                  inputMode='numeric'
                  placeholder='MM/YY'
                  value={expiry}
                  onChange={handleExpiryChange}
                  className='w-full border border-solid border-gray-300 rounded-md outline-none text-gray-700 font-inter text-base px-4 py-3 bg-white'
                />
                <input
                  type='text'
                  inputMode='numeric'
                  placeholder='CVV'
                  value={cvv}
                  onChange={handleCvvChange}
                  className='w-full border border-solid border-gray-300 rounded-md outline-none text-gray-700 font-inter text-base px-4 py-3 bg-white'
                />
              </div>
            </div>
          </div>

          <div className='flex flex-col gap-2.5'>
            <button
              type='button'
              onClick={handleDonate}
              className='w-full text-white bg-primary-color hover:bg-primary-color-dark font-poppins font-semibold text-base py-3 rounded-md transition shadow-sm'
            >
              Donate
            </button>
            <button
              type='button'
              onClick={() => navigate('/family-dashboard')}
              className='w-full text-white bg-soft-lavender hover:opacity-90 font-poppins font-semibold text-base py-3 rounded-md transition'
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
    </div>
  )
}

export default FamilyViewCampaign
