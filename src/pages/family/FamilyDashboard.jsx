import MyButton from "@/components/common/MyButton";
import FamilyProfile from "@/components/family/FamilyProfile";
import FamilyThankYouDialog from "@/components/family/FamilyThankYouDialog";
import useFamilyFundStore from "@/store/useFamilyFundStore";
import { Switch } from "@/components/ui/switch";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Copy } from "lucide-react";
import toast from "react-hot-toast";

const FamilyDashboard = () => {
  const navigate = useNavigate();
  const { organizer, campaign, setCampaignStatus, issueEGiftCard } =
    useFamilyFundStore();

  const [thankYouOpen, setThankYouOpen] = useState(false);
  const [selectedDonation, setSelectedDonation] = useState(null);
  const [selectedChildName, setSelectedChildName] = useState("");

  if (!campaign || !organizer) {
    return (
      <div className="container mx-auto px-2 lg:px-4 py-16 flex flex-col items-center gap-4">
        <p className="text-gray-800 font-poppins text-xl">
          No family campaign found.
        </p>
        <MyButton
          variant="primary"
          text="Create a Family BookFund"
          onClick={() => navigate("/create-family-bookfund")}
        />
      </div>
    );
  }

  const isActive = campaign.status === "Active";
  const childCount = campaign.children?.length || 0;

  const copyShareLink = () => {
    const url = `https://${campaign.shareUrl}`;
    navigator.clipboard?.writeText(url);
    toast.success("Link copied!");
  };

  const getChildName = (childId) =>
    campaign.children?.find((c) => c.id === childId)?.firstName || "—";

  const handleIssueEGift = (childId) => {
    const child = campaign.children?.find((c) => c.id === childId);
    if (!child) return;
    if (Number(child.balance || 0) <= 0) {
      toast.error("No balance to issue for this child");
      return;
    }
    const card = issueEGiftCard(childId);
    if (card) {
      toast.success(`eGift Card issued for ${card.childName}`);
      navigate("/family/e-gift-card");
    }
  };

  const openThankYou = (don) => {
    setSelectedDonation(don);
    setSelectedChildName(getChildName(don.childId));
    setThankYouOpen(true);
  };

  return (
    <div className="w-full">
      <FamilyProfile />

      <div className="container mx-auto px-2 lg:px-4 py-5 lg:py-5">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-gray-800 text-xl lg:text-2xl font-poppins font-bold">
              Campaign Dashboard
            </h1>
            <p className="text-leading-heading font-poppins text-sm mt-1">
              {campaign.name} · {childCount} children
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate("/family/edit-campaign")}
              className="px-5 py-2.5 rounded-md border border-gray-300 bg-white text-gray-800 font-poppins font-semibold text-sm hover:bg-gray-50 transition"
            >
              Edit Campaign
            </button>
            <MyButton
              variant="primary"
              text="View Campaign Page"
              onClick={() => navigate("/family/view-campaign")}
              style="min-w-[160px]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-[1fr_280px] gap-6 items-start">
          {/* LEFT */}
          <div className="flex flex-col gap-5">
            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-primary-color rounded-[16px] px-5 py-5 shadow-[0_4px_4px_0_rgba(0,0,0,0.10)]">
                <p className="text-sm font-poppins font-medium text-white/90 mb-1">
                  Total Raised
                </p>
                <p className="text-[32px] lg:text-[40px] font-poppins font-bold text-white leading-tight">
                  ${Number(campaign.totalRaised || 0).toLocaleString()}
                </p>
              </div>

              <div className="bg-white border border-gray-200 rounded-[16px] px-5 py-5 shadow-[0_4px_4px_0_rgba(0,0,0,0.06)]">
                <p className="text-sm font-poppins font-medium text-gray-500 mb-1">
                  Total Donors
                </p>
                <p className="text-[32px] lg:text-[40px] font-poppins font-bold text-gray-800 leading-tight">
                  {campaign.totalDonors || 0}
                </p>
              </div>

              <div className="bg-white border border-gray-200 rounded-[16px] px-5 py-5 shadow-[0_4px_4px_0_rgba(0,0,0,0.06)]">
                <p className="text-sm font-poppins font-medium text-gray-500 mb-2">
                  Status
                </p>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={isActive}
                    onCheckedChange={(checked) =>
                      setCampaignStatus(checked ? "Active" : "Inactive")
                    }
                    className={`
                      !h-6 !w-11
                      ${isActive ? "!bg-green-500" : "!bg-gray-300"}
                      [&_[data-slot=switch-thumb]]:!size-5
                      [&_[data-slot=switch-thumb]]:!bg-white
                      [&_[data-slot=switch-thumb]]:!shadow-md
                      [&_[data-slot=switch-thumb]]:!transition-transform
                      [&_[data-slot=switch-thumb]]:data-[state=unchecked]:!translate-x-0
                      [&_[data-slot=switch-thumb]]:data-[state=checked]:!translate-x-5
                    `}
                  />
                  <span
                    className={`text-sm font-poppins font-semibold ${isActive ? "text-emrald-green" : "text-gray-500"}`}
                  >
                    {isActive ? "Active" : "Inactive"}
                  </span>
                </div>
              </div>
            </div>

            {/* Your Children */}
            <div className="bg-white border border-gray-200 rounded-[16px] overflow-hidden shadow-[0_4px_4px_0_rgba(0,0,0,0.06)]">
              <div className="px-5 py-4 border-b border-gray-100">
                <h2 className="font-poppins font-bold text-base text-gray-800">
                  Your Children
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm font-poppins">
                  <thead>
                    <tr className="bg-[#F5F4FB] text-left text-xs text-gray-500">
                      <th className="px-5 py-2.5 font-medium">Child</th>
                      <th className="px-3 py-2.5 font-medium">Balance</th>
                      <th className="px-5 py-2.5 font-medium text-right"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {(campaign.children || []).map((child) => (
                      <tr key={child.id}>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <span
                              className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0"
                              style={{
                                backgroundColor: child.color || "#6D5DF6",
                              }}
                            >
                              {child.firstName?.charAt(0)?.toUpperCase() || "?"}
                            </span>
                            <span className="font-medium text-gray-800">
                              {child.firstName}
                            </span>
                          </div>
                        </td>
                        <td className="px-3 py-3.5 font-semibold text-emrald-green">
                          ${Number(child.balance || 0).toLocaleString()}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <button
                            type="button"
                            className="text-xs font-poppins font-semibold text-primary-color bg-primary-light px-3 py-1.5 rounded-md hover:opacity-90 transition"
                            onClick={() => handleIssueEGift(child.id)}
                          >
                            Issue eGift Card
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Recent Donations */}
            <div className="bg-white border border-gray-200 rounded-[16px] overflow-hidden shadow-[0_4px_4px_0_rgba(0,0,0,0.06)]">
              <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                <h2 className="font-poppins font-bold text-base text-gray-800">
                  Recent Donations
                </h2>
                <button
                  type="button"
                  className="text-sm font-poppins text-primary-color hover:underline"
                  onClick={() => navigate("/family/transactions")}
                >
                  View all transactions
                </button>
              </div>
              {(campaign.donations || []).length === 0 ? (
                <p className="px-5 py-10 text-center text-gray-500 font-poppins text-sm">
                  No donations yet. Share your campaign link to get started!
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm font-poppins">
                    <thead>
                      <tr className="bg-[#F5F4FB] text-left text-xs text-gray-500">
                        <th className="px-5 py-2.5 font-medium">Date</th>
                        <th className="px-3 py-2.5 font-medium">Donor</th>
                        <th className="px-3 py-2.5 font-medium">For</th>
                        <th className="px-3 py-2.5 font-medium">Amount</th>
                        <th className="px-3 py-2.5 font-medium">Message</th>
                        <th className="px-5 py-2.5 font-medium"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {(campaign.donations || []).map((don) => (
                        <tr key={don.id}>
                          <td className="px-5 py-3.5 text-gray-600 whitespace-nowrap">
                            {don.date}
                          </td>
                          <td className="px-3 py-3.5 text-gray-800">
                            {don.donor}
                          </td>
                          <td className="px-3 py-3.5 text-gray-800">
                            {getChildName(don.childId)}
                          </td>
                          <td className="px-3 py-3.5 font-semibold text-emrald-green whitespace-nowrap">
                            ${Number(don.amount).toLocaleString()}
                          </td>
                          <td className="px-3 py-3.5 text-gray-500 max-w-[140px] truncate">
                            {don.message || "—"}
                          </td>
                          <td className="px-5 py-3.5 text-right whitespace-nowrap">
                            {don.thankYouSent ? (
                              <span className="text-emrald-green text-xs font-semibold">
                                ✓ Sent
                              </span>
                            ) : (
                              <button
                                type="button"
                                className="text-xs font-semibold text-primary-color bg-primary-light px-3 py-1.5 rounded-md hover:opacity-90 transition"
                                onClick={() => openThankYou(don)}
                              >
                                Send Thank You
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT sidebar */}
          <div className="flex flex-col gap-4">
            <div className="bg-primary-color text-white rounded-[16px] p-5 shadow-[0_4px_4px_0_rgba(0,0,0,0.10)]">
              <h3 className="font-poppins font-bold text-base mb-2">
                Share Your Campaign
              </h3>
              <p className="text-sm opacity-90 mb-4 font-poppins leading-relaxed">
                Send your link to grandparents, cousins and friends. They choose
                which child to give to.
              </p>
              <div className="bg-white rounded-md px-3 py-2.5 flex items-center gap-2 mb-3">
                <span className="text-sm font-poppins text-gray-700 truncate flex-1">
                  {campaign.shareUrl}
                </span>
                <button
                  type="button"
                  onClick={copyShareLink}
                  className="shrink-0 text-primary-color hover:opacity-80"
                  aria-label="Copy link"
                >
                  <Copy size={16} />
                </button>
              </div>
              <button
                type="button"
                onClick={copyShareLink}
                className="w-full bg-white text-primary-color font-poppins font-semibold text-sm py-2.5 rounded-md hover:bg-gray-50 transition"
              >
                Share
              </button>
            </div>

            <div className="bg-white border border-gray-200 rounded-[16px] p-5 shadow-[0_4px_4px_0_rgba(0,0,0,0.06)]">
              <h3 className="font-poppins font-bold text-base text-gray-800 mb-2">
                Where can they spend it?
              </h3>
              <p className="text-sm text-leading-heading font-poppins leading-relaxed">
                Each child uses their own balance at their Bookworm Central Book
                Fair or the Online Bookstore.
              </p>
            </div>
          </div>
        </div>
      </div>

      <FamilyThankYouDialog
        open={thankYouOpen}
        onOpenChange={setThankYouOpen}
        donation={selectedDonation}
        childName={selectedChildName}
      />
    </div>
  );
};

export default FamilyDashboard;
