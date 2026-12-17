import React from 'react'
import Barcode from 'react-barcode'
import { Gift } from 'lucide-react'
import MyButton from '@/components/common/MyButton'
import useFamilyFundStore from '@/store/useFamilyFundStore'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

/**
 * Family eGift card page — same visual design as the existing EGiftCard page,
 * but driven by the family Zustand store (does not modify the teacher flow component).
 */
const FamilyEGiftCard = () => {
  const navigate = useNavigate()
  const lastEGiftCard = useFamilyFundStore((s) => s.lastEGiftCard)

  const redeemCode = lastEGiftCard?.code || 'BKF-XXXX'

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(redeemCode)
      toast.success('Code copied!')
    } catch {
      toast.error('Failed to copy code')
    }
  }

  return (
    <div className="w-full">
            <div className="container mx-auto px-2 lg:px-4 my-6">
        <div className="border-[0.5px] border-solid border-black px-[71px] pt-[29px] pl-[15px] lg:pl-[30px] pr-4 lg:pr-8 pb-[56px] rounded-[20px] w-fit mx-auto bg-card-border flex flex-col items-center justify-center shadow-[0_4px_4px_0_rgba(0,0,0,0.25)] w-full lg:max-w-[500px]">
          <div className="flex justify-center mb-[19px]">
            <Gift className="h-12 w-12 text-violet-600" />
          </div>

          <h1 className="text-center text-[32px] font-poppins font-bold text-black mb-[12px]">
            Funds Issued!
          </h1>

          {lastEGiftCard && (
            <p className="text-center text-[14px] text-gray-600 font-poppins mb-[16px]">
              {lastEGiftCard.familyName} · {lastEGiftCard.childName}
              {lastEGiftCard.amount > 0 ? ` · $${lastEGiftCard.amount}` : ''}
            </p>
          )}

          <p className="mx-auto text-center text-[15px] text-black font-poppins max-w-[400px] mb-[33px]">
            Your funds have been successfully converted. Use the code below at your Bookworm
            Central fair.
          </p>

          <div className="rounded-[28px] border border-black [border-width:0.5px] bg-white shadow-sm pt-[13px] px-8 pb-[20px] mb-10">
            <p className="text-center text-[15px] font-medium font-poppins text-black">
              Redemption Code
            </p>

            <div className="flex justify-center overflow-hidden">
              <Barcode
                value={redeemCode}
                format="CODE128"
                width={typeof window !== 'undefined' && window.innerWidth < 400 ? 1 : 1.5}
                height={90}
                displayValue={false}
                background="transparent"
                lineColor="#111827"
                margin={0}
              />
            </div>

            <h2 className="text-center text-[25px] font-bold font-poppins tracking-wide text-black">
              {redeemCode}
            </h2>
          </div>

          <div className="flex flex-col gap-4 lg:flex-row items-center justify-center w-full lg:w-fit">
            <MyButton
              variant="primary"
              text="Copy Code"
              style="w-full flex-1"
              onClick={handleCopyCode}
            />
            <MyButton
              variant="secondary"
              text="Back to Dashboard"
              onClick={() => navigate('/family-dashboard')}
              style="w-full flex-1"
            />
          </div>
        </div>
      </div>
    </div>
  )
}

export default FamilyEGiftCard
