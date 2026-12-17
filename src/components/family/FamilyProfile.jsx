
import useFamilyFundStore from '@/store/useFamilyFundStore'
import { UserPen, UserRoundCog } from 'lucide-react'
import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MdLogout } from 'react-icons/md'

const FamilyProfile = () => {
  const navigate = useNavigate()
  const [showMenu, setShowMenu] = useState(false)
  const { organizer, clearFamilyFund } = useFamilyFundStore()

  if (!organizer) return null

  const handleLogout = () => {
    clearFamilyFund()
    localStorage.removeItem('family-fund-storage')
    navigate('/', { replace: true })
  }

  return (
    <div className="w-full sticky top-[35px] z-[10] bg-white">
      {/* Inner container keeps existing content alignment */}
      <div className="relative flex justify-end items-center py-2 container mx-auto px-2 lg:px-4">

        <div className="flex items-center gap-2.5">
          <div className="flex flex-col items-end">
            <p className="text-[15px] text-black font-poppins font-bold leading-tight">
              {(organizer.familyName || 'Family').toUpperCase()}
            </p>
            <p className="text-[12px] text-black font-poppins leading-tight">
              {organizer.name || ''}
            </p>
          </div>

          <div
            onClick={() => setShowMenu(!showMenu)}
            className="cursor-pointer active:scale-95 transition-transform duration-150"
          >
            <span className="bg-primary-color hover:bg-primary-color-dark rounded-full w-[46px] h-[46px] overflow-hidden flex items-center justify-center transition-colors duration-300">
              <UserRoundCog color="#FFF" size={30} />
            </span>
          </div>
        </div>

        <div
          className={`
            absolute top-15 right-2 lg:right-4
            bg-cloud-gray py-2 px-2 rounded-[8px] shadow-lg
            flex flex-col gap-1 min-w-[150px]
            transform-gpu transition-all duration-300
            ease-[cubic-bezier(0.22,1,0.36,1)]
            ${
              showMenu
                ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto'
                : 'opacity-0 -translate-y-3 scale-95 pointer-events-none'
            }
          `}
        >
          <div
            onClick={() => {
              setShowMenu(false)
              navigate('/family/edit-profile')
            }}
            className="flex items-center gap-2 cursor-pointer px-2 py-1.5 rounded-[8px] hover:bg-gray-200 transition-all duration-200 group"
          >
            <span className="bg-charcoal-gray group-hover:bg-gray-800 rounded-full p-2 flex items-center justify-center">
              <UserPen color="#FFF" size={16} />
            </span>
            <p className="text-charcoal-gray group-hover:text-gray-800 text-[11px] font-poppins font-medium">
              Edit Profile
            </p>
          </div>

          <div
            onClick={handleLogout}
            className="flex items-center gap-2 cursor-pointer px-2 py-1.5 rounded-[8px] hover:bg-gray-200 transition-all duration-200 group"
          >
            <div className="bg-red-500 text-white rounded-full p-2 group-hover:bg-red-600 transition active:scale-95">
              <MdLogout size={18} />
            </div>
            <p className="text-charcoal-gray group-hover:text-gray-800 text-[11px] font-poppins font-medium">
              Logout
            </p>
          </div>
        </div>

      </div>
    </div>
  )
}

export default FamilyProfile
