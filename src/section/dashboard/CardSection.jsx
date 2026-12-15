import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Progress } from "@/components/ui/progress"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { server } from '@/constatnts/config'
import useDailogBox from '@/store/useDailogBox'
import axios from 'axios'
import { format } from 'date-fns'
import { ArrowUpDown, Download } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import * as XLSX from "xlsx"
import MyButton from '../../components/common/MyButton'
import MySwitch from '../../components/common/MySwitch'
import toast from "react-hot-toast"


const CardSection = ({ totalRaised, totalDonors, campaigns = [], selectedCampaign }) => {

    const [balance, setBalance] = useState(0);
    const [sortedData, setSortedData] = useState()
    const [checked, setChecked] = useState(false);
    const [openDialog, setOpenDialog] = useState(false);
    const [sortOrder, setSortOrder] = useState("asc");
    const [campStatus, setampStatus] = useState("")
    const navigate = useNavigate();
    const user = useSelector((state) => state.auth.user);

    const handleSort = () => {
        setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    };

    const { setGlobalDailogBoxOpenValue } = useDailogBox()

    useEffect(() => {
        setGlobalDailogBoxOpenValue(openDialog);
    }, [openDialog, setOpenDialog]);

    useEffect(() => {
        const fetchData = async () => {
            if (!selectedCampaign?.campaign_id) return;
            try {
                const res = await axios.get(`${server}api/v1/don/get-donation/${selectedCampaign?.campaign_id}`, { withCredentials: true });
                setSortedData(res.data.donation);
                setampStatus(res.data?.campStatus);
            } catch (error) {
                console.log(error.response);
            }
        }
        fetchData()
    }, [selectedCampaign]);

    // Open the transaction history dialog
    const fetchDonation = async () => {
        try {
            const res = await axios.get(
                `${server}api/v1/transaction-history/gift-card-transactions/${selectedCampaign?.campaign_id}`,
                { withCredentials: true }
            );
            setSortedData(res.data.transactions || []);
            setBalance(Number(res.data.balance || 0));
            setOpenDialog(true);
        } catch (error) {
            console.log(error.response);
            toast(error.response?.data?.message || "Unable to load transaction history");
        }
    };

    // Load transactions + balance without opening the dialog
    const loadTransactions = async () => {
        try {
            const res = await axios.get(
                `${server}api/v1/transaction-history/gift-card-transactions/${selectedCampaign?.campaign_id}`,
                { withCredentials: true }
            );
            setSortedData(res.data.transactions || []);
            setBalance(Number(res.data.balance || 0));
        } catch (error) {
            console.log(error.response);
            toast(error.response?.data?.message || "Unable to load transaction history");
        }
    };

    useEffect(() => {
        if (selectedCampaign?.campaign_id) {
            loadTransactions();
        }
    }, [selectedCampaign?.campaign_id]);

    const isWholeSchool = user?.role === "school";
    const currentGoal = selectedCampaign?.goal_amount;
    const currentTitle = isWholeSchool ? selectedCampaign?.campaign_name : user?.fund_name;
    const currentDescription = isWholeSchool ? selectedCampaign?.description : user?.message;
    const percentage = currentGoal > 0 ? (totalRaised / currentGoal) * 100 : 0;

    const handleRedeem = async () => {
        try {
            const idempotencyKey = crypto.randomUUID();
            const res = await axios.post(
                `${server}api/v1/red/create-redemption`,
                { campaignId: selectedCampaign?.campaign_id },
                {
                    withCredentials: true,
                    headers: {
                        "idempotency-key": idempotencyKey
                    }
                }
            );
            if (res.data.success) {
                navigate(`/e-gift-card/${res.data.redemptionId}`);
            }
        } catch (error) {
            console.log(error.response);
            toast(error.response?.data?.message || "Unable to redeem eGift Card");
        }
    };

    const handleExportExcel = () => {
        try {
            if (!sortedData || sortedData.length === 0) {
                toast.error("No transaction data available to export");
                return;
            }

            const rows = sortedData.map((item) => ({
                Date: item?.date ? format(new Date(item.date), "MMM-dd-yyyy") : "-",
                Item: item?.item || "-",
                Status: item?.status || "-",
                Amount: Number(item?.amount || 0),
                Balance: Number(item?.balance || 0),
            }));

            const worksheet = XLSX.utils.json_to_sheet(rows);
            worksheet["!cols"] = [
                { wch: 18 },
                { wch: 25 },
                { wch: 15 },
                { wch: 15 },
                { wch: 15 },
            ];

            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, "Transaction History");
            XLSX.writeFile(workbook, `Gift_Card_Transactions_${selectedCampaign?.campaign_id}.xlsx`);
            toast.success("Excel file exported successfully");
        } catch (error) {
            console.error("Excel Export Error:", error);
            toast.error("Unable to export Excel file");
        }
    };

    useEffect(() => {
        setChecked(campStatus === "completed");
    }, [campStatus]);

    return (
        <div className='grid grid-cols-1 lg:grid-cols-3 gap-6 mb-[26px]'>
            <div className='bg-outline-border rounded-[20px] pt-9 pl-[38px] pr-[42px] pb-[54px] shadow-[0_4px_4px_0_rgba(0,0,0,0.25)]'>
                <p className='text-xl font-poppins font-medium mb-[13px] text-white'>$ Total Raised</p>
                <p className='text-[50px] font-poppins font-bold mb-[22px] text-white'>${totalRaised}</p>
                <p className='text-[15px] font-poppins font-light mb-[11px] text-white'>{percentage.toFixed(1)}% of ${currentGoal || 0} GOAL</p>
                <Progress
                    value={percentage}
                    className="bg-soft-lavender h-2 rounded-full overflow-hidden [&>div]:bg-white"
                />
            </div>

            <div className='bg-white rounded-[20px] pt-9 pl-[38px] pr-[42px] pb-[54px] shadow-[0_4px_4px_0_rgba(0,0,0,0.25)]'>
                <p className='text-xl font-poppins font-medium mb-[13px] text-black'>Number of Donors</p>
                <p className='text-[50px] font-poppins font-bold mb-[22px] text-black'>{totalDonors}</p>
                <p className='text-[15px] font-poppins font-light mb-[11px] text-black'>Community members</p>
            </div>

            <div className='bg-white rounded-[20px] pt-9 pl-[38px] pr-[42px] pb-[54px] shadow-[0_4px_4px_0_rgba(0,0,0,0.25)]'>
                <div className='flex items-start justify-between mb-[9px] hidden'>
                    <p className='text-xl font-poppins font-medium text-black'>Status</p>
                    <div className='flex flex-col gap-[7px] items-end justify-end hid'>
                        <MySwitch setChecked={setChecked} checked={checked} campId={selectedCampaign?.campaign_id} campStatus={campStatus} />
                        <span className={`text-xs font-medium ${checked ? "text-green-600" : "text-yellow-500"}`}></span>
                    </div>
                </div>
                <div className='flex items-center justify-between mb-[22px]'>
                    <p className='text-xl font-poppins font-medium text-black'>Current Balance</p>
                    <p className='font-poppins text-[15px] font-bold text-bright-green'>${balance.toFixed(2)}</p>
                </div>

                <p onClick={() => fetchDonation()} className='text-[15px] font-poppins text-electric-blue underline hover:cursor-pointer mb-[17px]'>Click to view transaction history</p>

                <MyButton variant="outline" text="Click Here to Redeem Funds" style="w-full" onClick={handleRedeem} disabled={checked} />
            </div>

            <Dialog open={openDialog} onOpenChange={setOpenDialog}>
                <DialogContent className="p-0 border-0 lg:min-w-[800px] w-full rounded-[20px] overflow-auto bg-card-border shadow-[0_4px_4px_0_rgba(0,0,0,0.25)] [&>button]:hidden z-100">
                    <div className="w-full">
                        <DialogHeader>
                            <DialogTitle className="flex flex-row items-center justify-between gap-4 pt-[21px] pb-[18px] pr-[30px] pl-[38px] bg-outline-border border-b-[0.5px] border-solid border-b-black text-[20px] font-semibold font-poppins text-white">
                                <span>Transaction History</span>
                                <button
                                    onClick={handleExportExcel}
                                    disabled={!sortedData?.length}
                                    className="flex items-center gap-2 bg-white text-black px-4 py-2 rounded-lg text-sm font-semibold hover:bg-gray-100 disabled:opacity-50"
                                >
                                    <Download size={17} />
                                    Export Excel
                                </button>
                            </DialogTitle>
                        </DialogHeader>

                        <div className="p-6">
                            <div className="max-h-[300px] overflow-y-auto rounded-md">
                                <Table>
                                    <TableHeader className="sticky top-0 z-10 bg-card-border">
                                        <TableRow className="!border-b-0">
                                            <TableHead className="sticky top-0 z-10 bg-card-border text-black font-bold text-[15px] font-poppins">
                                                Date
                                                <div className="flex items-center gap-2"></div>
                                            </TableHead>
                                            <TableHead className="sticky top-0 z-10 bg-card-border text-black font-bold text-[15px] font-poppins">
                                                Name
                                                <div className="flex items-center gap-2"></div>
                                            </TableHead>
                                            <TableHead className="sticky top-0 z-10 bg-card-border text-black font-bold text-[15px] font-poppins">
                                                Item
                                                <div className="flex items-center gap-2"></div>
                                            </TableHead>
                                            <TableHead className="sticky top-0 z-10 bg-card-border text-black font-bold text-[15px] font-poppins">
                                                Status
                                                <div className="flex items-center gap-2"></div>
                                            </TableHead>
                                            <TableHead className="sticky top-0 z-10 bg-card-border text-black font-bold text-[15px] font-poppins">
                                                <button onClick={handleSort} className="flex items-center gap-2">
                                                    Amount
                                                    <ArrowUpDown className="h-4 w-4 text-gray-500" />
                                                </button>
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {sortedData?.map((item) => {
                                            const amount = Number(item?.amount || 0);
                                            const isNegative = amount < 0;

                                            return (
                                                <TableRow key={item.id} className="border-b-0 hover:bg-transparent">
                                                    <TableCell className="py-6">
                                                        <p className="text-black text-[15px] font-poppins">
                                                            {item?.date ? format(new Date(item.date), "MMM-dd-yyyy") : "-"}
                                                        </p>
                                                    </TableCell>
                                                    <TableCell className="text-black text-[15px] font-poppins font-bold">
                                                        {item?.donorName || "-"}
                                                    </TableCell>
                                                    <TableCell className="text-black text-[15px] font-poppins font-bold">
                                                        {item?.status === "ACTIVATE"
                                                            ? "Donation"
                                                            : item?.status === "REDEEM"
                                                                ? "Gift Card Redemption"
                                                                : item?.item || "-"}
                                                    </TableCell>
                                                    <TableCell className="text-black text-[15px] font-poppins font-bold">
                                                        {item?.status ? item.status.charAt(0).toUpperCase() + item.status.slice(1) : "-"}
                                                    </TableCell>
                                                    <TableCell className={`text-[15px] font-poppins font-bold ${isNegative ? "text-red-500" : "text-bright-green"}`}>
                                                        {isNegative ? "-" : "+"}${Math.abs(amount).toFixed(2)}
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        })}
                                    </TableBody>
                                </Table>
                            </div>
                        </div>
                        <div className='flex items-center justify-between px-8 pb-4 border-t border-solid border-black'>
                            <p className='font-poppins text-[15px] font-bold text-black'>Balance</p>
                            <p className='text-xl font-poppins font-extrabold text-bright-green'>${balance.toFixed(2)}</p>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    )
}

export default CardSection
