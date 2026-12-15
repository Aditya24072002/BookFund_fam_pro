import MyButton from '@/components/common/MyButton'
import MyInput from '@/components/common/MyInput'
import MyTextArea from '@/components/common/MyTextArea'
import { Progress } from '@/components/ui/progress'
import { server } from '@/constatnts/config'
import axios from 'axios'
import { useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { useSelector } from 'react-redux'
import { useLocation, useNavigate } from 'react-router-dom'

const ViewCampaign = () => {
  const cardContainerRef = useRef(null);
  const squareCard = useRef(null);
  const [campData, setCampData] = useState(null);
  const [donData, setDonData] = useState(null);
  const [totalDonors, setTotalDonors] = useState(0);
  const [selectedValue, setSelectedValue] = useState("");
  const { user } = useSelector((state) => state.auth);
  const [isProcessing, setIsProcessing] = useState(false);
  const paymentInProgress = useRef(false);

  const location = useLocation();
  const locationParams = new URLSearchParams(location.search);
  const campaignId = locationParams.get("campaign");
  const fund = locationParams.get("fund");

  console.log("URL:", location.search);
  console.log("campaignId:", campaignId);
  console.log("fund:", fund);

  // Reload when the page is restored from the browser's back/forward cache
  useEffect(() => {
    window.addEventListener("pageshow", handlePageShow);
    return () => {
      window.removeEventListener("pageshow", handlePageShow);
    };
  }, []);

  const handlePageShow = (event) => {
    if (event.persisted) {
      window.location.reload();
    }
  };

  useEffect(() => {
    const fetchCampaign = async () => {
      try {
        console.log("Fetching campaign...");
        console.log("Campaign ID:", campaignId);
        console.log("Fund:", fund);
        console.log("API URL:", `${server}api/v1/camp/get-campaign/${campaignId}`);

        const res = await axios.get(`${server}api/v1/camp/get-campaign/${campaignId}`, {
          withCredentials: true,
        });

        console.log("CAMPAIGN API RESPONSE:", res.data);
        console.log("CAMPAIGN DATA:", res.data?.campaign);

        const campaign = res.data?.campaign;
        if (Number(campaign?.flag) !== 0) {
          handleDeactivated();
          return;
        }
        setCampData(res.data?.campaign);
      } catch (error) {
        console.error("GET CAMPAIGN ERROR:", error.response?.data || error);
      }
    };

    if (campaignId) {
      fetchCampaign();
    }
  }, [campaignId]);

  useEffect(() => {
    const fetchData = async () => {
      if (!campaignId) return;
      try {
        const result = await axios.get(`${server}api/v1/don/get-donation/${campaignId}`, { withCredentials: true });
        setDonData(result.data.donation);
        setTotalDonors(Number(result.data.totalDonors || 0));
      } catch (error) {
        console.log(error.response);
      }
    };
    fetchData();
  }, [campaignId]);

  const intialState = {
    fundId: "",
    donorName: "",
    donorEmail: "",
    amount: "",
    notes: ""
  };
  const [formData, setformData] = useState(intialState);
  const handleChange = (e) => {
    const { name, value } = e.target;
    setformData((prev) => ({
      ...prev, [name]: value
    }));
  };

  const navigate = useNavigate();

  useEffect(() => {
    const initSquare = async () => {
      try {
        if (!window.Square) return;
        if (!document.getElementById("card-container")) return;

        const payments = window.Square.payments(
          import.meta.env.VITE_SQUARE_APP_ID,
          import.meta.env.VITE_SQUARE_LOCATION_ID
        );
        const card = await payments.card();
        await card.attach("#card-container");
        squareCard.current = card;
      } catch (err) {
        console.log("Square init error:", err);
      }
    };
    initSquare();
  }, []);

  const goalAmount = Number(campData?.goal_amount || 0);
  const totalRaised = Number(campData?.total_raised || 0);
  const remainingAmount = Math.max(goalAmount - totalRaised, 0);
  const progress = goalAmount > 0 ? Math.min((totalRaised / goalAmount) * 100, 100) : 0;

  function handleDeactivated() {
    confirm("This campaign is deactivated?");
    window.close();
    document.body.innerHTML = "";
  }

  function handleClose() {
    if (confirm("Are you sure you want to close?")) {
      window.close();
      document.body.innerHTML = "";
    }
  }

  return (
    <div className='container mx-auto px-2 lg:px-4'>
      <div className="border-[0.5px] border-solid border-black px-[12px] lg:px-[35px] rounded-[20px] bg-card-border mb-8 mt-10 shadow-[0_4px_4px_0_rgba(0,0,0,0.25)] grid grid-cols-1 lg:grid-cols-3">
        <div className='lg:pr-[55px] pt-9 lg:col-span-2'>
          <p className='text-black text-[40px] font-poppins font-bold mb-[22px]'>{campData?.campaign_name.toUpperCase()}</p>
          <p className='font-poppins text-2xl text-black font-bold mb-[11px]'>Organizer: <span className='font-normal'>{campData?.full_name.toUpperCase()}</span></p>
          <p className='font-poppins text-2xl text-black font-bold mb-[22px]'>Campaign Date: <span className='font-normal'>{new Date(campData?.start_date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}{" "}to{" "}{new Date(campData?.end_date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span></p>
          <div className='bg-soft-gray rounded-[20px] pt-[17px] pl-[22px] pr-6 pb-[19px] mb-6'>
            <div className='flex items-center justify-between mb-1.5'>
              <p className='text-purple-purple-500 font-poppins text-[15px] font-semibold'> ${totalRaised.toFixed(2)} raised</p>
              <p className='text-slate-gray font-poppins text-[15px] font-semibold'>of ${goalAmount.toFixed(2)} goal</p>
            </div>
            <Progress
              value={progress}
              className="bg-cloud-gray h-2 rounded-full overflow-hidden [&>div]:bg-outline-border mb-[13px]"
            />
            <p className='text-gray-800 font-poppins text-[15px] font-medium'> {totalDonors} {totalDonors === 1 ? 'person has' : 'people have'} donated</p>
          </div>
          <p className='text-gray-800 font-poppins text-[20px] font-semibold mb-2'>Message</p>
          <p className='text-gray-800 font-poppins text-base mb-11'>{campData?.message}</p>
          <div className=''>
            <p className='text-black font-poppins text-[20px] font-bold mb-[22px]'>Support the Fund</p>
            <div className='grid grid-cols-1 lg:grid-cols-2 gap-[18px]'>
              <MyButton variant='outline' text="$10" style={`text-gray-800 border-gray-800 ${selectedValue == "$10" ? 'bg-outline-border text-white hover:bg-outline-border/80' : null}`} onClick={() => { if (remainingAmount < 10) { toast.error(`Maximum donation allowed is $${remainingAmount.toFixed(2)}`); return; } setSelectedValue("$10"); setformData(p => ({ ...p, amount: 10 })); }} />
              <MyButton variant='outline' text="$20" style={`text-gray-800 border-gray-800 ${selectedValue == "$20" ? 'bg-outline-border text-white hover:bg-outline-border/80' : null}`} onClick={() => { if (remainingAmount < 20) { toast.error(`Maximum donation allowed is $${remainingAmount.toFixed(2)}`); return; } setSelectedValue("$20"); setformData(p => ({ ...p, amount: 20 })); }} />
              <MyButton variant='outline' text="$30" style={`text-gray-800 border-gray-800 ${selectedValue == "$30" ? 'bg-outline-border text-white hover:bg-outline-border/80' : null}`} onClick={() => { if (remainingAmount < 30) { toast.error(`Maximum donation allowed is $${remainingAmount.toFixed(2)}`); return; } setSelectedValue("$30"); setformData(p => ({ ...p, amount: 30 })); }} />

              {selectedValue == "custom amount" ? (
                <div
                  className="relative w-full"
                  onBlur={(e) => {
                    // Ignore when focus moves to another element inside this wrapper
                    if (e.currentTarget.contains(e.relatedTarget)) return;
                    if (Number(formData.amount) > 0) {
                      setSelectedValue("custom selected");
                    } else {
                      setSelectedValue("");
                      setformData((p) => ({ ...p, amount: "" }));
                    }
                  }}
                >
                  <span className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-800 text-base font-inter font-semibold z-10">$</span>
                  {/* <MyInput
                    autoFocus
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    inputStyle="!bg-white !text-gray-800 !text-base !font-semibold !border-gray-800 !py-4 !pl-10 !pr-6 !h-full"
                    placeholder="Enter Your Amount..."
                    value={formData.amount ?? ""}
                    onChange={(e) => {
                      const digitsOnly = e.target.value.replace(/[^0-9]/g, "");
                      setformData((p) => ({ ...p, amount: digitsOnly }));
                    }}
                  /> */}

                  <MyInput
                    autoFocus
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    inputStyle="!bg-white !text-gray-800 !text-base !font-semibold !border-gray-800 !py-4 !pl-10 !pr-6 !h-full"
                    placeholder="Enter Your Amount..."
                    value={formData.amount ?? ""}
                    onChange={(e) => {
                      let digitsOnly = e.target.value.replace(/[^0-9]/g, "");

                      // Remove leading zeros
                      digitsOnly = digitsOnly.replace(/^0+/, "");

                      setformData((p) => ({
                        ...p,
                        amount: digitsOnly
                      }));
                    }}
                  />


                </div>
              ) : (
                <MyButton
                  variant='outline'
                  text={selectedValue === "custom selected" ? `$${Number(formData.amount).toFixed(2)}` : "Enter Custom Amount"}
                  style={`!text-gray-800 !border-gray-800
                     ${selectedValue === "custom selected" ? "!bg-outline-border !text-white hover:!bg-outline-border/80" : "!text-sm"}`}
                  onClick={() => {
                    setformData((p) => ({
                      ...p,
                      amount: selectedValue === "$10" || selectedValue === "$20" || selectedValue === "$30" ? "" : p.amount,
                    }));
                    setSelectedValue("custom amount");
                  }}
                />
              )}
            </div>
          </div>
        </div>
        <div className='lg:border-l lg:border-silver-gray pt-[45px] lg:pl-[44px] pb-[31px]'>
          <div className='flex flex-col items-start justify-center gap-4.5 mb-[33px]'>
            <MyInput forId="donorName" type="text" placeholder="Enter Your Name" name="donorName" value={formData.donorName} onChange={handleChange} label="Name" labelStyle="font-semibold gap-0" inputStyle="bg-white" star='yes' />
            <MyInput forId="donorEmail" type="email" placeholder="Enter Your Email" name="donorEmail" value={formData.donorEmail} onChange={handleChange} label="Email" labelStyle="font-semibold gap-0" inputStyle="bg-white" star='yes' />
            <div className='w-full'>
              <p className='font-poppins font-semibold text-base text-black mb-1'>Note</p>
              <MyTextArea style="p-4 bg-white border border-solid border-black !outline-0 focus:!ring-0 focus:ring-primary-color/40 focus:border-primary-color transition-all min-h-[100px] text-base text-gray-500" placeholder="Enter Your Message" name="notes" value={formData.notes} onChange={handleChange} />
            </div>
          </div>
          <p className='text-black font-poppins text-[20px] font-bold mb-[21px]'>Checkout</p>
          <p className='text-gray-800 font-poppins text-base mb-6'>Confirm the details and enter your billing information.</p>
          <div className='border-[0.5px] border-black bg-white rounded-[10px] pt-[10px] pb-[22px] mb-10'>
            <div className='pl-[22px] pr-8 border-b-[0.5px] border-black flex items-center gap-5'>
              <div id="card-container" style={{ minHeight: "200px" }}></div>
            </div>
            <div className='flex items-center justify-between'></div>
          </div>
          <div className='flex flex-col items-center gap-4'>
            <MyButton
              variant='primary'
              text={isProcessing ? "Processing Payment..." : "Donate"}
              style={`w-full ${isProcessing ? "opacity-60 cursor-not-allowed" : ""}`}
              onClick={async () => {
                // Block double clicks while a payment is running
                if (paymentInProgress.current) return;

                const donorName = formData.donorName.trim();
                const donorEmail = formData.donorEmail.trim();

                if (!donorName) {
                  toast.error("Please enter your name");
                  return;
                }
                if (!donorEmail) {
                  toast.error("Please enter your email");
                  return;
                }
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(donorEmail)) {
                  toast.error("Please enter a valid email address");
                  return;
                }

                paymentInProgress.current = true;
                setIsProcessing(true);

                try {
                  if (!squareCard.current) {
                    toast.error("Payment form not ready");
                    return;
                  }

                  const donationAmount = Number(formData.amount);
                  if (!donationAmount || donationAmount <= 0) {
                    toast.error("Please select or enter a donation amount");
                    return;
                  }
                  if (remainingAmount <= 0) {
                    toast.error("This campaign has already reached its goal.");
                    return;
                  }
                  if (donationAmount > remainingAmount) {
                    toast.error(`Maximum donation allowed is $${remainingAmount.toFixed(2)}`);
                    return;
                  }

                  const result = await squareCard.current.tokenize();
                  if (result.status !== "OK") {
                    toast.error("Card validation failed");
                    return;
                  }

                  const token = result.token;
                  const payload = {
                    campaignId,
                    donorName: formData.donorName,
                    donorEmail: formData.donorEmail,
                    amount: donationAmount,
                    notes: formData.notes,
                    sourceId: token
                  };

                  console.log("BOOK FUND PAYMENT PAYLOAD:", payload);
                  console.log("GOAL:", goalAmount);
                  console.log("RAISED:", totalRaised);
                  console.log("REMAINING:", remainingAmount);

                  const { data } = await axios.post(`${server}api/v1/sqr/fund-gift-card-pay`, payload, {
                    withCredentials: true
                  });

                  console.log("BOOK FUND PAYMENT RESPONSE:", data);

                  if (!data?.success) {
                    toast.error(data?.message || "Payment failed");
                    return;
                  }

                  if (data.success) {
                    toast.success("Donation successful");

                    const paymentId = data.data?.paymentId;
                    if (!paymentId) {
                      console.error("Payment ID missing:", data);
                      toast.error("Donation succeeded, but the receipt reference is missing.");
                      navigate("/thank-you");
                      return;
                    }

                    // ThankForDonating sends the receipt email using this payload
                    navigate(`/thank-you?reference=${encodeURIComponent(paymentId)}`, {
                      state: {
                        receiptPayload: {
                          to: formData.donorEmail?.trim(),
                          donorName: formData.donorName?.trim() || "Supporter",
                          campaignName: campData?.campaign_name || "BookFund",
                          organizerName: campData?.full_name || "Bookworm Central",
                          role: user?.role || "",
                          school: user?.school_name || "",
                          donationDate: new Date().toLocaleDateString("en-US", {
                            month: "long",
                            day: "numeric",
                            year: "numeric"
                          }),
                          amount: donationAmount,
                          paymentMethod: data.data?.paymentMethod || "Card payment",
                          cardBrand: data.data?.cardBrand || null,
                          last4: data.data?.last4 || null,
                          paymentId
                        }
                      }
                    });
                  }
                } catch (err) {
                  console.log("BOOK FUND PAYMENT ERROR:", err.response?.data || err);
                  toast.error(err?.response?.data?.message || "Payment failed");
                } finally {
                  paymentInProgress.current = false;
                  setIsProcessing(false);
                }
              }}
              disabled={isProcessing}
            />
            <MyButton variant='outline' text="Close" style='w-full' onClick={handleClose} />
          </div>
        </div>
      </div>
    </div>
  )
}

export default ViewCampaign;
