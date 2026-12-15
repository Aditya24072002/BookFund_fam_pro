import { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useSelector } from 'react-redux';
import { X } from 'lucide-react';
import DashboardDonationTable from '@/components/dashboard/DashboardDonationTable'
import MyButton from '@/components/common/MyButton';
import MyInput from '@/components/common/MyInput';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { server } from '@/constatnts/config';

// Escape text before putting it into the HTML email body
const escapeHtml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

const DonationTable = ({ setTotalRaised, setTotalDonors, selectedCampaign }) => {
  const [openEmailDialog, setOpenEmailDialog] = useState(false);
  const [sending, setSending] = useState(false);
  const messageRef = useRef(null);
  const { user } = useSelector((state) => state.auth);

  const schoolName = String(user?.school_name ?? "School Administration");
  const campaignLink = `https://bookfund.bookwormcentral.ai/campaign/view-campaign?fund=${selectedCampaign?.fund_code || ""}&campaign=${selectedCampaign?.campaign_id || ""}`;

  const defaultMessage = user?.role === "school"
    ? `Dear Families, <br /><br />

We’re excited to introduce a simple way for our school community to support students during the upcoming Bookworm Central Book Fair. <br /><br />

Our school BookFund is designed to expand opportunities for more students to participate in the book fair and experience the joy of choosing their own books. Families who would like to contribute can do so easily and securely using the link
below:<br /><br />

<a
    href="${campaignLink}"
    target="_blank"
    style="
        color: #2563eb;
        font-weight: 600;
    "
     rel="noopener noreferrer">
    Visit the BookFund
</a> <br /><br />

Contributions of any amount go directly toward helping students build their own home libraries and feel included in this special event.<br /><br />

Thank you for your continued support in helping us create meaningful reading experiences for all students.<br /><br />

Sincerely,<br />
${escapeHtml(schoolName)}`
    : `Dear Families, <br /><br />
One of the greatest gifts we can give children is a love of reading! A well-stocked classroom library opens the door to new adventures, sparks curiosity, builds vocabulary, and helps students discover the joy of finding a book they can’t put down. <br /><br />

We are hoping to expand our classroom library with exciting new titles, a wider variety of genres, and books that reflect our students’ interests, experiences, and growing reading abilities. <br /><br />

We invite families who are able to do so to contribute to our Classroom Book Fund. Contributions of any amount will help us add more wonderful books to our collection and give our students even more opportunities to explore, imagine, learn, and grow as readers. <br /><br />

<a
    href="${campaignLink}"
    target="_blank"
    style="
        color: #2563eb;
        font-weight: 600;
    "  rel="noopener noreferrer"
    >
    Visit the BookFund
</a> <br /><br />

Participation is completely voluntary, and every contribution, large or small, is sincerely appreciated. Together, we can create a classroom library that inspires a lifelong love of reading! <br /><br />

Thank you for your continued support and for helping us put more great books into the hands of our young readers. <br /><br />

 Warmly,<br />
${escapeHtml(user?.full_name ?? "")}<br />
${escapeHtml(user?.school_name || "School Administration")}
`;

  const [emailData, setEmailData] = useState({ to: "", message: "" });

  // Fill the editable message box each time the dialog opens
  useEffect(() => {
    if (!openEmailDialog) return;
    const message = defaultMessage;
    setEmailData((prev) => ({ ...prev, message }));
    requestAnimationFrame(() => {
      if (messageRef.current) messageRef.current.innerHTML = message;
    });
  }, [openEmailDialog]);

  if (!user) return null;

  const handleSendParentEmail = async () => {
    const message = messageRef.current?.innerHTML ?? emailData.message;

    if (!emailData.to.trim()) {
      toast.error("Please enter parent email");
      return;
    }
    if (!message.trim()) {
      toast.error("Please enter an email message");
      return;
    }

    try {
      setSending(true);
      const res = await axios.post(
        `${server}api/v1/don/send-parent-email`,
        {
          to: emailData.to.trim(),
          message,
          role: user.role,
          campaignid: selectedCampaign?.campaign_id,
          fundcode: selectedCampaign?.fund_code,
        },
        { withCredentials: true }
      );
      toast.success(res.data.message);
      setOpenEmailDialog(false);
      setEmailData({ to: "", message: "" });
    } catch (error) {
      console.error(error.response?.data || error);
      toast.error(error.response?.data?.message || "Failed to send email");
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
        <div className='lg:col-span-2'>
          <DashboardDonationTable setTotalRaised={setTotalRaised} setTotalDonors={setTotalDonors} selectedCampaign={selectedCampaign} />
        </div>
        <div className='bg-outline-border rounded-[20px] pt-[31px] pl-[26px] pr-[18px] pb-[54px] shadow-[0_4px_4px_0_rgba(0,0,0,0.25)] h-fit mb-6 lg:mb-0'>
          <p className='text-xl font-poppins font-semibold mb-[10px] text-white'>Share Your Campaign</p>
          <p className='text-[13px] font-poppins mb-[19px] text-white'>Sharing on social media increases donations by 3x on average. Get the word out!</p>
          <div className='flex flex-col items-center justify-center gap-3'>
            <MyButton variant="secondary" text="Email Parents" style='w-full' onClick={() => setOpenEmailDialog(true)} />
          </div>
        </div>
      </div>

      <Dialog open={openEmailDialog} onOpenChange={setOpenEmailDialog}>
        <DialogContent
          className="
            bg-card-border
            rounded-[20px]
            pt-[30px]
            px-4
            lg:px-12
            pb-10
            w-full
            lg:max-w-[650px]
            [&>button]:hidden
            z-100
            max-h-[500px]
            lg:max-h-full
            overflow-y-auto
          "
        >
          <DialogHeader className="relative">
            <DialogTitle className="text-[24px] lg:text-[32px] font-bold text-black font-poppins">
              Email Parents
            </DialogTitle>
            <button
              type="button"
              onClick={() => setOpenEmailDialog(false)}
              className="absolute right-0 top-0 text-black hover:opacity-70"
              aria-label="Close dialog"
            >
              <X className="w-5 h-5" />
            </button>
          </DialogHeader>

          <div className="space-y-5 mt-4">
            <MyInput
              forId="to"
              type="email"
              name="to"
              label="To:"
              placeholder="Enter parent email"
              value={emailData.to}
              onChange={(e) => {
                const { name, value } = e.target;
                setEmailData((prev) => ({ ...prev, [name]: value }));
              }}
            />

            <div className="space-y-2">
              <label htmlFor="message" className="text-sm font-medium text-black">
                Message:
              </label>
              <div
                id="message"
                ref={messageRef}
                contentEditable
                suppressContentEditableWarning
                onInput={(e) => {
                  const html = e.currentTarget.innerHTML;
                  setEmailData((prev) => ({ ...prev, message: html }));
                }}
                className="min-h-[250px] max-h-[400px] overflow-y-auto w-full rounded-md border border-gray-300 bg-white p-3 text-sm text-black focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex flex-col lg:flex-row gap-4">
              <MyButton
                variant="primary"
                text={sending ? "Sending..." : "Confirm Send"}
                onClick={handleSendParentEmail}
                style="w-full flex-1"
                disabled={sending}
              />
              <MyButton
                variant="outline"
                text="Cancel"
                onClick={() => setOpenEmailDialog(false)}
                style="w-full flex-1"
                disabled={sending}
              />
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default DonationTable
