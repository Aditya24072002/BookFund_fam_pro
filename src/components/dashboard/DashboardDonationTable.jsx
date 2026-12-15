"use client";

import { useEffect, useState } from "react";
import {
  ArrowUpDown,
  Download,
  Search,
  X,
} from "lucide-react";
import * as XLSX from "xlsx";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import MyTextArea from "../common/MyTextArea";
import MyInput from "../common/MyInput";
import MyButton from "../common/MyButton";
import useDailogBox from "@/store/useDailogBox";
import axios from "axios";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";
import { server } from "@/constatnts/config";

export default function DashboardDonationTable({ setTotalRaised, setTotalDonors, setFlag, selectedCampaign }) {

  const [fetchDonationRefresh, setFetchDonationRefresh] = useState(false);
  const [donation, setDonation] = useState([]);
  const [donorCount, setDonorCount] = useState();
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState("asc");
  const [thankSent, setThankSent] = useState({});
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [thanksData, setThanksData] = useState();
  useSelector((state) => state.auth);

  // Editable recipient in the thank-you dialog
  const [recipient, setRecipient] = useState({
    donorName: "",
    donorEmail: "",
  });

  const initialState = {
    donorName: "",
    donorMail: "",
    message: ""
  };

  const [formData, setFormData] = useState(initialState);
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSort = () => {
    setSortOrder(sortOrder === "asc" ? "desc" : "asc");
  };

  const filteredData = donation
    .filter((item) =>
      (item.donor_name || "Anonymous").toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) =>
      sortOrder === "asc"
        ? (a.amount || 0) - (b.amount || 0)
        : (b.amount || 0) - (a.amount || 0)
    );

  const { setGlobalDailogBoxOpenValue } = useDailogBox();

  useEffect(() => {
    setGlobalDailogBoxOpenValue(openDialog);
  }, [openDialog, setOpenDialog]);

  useEffect(() => {
    const fetchDonation = async () => {
      if (!selectedCampaign?.campaign_id) return;
      try {
        const res = await axios.get(`${server}api/v1/don/get-donation/${selectedCampaign?.campaign_id}`, { withCredentials: true });

        setDonation(Array.isArray(res.data.donation) ? res.data.donation : []);
        if (setTotalRaised) {
          setTotalRaised(res.data.totalRaised);
        }
        if (setTotalRaised) {
          setTotalDonors(res.data.totalDonors);
          setDonorCount(res.data.totalDonors);
        }
      } catch (error) {
        console.log(error.response);
      }
    };

    fetchDonation();
  }, [fetchDonationRefresh, selectedCampaign]);

  const sendThankHandle = async (id) => {
    try {
      const res = await axios.get(`${server}api/v1/don/find-donation/${id}`, { withCredentials: true });
      const rows = res.data.rows;

      setThanksData(rows);
      setRecipient({
        donorName: rows?.donor_name || "",
        donorEmail: rows?.donor_email || "",
      });
      setFormData({ ...initialState, message: "" });
      setSelectedItem(id);
      setOpenDialog(true);
    } catch (error) {
      console.log(error);
      toast.error("Unable to fetch donation details");
    }
  };

  const mailConfirm = async () => {
    try {
      if (!recipient.donorName.trim()) {
        toast.error("Please enter donor name");
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient.donorEmail)) {
        toast.error("Please enter a valid email");
        return;
      }

      const payload = {
        donationId: thanksData.donation_id,
        donorName: recipient.donorName.trim(),
        donorEmail: recipient.donorEmail.trim(),
        amount: thanksData.amount,
        message: formData.message,
      };

      const res = await axios.patch(`${server}api/v1/don/send-mail`, payload, { withCredentials: true });

      toast.success(res.data.message || "Thank-you email sent successfully");
      setOpenDialog(false);
      setFetchDonationRefresh((prev) => !prev);
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message || "Unable to send thank-you email");
    }
  };

  const handleExportExcel = () => {
    try {
      if (!donation || donation.length === 0) {
        toast.error("No donation data available to export");
        return;
      }

      const rows = donation.map((item, index) => ({
        "S.No": index + 1,
        "Donor Name": item?.donor_name || "Anonymous",
        "Donor Email": item?.donor_email || "-",
        Amount: Number(item?.amount || 0),
        Message: item?.message || "-",
      }));

      const worksheet = XLSX.utils.json_to_sheet(rows);
      worksheet["!cols"] = [
        { wch: 10 },
        { wch: 25 },
        { wch: 30 },
        { wch: 15 },
        { wch: 40 },
      ];

      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Donations");
      XLSX.writeFile(workbook, `Campaign_Donations_${selectedCampaign?.campaign_id || "Report"}.xlsx`);
      toast.success("Donations exported successfully");
    } catch (error) {
      console.error("Excel Export Error:", error);
      toast.error("Unable to export donations");
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto rounded-[20px] overflow-hidden bg-card-border shadow-[0_4px_4px_0_rgba(0,0,0,0.25)] lg:mb-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pt-[21px] pb-[18px] px-6 lg:pl-[38px] lg:pr-[30px] bg-outline-border border-b-[0.5px] border-solid border-b-black">
        <h2 className="text-3xl font-bold text-white">
          Donations ({donorCount || 0})
        </h2>

        <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
          {/* Search */}
          <div className="relative w-full sm:w-[220px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 h-[38px] rounded-xl border-0 bg-white text-black shadow-md"
            />
          </div>

          {/* Export */}
          <Button
            onClick={handleExportExcel}
            disabled={!donation?.length}
            className="flex items-center gap-2 h-[38px] px-4 bg-white text-black hover:bg-gray-100 rounded-xl font-semibold whitespace-nowrap disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            Export Excel
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="p-6">
        <div className="max-h-[300px] overflow-y-auto rounded-md">
          <Table>
            <TableHeader className="sticky top-0 z-10 bg-card-border">
              <TableRow className="!border-b-0">
                <TableHead className="sticky top-0 z-10 bg-card-border text-black font-bold text-[15px] font-poppins">
                  Donor
                  <div className="flex items-center gap-2"></div>
                </TableHead>
                <TableHead className="sticky top-0 z-10 bg-card-border text-black font-bold text-[15px] font-poppins">
                  <button onClick={handleSort} className="flex items-center gap-2">
                    Amount
                    <ArrowUpDown className="h-4 w-4 text-gray-500" />
                  </button>
                </TableHead>
                <TableHead className="sticky top-0 z-10 bg-card-border text-black font-bold text-[15px] font-poppins">
                  Message
                </TableHead>
                <TableHead className="sticky top-0 z-10 bg-card-border text-center text-black font-bold text-[15px] font-poppins">
                  Action
                  <div className="flex justify-center items-center gap-2"></div>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredData.map((item) => (
                <TableRow key={item.donation_id} className="border-b-0 hover:bg-transparent">
                  <TableCell className="py-6">
                    <div>
                      <h3 className="text-black font-bold text-[15px] font-poppins">
                        {(item.donor_name || "Anonymous").toUpperCase()}
                      </h3>
                      <p className="text-black text-[15px] font-poppins">
                        {item.date}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell className="text-black text-[15px] font-poppins">
                    {item.amount}
                  </TableCell>
                  <TableCell className="text-black text-[15px] font-poppins italic">
                    {item.message}
                  </TableCell>
                  <TableCell className="text-center">
                    {item.thank_you_sent == '0' ? (
                      <Button
                        onClick={() => sendThankHandle(item.donation_id)}
                        className="rounded-md px-4 py-2.5 text-lg bg-primary-color hover:bg-primary-color-dark shadow-md hover:cursor-pointer text-[13px] font-inter text-white font-semibold"
                      >
                        Send Thanks
                      </Button>
                    ) : (
                      <span className="text-spring-green font-semibold text-[15px] text-center">
                        Sent
                      </span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent className="bg-card-border rounded-[20px] pt-[24px] lg:pt-[57px] px-4 lg:px-16 pb-11 lg:!max-w-[600px] w-full  [&>button]:hidden overflow-hidden top-[53%] z-100">
          <DialogHeader className="relative lg:mb-[14px]">
            <DialogTitle className="text-[18px] lg:text-[32px] font-bold text-black font-poppins">
              Send A Thank You Note
            </DialogTitle>
            <button
              onClick={() => setOpenDialog(false)}
              className="absolute right-0 -top-2 lg:top-4 text-black hover:opacity-70"
            >
              <X className="w-5 h-5 font-bold hover:cursor-pointer" />
            </button>
          </DialogHeader>

          {thanksData && (
            <div className="space-y-4">
              <div className='mb-[18px] lg:mb-[37px]'>
                <MyInput
                  forId="Name"
                  type="text"
                  placeholder="Name Here"
                  name="donorName"
                  value={recipient.donorName}
                  onChange={(e) => setRecipient((prev) => ({ ...prev, donorName: e.target.value }))}
                  label="To:"
                  labelStyle="font-semibold gap-0"
                />
                <MyInput
                  forId="Email"
                  type="email"
                  placeholder="Email Here"
                  name="donorEmail"
                  value={recipient.donorEmail}
                  onChange={(e) => setRecipient((prev) => ({ ...prev, donorEmail: e.target.value }))}
                  label=""
                  labelStyle="font-semibold gap-0"
                />
              </div>
              <div className='mb-[18px] lg:mb-[30px]'>
                <p className='font-poppins font-semibold text-base text-black mb-1'>Message (optional)</p>
                <MyTextArea style="p-4 bg-white border border-solid border-black !outline-0 focus:!ring-0 focus:ring-primary-color/40 focus:border-primary-color transition-all min-h-[100px] text-base text-gray-500" placeholder="Enter Your Message" name="message" value={formData.message} onChange={handleChange} />
              </div>

              <div className="flex flex-col lg:flex-row items-center justify-center mx-auto gap-4 w-full">
                <MyButton variant="primary" text="Confirm Send" onClick={() => mailConfirm(thanksData.donor_id)} style="w-full flex-1" />
                <MyButton variant="outline" text="Cancel" onClick={() => setOpenDialog(false)} style="w-full flex-1" />
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
