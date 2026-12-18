import React, { useEffect, useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { X } from 'lucide-react'
import toast from 'react-hot-toast'
import useFamilyFundStore from '@/store/useFamilyFundStore'

const FamilyThankYouDialog = ({ open, onOpenChange, donation, childName }) => {
  const markThankYouSent = useFamilyFundStore((s) => s.markThankYouSent)

  const [to, setTo] = useState('')
  const [forChild, setForChild] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!donation) return
    const emailPart = donation.donorEmail ? ` (${donation.donorEmail})` : ''
    setTo(`${donation.donor || ''}${emailPart}`)
    setForChild(childName || '')
    setMessage(
      `Thank you, ${donation.donor?.split(' ')[0] || 'friend'}! I'm going to look for a new series at my book fair. Love, ${childName || ''}`
    )
  }, [donation, childName])

  const handleSend = () => {
    if (!donation?.id) return

    if (!to.trim()) {
      toast.error('Please enter who this note is to')
      return
    }
    if (!forChild.trim()) {
      toast.error('Please enter who this note is for')
      return
    }
    if (!message.trim()) {
      toast.error('Please enter a message')
      return
    }

    markThankYouSent(donation.id)
    toast.success('Thank you note sent!')
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="max-w-[440px] rounded-[20px] p-6 lg:p-8 bg-white border-0 shadow-xl"
      >
        <DialogHeader className="relative mb-4">
          <DialogTitle className="text-[22px] font-poppins font-bold text-gray-800 text-left">
            Send a Thank You Note
          </DialogTitle>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="absolute right-0 top-0 text-gray-400 hover:text-gray-700"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div>
            <label className="font-poppins font-semibold text-sm text-black mb-1.5 block">
              To
            </label>
            <input
              type="text"
              value={to}
               disabled
              onChange={(e) => setTo(e.target.value)}
              className="w-full border border-solid border-gray-300 rounded-md outline-none text-gray-700 font-inter text-base px-4 py-3 bg-white"
            />
          </div>

          <div>
            <label className="font-poppins font-semibold text-sm text-black mb-1.5 block">
              For
            </label>
            <input
              type="text"
              value={forChild}
               disabled
              onChange={(e) => setForChild(e.target.value)}
              className="w-full border border-solid border-gray-300 rounded-md outline-none text-gray-700 font-inter text-base px-4 py-3 bg-white"
            />
          </div>

          <div>
            <label className="font-poppins font-semibold text-sm text-black mb-1.5 block">
              Message
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
              className="w-full border border-solid border-gray-300 rounded-md outline-none text-gray-700 font-inter text-base px-4 py-3 bg-white resize-none"
            />
          </div>

          <div className="flex gap-3 mt-2">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="flex-1 border border-primary-color/40 text-primary-color rounded-md py-2.5 font-poppins font-semibold text-sm bg-white hover:bg-primary-light/40 transition"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSend}
              className="flex-1 rounded-md py-2.5 font-poppins font-semibold text-sm text-white bg-primary-color hover:bg-primary-color-dark transition"
            >
              Send Note
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default FamilyThankYouDialog
