import MyButton from '@/components/common/MyButton'
import useFamilyFundStore from '@/store/useFamilyFundStore'
import React, { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ArrowBigLeft } from 'lucide-react'

const FamilyTransactions = () => {
  const navigate = useNavigate()
  const { organizer, campaign } = useFamilyFundStore()
  const [childFilter, setChildFilter] = useState('all')

  if (!campaign || !organizer) {
    return (
      <div className="container mx-auto px-2 lg:px-4 py-16 flex flex-col items-center gap-4">
        <p className="text-gray-800 font-poppins text-xl">No family campaign found.</p>
        <MyButton
          variant="primary"
          text="Create a Family BookFund"
          onClick={() => navigate('/create-family-bookfund')}
        />
      </div>
    )
  }

  const getChildName = (childId) =>
    campaign.children?.find((c) => c.id === childId)?.firstName || '—'

  const transactions = useMemo(() => {
    const list = campaign.transactions || []
    if (childFilter === 'all') return list
    return list.filter((t) => t.childId === childFilter)
  }, [campaign.transactions, childFilter])

  const downloadCsv = () => {
    const rows = [
      ['Date', 'Type', 'Name', 'Child', 'Amount', 'Note'],
      ...transactions.map((t) => [
        t.date,
        t.type,
        t.name,
        getChildName(t.childId),
        t.amount,
        t.note || '',
      ]),
    ]
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'family-transactions.csv'
    a.click()
    URL.revokeObjectURL(url)
    toast.success('CSV downloaded')
  }

  return (
    <div className="w-full min-h-full flex flex-col justify-start">
      <div className="container mx-auto px-2 lg:px-4 py-3 lg:py-3">
        <div className='container mx-auto   py-2'>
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

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
          <h1 className="text-gray-800 text-xl lg:text-2xl font-poppins font-bold">
            Transaction History
          </h1>
          <select
            value={childFilter}
            onChange={(e) => setChildFilter(e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-2 text-sm font-poppins bg-white text-gray-700 w-fit"
          >
            <option value="all">All children</option>
            {(campaign.children || []).map((c) => (
              <option key={c.id} value={c.id}>
                {c.firstName}
              </option>
            ))}
          </select>
        </div>

        <div className="bg-white border border-gray-200 rounded-[16px] overflow-hidden shadow-[0_4px_4px_0_rgba(0,0,0,0.06)]">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-poppins font-bold text-base text-gray-800">All Transactions</h2>
            <button
              type="button"
              onClick={downloadCsv}
              className="text-sm font-poppins text-primary-color hover:underline"
            >
              Download CSV
            </button>
          </div>

<div className="overflow-x-auto max-h-[500px] overflow-y-auto">
  <table className="w-full text-sm font-poppins">
    <thead className="sticky top-0 z-10">
      <tr className="bg-[#F5F4FB] text-left text-xs text-gray-500">
        <th className="px-5 py-2.5 font-medium">Date</th>
        <th className="px-3 py-2.5 font-medium">Type</th>
        <th className="px-3 py-2.5 font-medium">Name</th>
        <th className="px-3 py-2.5 font-medium">Child</th>
        <th className="px-3 py-2.5 font-medium">Amount</th>
        <th className="px-5 py-2.5 font-medium">Note</th>
      </tr>
    </thead>

    <tbody className="divide-y divide-gray-100">
      {transactions.length === 0 ? (
        <tr>
          <td
            colSpan={6}
            className="px-5 py-10 text-center text-gray-500 font-poppins text-sm"
          >
            No transactions yet.
          </td>
        </tr>
      ) : (
        transactions.map((t) => (
          <tr key={t.id}>
            <td className="px-5 py-3.5 text-gray-600 whitespace-nowrap">
              {t.date}
            </td>
            <td className="px-3 py-3.5 text-gray-800">{t.type}</td>
            <td className="px-3 py-3.5 text-gray-800">{t.name}</td>
            <td className="px-3 py-3.5 text-gray-800">
              {getChildName(t.childId)}
            </td>
            <td
              className={`px-3 py-3.5 font-semibold whitespace-nowrap ${
                Number(t.amount) > 0
                  ? 'text-emrald-green'
                  : 'text-gray-500'
              }`}
            >
              {Number(t.amount) > 0
                ? `$${Number(t.amount).toLocaleString()}`
                : '$0'}
            </td>
            <td className="px-5 py-3.5 text-gray-500 max-w-[200px] truncate">
              {t.note || '—'}
            </td>
          </tr>
        ))
      )}
    </tbody>
  </table>
</div>
        </div>
      </div>
    </div>
  )
}

export default FamilyTransactions
